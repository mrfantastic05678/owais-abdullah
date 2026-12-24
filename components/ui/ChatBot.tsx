"use client";

import { useState, useRef, useEffect, KeyboardEvent, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import { AnimatePresence, motion, useDragControls, useMotionValue } from "motion/react";
import {
  X,
  ArrowUp,
  AlertTriangle,
  Sparkles,
  Copy,
  Check,
  RotateCcw,
  Send,
  Loader2,
  Mail,
  ArrowLeft,
  Mic,
  MicOff,
  PhoneOff,
  FileText,
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useChat } from "@/hooks/useChat";
import { useLiveVoice } from "@/hooks/useLiveVoice";
import { handlePortfolioNavigation } from "@/lib/client-navigation";
import ReactMarkdown from "react-markdown";
import { OttoFace, type OttoMood } from "@/components/otto/OttoFace";
import type { ChatView, OttoSide } from "@/components/otto/OttoLauncher";

const STARTER_PROMPTS = [
  { label: "Start a project", prompt: "I would like to discuss a project with Owais. How can we get in touch?" },
  { label: "What is a Digital FTE?", prompt: "What is a Digital FTE and how does it operate?" },
  { label: "Your tech stack", prompt: "What tech stack and architecture do you use?" },
  { label: "How the spec process works", prompt: "How does the spec-driven development process work?" },
];

export interface ChatRequest {
  view: ChatView;
  id: number;
}

interface ChatBotProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  request: ChatRequest | null;
  side: OttoSide;
  onMoodChange: (mood: OttoMood | null) => void;
}

