---
name: gemini-live-voice-agent
description: >-
  Build and integrate low-latency real-time bidirectional voice agents with the Google Gemini Live API
  (gemini-4-live, gemini-3.8-live, gemini-2.5-flash-native-audio) over a browser WebSocket with ephemeral tokens.
  Covers AudioWorklet 16kHz capture, gapless 24kHz playback, server VAD tuning, a noise-robust mic gate with
  sustained-voice barge-in, one-voice/one-language prompting, name pronunciation, tool-first form opening,
  session resumption, model choice by free-tier limits, and a scripted end-to-end test harness.
---

# Gemini Live Voice Agent Architecture & Integration

This skill documents the complete production pattern for building real-time, bidirectional voice agents powered by the **Google Gemini Multimodal Live API** (`BidiGenerateContentConstrained`) in modern Next.js and React applications.

Visitors speak naturally into their microphone and receive instant, human-like voice responses with sub-second latency, natural turn-taking, real-time audio visualization, acoustic echo suppression, zero-reload cross-page navigation, and tool execution.

---

## 1. System Architecture

The architecture uses direct client-to-Google WebSocket streaming secured by short-lived server-minted ephemeral tokens. The browser streams raw audio directly to Google's edge, ensuring minimum latency and zero server audio bandwidth.

```
┌────────────────────────────────┐         ┌───────────────────────────┐         ┌───────────────────────────┐
│     Client Browser (Next.js)   │         │    Next.js API Server     │         │   Google Gemini Live API  │
└────────────────────────────────┘         └───────────────────────────┘         └───────────────────────────┘
               │                                         │                                     │
               │  1. Request Voice Session Token         │                                     │
               │  POST /api/live-token                   │                                     │
               │────────────────────────────────────────▶│                                     │
               │                                         │  2. Mint 1-Time Ephemeral Token     │
               │                                         │  POST /v1beta/auth_tokens           │
               │                                         │  x-goog-api-key: SERVER_SECRET      │
               │                                         │────────────────────────────────────▶│
               │                                         │                                     │
               │                                         │  3. Return auth_tokens/xxxx         │
               │                                         │◀────────────────────────────────────│
               │  4. Return Token { token, model, voice }│                                     │
               │◀────────────────────────────────────────│                                     │
               │                                                                               │
               │  5. Direct WSS Handshake (wss://generativelanguage.googleapis.com/ws/...)     │
               │     Bearer Token = auth_tokens/xxxx                                           │
               │══════════════════════════════════════════════════════════════════════════════▶│
               │                                                                               │
               │  6. Bidi Setup Message (Persona, Voice: "Kore", Tool Definitions)             │
               │──────────────────────────────────────────────────────────────────────────────▶│
               │                                                                               │
               │  7. Mic Audio Stream: AudioWorklet 16kHz Mono PCM16 chunks (base64)           │
               │     (Protected by MicGate: noise floor + sustained barge-in)                  │
               │──────────────────────────────────────────────────────────────────────────────▶│
               │                                                                               │
               │  8. Model Audio Stream: 24kHz PCM16 chunks -> Gapless AudioContext playback   │
               │◀──────────────────────────────────────────────────────────────────────────────│
               │                                                                               │
               │  9. Interruption Signal: `serverContent.interrupted === true`                 │
               │     Client stops audio buffer instantly (Barge-In)                            │
               │◀──────────────────────────────────────────────────────────────────────────────│
               │                                                                               │
               │  10. Client Tool Call (e.g. `open_lead_drawer`, `navigate`)                   │
               │◀──────────────────────────────────────────────────────────────────────────────│
               │  11. Return Tool Response                                                     │
               │──────────────────────────────────────────────────────────────────────────────▶│
```

---

## 2. Server-Side Token Minting (`POST /api/live-token`)

Never expose the master `GEMINI_API_KEY` to the client. The server generates a single-use ephemeral token constrained to short expiration windows.

