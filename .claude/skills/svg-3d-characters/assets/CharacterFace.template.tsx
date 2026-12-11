"use client";

/* Template token set: define in global CSS (:root only, one palette for both themes)
   --char-hi --char-body --char-shade --char-deep --char-visor-top --char-visor
   --char-eye --char-blush --char-accent-hi --char-accent --char-accent-deep */

import { useEffect, useId, useState } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useTransform,
  useReducedMotion,
  type MotionValue,
} from "motion/react";

export type CharacterMood =
  | "idle"
  | "happy"
  | "thinking"
  | "listening"
  | "speaking"
  | "sleepy";

interface CharacterFaceProps {
  mood?: CharacterMood;
  /** Gaze direction, each axis -1..1. Motion values avoid React re-renders. */
  lookX?: MotionValue<number>;
  lookY?: MotionValue<number>;
  /** Mouth openness 0..1 while speaking (e.g. voice volume). */
  talk?: MotionValue<number>;
  wave?: boolean;
  className?: string;
  title?: string;
}

const SHOULDER_L = { x: 15, y: 71 };
const SHOULDER_R = { x: 105, y: 71 };
const LEFT_ARM_REST = 16;
const RIGHT_ARM_REST = -16;

/**
 * Paddle arm hanging straight down from (cx, cy): narrow at the shoulder,
 * wider and rounded at the end, with a soft highlight along its length.
 */
function Arm({ cx, cy, limb }: { cx: number; cy: number; limb: string }) {
  return (
    <g transform={`translate(${cx} ${cy})`}>
      <path d="M -5 0 A 5 5 0 0 1 5 0 L 7 19 A 7 7 0 0 1 -7 19 Z" fill={limb} />
      <ellipse cx="-2.4" cy="10" rx="1.5" ry="7" fill="#fff" opacity="0.4" />
    </g>
  );
}

/**
 * CharacterFace — layered pseudo-3D SVG character (template derived from the Otto mascot). Rename, recolour, reshape.
 *
 * Rendered as layered SVG lit like a 3D model: a key light from the top
 * left, rim light on the lower edge, a glass visor with a reflection and
 * glowing eyes. Layers shift by different amounts with the gaze so the
 * head appears to turn (parallax). Colours come from --char-* tokens.
 */
