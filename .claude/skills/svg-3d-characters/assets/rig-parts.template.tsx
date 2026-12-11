"use client";

/**
 * Reusable rig parts for any character type (see references/character-types.md).
 * Coordinates are in the parent SVG's viewBox units. Colours come from CSS variables.
 *
 *   useSecondary   – lagging follower for hair, capes, antenna balls, ears
 *   usePointerGaze – pointer → lookX/lookY (-1..1), springs, no React renders
 *   Eye            – sclera + iris that follows gaze + sliding eyelid blink
 *   Mouth          – viseme set for talking / expressions
 *   Tail           – wag about its base
 *   Cape           – hinge at the shoulders, flutter + skew from a driver value
 */

import { useEffect, useId, useState, type RefObject } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";

/* ------------------------------------------------------------------ */
/* Motion helpers                                                      */
/* ------------------------------------------------------------------ */

/** A value that trails `source` with spring physics (secondary motion). */
export function useSecondary(
  source: MotionValue<number>,
  opts: { stiffness?: number; damping?: number; scale?: number } = {}
) {
  const { stiffness = 90, damping = 9, scale = 1 } = opts;
  const scaled = useTransform(source, (v) => v * scale);
  return useSpring(scaled, { stiffness, damping });
}

/** Pointer position relative to an element, as -1..1 on each axis. */
export function usePointerGaze(ref: RefObject<HTMLElement | SVGElement | null>, reach = 320) {
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const lookX = useSpring(rawX, { stiffness: 180, damping: 18 });
  const lookY = useSpring(rawY, { stiffness: 180, damping: 18 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      rawX.set(Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / reach)));
      rawY.set(Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / reach)));
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [ref, reach, rawX, rawY]);

  return { lookX, lookY };
}

/** Random-interval blink flag (2.5–6 s gaps, 20% double blink). */
export function useBlink(enabled = true) {
  const reduce = useReducedMotion();
  const [closed, setClosed] = useState(false);
  useEffect(() => {
    if (!enabled || reduce) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const schedule = () => {
      timers.push(
        setTimeout(() => {
          setClosed(true);
          timers.push(setTimeout(() => setClosed(false), 120));
          if (Math.random() < 0.2) {
            timers.push(
              setTimeout(() => setClosed(true), 280),
              setTimeout(() => setClosed(false), 390)
            );
          }
          schedule();
        }, 2500 + Math.random() * 3500)
      );
    };
    schedule();
    return () => timers.forEach(clearTimeout);
  }, [enabled, reduce]);
  return closed;
}

/* ------------------------------------------------------------------ */
/* Eye: sclera, iris that follows gaze, eyelid that slides down        */
/* ------------------------------------------------------------------ */

interface EyeProps {
  cx: number;
  cy: number;
  rx?: number;
  ry?: number;
  lookX: MotionValue<number>;
  lookY: MotionValue<number>;
  /** 0 open … 1 closed. Use for blink, sleepy (0.55), happy squint (0.35). */
  lid?: number;
  /** Anime style: bigger iris, dark top, extra highlight. */
  anime?: boolean;
}