### Security Guarantees:
1. **Single Use**: `uses: 1` ensures the token cannot be reused across connections.
2. **Connect Window**: `newSessionExpireTime = now + 2 minutes`. If connection isn't established within 2 minutes, the token self-destructs.
3. **Session Ceiling**: `expireTime = now + 30 minutes` prevents indefinite connection hijacking.
4. **Sliding-Window Rate Limiting**: Limit IP mint requests (e.g. max 6 sessions per 10 minutes per IP).
5. **Turnstile Bot Gating**: Validate Cloudflare Turnstile token when `TURNSTILE_SECRET_KEY` is configured.
6. **Emergency Kill-Switch**: Check `LIVE_VOICE_ENABLED !== "false"` to immediately toggle feature availability without redeploying.

```typescript
// app/api/live-token/route.ts
const now = Date.now();
const expireTime = new Date(now + 30 * 60 * 1000).toISOString();
const newSessionExpireTime = new Date(now + 2 * 60 * 1000).toISOString();

const res = await fetch("https://generativelanguage.googleapis.com/v1beta/auth_tokens", {
  method: "POST",
  headers: {
    "x-goog-api-key": process.env.GEMINI_API_KEY!,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    uses: 1,
    expireTime,
    newSessionExpireTime,
  }),
});

const data = await res.json();
return Response.json({
  token: data.name, // "auth_tokens/xxxx..."
  // Default to the newest Live model, overridable without a deploy.
  // Verified: gemini-4-live, gemini-3.8-live, gemini-2.5-flash-native-audio-latest.
  // gemini-3.1-flash-live-preview is legacy.
  model: process.env.LIVE_VOICE_MODEL || "models/gemini-4-live",
  voice: "Kore", // Voices: Puck, Charon, Kore, Fenrir, Aoede
  systemInstruction: getVoicePersonaPrompt(),
});
```

---

## 3. Client Audio Pipeline: High-Performance Capture

Gemini Multimodal Live API expects audio in **16kHz mono 16-bit linear PCM**. Standard browser microphones record at 44.1kHz or 48kHz.

### The AudioWorklet Pattern (Off-Main-Thread Resampling)
Never use `ScriptProcessorNode` — it runs on the main browser thread, causes audio glitches during DOM rendering, and is deprecated.

1. **AudioWorkletProcessor** runs in a dedicated audio thread:
   - Captures raw float32 samples from microphone.
   - Calculates downsample ratio: `ratio = sampleRate / 16000`.
   - Linear interpolation downsamples from native rate to 16,000 Hz.
   - Quantizes float32 (-1.0 to 1.0) into signed 16-bit integers (`Int16Array`).
   - Buffers into 512-sample (32ms) chunks and posts to main thread via `port.postMessage`.

```javascript
// public/worklets/pcm-processor.js
class AudioProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.buffer = new Int16Array(512);
    this.bufferIndex = 0;
  }

  process(inputs) {
    const input = inputs[0];
    if (!input || !input[0]) return true;

    const channelData = input[0];
    const downsampleRatio = sampleRate / 16000;

    for (let i = 0; i < channelData.length; i += downsampleRatio) {
      const sample = Math.max(-1, Math.min(1, channelData[Math.floor(i)]));
      this.buffer[this.bufferIndex++] = sample < 0 ? sample * 0x8000 : sample * 0x7fff;

      if (this.bufferIndex >= this.buffer.length) {
        this.port.postMessage(this.buffer.slice().buffer, [this.buffer.slice().buffer]);
        this.bufferIndex = 0;
      }
    }
    return true;
  }
}
registerProcessor("pcm-processor", AudioProcessor);
```

---

## 4. Noise, Echo and Turn-Taking (the part that breaks in real rooms)

Three separate failures looked like one bug ("it interrupts by itself because of noise"). Fix all three.

### 4.1 Never send `clientContent: { turnComplete: true }` with realtime audio
On 3.x Live models it **unconditionally interrupts generation**. A client-side "user paused, send turnComplete" timer cuts the assistant off mid-sentence and fires on noise. Delete it. Let the server decide turn ends.