export function CharacterFace({
  mood = "idle",
  lookX,
  lookY,
  talk,
  wave = false,
  className,
  title,
}: CharacterFaceProps) {
  const reduce = useReducedMotion();
  const uid = useId().replace(/:/g, "");
  const id = (name: string) => `char-${uid}-${name}`;
  const url = (name: string) => `url(#${id(name)})`;

  const fallbackX = useMotionValue(0);
  const fallbackY = useMotionValue(0);
  const fallbackTalk = useMotionValue(0);
  const gx = lookX ?? fallbackX;
  const gy = lookY ?? fallbackY;

  // Parallax: the further a layer sits from the body's centre, the more it moves.
  const backX = useTransform(gx, [-1, 1], [1.5, -1.5]);
  const glossX = useTransform(gx, [-1, 1], [2.5, -2.5]);
  const faceX = useTransform(gx, [-1, 1], [-2.5, 2.5]);
  const faceY = useTransform(gy, [-1, 1], [-1.5, 1.5]);
  const eyeX = useTransform(gx, [-1, 1], [-3, 3]);
  const eyeY = useTransform(gy, [-1, 1], [-2.5, 2.5]);
  const mouthScale = useTransform(talk ?? fallbackTalk, [0, 1], [0.25, 1]);

  // Wave pivots exactly on the right shoulder joint (SVG rotate about a point).
  const armAngle = useMotionValue(RIGHT_ARM_REST);
  const rightArmTransform = useTransform(
    armAngle,
    (a) => `rotate(${a} ${SHOULDER_R.x} ${SHOULDER_R.y})`
  );
  useEffect(() => {
    if (!wave || reduce) {
      armAngle.set(RIGHT_ARM_REST);
      return;
    }
    const controls = animate(
      armAngle,
      [RIGHT_ARM_REST, -150, -118, -150, -118, RIGHT_ARM_REST],
      { duration: 1.6, ease: "easeInOut" }
    );
    return () => controls.stop();
  }, [wave, reduce, armAngle]);

  // Natural blinking: random 2.5–6 s gaps, occasional double blink.
  const [blink, setBlink] = useState(false);
  useEffect(() => {
    if (reduce || mood === "sleepy" || mood === "happy") return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const schedule = () => {
      timers.push(
        setTimeout(() => {
          setBlink(true);
          timers.push(
            setTimeout(() => {
              setBlink(false);
              if (Math.random() < 0.2) {
                timers.push(
                  setTimeout(() => setBlink(true), 160),
                  setTimeout(() => setBlink(false), 270)
                );
              }
            }, 120)
          );
          schedule();
        }, 2500 + Math.random() * 3500)
      );
    };
    schedule();
    return () => timers.forEach(clearTimeout);
  }, [reduce, mood]);

  const eyeScaleY =
    blink ? 0.1 : mood === "listening" ? 1.15 : mood === "thinking" ? 0.85 : 1;
  const thinking = mood === "thinking" ? { x: 3, y: -4 } : { x: 0, y: 0 };
  const pulsing = mood === "listening" || mood === "speaking" || mood === "thinking";

  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      style={{ overflow: "visible" }}
    >
      <defs>
        <radialGradient id={id("body")} cx="34%" cy="26%" r="82%">
          <stop offset="0" stopColor="var(--char-hi)" />
          <stop offset="0.42" stopColor="var(--char-body)" />
          <stop offset="0.82" stopColor="var(--char-shade)" />
          <stop offset="1" stopColor="var(--char-deep)" />
        </radialGradient>
        <linearGradient id={id("rim")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.8" stopColor="var(--char-hi)" stopOpacity="0" />
          <stop offset="1" stopColor="var(--char-hi)" stopOpacity="0.85" />
        </linearGradient>
        <radialGradient id={id("spec")} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#fff" stopOpacity="0.85" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id("limb")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="var(--char-body)" />
          <stop offset="0.55" stopColor="var(--char-shade)" />
          <stop offset="1" stopColor="var(--char-deep)" />
        </linearGradient>
        <linearGradient id={id("visor")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--char-visor-top)" />
          <stop offset="1" stopColor="var(--char-visor)" />
        </linearGradient>
        <linearGradient id={id("glass")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.4" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={id("ball")} cx="35%" cy="30%" r="70%">
          <stop offset="0" stopColor="var(--char-accent-hi)" />
          <stop offset="0.55" stopColor="var(--char-accent)" />
          <stop offset="1" stopColor="var(--char-accent-deep)" />
        </radialGradient>
        <radialGradient id={id("bolt")} cx="35%" cy="35%" r="70%">
          <stop offset="0" stopColor="var(--char-hi)" />
          <stop offset="1" stopColor="var(--char-deep)" />
        </radialGradient>
        <radialGradient id={id("blush")} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="var(--char-blush)" stopOpacity="0.75" />
          <stop offset="1" stopColor="var(--char-blush)" stopOpacity="0" />
        </radialGradient>
        <filter id={id("glow")} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="1.8" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id={id("soft")} x="-20%" y="-20%" width="140%" height="160%">
          <feGaussianBlur stdDeviation="2" />
        </filter>
        <clipPath id={id("clip")}>
          <rect x="18" y="30" width="84" height="76" rx="34" />
        </clipPath>
      </defs>

      {/* Back layer: antenna and arms, behind the body */}
      <motion.g style={{ x: backX }}>
        <rect x="58.2" y="16" width="3.6" height="16" rx="1.8" fill={url("limb")} />
        <motion.circle
          cx="60"
          cy="14"
          r="6"
          fill={url("ball")}
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
          animate={reduce || !pulsing ? { scale: 1 } : { scale: [1, 1.25, 1] }}
          transition={{
            duration: mood === "thinking" ? 0.7 : 1.1,
            repeat: reduce || !pulsing ? 0 : Infinity,
            ease: "easeInOut",
          }}
        />
        <circle cx="58" cy="11.8" r="1.8" fill="#fff" opacity="0.85" />
        <g transform={`rotate(${LEFT_ARM_REST} ${SHOULDER_L.x} ${SHOULDER_L.y})`}>
          <Arm cx={SHOULDER_L.x} cy={SHOULDER_L.y} limb={url("limb")} />
        </g>
        <motion.g transform={rightArmTransform}>
          <Arm cx={SHOULDER_R.x} cy={SHOULDER_R.y} limb={url("limb")} />
        </motion.g>

      </motion.g>

      {/* Body */}
      <rect x="18" y="30" width="84" height="76" rx="34" fill={url("body")} />
      <rect
        x="18.75"
        y="30.75"
        width="82.5"
        height="74.5"
        rx="33.25"
        fill="none"
        stroke={url("rim")}
        strokeWidth="1.5"
      />
      {/* Soft contact shadow where the arms tuck in */}
      <g clipPath={url("clip")} opacity="0.3">
        <ellipse cx="20" cy="82" rx="3.5" ry="10" fill="var(--char-deep)" filter={url("soft")} />
        <ellipse cx="100" cy="82" rx="3.5" ry="10" fill="var(--char-deep)" filter={url("soft")} />
      </g>
      {/* Side ear bolts */}
      <motion.g style={{ x: backX }}>
        <circle cx="18.5" cy="63" r="5" fill="var(--char-deep)" opacity="0.5" />
        <circle cx="18.5" cy="62.5" r="4" fill={url("bolt")} />
        <circle cx="17.3" cy="61.2" r="1.1" fill="#fff" opacity="0.8" />
        <circle cx="101.5" cy="63" r="5" fill="var(--char-deep)" opacity="0.5" />
        <circle cx="101.5" cy="62.5" r="4" fill={url("bolt")} />
        <circle cx="100.3" cy="61.2" r="1.1" fill="#fff" opacity="0.8" />
      </motion.g>

      {/* Body gloss */}
      <motion.g style={{ x: glossX }}>
        <ellipse
          cx="40"
          cy="40"
          rx="16"
          ry="8"
          fill={url("spec")}
          transform="rotate(-24 40 40)"
          opacity="0.9"
        />
        <circle cx="33" cy="38" r="2.2" fill="#fff" opacity="0.9" />
      </motion.g>

      {/* Face layer: visor, eyes, mouth, blush */}
      <motion.g style={{ x: faceX, y: faceY }}>
        {/* Ambient occlusion under the visor */}
        <rect
          x="28"
          y="47"
          width="64"
          height="40"
          rx="18"
          fill="var(--char-deep)"
          opacity="0.45"
          filter={url("soft")}
          clipPath={url("clip")}
        />
        <rect x="28" y="44" width="64" height="40" rx="18" fill={url("visor")} />
        {/* Inner bevel */}
        <rect
          x="28.6"
          y="44.6"
          width="62.8"
          height="38.8"
          rx="17.4"
          fill="none"
          stroke="#fff"
          strokeOpacity="0.12"
          strokeWidth="1.2"
        />

        <motion.g style={{ x: eyeX, y: eyeY }}>
          <motion.g
            animate={thinking}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
            filter={url("glow")}
          >
            {mood === "happy" ? (
              <g
                fill="none"
                stroke="var(--char-eye)"
                strokeWidth="3.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M41 67 l5 -6 l5 6" />
                <path d="M69 67 l5 -6 l5 6" />
              </g>
            ) : mood === "sleepy" ? (
              <g stroke="var(--char-eye)" strokeWidth="3.6" strokeLinecap="round">
                <line x1="41" y1="66" x2="51" y2="66" />
                <line x1="69" y1="66" x2="79" y2="66" />
              </g>
            ) : (
              <motion.g
                style={{ transformBox: "fill-box", transformOrigin: "center" }}
                animate={{ scaleY: eyeScaleY }}
                transition={{ duration: blink ? 0.06 : 0.18 }}
              >
                <rect x="41.5" y="57" width="9" height="14" rx="4.5" fill="var(--char-eye)" />
                <rect x="69.5" y="57" width="9" height="14" rx="4.5" fill="var(--char-eye)" />
              </motion.g>
            )}
          </motion.g>
          {mood !== "happy" && mood !== "sleepy" && !blink && (
            <g fill="#fff">
              <circle cx="47.6" cy="60" r="1.7" />
              <circle cx="75.6" cy="60" r="1.7" />
            </g>
          )}
        </motion.g>

        {mood === "speaking" && (
          <motion.rect
            x="54"
            y="74"
            width="12"
            height="6"
            rx="3"
            fill="var(--char-eye)"
            filter={url("glow")}
            style={{ scaleY: mouthScale, transformBox: "fill-box", transformOrigin: "center" }}
          />
        )}

        {/* Glass reflection */}
        <path
          d="M36 48 h30 c-10 3 -22 10 -30 22 c-3 -8 -3 -16 0 -22 z"
          fill={url("glass")}
        />

        <ellipse cx="33" cy="92" rx="8" ry="5" fill={url("blush")} />
        <ellipse cx="87" cy="92" rx="8" ry="5" fill={url("blush")} />
      </motion.g>

      {mood === "sleepy" && !reduce && (
        <motion.text
          x="94"
          y="30"
          fontSize="14"
          fontWeight="700"
          fill="var(--char-shade)"
          initial={{ opacity: 0, y: 0 }}
          animate={{ opacity: [0, 1, 0], y: -10 }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeOut" }}
        >
          z
        </motion.text>
      )}
    </svg>
  );
}
