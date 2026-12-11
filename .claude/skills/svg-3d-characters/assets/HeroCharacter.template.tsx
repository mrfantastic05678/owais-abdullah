"use client";

/**
 * HeroCharacter — large (220–480 px) character that turns toward the pointer.
 *
 * Layers: pointer → lookX/lookY (springs) → (a) layer parallax inside the face,
 * (b) whole-figure perspective tilt ≤ 8°, (c) ground shadow offset opposite the tilt.
 * Waves once when it enters the viewport. No React renders per frame.
 * See references/scale-and-scenes.md § Large.
 */

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useInView,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { CharacterFace, type CharacterMood } from "./CharacterFace.template";
import { usePointerGaze } from "./rig-parts.template";

interface HeroCharacterProps {
  /** Map app or section state to a mood; defaults to idle. */
  mood?: CharacterMood;
  /** Accessible name. Pass "" when the character is pure decoration. */
  label?: string;
  className?: string;
}

const TILT = 8; // degrees; past ~10 the flat layers show their edges

export function HeroCharacter({ mood = "idle", label = "", className }: HeroCharacterProps) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [wave, setWave] = useState(false);

  const { lookX, lookY } = usePointerGaze(ref, 520);

  const rotateX = useSpring(useTransform(lookY, [-1, 1], [TILT, -TILT]), {
    stiffness: 120,
    damping: 14,
  });
  const rotateY = useSpring(useTransform(lookX, [-1, 1], [-TILT, TILT]), {
    stiffness: 120,
    damping: 14,
  });
  const shadowX = useTransform(lookX, [-1, 1], [10, -10]);

  useEffect(() => {
    if (!inView || reduce) return;
    setWave(true);
    const t = setTimeout(() => setWave(false), 1700);
    return () => clearTimeout(t);
  }, [inView, reduce]);

  const decorative = label === "";

  return (
    <div
      ref={ref}
      className={className}
      style={{ width: "clamp(220px, 32vw, 480px)", position: "relative" }}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : label}
      aria-hidden={decorative || undefined}
    >
      <motion.div
        style={
          reduce
            ? undefined
            : { rotateX, rotateY, transformPerspective: 900, willChange: "transform" }
        }
        animate={reduce ? undefined : { y: [0, -10, 0] }}
        transition={reduce ? undefined : { duration: 4, repeat: Infinity, ease: "easeInOut" }}
      >
        <CharacterFace
          mood={mood}
          lookX={reduce ? undefined : lookX}
          lookY={reduce ? undefined : lookY}
          wave={wave}
          className="block h-auto w-full"
        />
      </motion.div>
      <motion.div
        aria-hidden
        style={{
          x: reduce ? 0 : shadowX,
          position: "absolute",
          left: "22%",
          right: "22%",
          bottom: "-4%",
          height: "6%",
          borderRadius: "50%",
          background: "var(--char-deep)",
          opacity: 0.18,
          filter: "blur(8px)",
        }}
      />
    </div>
  );
}
