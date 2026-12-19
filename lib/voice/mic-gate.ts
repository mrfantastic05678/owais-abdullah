/**
 * Mic gate for the live voice call.
 *
 * Gemini Live runs its own voice-activity detection (VAD) on whatever audio we
 * stream. Raw room noise, keyboard clicks and the assistant's own voice leaking
 * from the speakers all look like "speech" to it, which makes it interrupt itself
 * and mis-hear phantom words in other languages.
 *
 * The gate decides, frame by frame, whether the model gets real microphone audio
 * or digital silence. It always keeps the stream continuous (silence, never gaps)
 * so the server VAD can still see where turns end.
 *
 * Levels are normalised RMS: `rms / 2500`, clamped to 0..1.
 */

export interface MicGateOptions {
  /** Absolute minimum level that can count as speech. */
  minSpeechLevel: number;
  /** Speech threshold as a multiple of the adaptive noise floor. */
  speechFloorMultiple: number;
  /** Absolute minimum level for interrupting while the assistant is talking. */
  minBargeInLevel: number;
  /** Barge-in threshold as a multiple of the adaptive noise floor. */
  bargeInFloorMultiple: number;
  /** Consecutive loud frames needed before a barge-in is accepted. */
  bargeInFrames: number;
  /** Consecutive speech frames needed before the gate opens (rejects clicks). */
  startFrames: number;
  /** Frames to keep forwarding after the last speech frame (word tails). */
  hangoverFrames: number;
  /** Frames kept before speech starts so the first syllable is not clipped. */
  preRollFrames: number;
  /** Upper bound for the speech threshold so loud rooms never mute the caller. */
  maxSpeechLevel: number;
}

export const DEFAULT_MIC_GATE_OPTIONS: MicGateOptions = {
  minSpeechLevel: 0.07,
  speechFloorMultiple: 3,
  minBargeInLevel: 0.3,
  bargeInFloorMultiple: 8,
  bargeInFrames: 6, // ~190 ms at 32 ms frames
  startFrames: 2, // ~64 ms
  hangoverFrames: 16, // ~510 ms
  preRollFrames: 6, // ~190 ms
  maxSpeechLevel: 0.22,
};

export interface MicGateResult {
  /** Real frames to send, oldest first. Empty means "send one silent frame". */
  frames: Int16Array[];
  /** True when this frame is gated to silence. */
  silent: boolean;
  /** The caller is talking (gate open and above the speech threshold). */
  voiced: boolean;
  /** Normalised level of the incoming frame, for the visualiser. */
  level: number;
}

export function frameLevel(frame: Int16Array): number {
  if (frame.length === 0) return 0;
  let sumSq = 0;
  for (let i = 0; i < frame.length; i++) sumSq += frame[i] * frame[i];
  return Math.min(Math.sqrt(sumSq / frame.length) / 2500, 1);
}

export class MicGate {
  private readonly opts: MicGateOptions;
  private floor = 0.02;
  private floorTarget = 0.02;
  private recent: number[] = [];
  private tick = 0;
  private open = false;
  private hang = 0;
  private speechRun = 0;
  private preRoll: Int16Array[] = [];
  private loudRun: Int16Array[] = [];

  constructor(opts: Partial<MicGateOptions> = {}) {
    this.opts = { ...DEFAULT_MIC_GATE_OPTIONS, ...opts };
  }

  reset() {
    this.floor = 0.02;
    this.floorTarget = 0.02;
    this.recent = [];
    this.tick = 0;
    this.open = false;
    this.hang = 0;
    this.speechRun = 0;
    this.preRoll = [];
    this.loudRun = [];
  }

  /** Current adaptive noise floor (exposed for tests and tuning). */
  get noiseFloor() {
    return this.floor;
  }

  /**
   * Noise floor = 10th percentile of the last ~2 s of levels. Speech has pauses
   * between words so it barely moves this; steady noise (fan, AC, hiss) shows up
   * in every frame so the floor follows it. Rises slowly, falls quickly.
   */
  private trackFloor(level: number) {
    this.recent.push(level);
    if (this.recent.length > 64) this.recent.shift();
    if (this.recent.length < 16) return;
    if (++this.tick % 4 === 0) {
      const sorted = [...this.recent].sort((a, b) => a - b);
      this.floorTarget = sorted[Math.floor(sorted.length * 0.1)];
    }
    const target = Math.min(0.1, Math.max(0.01, this.floorTarget));
    this.floor += (target - this.floor) * (target > this.floor ? 0.015 : 0.1);
  }

  process(frame: Int16Array, assistantSpeaking: boolean): MicGateResult {
    const o = this.opts;
    const level = frameLevel(frame);
    // Learn the room's noise level, but never from the assistant's own voice (echo).
    if (!assistantSpeaking) this.trackFloor(level);
    const speechThreshold = Math.min(
      o.maxSpeechLevel,
      Math.max(o.minSpeechLevel, this.floor * o.speechFloorMultiple)
    );

    // Gate is open: forward real audio until the caller has been quiet for a while.
    if (this.open) {
      const voiced = level > speechThreshold;
      this.hang = voiced ? o.hangoverFrames : this.hang - 1;
      if (this.hang <= 0) {
        this.open = false;
        this.preRoll = [];
        this.speechRun = 0;
      }
      return { frames: [frame], silent: false, voiced, level };
    }

    // Assistant is talking: ignore echo and ambient noise. Only a sustained,
    // clearly louder voice (the caller on purpose) may break through.
    if (assistantSpeaking) {
      this.speechRun = 0;
      this.preRoll = [];
      const bargeThreshold = Math.max(o.minBargeInLevel, this.floor * o.bargeInFloorMultiple);
      if (level > bargeThreshold) {
        this.loudRun.push(frame);
        if (this.loudRun.length >= o.bargeInFrames) {
          const frames = this.loudRun;
          this.loudRun = [];
          this.open = true;
          this.hang = o.hangoverFrames;
          return { frames, silent: false, voiced: true, level };
        }
      } else {
        this.loudRun = [];
      }
      return { frames: [], silent: true, voiced: false, level };
    }

    this.loudRun = [];

    // Idle: wait for a few consecutive speech frames (a click is not speech).
    this.preRoll.push(frame);
    if (this.preRoll.length > o.preRollFrames) this.preRoll.shift();

    if (level > speechThreshold) {
      this.speechRun += 1;
      if (this.speechRun >= o.startFrames) {
        const frames = this.preRoll;
        this.preRoll = [];
        this.open = true;
        this.hang = o.hangoverFrames;
        return { frames, silent: false, voiced: true, level };
      }
    } else {
      this.speechRun = 0;
    }
    return { frames: [], silent: true, voiced: false, level };
  }
}