export function Eye({ cx, cy, rx = 7, ry = 9, lookX, lookY, lid = 0, anime = false }: EyeProps) {
  const uid = useId().replace(/:/g, "");
  const clip = `eye-clip-${uid}`;
  const iris = `eye-iris-${uid}`;
  const irisR = anime ? rx * 0.85 : rx * 0.6;
  const ix = useTransform(lookX, [-1, 1], [-(rx - irisR) * 0.9, (rx - irisR) * 0.9]);
  const iy = useTransform(lookY, [-1, 1], [-(ry - irisR) * 0.6, (ry - irisR) * 0.6]);
  const lidY = cy - ry - 1 + lid * (ry * 2 + 2);

  return (
    <g>
      <defs>
        <clipPath id={clip}>
          <ellipse cx={cx} cy={cy} rx={rx} ry={ry} />
        </clipPath>
        <radialGradient id={iris} cx="50%" cy="60%" r="60%">
          <stop offset="0" stopColor="var(--iris-hi, #7DD3FC)" />
          <stop offset="0.7" stopColor="var(--iris, #0369A1)" />
          <stop offset="1" stopColor="var(--iris-deep, #0C2D48)" />
        </radialGradient>
      </defs>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="var(--sclera, #fff)" />
      <g clipPath={`url(#${clip})`}>
        <motion.g style={{ x: ix, y: iy }}>
          <ellipse cx={cx} cy={cy} rx={irisR} ry={anime ? irisR * 1.25 : irisR} fill={`url(#${iris})`} />
          <circle cx={cx} cy={cy + (anime ? 1 : 0)} r={irisR * 0.45} fill="var(--pupil, #0B0F14)" />
          <ellipse cx={cx - irisR * 0.35} cy={cy - irisR * 0.45} rx={irisR * 0.32} ry={irisR * 0.24} fill="#fff" />
          <circle cx={cx + irisR * 0.35} cy={cy + irisR * 0.45} r={irisR * 0.14} fill="#fff" opacity="0.85" />
        </motion.g>
        {anime && (
          <rect x={cx - rx} y={cy - ry} width={rx * 2} height={ry * 0.7} fill="var(--iris-deep, #0C2D48)" opacity="0.35" />
        )}
        {/* Eyelid slides down; skin colour so it reads as a lid, not a shutter */}
        <motion.rect
          x={cx - rx - 1}
          width={rx * 2 + 2}
          height={ry * 2 + 2}
          fill="var(--skin, #F9D7C1)"
          initial={false}
          animate={{ y: lidY - (ry * 2 + 2) }}
          transition={{ duration: lid >= 1 ? 0.06 : 0.14 }}
        />
      </g>
      {/* Upper lash line */}
      <path
        d={`M ${cx - rx - 1} ${cy - ry * 0.35} Q ${cx} ${cy - ry - 3} ${cx + rx + 1} ${cy - ry * 0.35}`}
        fill="none"
        stroke="var(--lash, #1F1A17)"
        strokeWidth={anime ? 2.2 : 1.4}
        strokeLinecap="round"
      />
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Mouth visemes                                                       */
/* ------------------------------------------------------------------ */

export type Viseme = "smile" | "closed" | "A" | "O" | "E" | "frown";

/** Mouth centred on (cx, cy); `width` is the resting smile width. */
export function Mouth({ cx, cy, width = 10, shape = "smile" }: { cx: number; cy: number; width?: number; shape?: Viseme }) {
  const w = width / 2;
  const paths: Record<Viseme, string> = {
    smile: `M ${cx - w} ${cy} Q ${cx} ${cy + w * 0.9} ${cx + w} ${cy}`,
    closed: `M ${cx - w * 0.7} ${cy} L ${cx + w * 0.7} ${cy}`,
    frown: `M ${cx - w} ${cy + w * 0.5} Q ${cx} ${cy - w * 0.5} ${cx + w} ${cy + w * 0.5}`,
    A: `M ${cx - w * 0.8} ${cy - 1} Q ${cx} ${cy + w * 1.6} ${cx + w * 0.8} ${cy - 1} Z`,
    O: `M ${cx} ${cy - w * 0.6} a ${w * 0.55} ${w * 0.7} 0 1 0 0.01 0 Z`,
    E: `M ${cx - w} ${cy} Q ${cx} ${cy + w * 0.7} ${cx + w} ${cy} Q ${cx} ${cy + w * 0.25} ${cx - w} ${cy} Z`,
  };
  const filled = shape === "A" || shape === "O" || shape === "E";
  return (
    <path
      d={paths[shape]}
      fill={filled ? "var(--mouth, #5B1D1D)" : "none"}
      stroke="var(--lash, #1F1A17)"
      strokeWidth={filled ? 0.8 : 1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

/** Pick a viseme from a 0..1 volume (cheap lip-sync). */
export function visemeFromVolume(v: number): Viseme {
  if (v < 0.08) return "closed";
  if (v < 0.3) return "E";
  if (v < 0.6) return "A";
  return "O";
}

/* ------------------------------------------------------------------ */
/* Tail                                                                */
/* ------------------------------------------------------------------ */

/** Wags about (baseX, baseY). `speed` in wags per second; 0 stops. */
export function Tail({
  baseX,
  baseY,
  d,
  fill,
  speed = 1,
  amplitude = 14,
}: {
  baseX: number;
  baseY: number;
  d: string;
  fill: string;
  speed?: number;
  amplitude?: number;
}) {
  const reduce = useReducedMotion();
  const angle = useMotionValue(0);
  const transform = useTransform(angle, (a) => `rotate(${a} ${baseX} ${baseY})`);
  useEffect(() => {
    if (reduce || speed <= 0) {
      angle.set(0);
      return;
    }
    const c = animate(angle, [0, amplitude, 0, -amplitude * 0.6, 0], {
      duration: 1 / speed,
      repeat: Infinity,
      ease: "easeInOut",
    });
    return () => c.stop();
  }, [reduce, speed, amplitude, angle]);
  return <motion.path d={d} fill={fill} transform={transform} />;
}

/* ------------------------------------------------------------------ */
/* Cape                                                                */
/* ------------------------------------------------------------------ */

/**
 * Cape hinged at the shoulders (hingeX, hingeY). `drive` is any -1..1 value
 * (scroll velocity, lookX); the cape lags it with a spring and skews.
 */
export function Cape({
  hingeX,
  hingeY,
  d,
  fill,
  drive,
}: {
  hingeX: number;
  hingeY: number;
  d: string;
  fill: string;
  drive: MotionValue<number>;
}) {
  const lag = useSecondary(drive, { stiffness: 60, damping: 8 });
  const transform = useTransform(
    lag,
    (v) => `translate(${hingeX} ${hingeY}) skewX(${v * -10}) rotate(${v * 6}) translate(${-hingeX} ${-hingeY})`
  );
  return <motion.path d={d} fill={fill} transform={transform} />;
}
