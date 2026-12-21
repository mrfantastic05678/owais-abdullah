// @ts-nocheck: template. Imports use the project "@/" alias, which resolves once copied into the app.
"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { LiveAudioPlayer } from "@/lib/voice/audio-player";
import { MicGate } from "@/lib/voice/mic-gate";

export type LiveVoiceStatus =
  | "idle"
  | "requesting-mic"
  | "connecting"
  | "listening"
  | "speaking"
  | "ended"
  | "error";

export interface LiveVoiceHookOptions {
  onSessionEnd?: (transcriptHistory: Array<{ role: "user" | "assistant"; text: string }>) => void;
  onOpenLeadDrawer?: () => void;
  onExecuteTool?: (name: string, args: Record<string, unknown>) => Promise<Record<string, unknown>> | Record<string, unknown>;
}

import { AGENT_FUNCTION_DECLARATIONS } from "@/lib/agent-tools";
import { getVoicePersonaPrompt } from "@/lib/canonical-context";

export function useLiveVoice(options: LiveVoiceHookOptions = {}) {
  const [status, setStatus] = useState<LiveVoiceStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [userTranscript, setUserTranscript] = useState("");
  const [assistantTranscript, setAssistantTranscript] = useState("");
  const [transcriptHistory, setTranscriptHistory] = useState<Array<{ role: "user" | "assistant"; text: string }>>([]);
  const [volumeLevel, setVolumeLevel] = useState(0);
  const [isUserSpeaking, setIsUserSpeaking] = useState(false);

  const currentUserTranscriptRef = useRef("");
  const currentAssistantTranscriptRef = useRef("");
  const transcriptHistoryRef = useRef<Array<{ role: "user" | "assistant"; text: string }>>([]);
  // The mic gate decides whether Gemini hears the caller or digital silence.
  const gateRef = useRef<MicGate>(new MicGate());
  const wasVoicedRef = useRef(false);
  // True from the moment a call starts until it ends or fails: one call at a time.
  const startingRef = useRef(false);

  const wsRef = useRef<WebSocket | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const workletNodeRef = useRef<AudioWorkletNode | null>(null);
  const audioPlayerRef = useRef<LiveAudioPlayer | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const userVolumeRef = useRef(0);
  const sessionResumptionHandleRef = useRef<string | null>(null);

  const optionsRef = useRef(options);
  optionsRef.current = options;

  // Helper: Convert ArrayBuffer to Base64
  const arrayBufferToBase64 = (buffer: ArrayBuffer): string => {
    let binary = "";
    const bytes = new Uint8Array(buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
  };

  // Release the mic, the audio contexts, the player and the socket (no UI state changes).
  const releaseAudio = useCallback(() => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }

    if (workletNodeRef.current) {
      workletNodeRef.current.port.onmessage = null;
      workletNodeRef.current.disconnect();
      workletNodeRef.current = null;
    }

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }

    if (audioContextRef.current && audioContextRef.current.state !== "closed") {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }

    if (audioPlayerRef.current) {
      audioPlayerRef.current.close();
      audioPlayerRef.current = null;
    }

    if (wsRef.current) {
      const ws = wsRef.current;
      wsRef.current = null;
      ws.onmessage = null;
      ws.onerror = null;
      ws.onclose = null;
      try {
        ws.close(1000, "User ended voice session");
      } catch {
        // Ignore close error
      }
    }
  }, []);

  // Stop session and release audio hardware
  const stopSession = useCallback(() => {
    releaseAudio();
    startingRef.current = false;

    // Flush any pending uncommitted speech
    const pendingUser = currentUserTranscriptRef.current.trim();
    const pendingAssistant = currentAssistantTranscriptRef.current.trim();
    const finalHistory = [...transcriptHistoryRef.current];
    if (pendingUser) {
      finalHistory.push({ role: "user", text: pendingUser });
    }
    if (pendingAssistant) {
      finalHistory.push({ role: "assistant", text: pendingAssistant });
    }

    currentUserTranscriptRef.current = "";
    currentAssistantTranscriptRef.current = "";
    transcriptHistoryRef.current = [];
    gateRef.current.reset();
    wasVoicedRef.current = false;

    setStatus("ended");
    setVolumeLevel(0);
    setIsUserSpeaking(false);
    userVolumeRef.current = 0;
    setAssistantTranscript("");
    setUserTranscript("");

    if (optionsRef.current.onSessionEnd && finalHistory.length > 0) {
      optionsRef.current.onSessionEnd(finalHistory);
    }
  }, []);

  // The assistant sometimes says it opened the form without calling the tool.
  // Track the call per turn so we can open it ourselves when the speech claims it.
  const leadOpenedThisTurnRef = useRef(false);

  // Client Tool Execution (Agent capabilities)
  const executeClientTool = useCallback((name: string, args: Record<string, unknown>) => {
    if (name === "navigate_to_section") {
      const section = (args.section as string) || "work";
      const elem = document.getElementById(section) || document.querySelector(`[data-section="${section}"]`);
      if (elem) {
        elem.scrollIntoView({ behavior: "smooth" });
      }
      return { status: "navigated", section };
    }

    if (name === "open_lead_drawer") {
      leadOpenedThisTurnRef.current = true;
      if (optionsRef.current.onOpenLeadDrawer) {
        optionsRef.current.onOpenLeadDrawer();
      }
      return { status: "lead_drawer_opened" };
    }

    return { status: "unsupported_tool" };
  }, []);

  // Start Voice Session
  const startSession = useCallback(async () => {
    // One call at a time. A second session would play a second voice over the first.
    if (startingRef.current) return;
    startingRef.current = true;

    try {
      setErrorMessage(null);
      setStatus("requesting-mic");
      currentUserTranscriptRef.current = "";
      currentAssistantTranscriptRef.current = "";
      transcriptHistoryRef.current = [];
      gateRef.current.reset();
      wasVoicedRef.current = false;

      // 1. Initialize Player and resume audio pipeline
      const player = new LiveAudioPlayer(24000);
      await player.ensureAudioContext();
      audioPlayerRef.current = player;

      // 2. Request user microphone
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          sampleRate: { ideal: 16000 },
        },
      });
      mediaStreamRef.current = stream;

      // 3. Request short-lived ephemeral token from Next.js backend
      setStatus("connecting");
      const tokenRes = await fetch("/api/live-token", { method: "POST" });
      if (!tokenRes.ok) {
        const errorData = await tokenRes.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to initialize voice session.");
      }

      const { token, model, systemInstruction: remoteInstruction } = await tokenRes.json();
      if (!token) throw new Error("No authorization token received.");

      // 4. Connect to Live WebSocket directly from browser
      const wsUrl = `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContentConstrained?access_token=${encodeURIComponent(
        token
      )}`;

      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = async () => {
        // Send initial Session Setup configuration with native transcription enabled
        const setupMessage: Record<string, unknown> = {
          setup: {
            model: model || "models/gemini-4-live",
            generationConfig: {
              responseModalities: ["AUDIO"],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: {
                    voiceName: "Kore",
                  },
                },
              },
            },
            // Server-side voice activity detection, tuned for a noisy room:
            // LOW start sensitivity ignores clicks and hiss, LOW end sensitivity
            // tolerates short pauses, and 700 ms of silence ends the turn.
            // (Do not also send clientContent.turnComplete: on this model it
            // unconditionally interrupts the reply that is being generated.)
            realtimeInputConfig: {
              automaticActivityDetection: {
                disabled: false,
                startOfSpeechSensitivity: "START_SENSITIVITY_LOW",
                endOfSpeechSensitivity: "END_SENSITIVITY_LOW",
                prefixPaddingMs: 120,
                silenceDurationMs: 700,
              },
            },
            inputAudioTranscription: {},
            outputAudioTranscription: {},
            systemInstruction: {
              parts: [{ text: remoteInstruction || getVoicePersonaPrompt() }],
            },
            tools: [
              {
                functionDeclarations: AGENT_FUNCTION_DECLARATIONS,
              },
            ],
            sessionResumption: sessionResumptionHandleRef.current
              ? { handle: sessionResumptionHandleRef.current }
              : {},
          },
        };

        ws.send(JSON.stringify(setupMessage));

        // 5. Initialize AudioWorklet for 16kHz mono streaming
        const AudioContextClass =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const micAudioCtx = new AudioContextClass();
        audioContextRef.current = micAudioCtx;

        await micAudioCtx.audioWorklet.addModule("/worklets/pcm-processor.js");

        const micSource = micAudioCtx.createMediaStreamSource(stream);
        const workletNode = new AudioWorkletNode(micAudioCtx, "pcm-processor");
        workletNodeRef.current = workletNode;

        const gate = gateRef.current;
        let silentB64 = "";
        const sendAudio = (b64: string) => {
          ws.send(
            JSON.stringify({
              realtimeInput: { audio: { mimeType: "audio/pcm;rate=16000", data: b64 } },
            })
          );
        };

        workletNode.port.onmessage = (e) => {
          if (ws.readyState !== WebSocket.OPEN) return;

          const frame = new Int16Array(e.data as ArrayBuffer);
          const result = gate.process(frame, audioPlayerRef.current?.isSpeaking ?? false);

          userVolumeRef.current = result.level;
          if (result.voiced !== wasVoicedRef.current) {
            wasVoicedRef.current = result.voiced;
            setIsUserSpeaking(result.voiced);
          }

          // Always keep the stream continuous. Noise, echo and the gap before the
          // caller speaks go out as digital silence, never as missing frames.
          if (result.silent) {
            if (!silentB64) silentB64 = arrayBufferToBase64(new Int16Array(frame.length).buffer);
            sendAudio(silentB64);
          } else {
            for (const f of result.frames) sendAudio(arrayBufferToBase64(f.buffer as ArrayBuffer));
          }
        };

        micSource.connect(workletNode);
        setStatus("listening");

        // 7. Start UI audio animation loop reacting to BOTH user and assistant speech
        const freqData = new Uint8Array(32);
        let currentSmoothed = 0;

        const updateWaveform = () => {
          let targetVol = 0;

          if (audioPlayerRef.current && audioPlayerRef.current.isSpeaking) {
            audioPlayerRef.current.getFrequencyData(freqData);
            let sum = 0;
            for (let i = 0; i < freqData.length; i++) {
              sum += freqData[i];
            }
            targetVol = sum / (freqData.length * 255);
          } else {
            // When assistant isn't speaking, react to user mic input
            targetVol = userVolumeRef.current;
          }

          // Smooth interpolation for fluid organic feel
          currentSmoothed += (targetVol - currentSmoothed) * 0.28;
          setVolumeLevel(currentSmoothed);

          animFrameRef.current = requestAnimationFrame(updateWaveform);
        };
        updateWaveform();
      };

      // Robust message parsing supporting both string and Blob types
      ws.onmessage = async (event) => {
        try {
          let rawText = "";
          if (typeof event.data === "string") {
            rawText = event.data;
          } else if (event.data instanceof Blob) {
            rawText = await event.data.text();
          } else if (event.data instanceof ArrayBuffer) {
            rawText = new TextDecoder().decode(event.data);
          }

          if (!rawText) return;
          const data = JSON.parse(rawText);

          // Handle Barge-in (interrupted)
          if (data.serverContent?.interrupted) {
            if (audioPlayerRef.current) {
              audioPlayerRef.current.interrupt();
            }
            setStatus("listening");
            return;
          }

          // 1. Capture user spoken transcript from native inputAudioTranscription
          if (data.serverContent?.inputTranscription?.text) {
            const userChunk = data.serverContent.inputTranscription.text;
            currentUserTranscriptRef.current += userChunk;
            setUserTranscript((prev) => prev + userChunk);
          }

          // 2. Capture assistant spoken transcript from native outputAudioTranscription
          if (data.serverContent?.outputTranscription?.text) {
            const assistantChunk = data.serverContent.outputTranscription.text;
            currentAssistantTranscriptRef.current += assistantChunk;
            if (
              !leadOpenedThisTurnRef.current &&
              /\b(intake form|project form|(the |a )?form (is |right )?(open|on your screen)|opened (the |a )?(project )?(intake )?form|fill (in|out) the form)\b/i.test(
                currentAssistantTranscriptRef.current
              )
            ) {
              executeClientTool("open_lead_drawer", {});
            }
            setAssistantTranscript((prev) => prev + assistantChunk);
          }

          // 3. Handle incoming 24kHz audio playback & fallback caption parts
          if (data.serverContent?.modelTurn?.parts) {
            for (const part of data.serverContent.modelTurn.parts) {
              if (part.inlineData?.data && audioPlayerRef.current) {
                audioPlayerRef.current.playChunk(part.inlineData.data);
                setStatus("speaking");
              }

              // Text caption fallback
              if (part.text && !currentAssistantTranscriptRef.current.includes(part.text)) {
                currentAssistantTranscriptRef.current += part.text;
                setAssistantTranscript((prev) => prev + part.text);
              }
            }
          }

          // 4. Handle turn complete: commit dialogue turn to session history
          if (data.serverContent?.turnComplete) {
            setStatus("listening");
            const userSpeech = currentUserTranscriptRef.current.trim();
            const assistantSpeech = currentAssistantTranscriptRef.current.trim();

            if (userSpeech) {
              transcriptHistoryRef.current.push({ role: "user", text: userSpeech });
            }
            if (assistantSpeech) {
              transcriptHistoryRef.current.push({ role: "assistant", text: assistantSpeech });
            }

            leadOpenedThisTurnRef.current = false;
            currentUserTranscriptRef.current = "";
            currentAssistantTranscriptRef.current = "";
            setTranscriptHistory([...transcriptHistoryRef.current]);
            setAssistantTranscript("");
            setUserTranscript("");
          }

          // 5. Handle session resumption update
          if (data.sessionResumptionUpdate?.newHandle) {
            sessionResumptionHandleRef.current = data.sessionResumptionUpdate.newHandle;
          }

          // 6. Handle tool calls
          if (data.toolCall?.functionCalls) {
            const functionResponses = [];
            for (const fc of data.toolCall.functionCalls) {
              let output: Record<string, unknown> = { status: "completed" };
              if (optionsRef.current.onExecuteTool) {
                try {
                  output = (await optionsRef.current.onExecuteTool(
                    fc.name,
                    fc.args || {}
                  )) as Record<string, unknown>;
                } catch (toolErr) {
                  output = { status: "error", error: String(toolErr) };
                }
              } else {
                output = executeClientTool(fc.name, fc.args || {});
              }

              functionResponses.push({
                response: { output },
                id: fc.id,
              });
            }

            // Return tool response back to Gemini Live
            if (ws.readyState === WebSocket.OPEN) {
              ws.send(
                JSON.stringify({
                  toolResponse: {
                    functionResponses,
                  },
                })
              );
            }
          }
        } catch (err) {
          console.error("[useLiveVoice] Error parsing message:", err);
        }
      };

      ws.onerror = (e) => {
        console.error("[useLiveVoice] WebSocket connection issue:", e);
        releaseAudio();
        startingRef.current = false;
        setErrorMessage("Live voice connection encountered an issue.");
        setStatus("error");
      };

      ws.onclose = (event) => {
        // Only reached when the SERVER ended the socket (our own stop detaches this handler).
        releaseAudio();
        startingRef.current = false;
        if (event.code !== 1000) {
          console.warn("[useLiveVoice] WebSocket closed:", event.code, event.reason);
          setErrorMessage("Voice session disconnected.");
          setStatus("error");
        } else {
          setStatus("ended");
        }
      };
    } catch (err: unknown) {
      console.error("[useLiveVoice] Initialization failed:", err);
      releaseAudio();
      startingRef.current = false;
      const message = err instanceof Error ? err.message : "Could not connect to microphone or voice service.";
      setErrorMessage(message);
      setStatus("error");
    }
  }, [executeClientTool, releaseAudio]);

  // Toggle mic mute
  const toggleMute = useCallback(() => {
    if (mediaStreamRef.current) {
      const audioTrack = mediaStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMuted(!audioTrack.enabled);
      }
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopSession();
    };
  }, [stopSession]);

  return {
    status,
    errorMessage,
    isMuted,
    userTranscript,
    assistantTranscript,
    transcriptHistory,
    volumeLevel,
    isUserSpeaking,
    startSession,
    stopSession,
    toggleMute,
  };
}
