"use client";

/**
 * ScrollScene — a pinned stage where the character acts out 2–4 beats as the
 * section scrolls. Reduced motion renders the beats as a static list.
 * See references/scale-and-scenes.md § Scroll-driven scenes.
 */

import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { CharacterFace, type CharacterMood } from "./CharacterFace.template";

export interface Beat {
  /** Upper bound of this beat in section progress (0..1). Last beat should be 1. */
  until: number;
  mood: CharacterMood;
  title: string;
  body: string;
}

interface ScrollSceneProps {
  beats: Beat[];
  /** Section height; shorten on mobile (e.g. "200vh"). */
  height?: string;
}

export function ScrollScene({ beats, height = "300vh" }: ScrollSceneProps) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });

  const x = useTransform(p, [0, 0.5, 1], ["-18vw", "0vw", "18vw"]);
  const lookX = useTransform(p, [0, 0.5, 1], [1, 0, -1]); // looks where it is going
  const lean = useTransform(p, [0, 0.5, 1], [6, 0, -6]);

  const [index, setIndex] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const i = beats.findIndex((b) => v <= b.until);
    const next = i === -1 ? beats.length - 1 : i;
    if (next !== index) setIndex(next); // state changes only at beat boundaries
  });

  if (reduce) {
    return (
      <section aria-label="Story">
        <ol className="grid gap-10">
          {beats.map((b) => (
            <li key={b.title} className="grid items-center gap-6 sm:grid-cols-[160px_1fr]">
              <CharacterFace mood={b.mood} className="w-40" />
              <div>
                <h3 className="text-xl font-semibold">{b.title}</h3>
                <p className="text-muted-foreground">{b.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    );
  }

  const beat = beats[index];

  return (
    <section ref={ref} style={{ height }} aria-label="Story">
      <div className="sticky top-0 grid h-screen place-items-center overflow-hidden">
        <motion.div style={{ x, rotate: lean }} className="w-[clamp(180px,26vw,360px)]">
          <CharacterFace mood={beat.mood} lookX={lookX} className="block h-auto w-full" />
        </motion.div>
        <div className="absolute inset-x-0 bottom-[12vh] mx-auto max-w-md px-6 text-center" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.div
              key={beat.title}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
            >
              <h3 className="text-xl font-semibold">{beat.title}</h3>
              <p className="text-muted-foreground">{beat.body}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