### 4.2 Configure server VAD explicitly (the defaults are very sensitive)
Put this in `setup.realtimeInputConfig`:
```json
"realtimeInputConfig": {
  "automaticActivityDetection": {
    "disabled": false,
    "startOfSpeechSensitivity": "START_SENSITIVITY_LOW",
    "endOfSpeechSensitivity": "END_SENSITIVITY_LOW",
    "prefixPaddingMs": 120,
    "silenceDurationMs": 700
  }
}
```
LOW start sensitivity ignores clicks and hiss, LOW end sensitivity tolerates short pauses, 500-800 ms of silence ends a turn. Keep `inputAudioTranscription` and `outputAudioTranscription` enabled for history.

### 4.3 Send silence, never gaps
If the client drops frames while gated, the server's VAD sees a discontinuity and misbehaves. When a frame is gated, **send an all-zero frame of the same size** instead. Cache one base64 zero frame.

### 4.4 `MicGate`: adaptive noise floor + sustained-voice barge-in
Use `templates/mic-gate.ts` (pure class, unit-testable, no browser APIs). Per 32 ms frame it returns `{ frames, silent, voiced, level }`:
- **Noise floor** = 10th percentile of the last 64 frame levels (rises slowly, falls fast; clamped). A steady loud room is learned and ignored. (A tracker that only learns from already-quiet frames fails here: steady loud noise keeps the gate open.)
- **Idle:** gate opens after 2 speech frames above `min(0.22, max(0.07, floor*3))`, with a 6-frame pre-roll so the first syllable is not clipped, and a 16-frame hangover.
- **Assistant speaking:** echo and noise are blocked. Only **6 consecutive frames** above `max(0.30, floor*8)` open the gate (real barge-in). A cough or door slam (1-3 frames) cannot interrupt. Buffered loud frames are flushed when it opens.
- Call it as `gate.process(new Int16Array(e.data), audioPlayer.isSpeaking)` in the worklet message handler and send either silence or `res.frames`.
- Do **not** call a local `interrupt()` on a loud frame. Rely on the server's `serverContent.interrupted` event.

### 4.5 One session, no stale audio
- **Re-entrancy guard:** a `startingRef` so `startSession` runs once. Clicking "Live" while a call is connecting otherwise opens a second WebSocket and a **second voice**.
- **Release everything** (`releaseAudio()`: worklet, mic tracks, AudioContext) on `stop`, `ws.onerror`, `ws.onclose` and the catch block, and reset the guard.
- **Drop stale chunks:** the player keeps a `generation` counter bumped in `interrupt()`. `playChunk` captures it before its first `await` and discards the chunk if it changed. Otherwise in-flight chunks from a cancelled reply play over the next reply.

### 4.6 Clean voice UI
Collect transcripts into memory, do not render subtitle cards over the visualizer, and push the dialogue into the text chat and DB when the call ends.

---

## 5. Gapless 24kHz Audio Playback & Barge-In Interruption

Gemini streams audio chunks back as **24kHz signed 16-bit linear PCM**. Playing chunks naively causes audible clicks and gaps between packets.

### The `LiveAudioPlayer` Solution:
1. **Time-Aligned Cursor Scheduling**:
   Maintain a `nextStartTime` cursor in `AudioContext`. For each received audio chunk:
   ```typescript
   const startTime = Math.max(audioCtx.currentTime, this.nextStartTime);
   sourceNode.start(startTime);
   this.nextStartTime = startTime + audioBuffer.duration;
   ```
2. **Instant Interruption (Barge-In)**:
   When the user interrupts the assistant, Gemini automatically sends an interrupt message:
   ```json
   { "serverContent": { "interrupted": true } }
   ```
   The client **immediately stops all active source nodes** and resets `nextStartTime = audioCtx.currentTime`.

