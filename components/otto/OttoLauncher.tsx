"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { Mic, X } from "lucide-react";
import { canShowNotice, holdNotice, releaseNotice } from "@/lib/notice-slot";
import { OttoFace, type OttoMood } from "./OttoFace";

export type OttoSide = "left" | "right";
export type ChatView = "text" | "voice" | "brief";

interface OttoLauncherProps {
  open: boolean;
  /** Mood pushed from the chat (thinking, speaking…); null lets Otto be himself. */
  chatMood: OttoMood | null;
  onActivate: (view?: ChatView) => void;
  onClose: () => void;
  onSideChange: (side: OttoSide) => void;
  onIntent: () => void;
}

const MARGIN = 20;
const TOP_SAFE = 96; // keep clear of the sticky header
const STORAGE_KEY = "otto-position";
const IDLE_MS = 25_000;

type Bubble = "greet" | "nudge" | null;

function sizeFor(width: number) {
  return width < 640 ? 52 : 72;
}

export function OttoLauncher({
  open,
  chatMood,
  onActivate,
  onClose,
  onSideChange,
  onIntent,
}: OttoLauncherProps) {
  const reduce = useReducedMotion();
  const [ready, setReady] = useState(false);
  const [viewport, setViewport] = useState({ w: 0, h: 0 });
  const [side, setSide] = useState<OttoSide>("right");
  const [hovered, setHovered] = useState(false);
  const [sleepy, setSleepy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [wave, setWave] = useState(false);
  const [bubble, setBubble] = useState<Bubble>(null);
  const [tucked, setTucked] = useState(false);

  const size = sizeFor(viewport.w);
  const isMobile = viewport.w > 0 && viewport.w < 640;

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const dragMoved = useRef(false);

  // Gaze: raw targets smoothed by springs, no React renders on pointer move.
  const lookXRaw = useMotionValue(0);
  const lookYRaw = useMotionValue(0);
  const lookX = useSpring(lookXRaw, { stiffness: 180, damping: 18 });
  const lookY = useSpring(lookYRaw, { stiffness: 180, damping: 18 });

  // Lean into fast scrolling.
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const leanRaw = useTransform(scrollVelocity, [-3000, 0, 3000], [-12, 0, 12], {
    clamp: true,
  });
  const lean = useSpring(leanRaw, { stiffness: 140, damping: 16 });

  // Phones: Otto sits on top of the text, so he slides half behind the screen
  // edge while the visitor reads down and steps out again when they scroll up.
  const turnY = useRef(0);
  useMotionValueEvent(scrollY, "change", (now) => {
    if (!isMobile) return;
    const travelled = now - turnY.current;
    if (now < 120) setTucked(false);
    else if (travelled > 24) setTucked(true);
    else if (travelled < -24) setTucked(false);
    else return;
    turnY.current = now;
  });

  // Otto is anchored to the BOTTOM of the screen (CSS bottom) and y is how far
  // he has been lifted above his corner (0 = corner, negative = up). Anchoring
  // to the top with an absolute y made him slide whenever a phone's address bar
  // collapsed and changed the viewport height while scrolling.
  const liftRange = useCallback(
    (h: number, s: number) => Math.max(0, h - s - MARGIN - TOP_SAFE),
    []
  );
  const sideX = useCallback(
    (which: OttoSide, w: number, s: number) =>
      which === "left" ? MARGIN : w - s - MARGIN,
    []
  );

  // Mount: restore position, then reveal.
  useEffect(() => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const s = sizeFor(w);
    let savedSide: OttoSide = "right";
    let ratio = 1;
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null") as {
        side?: OttoSide;
        yRatio?: number;
      } | null;
      if (saved?.side === "left" || saved?.side === "right") savedSide = saved.side;
      if (typeof saved?.yRatio === "number") ratio = Math.min(1, Math.max(0, saved.yRatio));
    } catch {
      /* ignore corrupt storage */
    }
    x.set(sideX(savedSide, w, s));
    y.set(-(1 - ratio) * liftRange(h, s));
    setSide(savedSide);
    onSideChange(savedSide);
    setViewport({ w, h });

    const reveal = setTimeout(() => setReady(true), 900);
    return () => clearTimeout(reveal);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep Otto on screen when the window changes size.
  useEffect(() => {
    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const s = sizeFor(w);
      // Ignore the small height changes of a mobile address bar: no re-render
      // and no movement while the visitor scrolls.
      setViewport((v) => (v.w === w && Math.abs(v.h - h) < 120 ? v : { w, h }));
      x.set(sideX(side, w, s));
      y.set(Math.min(0, Math.max(y.get(), -liftRange(h, s))));
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [side, sideX, liftRange, x, y]);

  // Opening the chat: glide back to the corner under the window.
  useEffect(() => {
    if (!open || viewport.w === 0) return;
    const opts = reduce
      ? { duration: 0 }
      : { type: "spring" as const, stiffness: 320, damping: 30 };
    animate(y, 0, opts);
    animate(x, sideX(side, viewport.w, size), opts);
  }, [open, viewport, size, side, reduce, sideX, x, y]);

  // Eyes follow the pointer; any activity wakes Otto up.
  useEffect(() => {
    let idleTimer = setTimeout(() => setSleepy(true), IDLE_MS);
    const wake = () => {
      setSleepy(false);
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => setSleepy(true), IDLE_MS);
    };
    const onPointer = (e: PointerEvent) => {
      const cx = x.get() + size / 2;
      const cy = window.innerHeight - MARGIN - size + y.get() + size / 2;
      lookXRaw.set(Math.max(-1, Math.min(1, (e.clientX - cx) / 320)));
      lookYRaw.set(Math.max(-1, Math.min(1, (e.clientY - cy) / 320)));
      wake();
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("keydown", wake);
    return () => {
      clearTimeout(idleTimer);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("keydown", wake);
    };
  }, [size, x, y, lookXRaw, lookYRaw]);

  // Greeting once per session, then a single contextual nudge.
  useEffect(() => {
    if (!ready || open) return;
    const timers: ReturnType<typeof setTimeout>[] = [];

    if (!sessionStorage.getItem("otto-greeted")) {
      sessionStorage.setItem("otto-greeted", "1");
      timers.push(
        setTimeout(() => {
          setWave(true);
          if (canShowNotice("otto")) setBubble("greet");
        }, 600),
        setTimeout(() => setWave(false), 2400),
        setTimeout(() => setBubble((b) => (b === "greet" ? null : b)), 7000)
      );
    }

    if (sessionStorage.getItem("otto-nudged")) {
      return () => timers.forEach(clearTimeout);
    }
    const nudge = () => {
      if (sessionStorage.getItem("otto-nudged") || !canShowNotice("otto")) return;
      sessionStorage.setItem("otto-nudged", "1");
      setBubble("nudge");
      setWave(true);
      setTimeout(() => setWave(false), 1800);
    };
    let pending = false;
    const onScroll = () => {
      if (pending) return;
      pending = true;
      requestAnimationFrame(() => {
        pending = false;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        if (max > 0 && window.scrollY / max > 0.35) nudge();
      });
    };
    timers.push(setTimeout(nudge, 20_000));
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener("scroll", onScroll);
    };
  }, [ready, open]);

  useEffect(() => {
    if (open) setBubble(null);
  }, [open]);

  useEffect(() => {
    if (!bubble) return;
    holdNotice("otto");
    return () => releaseNotice("otto");
  }, [bubble]);

  const handleDragEnd = () => {
    setDragging(false);
    const w = viewport.w;
    const h = viewport.h;
    const center = x.get() + size / 2;
    const next: OttoSide = center < w / 2 ? "left" : "right";
    const range = liftRange(h, size);
    const targetY = Math.min(0, Math.max(y.get(), -range));
    const spring = { type: "spring" as const, stiffness: 420, damping: 32 };
    animate(x, sideX(next, w, size), spring);
    animate(y, targetY, spring);
    setSide(next);
    onSideChange(next);
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ side: next, yRatio: range > 0 ? 1 + targetY / range : 1 })
      );
    } catch {
      /* storage unavailable */
    }
  };

  const handleClick = () => {
    if (dragMoved.current) {
      dragMoved.current = false;
      return;
    }
    setBubble(null);
    if (open) onClose();
    else onActivate("text");
  };

  const mood: OttoMood =
    chatMood ??
    (dragging || hovered || bubble ? "happy" : sleepy && !open ? "sleepy" : "idle");

  const hidden = !ready || (open && isMobile);
  const peeking = tucked && isMobile && !open && !bubble && !dragging;
  const peekX = (side === "right" ? 1 : -1) * (MARGIN + size * 0.45);

  return (
    <motion.div
      className="fixed bottom-5 left-0 z-[5001] print:hidden"
      style={{ x, y, width: size, height: size, visibility: viewport.w ? "visible" : "hidden" }}
      drag={!open}
      dragMomentum={false}
      dragElastic={0.12}
      dragConstraints={{
        left: MARGIN,
        right: Math.max(MARGIN, viewport.w - size - MARGIN),
        top: -liftRange(viewport.h, size),
        bottom: 0,
      }}
      onDragStart={() => {
        dragMoved.current = true;
        setDragging(true);
        setBubble(null);
      }}
      onDragEnd={handleDragEnd}
    >
      {/* Speech bubble */}
      <AnimatePresence>
        {bubble && !hidden && (
          <motion.div
            key={bubble}
            role="status"
            className={`absolute bottom-full mb-3 w-[min(300px,calc(100vw-40px))] rounded-[14px] border border-border bg-card p-3.5 text-card-foreground shadow-chat ${
              side === "right" ? "right-0 origin-bottom-right" : "left-0 origin-bottom-left"
            }`}
            initial={{ opacity: 0, scale: 0.9, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 4 }}
            transition={{ type: "spring", stiffness: 420, damping: 28 }}
          >
            <button
              type="button"
              onClick={() => setBubble(null)}
              aria-label="Dismiss"
              className="absolute right-1.5 top-1.5 grid h-8 w-8 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
            {bubble === "greet" ? (
              <p className="pr-6 text-sm leading-snug">
                <span className="font-semibold">Hi, I&apos;m Otto.</span>{" "}
                I know Owais&apos;s projects and how he works. Ask me anything.
              </p>
            ) : (
              <>
                <p className="pr-6 text-sm font-semibold leading-snug">
                  Planning an AI agent or a web app?
                </p>
                <p className="mt-1 text-[13px] leading-snug text-muted-foreground">
                  Tell me what you need and I&apos;ll pass it to Owais.
                </p>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setBubble(null);
                      onActivate("brief");
                    }}
                    className="flex-1 rounded-[10px] bg-accent px-3 py-2 text-[13px] font-semibold text-accent-foreground transition-[background-color,transform] hover:bg-accent-hover active:scale-[0.97]"
                  >
                    Scope a project
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBubble(null);
                      onActivate("voice");
                    }}
                    className="flex items-center gap-1.5 rounded-[10px] border border-border px-3 py-2 text-[13px] font-semibold text-foreground transition-[background-color,transform] hover:bg-secondary active:scale-[0.97]"
                  >
                    <Mic className="h-3.5 w-3.5 text-accent-text" />
                    Talk
                  </button>
                </div>
              </>
            )}
            <span
              aria-hidden
              className={`absolute -bottom-[7px] h-3 w-3 rotate-45 border-b border-r border-border bg-card ${
                side === "right" ? "right-7" : "left-7"
              }`}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {!hidden && (
          <motion.button
            type="button"
            onClick={handleClick}
            onPointerEnter={() => {
              setHovered(true);
              onIntent();
            }}
            onPointerLeave={() => setHovered(false)}
            onFocus={() => {
              setTucked(false);
              onIntent();
            }}
            aria-label={open ? "Close chat with Otto" : "Chat with Otto, Owais's AI assistant"}
            aria-expanded={open}
            aria-controls="chatbot-window"
            className="group relative block h-full w-full cursor-grab touch-none select-none rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background active:cursor-grabbing"
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.4, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0, x: peeking ? peekX : 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.6, y: 16 }}
            transition={{ type: "spring", stiffness: 380, damping: 22 }}
            whileHover={reduce ? undefined : { scale: 1.06 }}
            whileTap={reduce ? undefined : { scale: 0.92 }}
          >
            {/* Ground shadow. Centred with inset-x-0 + mx-auto, NOT left-1/2 + -translate-x-1/2:
                Motion writes an inline `transform` for scaleX, which would wipe out the
                Tailwind translate and shove the shadow half its width to the right. */}
            <motion.span
              aria-hidden
              className="absolute inset-x-0 -bottom-1.5 mx-auto h-2.5 w-[62%] rounded-[50%] bg-foreground/15 blur-[2px]"
              animate={
                reduce || dragging ? { scaleX: 1, opacity: 1 } : { scaleX: [1, 0.82, 1], opacity: [1, 0.7, 1] }
              }
              transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
            />
            {/* Float + lean */}
            <motion.span
              className="absolute inset-0 block"
              style={{ rotate: reduce || isMobile ? 0 : lean }}
              animate={reduce || dragging ? { y: 0 } : { y: [0, -6, 0] }}
              transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
            >
              <OttoFace
                mood={mood}
                lookX={lookX}
                lookY={lookY}
                wave={wave}
                className="h-full w-full drop-shadow-[0_6px_10px_rgba(7,25,22,0.18)]"
              />
            </motion.span>
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