export default function ChatBot({
  open: isOpen,
  onOpenChange,
  request,
  side,
  onMoodChange,
}: ChatBotProps) {
  const router = useRouter();
  const pathname = usePathname();

  const [mode, setMode] = useState<"text" | "voice">("text");

  const handleToolExecutionRef = useRef<
    (name: string, args: Record<string, unknown>) => Promise<unknown> | unknown
  >(() => {});

  const {
    messages,
    input,
    setInput,
    handleSubmit,
    isLoading,
    clearChat,
    addMessages,
    syncSessionToDb,
  } = useChat({
    onExecuteTool: (name, args) => {
      if (handleToolExecutionRef.current) {
        return handleToolExecutionRef.current(name, args);
      }
    },
  });

  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLInputElement>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  // In-chat Lead Form Drawer state
  const [showLeadForm, setShowLeadForm] = useState(false);
  const [leadName, setLeadName] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
  const [leadWebsite, setLeadWebsite] = useState("");
  const [leadPhone, setLeadPhone] = useState("");
  const [leadMessage, setLeadMessage] = useState("");
  const [leadStatus, setLeadStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [leadError, setLeadError] = useState("");

  // Central Tool Executor for both Text Chat and Live Voice Agent
  const handleToolExecution = useCallback(
    async (name: string, args: Record<string, unknown>): Promise<Record<string, unknown>> => {
      if (name === "navigate" || name === "navigate_to_section") {
        const target = (args.target as string) || (args.section as string) || "projects";
        return handlePortfolioNavigation(target, pathname, router) as Record<string, unknown>;
      }

      if (name === "open_lead_drawer") {
        setShowLeadForm(true);
        setMode("text");
        return { status: "lead_drawer_opened" };
      }

      if (name === "submit_lead") {
        const nameVal = (args.name as string) || "";
        const emailVal = (args.email as string) || "";
        const msgVal = (args.message as string) || "";
        const serviceType = (args.serviceType as string) || "General Inquiry";

        try {
          await fetch("/api/contact", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name: nameVal,
              email: emailVal,
              subject: `[Agent Lead] ${serviceType}`,
              message: msgVal,
            }),
          });

          syncSessionToDb(
            messages,
            {
              name: nameVal,
              email: emailVal,
              message: msgVal,
              source: mode === "voice" ? "voice_agent_tool" : "chat_agent_tool",
            },
            mode
          );

          return { status: "lead_dispatched", name: nameVal };
        } catch (err) {
          return { status: "lead_dispatch_failed", error: String(err) };
        }
      }

      return { status: "unsupported_tool", name };
    },
    [pathname, router, messages, mode, syncSessionToDb]
  );

  handleToolExecutionRef.current = handleToolExecution;

  // Live Voice Hook
  const {
    status: voiceStatus,
    errorMessage: voiceError,
    isMuted: isVoiceMuted,
    assistantTranscript,
    volumeLevel,
    isUserSpeaking,
    startSession: startVoiceSession,
    stopSession: stopVoiceSession,
    toggleMute: toggleVoiceMute,
  } = useLiveVoice({
    onSessionEnd: (history) => {
      if (history.length > 0) {
        const mapped = history.map((h) => ({
          role: h.role,
          content: h.text,
        }));
        // Append voice conversation history into text chat stream and persist to DB
        addMessages(mapped);
        syncSessionToDb(mapped, undefined, "voice");
      }
    },
    onOpenLeadDrawer: () => {
      setShowLeadForm(true);
      setMode("text");
    },
    onExecuteTool: handleToolExecution,
  });

  // Otto's mouth follows the assistant's voice volume (motion value: no re-render per frame)
  const talk = useMotionValue(0);
  useEffect(() => {
    talk.set(voiceStatus === "speaking" ? Math.min(1, volumeLevel * 2.2) : 0);
  }, [voiceStatus, volumeLevel, talk]);

  const voiceLive =
    voiceStatus === "listening" ||
    voiceStatus === "speaking" ||
    voiceStatus === "connecting" ||
    voiceStatus === "requesting-mic";

  const voiceLabel: Record<string, string> = {
    idle: "Tap below to start talking",
    "requesting-mic": "Allow microphone access to talk",
    connecting: "Connecting to Otto…",
    listening: isUserSpeaking ? "Listening…" : "Go ahead, I'm listening",
    speaking: "Otto is speaking (just talk to interrupt)",
    ended: "Call ended",
    error: "Couldn't connect",
  };

  // Switch to Voice Mode
  const handleSwitchToVoice = () => {
    setShowLeadForm(false);
    setMode("voice");
    startVoiceSession();
  };

  // Switch to Text Mode
  const handleSwitchToText = () => {
    stopVoiceSession();
    setMode("text");
  };

  // Follow the conversation: the user's own message and the typing indicator
  // scroll to the bottom; a new answer scrolls to its FIRST line so long
  // replies read from the top instead of opening at their last paragraph.
  useEffect(() => {
    if (!isOpen || mode !== "text" || showLeadForm || messages.length <= 1) return;
    const last = messages[messages.length - 1];
    if (last?.role === "assistant" && !isLoading) {
      const el = scrollAreaRef.current?.querySelector<HTMLElement>(
        `[data-msg-index="${messages.length - 1}"]`
      );
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages.length, isLoading, isOpen, showLeadForm, mode]);

  // Apply view requests from the host (Otto, hero buttons, "open-chat" events)
  const lastRequest = useRef(0);
  useEffect(() => {
    if (!request || request.id === lastRequest.current) return;
    lastRequest.current = request.id;
    if (request.view === "voice") {
      setShowLeadForm(false);
      setMode("voice");
      startVoiceSession();
    } else if (request.view === "brief") {
      if (mode === "voice") stopVoiceSession();
      setMode("text");
      setShowLeadForm(true);
    } else {
      setShowLeadForm(false);
      setMode("text");
    }
    // Reset on cleanup so a remount (React StrictMode in dev, which also runs the
    // voice hook's unmount cleanup and ends the session) re-applies the request.
    return () => {
      lastRequest.current = 0;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request]);

  // Tell Otto how to look: thinking while answering, listening/speaking in voice
  useEffect(() => {
    if (!isOpen) return onMoodChange(null);
    if (mode === "voice") {
      onMoodChange(
        voiceStatus === "speaking"
          ? "speaking"
          : voiceStatus === "listening"
            ? "listening"
            : voiceStatus === "connecting" || voiceStatus === "requesting-mic"
              ? "thinking"
              : null
      );
    } else onMoodChange(isLoading ? "thinking" : null);
  }, [isOpen, mode, voiceStatus, isLoading, onMoodChange]);

  const closeChat = useCallback(() => {
    if (mode === "voice") stopVoiceSession();
    onOpenChange(false);
  }, [mode, stopVoiceSession, onOpenChange]);

  // Phone bottom sheet: drag the handle or header down to dismiss.
  const sheetDrag = useDragControls();
  const [isSheet, setIsSheet] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const sync = () => setIsSheet(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  const startSheetDrag = (e: React.PointerEvent) => {
    if (!isSheet) return;
    if ((e.target as HTMLElement).closest("button, input, textarea, a")) return;
    sheetDrag.start(e);
  };

  // Escape closes the window
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") closeChat();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, closeChat]);

  const handleChipClick = (prompt: string) => {
    if (prompt.includes("discuss a project")) {
      setShowLeadForm(true);
      return;
    }
    setInput(prompt);
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (input.trim() && !isLoading) {
        handleSubmit(e as unknown as React.FormEvent);
      }
    }
  };

  const handleCopy = (text: string, index: number) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    }
  };

  // Submit Lead directly to our /api/contact pipeline
  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadName.trim() || !leadEmail.trim() || !leadMessage.trim()) {
      setLeadError("Please fill out all fields.");
      return;
    }
    setLeadStatus("loading");
    setLeadError("");

    try {
      const formattedMessage = [
        leadMessage.trim(),
        leadWebsite.trim() ? `Website/Store: ${leadWebsite.trim()}` : "",
        leadPhone.trim() ? `WhatsApp/Phone: ${leadPhone.trim()}` : "",
      ]
        .filter(Boolean)
        .join("\n\n");

      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: leadName.trim(),
          email: leadEmail.trim(),
          subject: "Project Inquiry via Chat Widget",
          message: formattedMessage,
        }),
      });

      if (res.ok) {
        setLeadStatus("success");
        syncSessionToDb(
          messages,
          {
            name: leadName.trim(),
            email: leadEmail.trim(),
            website: leadWebsite.trim(),
            phone: leadPhone.trim(),
            message: leadMessage.trim(),
            source: "spec_form",
          },
          mode
        );
        setTimeout(() => {
          setShowLeadForm(false);
          setLeadStatus("idle");
          setLeadName("");
          setLeadEmail("");
          setLeadWebsite("");
          setLeadPhone("");
          setLeadMessage("");
        }, 2200);
      } else {
        const data = await res.json().catch(() => ({}));
        setLeadError(data.error || "Failed to submit. Please try again.");
        setLeadStatus("error");
      }
    } catch {
      setLeadError("Network error. Please try again.");
      setLeadStatus("error");
    }
  };

  return (
    <>

      {/* Main Chat/Voice Drawer Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="chatbot-window"
            role="dialog"
            aria-label="Chat with Otto"
            data-lenis-prevent="true"
            onWheel={(e) => e.stopPropagation()}
            className={`fixed inset-x-0 bottom-0 sm:bottom-[112px] sm:inset-x-auto z-[5000] w-full sm:w-[400px] font-sans overscroll-contain ${side === "left" ? "sm:left-5" : "sm:right-5"}`}
            style={{ transformOrigin: side === "left" ? "bottom left" : "bottom right" }}
            drag={isSheet ? "y" : false}
            dragControls={sheetDrag}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.7 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 110 || info.velocity.y > 600) closeChat();
            }}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
            <div
              data-lenis-prevent="true"
              onWheel={(e) => e.stopPropagation()}
              className="h-[80dvh] sm:h-[580px] max-h-[85dvh] sm:max-h-[calc(100dvh-220px)] flex flex-col rounded-t-[24px] sm:rounded-2xl border-t sm:border border-border bg-card shadow-2xl overflow-hidden font-sans overscroll-contain"
            >
              {/* Mobile Sheet Handle */}
              <div
                onPointerDown={startSheetDrag}
                className="w-full pt-3 pb-2 flex justify-center sm:hidden select-none bg-card/95 touch-none cursor-grab active:cursor-grabbing"
                aria-hidden
              >
                <div className="w-10 h-1.5 bg-slate-300 dark:bg-teal-900/60 rounded-full" />
              </div>
              {/* Hallmark-Crafted Header: Unified segmented control, restrained typography, zero button zoo */}
              <div
                onPointerDown={startSheetDrag}
                className="px-3.5 py-2.5 border-b border-border bg-card/95 backdrop-blur-sm flex items-center justify-between gap-2 shrink-0 select-none touch-pan-x sm:touch-auto"
              >
                {/* Brand & Identity */}
                <div className="flex items-center gap-2 shrink-0">
                  <div className="relative w-9 h-9 shrink-0">
                    <OttoFace
                      mood={mode === "voice" ? (voiceStatus === "speaking" ? "speaking" : "listening") : isLoading ? "thinking" : "happy"}
                      className="w-full h-full"
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-sm text-foreground tracking-tight leading-none font-sans">
                      Otto
                    </h3>
                    <div className="hidden sm:flex items-center gap-1.5 mt-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500/80" />
                      <span className="text-[11px] text-muted-foreground font-sans font-medium leading-none whitespace-nowrap">
                        {mode === "voice" ? "Live voice" : showLeadForm ? "Project brief" : "AI assistant"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Unified Navigation & Controls */}
                <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                  {/* Single Unified 3-Mode Segmented Control */}
                  <div className="flex items-center bg-muted rounded-lg p-0.5 border border-border">
                    <button
                      onClick={() => {
                        if (mode === "voice") stopVoiceSession();
                        setShowLeadForm(false);
                        setMode("text");
                      }}
                      title="Text Chat"
                      className={`h-9 px-2.5 text-[13px] sm:h-auto sm:px-2.5 sm:py-1 sm:text-[11px] rounded-md font-medium inline-flex items-center transition-all cursor-pointer ${
                        mode === "text" && !showLeadForm
                          ? "bg-background text-foreground font-semibold shadow-xs"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      Chat
                    </button>
                    <button
                      onClick={handleSwitchToVoice}
                      title="Live Voice"
                      className={`h-9 px-2.5 text-[13px] sm:h-auto sm:px-2.5 sm:py-1 sm:text-[11px] rounded-md font-medium flex items-center gap-1 transition-all cursor-pointer ${
                        mode === "voice"
                          ? "bg-accent text-accent-foreground font-semibold shadow-xs"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <Mic className="w-3.5 h-3.5 sm:w-2.5 sm:h-2.5" />
                      <span>Live</span>
                    </button>
                    <button
                      onClick={() => {
                        if (mode === "voice") stopVoiceSession();
                        setMode("text");
                        setShowLeadForm(true);
                      }}
                      title="Project Spec Intake"
                      className={`h-9 px-2.5 text-[13px] sm:h-auto sm:px-2.5 sm:py-1 sm:text-[11px] rounded-md font-medium flex items-center gap-1 transition-all cursor-pointer ${
                        showLeadForm
                          ? "bg-accent text-accent-foreground font-semibold shadow-xs"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <Mail className="w-3.5 h-3.5 sm:w-2.5 sm:h-2.5" />
                      <span>Spec</span>
                    </button>
                  </div>

                  {/* Subtle Hairline Divider */}
                  <div className="hidden sm:block w-px h-3.5 bg-slate-200 dark:bg-teal-900/60 mx-0.5" />

                  {/* Actions (Reset & Close) */}
                  <div className="flex items-center gap-0.5">
                    {mode === "text" && !showLeadForm && (
                      <button
                        onClick={clearChat}
                        title="Reset conversation"
                        aria-label="Reset conversation"
                        className="w-8 h-8 sm:w-6 sm:h-6 rounded-md flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                    )}

                    <button
                      onClick={closeChat}
                      title="Close"
                      aria-label="Close"
                      className="w-8 h-8 sm:w-6 sm:h-6 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Mode 1: Live Voice UI */}
              {mode === "voice" ? (
                <div className="flex-1 min-h-0 p-4 bg-card flex flex-col justify-between items-center text-center">
                  
                  {/* Otto as the voice: mood from call state, mouth from volume */}
                  <div className="my-auto flex flex-col items-center justify-center w-full">
                    <div className="relative w-44 h-44 grid place-items-center">
                      <motion.span
                        aria-hidden
                        className="absolute inset-4 rounded-full bg-accent/15 blur-2xl"
                        animate={{
                          scale: voiceStatus === "speaking" ? 1 + Math.min(volumeLevel, 0.6) : isUserSpeaking ? 1.12 : 1,
                          opacity: voiceLive ? 1 : 0.4,
                        }}
                        transition={{ type: "spring", stiffness: 200, damping: 18 }}
                      />
                      <OttoFace
                        mood={
                          voiceStatus === "speaking"
                            ? "speaking"
                            : voiceStatus === "listening"
                              ? "listening"
                              : voiceStatus === "connecting" || voiceStatus === "requesting-mic"
                                ? "thinking"
                                : voiceStatus === "error"
                                  ? "sleepy"
                                  : "idle"
                        }
                        talk={talk}
                        className="relative w-36 h-36"
                      />
                    </div>

                    <p className="mt-4 text-sm font-medium text-foreground" role="status" aria-live="polite">
                      {voiceLabel[voiceStatus] ?? ""}
                    </p>
                    {assistantTranscript && voiceStatus === "speaking" && (
                      <p className="mt-2 max-w-[30ch] text-[13px] leading-relaxed text-muted-foreground line-clamp-3">
                        {assistantTranscript}
                      </p>
                    )}

                    {voiceError && (
                      <p className="mt-3 text-xs text-destructive px-3 py-1.5 bg-destructive/10 rounded-lg border border-destructive/20">
                        {voiceError}
                      </p>
                    )}
                  </div>

                  {/* Bottom Voice Controls */}
                  <div className="w-full space-y-3 pt-2">
                    <div className="flex items-center justify-center gap-3">
                      {/* Mute Button */}
                      <button
                        onClick={toggleVoiceMute}
                        disabled={voiceStatus !== "listening" && voiceStatus !== "speaking"}
                        title={isVoiceMuted ? "Unmute microphone" : "Mute microphone"}
                        aria-label={isVoiceMuted ? "Unmute microphone" : "Mute microphone"}
                        className={`w-11 h-11 rounded-2xl flex items-center justify-center border transition-all cursor-pointer ${
                          isVoiceMuted
                            ? "bg-rose-500/10 border-rose-500/40 text-rose-500 hover:bg-rose-500/20"
                            : "bg-muted border-border text-foreground hover:bg-muted"
                        }`}
                      >
                        {isVoiceMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                      </button>

                      {/* Start / End call */}
                      {voiceLive ? (
                        <button
                          onClick={handleSwitchToText}
                          title="End the call and return to chat"
                          className="px-5 h-11 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-sm flex items-center gap-2 cursor-pointer transition-colors"
                        >
                          <PhoneOff className="w-4 h-4" />
                          <span>End call</span>
                        </button>
                      ) : (
                        <button
                          onClick={startVoiceSession}
                          title="Start a voice call with Otto"
                          className="px-5 h-11 rounded-2xl bg-accent hover:bg-accent-hover text-accent-foreground font-semibold text-sm flex items-center gap-2 cursor-pointer transition-colors"
                        >
                          <Mic className="w-4 h-4" />
                          <span>{voiceStatus === "idle" ? "Start talking" : "Talk again"}</span>
                        </button>
                      )}

                      {/* Open Spec Form */}
                      <button
                        onClick={() => {
                          stopVoiceSession();
                          setMode("text");
                          setShowLeadForm(true);
                        }}
                        title="Write a project brief instead"
                        aria-label="Write a project brief instead"
                        className="w-11 h-11 rounded-2xl flex items-center justify-center border bg-muted border-border text-foreground hover:bg-muted transition-all cursor-pointer"
                      >
                        <FileText className="w-4 h-4 text-accent-text" />
                      </button>
                    </div>

                    <p className="text-xs text-muted-foreground">
                      Speak naturally. You can interrupt Otto any time.
                    </p>
                  </div>
                </div>
              ) : showLeadForm ? (
                /* Mode 2: In-Chat Form View */
                <div
                  data-lenis-prevent="true"
                  onWheel={(e) => e.stopPropagation()}
                  className="flex-1 min-h-0 p-4 bg-muted/40 flex flex-col justify-between overflow-y-auto overscroll-contain"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                        <Mail className="w-3.5 h-3.5 text-accent-text" />
                        <span>Direct Spec Submission</span>
                      </div>
                      <button
                        onClick={() => setShowLeadForm(false)}
                        className="text-[11px] text-muted-foreground hover:text-foreground cursor-pointer"
                      >
                        Back to chat
                      </button>
                    </div>

                    <p className="text-[11px] text-muted-foreground leading-relaxed">
                      Leave your details and requirements. Your message is routed directly to Owais Abdullah&apos;s verified inbox.
                    </p>

                    <form onSubmit={handleLeadSubmit} className="space-y-2.5 pt-1">
                      <div>
                        <input
                          type="text"
                          required
                          placeholder="Your Name"
                          value={leadName}
                          onChange={(e) => setLeadName(e.target.value)}
                          className="w-full text-base sm:text-sm rounded-xl border border-border bg-card px-3 py-2 outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 font-sans"
                        />
                      </div>
                      <div>
                        <input
                          type="email"
                          required
                          placeholder="Work Email"
                          value={leadEmail}
                          onChange={(e) => setLeadEmail(e.target.value)}
                          className="w-full text-base sm:text-sm rounded-xl border border-border bg-card px-3 py-2 outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 font-sans"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder="Website / Store (opt)"
                          value={leadWebsite}
                          onChange={(e) => setLeadWebsite(e.target.value)}
                          className="w-full text-base sm:text-sm rounded-xl border border-border bg-card px-3 py-2 outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 font-sans"
                        />
                        <input
                          type="text"
                          placeholder="Phone / WhatsApp (opt)"
                          value={leadPhone}
                          onChange={(e) => setLeadPhone(e.target.value)}
                          className="w-full text-base sm:text-sm rounded-xl border border-border bg-card px-3 py-2 outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 font-sans"
                        />
                      </div>
                      <div>
                        <textarea
                          required
                          rows={3}
                          placeholder="Project spec, timeline, or requirements..."
                          value={leadMessage}
                          onChange={(e) => setLeadMessage(e.target.value)}
                          className="w-full text-base sm:text-sm rounded-xl border border-border bg-card px-3 py-2 outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 resize-none font-sans"
                        />
                      </div>

                      {leadError && (
                        <p className="text-[11px] text-red-500 font-sans">{leadError}</p>
                      )}

                      {leadStatus === "success" && (
                        <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-semibold flex items-center gap-2">
                          <Check className="w-4 h-4 shrink-0" />
                          <span>Message sent! Owais will review and reply shortly.</span>
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={leadStatus === "loading" || leadStatus === "success"}
                        className="group w-full py-2.5 rounded-xl font-bold text-xs bg-accent text-accent-foreground hover:bg-accent-hover shadow-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        {leadStatus === "loading" ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Sending...</span>
                          </>
                        ) : leadStatus === "success" ? (
                          <span>Message Sent!</span>
                        ) : (
                          <>
                            <Send className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                            <span>Send Message</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowLeadForm(false)}
                        className="w-full py-2 text-center text-xs font-semibold text-muted-foreground hover:text-accent-text transition-colors cursor-pointer flex items-center justify-center gap-1.5 rounded-xl hover:bg-teal-500/10"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Back to chat</span>
                      </button>
                    </form>
                  </div>

                  <div className="text-[11px] font-sans text-center text-muted-foreground pt-2 flex items-center justify-center gap-1">
                    <span>Powered by</span>
                    <a
                      href="https://octively.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-accent-text hover:underline"
                    >
                      Octively
                    </a>
                  </div>
                </div>
              ) : (
                /* Mode 3: Standard Text Messages Stream */
                <>
                  <ScrollArea
                    className="flex-1 min-h-0 px-3.5 py-3 font-sans overscroll-contain"
                    ref={scrollAreaRef}
                    data-lenis-prevent="true"
                    onWheel={(e) => e.stopPropagation()}
                  >
                    <div className="space-y-4 font-sans">
                      {messages.map((message, index) =>
                        message.role === "user" ? (
                          <div key={index} className="flex justify-end pt-0.5">
                            <div className="rounded-2xl rounded-br-md px-3.5 py-2.5 max-w-[82%] bg-accent text-accent-foreground shadow-xs font-sans">
                              <p className="text-[13.5px] leading-relaxed whitespace-pre-wrap break-words font-sans">
                                {message.content}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <div key={index} data-msg-index={index} className="space-y-1 text-left group pt-0.5 scroll-mt-3">
                            {message.content.includes("rate limit") && (
                              <div className="mb-1.5 flex items-center gap-1 text-amber-500 font-medium text-xs bg-amber-500/10 border border-amber-500/20 px-2 py-1 rounded-md w-fit">
                                <AlertTriangle className="h-3 w-3" />
                                <span>Rate Limited · Please try again soon</span>
                              </div>
                            )}

                            <div className="text-[13.5px] leading-relaxed text-foreground font-sans space-y-1.5 px-1 py-0.5">
                              <ReactMarkdown
                                components={{
                                  p: ({ children }) => (
                                    <p className="mb-1.5 last:mb-0 leading-relaxed font-sans text-foreground">
                                      {children}
                                    </p>
                                  ),
                                  strong: ({ children }) => (
                                    <strong className="font-bold text-foreground font-sans">
                                      {children}
                                    </strong>
                                  ),
                                  ul: ({ children }) => (
                                    <ul className="list-disc pl-3.5 mb-1.5 space-y-0.5 font-sans text-foreground">
                                      {children}
                                    </ul>
                                  ),
                                  ol: ({ children }) => (
                                    <ol className="list-decimal pl-3.5 mb-1.5 space-y-0.5 font-sans text-foreground">
                                      {children}
                                    </ol>
                                  ),
                                  li: ({ children }) => (
                                    <li className="leading-relaxed font-sans">{children}</li>
                                  ),
                                  code: ({ children }) => (
                                    <code className="px-1 py-0.5 rounded bg-muted font-mono text-[11px] text-accent-text border border-border">
                                      {children}
                                    </code>
                                  ),
                                  a: ({ href, children }) => (
                                    <a
                                      href={href}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-accent-text underline font-semibold hover:opacity-80 font-sans"
                                    >
                                      {children}
                                    </a>
                                  ),
                                }}
                              >
                                {message.content}
                              </ReactMarkdown>
                            </div>

                            {index > 0 && (
                            <div className="pl-1 pt-0.5 opacity-60 group-hover:opacity-100 transition-opacity">
                              <button
                                type="button"
                                onClick={() => handleCopy(message.content, index)}
                                className="inline-flex items-center gap-1 text-[11px] font-sans text-muted-foreground hover:text-accent-text transition-colors cursor-pointer"
                              >
                                {copiedIndex === index ? (
                                  <>
                                    <Check className="w-3 h-3 text-emerald-500" />
                                    <span className="text-emerald-500 font-bold">Copied</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3 h-3" />
                                    <span>Copy</span>
                                  </>
                                )}
                              </button>
                            </div>
                            )}
                          </div>
                        )
                      )}

                      {/* Typing indicator: Otto thinking, with a soft shimmer line */}
                      {isLoading && (
                        <div className="flex items-center gap-2.5 pt-1" role="status" aria-live="polite">
                          <OttoFace mood="thinking" className="w-7 h-7 shrink-0" />
                          <div className="flex flex-col gap-1.5">
                            <span className="text-xs text-muted-foreground">Otto is thinking…</span>
                            <span className="relative block h-1 w-28 overflow-hidden rounded-full bg-muted">
                              <span className="absolute inset-y-0 -left-1/2 w-1/2 rounded-full bg-accent/60 motion-safe:animate-[chat-shimmer_1.2s_ease-in-out_infinite]" />
                            </span>
                          </div>
                        </div>
                      )}

                      <div ref={messagesEndRef} />
                    </div>
                  </ScrollArea>

                  {/* Starter prompts: docked above the input so they sit where the user types */}
                  {messages.length <= 1 && !isLoading && (
                    <div className="px-3.5 pb-2.5 pt-1 shrink-0">
                      <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                        <Sparkles className="h-3 w-3 text-accent-text" aria-hidden="true" />
                        <span>Try asking</span>
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {STARTER_PROMPTS.map((item) => (
                          <button
                            key={item.label}
                            type="button"
                            onClick={() => handleChipClick(item.prompt)}
                            className="cursor-pointer rounded-full border border-border bg-muted px-3.5 py-2 text-left text-xs font-medium text-foreground transition-colors hover:border-accent/50 hover:bg-accent/10 hover:text-accent-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Input Form */}
                  <div className="p-2.5 border-t border-border bg-muted/40 shrink-0">
                    <form
                      onSubmit={handleSubmit}
                      className="flex items-center gap-1.5 bg-card border border-border rounded-xl px-3 py-1.5 focus-within:border-teal-500/60 focus-within:ring-1 focus-within:ring-teal-500/20 shadow-2xs transition-all"
                    >
                      <input
                        ref={textareaRef}
                        type="text"
                        placeholder="Ask about AI agents, architecture, or specs..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        className="flex-1 bg-transparent text-base sm:text-sm text-foreground placeholder:text-muted-foreground outline-none py-1.5 font-sans"
                      />

                      <button
                        type="submit"
                        disabled={isLoading || !input.trim()}
                        className="w-8 h-8 rounded-lg bg-accent hover:bg-accent-hover text-accent-foreground flex items-center justify-center shadow-2xs disabled:opacity-40 disabled:hover:bg-accent disabled:cursor-not-allowed transition-all cursor-pointer shrink-0"
                        aria-label="Send message"
                      >
                        <ArrowUp className="w-3.5 h-3.5 stroke-[2.5]" />
                      </button>
                    </form>

                    <p className="pt-1.5 text-center text-[11px] text-muted-foreground">
                      AI replies can be wrong. Chats are saved.{" "}
                      <a href="/privacy" className="underline hover:text-foreground">
                        Privacy
                      </a>
                    </p>
                    <div className="text-[11px] font-sans text-center text-muted-foreground pt-1 flex items-center justify-center gap-1">
                      <span>Powered by</span>
                      <a
                        href="https://octively.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-bold text-accent-text hover:underline"
                      >
                        Octively
                      </a>
                    </div>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