```typescript
// lib/voice/audio-player.ts (see templates/audio-player.ts for the generation counter)
public interrupt(): void {
  for (const node of this.activeSourceNodes) {
    try {
      node.stop();
      node.disconnect();
    } catch {}
  }
  this.activeSourceNodes = [];
  if (this.audioCtx) {
    this.nextStartTime = this.audioCtx.currentTime;
  }
}
```

---

## 6. Zero-Reload SPA Navigation, Agent HUD & Coordinated Timing

If the voice bot navigates the visitor to another page or section, the voice connection **must not drop**, and the transition must feel visually intentional and coordinated with the assistant's speech.

### Seamless Multi-Page Persistence:
1. Mount the voice agent in the Root Layout Shell (`components/ConditionalUI.tsx`), not inside route page components.
2. Mount the **Agent Navigation HUD** (`components/ui/AgentNavigationHUD.tsx`) in the Root Layout Shell. When navigation triggers, it displays a top neon scanning beam and a floating status capsule (`Otto AI · Navigating to Projects →`) for immediate visual confirmation.
3. **Arrival-Tense Phrasing (Preventing Delayed "I will navigate" Speech)**:
   In the voice persona prompt, instruct Gemini to speak in the arrival/present tense upon calling `navigate`:
   - Good: *"Here are Owais's latest projects!"* or *"Bringing you right to the Digital FTE services—check these out below!"*
   - Avoid: *"Yes, I will navigate you to this page"* (which sounds delayed because the page has already started moving).
4. **Coordinated Timing & Target Glow**:
   In `lib/client-navigation.ts`, dispatch the HUD event immediately, then apply a smooth 350ms delay before `scrollIntoView()` or `router.push()`. This synchronizes the smooth camera glide with the arrival of Gemini's first synthesized speech chunk, while applying a temporary glowing highlight ring (`.agent-target-highlight`) to the target section.
5. Because client-side routing changes only the page DOM without reloading the root layout shell, the active WebSocket connection, `AudioContext`, and `AudioWorklet` remain 100% active and speaking continuously across route transitions.

---

## 7. Session Resumption (`sessionResumption`)

Mobile connections and WiFi handoffs can cause brief packet drops. Gemini Live provides session resumption handles:

1. When receiving a resumption handle from the server:
   ```typescript
   if (data.sessionResumptionUpdate?.newHandle) {
     sessionResumptionHandleRef.current = data.sessionResumptionUpdate.newHandle;
   }
   ```
2. Upon reconnecting, supply the cached handle in the setup message:
   ```typescript
   sessionResumption: sessionResumptionHandleRef.current
     ? { handle: sessionResumptionHandleRef.current }
     : {}
   ```
   Handles remain valid for up to 2 hours, allowing the assistant to pick up the conversation context immediately.

---

## 8. One Voice, One Language, Correct Names (prompt rules)

- **Native-audio Live models cannot be language-pinned by a setting.** Pin it in the system prompt, or the voice drifts between English, Urdu, Hindi and Spanish and sounds like several people. Use: *"Speak ONLY English for the whole call, same voice, accent and pace from first word to last. If the caller speaks another language, understand it but answer in simple English; you may say once: I'll keep this call in English so it stays clear."* Tell the client up front this trades multilingual replies for a single consistent voice.
- **Noise rule in the prompt too:** treat static, typing, music, TV, distant voices and fragments as silence; if clearly addressed but unclear, ask once "Sorry, could you say that again?"; if interrupted, stop and never resume the old answer.
- **Pronunciation of names:** models mispronounce non-English names ("Owais Aabdullah", spelling it out). Add a "Saying names (CRITICAL)" block with a syllable respelling, stress and a never-say list, e.g. *Owais = "oo-WAYS" (short oo as in book, WAYS rhymes with ways, stress on WAYS); Abdullah = "ab-dul-LAH" (short a as in cup, stress on LAH); say the full name smoothly.* **Research the spelling and confirm it with the owner**; the owner's preference wins over a dictionary. The transcript cannot prove the audio, so listen on a real call.
- **Tool-first for visible actions:** the model will say "I've opened the form" **without calling the tool**. Rule: *call `open_lead_drawer` FIRST, in the same turn, then speak; never mention the form unless the tool was called this turn.* Backstop in the hook: keep a per-turn `leadOpenedThisTurnRef`; if the streaming assistant transcript matches /intake form|form on your screen|opened the form/ and the tool was not called, call it yourself. Reset the flag on `turnComplete`. Also make sure the tool handler switches the UI to the tab that shows the form.

