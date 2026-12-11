"use client";

import { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { OttoLauncher, type ChatView, type OttoSide } from "./OttoLauncher";
import type { OttoMood } from "./OttoFace";
import type { ChatRequest } from "@/components/ui/ChatBot";

// The chat (markdown, voice, forms) loads only once someone shows intent.
const ChatBot = dynamic(() => import("@/components/ui/ChatBot"), { ssr: false });

/**
 * Owns the assistant's open state. Otto is always present; the chat window is
 * downloaded on hover/focus/idle and mounted on first open. Legacy
 * "open-chat" / "open-chat-voice" window events still work.
 */
export function ChatHost() {
  const [open, setOpen] = useState(false);
  const [wanted, setWanted] = useState(false);
  const [side, setSide] = useState<OttoSide>("right");
  const [chatMood, setChatMood] = useState<OttoMood | null>(null);
  const [request, setRequest] = useState<ChatRequest | null>(null);

  const preload = useCallback(() => {
    void import("@/components/ui/ChatBot");
  }, []);

  const activate = useCallback((view: ChatView = "text") => {
    setWanted(true);
    setRequest({ view, id: Date.now() });
    setOpen(true);
  }, []);

  const close = useCallback(() => setOpen(false), []);
  const onMoodChange = useCallback((m: OttoMood | null) => setChatMood(m), []);

  useEffect(() => {
    const openText = () => activate("text");
    const openVoice = () => activate("voice");
    window.addEventListener("open-chat", openText);
    window.addEventListener("open-chat-voice", openVoice);

    // Warm the chat chunk when the browser is idle, so first open is instant.
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const idle = w.requestIdleCallback
      ? w.requestIdleCallback(preload, { timeout: 8000 })
      : window.setTimeout(preload, 6000);

    return () => {
      window.removeEventListener("open-chat", openText);
      window.removeEventListener("open-chat-voice", openVoice);
      if (w.cancelIdleCallback) w.cancelIdleCallback(idle);
      else clearTimeout(idle);
    };
  }, [activate, preload]);

  return (
    <>
      <OttoLauncher
        open={open}
        chatMood={open ? chatMood : null}
        onActivate={activate}
        onClose={close}
        onSideChange={setSide}
        onIntent={preload}
      />
      {wanted && (
        <ChatBot
          open={open}
          onOpenChange={setOpen}
          request={request}
          side={side}
          onMoodChange={onMoodChange}
        />
      )}
    </>
  );
}