---

## 9. Model Choice and Free-Tier Limits

Check `GET /v1beta/models` (filter `bidiGenerateContent`) for what the key can use, and the AI Studio rate-limit table for the plan. Tested with the production setup (VAD, transcription, tools):

| Model | Verdict |
| :--- | :--- |
| `gemini-4-live` | **Default.** Unlimited requests on free tier, first audio about 0.7 s, passes all scenarios below. |
| `gemini-3.8-live` | Same limits, passes the same tests. First fallback. Does not accept `thinkingLevel`. |
| `gemini-2.5-flash-native-audio-latest` | Works, 1M TPM, slower first audio (about 4 s in text tests). Second fallback. |
| `gemini-3.1-flash-live-preview` | Legacy. |
| `...-extended-thinking` | Extra thinking adds latency; not tested for voice. |
| Live 1 / Live Duplex 1 (5-20 requests per day), Flash TTS (about 10 per day) | Too limited for a public site. |
| Transcribe-Live / Live-Translate | Not needed (Live models already return `inputAudioTranscription`) or not conversational. |

Make the model an env var (`LIVE_VOICE_MODEL`). Each retry on a fallback costs one of the per-IP token mints, so prefer an env switch over automatic retry.

---

## 10. Test It Without a Microphone

Build a throwaway Node harness (outside the repo) that opens a **direct-key** v1beta WebSocket with the app's exact setup and the real prompt and tool declarations, then streams audio in real time (32 ms frames) through the compiled `MicGate`. Generate caller clips with a second model/voice (e.g. `gemini-4-live` voice Puck, 24 kHz PCM, resample to 16 kHz). Scenarios that must pass:

1. Noise only, raw and gated: no reply, no phantom transcription.
2. Speech over noise: transcript matches, expected tool fires (`navigate` on "show me projects").
3. Non-English caller: reply stays English, one voice, no non-Latin letters.
4. Cough (1-3 loud frames) while the assistant talks: 0 interruptions.
5. Sustained loud voice while it talks: at least 1 `interrupted`, audio stops.
6. "I want to hire him": `open_lead_drawer` is called.
7. Also run once through the real ephemeral-token path (mint via `auth_tokens`, connect to `...BidiGenerateContentConstrained?access_token=`), because it differs from the direct-key endpoint.

Caution: a caller clip phrased like an instruction ("wait, stop...") gets read back by the generator; phrase it as a question. Unit-test `MicGate` with synthetic levels (steady noise, loud room, spike, sustained voice, quiet speech) before any live test.

---

## 11. File Directory Reference

When integrating into a codebase, organize files as follows:

| Path | Purpose |
| :--- | :--- |
| `app/api/live-token/route.ts` | Server route handler minting short-lived session tokens with Turnstile gating |
| `hooks/useLiveVoice.ts` | React custom hook managing WebSocket, mic stream, MicGate, VAD setup, one-session guard, and tool execution |
| `lib/voice/mic-gate.ts` | Adaptive noise floor, speech gate, pre-roll/hangover, sustained-voice barge-in (pure, testable) |
| `lib/voice/audio-player.ts` | Gapless 24kHz PCM audio queue and barge-in flusher |
| `public/worklets/pcm-processor.js` | AudioWorklet downsampler (native -> 16kHz PCM16) |
| `components/ui/VoiceVisualizer.tsx` | Frequency waveform or circular audio pulse UI component |
| `lib/client-navigation.ts` | Client SPA cross-page navigation handler |
| `lib/agent-tools.ts` | Unified tool declarations shared across text and voice |
