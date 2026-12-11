# Animation patterns (Motion for React, `motion/react`)

Verified against Motion 13 docs (motion.dev). Import everything from `motion/react`.
Motion 13's only React breaking change: styled-components users must pass
`@emotion/is-prop-valid` to `MotionConfig isValidProp`. Uninstall `framer-motion` when
adopting `motion` (motion 13 nests its own framer-motion; keeping both ships two engines).

## Principle: values, not renders

Anything that changes every frame (pointer, scroll, voice volume, drag) lives in a
`MotionValue` and is applied through `style` or an SVG attribute. React state is for
discrete changes only (mood, open, wave on/off).

## 1. Gaze + parallax head turn

```tsx
const lookXRaw = useMotionValue(0), lookYRaw = useMotionValue(0);
const lookX = useSpring(lookXRaw, { stiffness: 180, damping: 18 });
const lookY = useSpring(lookYRaw, { stiffness: 180, damping: 18 });

useEffect(() => {
  const onMove = (e: PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    lookXRaw.set(clamp((e.clientX - (r.left + r.width / 2)) / 320, -1, 1));
    lookYRaw.set(clamp((e.clientY - (r.top + r.height / 2)) / 320, -1, 1));
  };
  window.addEventListener("pointermove", onMove, { passive: true });
  return () => window.removeEventListener("pointermove", onMove);
}, []);

// inside the face (120-wide viewBox units)
const backX  = useTransform(lookX, [-1, 1], [1.5, -1.5]);   // behind the pivot
const glossX = useTransform(lookX, [-1, 1], [2.5, -2.5]);   // light stays put
const faceX  = useTransform(lookX, [-1, 1], [-2.5, 2.5]);   // in front of pivot
const eyeX   = useTransform(lookX, [-1, 1], [-3, 3]);       // extra, inside face
```

- Divisor 320 px = how far the pointer must be for a full look. Larger characters: 600.
- On touch devices there is no hover gaze: look toward the last tap, or idle-glance
  (random target every 3–5 s).
- `getBoundingClientRect` per move is fine for one character; for many, cache rects on
  resize/scroll.

## 2. Blink

Random gaps, never a fixed CSS loop on a visible character (a metronome blink looks
robotic, and the taste skill bans "random blinking" of UI, not of faces).

```tsx
useEffect(() => {
  if (reduce || mood === "sleepy" || mood === "happy") return;
  const timers: ReturnType<typeof setTimeout>[] = [];
  const schedule = () => timers.push(setTimeout(() => {
    setBlink(true);
    timers.push(setTimeout(() => setBlink(false), 120));
    if (Math.random() < 0.2) timers.push(setTimeout(() => setBlink(true), 280),
                                          setTimeout(() => setBlink(false), 390));
    schedule();
  }, 2500 + Math.random() * 3500));
  schedule();
  return () => timers.forEach(clearTimeout);
}, [reduce, mood]);
// <motion.g style={{ transformBox: "fill-box", transformOrigin: "center" }}
//           animate={{ scaleY: blink ? 0.1 : 1 }} transition={{ duration: blink ? 0.06 : 0.18 }}>
```

Track every timer (including nested ones) so unmount clears them all.

## 3. Limb pivots (wave, point, shrug)

```tsx
const angle = useMotionValue(REST);
const transform = useTransform(angle, (a) => `rotate(${a} ${JOINT.x} ${JOINT.y})`);
useEffect(() => {
  if (!wave || reduce) { angle.set(REST); return; }
  const c = animate(angle, [REST, -150, -118, -150, -118, REST], { duration: 1.6, ease: "easeInOut" });
  return () => c.stop();
}, [wave, reduce]);
// <motion.g transform={transform}><Arm .../></motion.g>
```

Why: `style={{ rotate }}` on SVG uses CSS transforms whose origin depends on
`transform-box`; joints end up off by a few units and the limb detaches. The SVG
`rotate(a cx cy)` attribute pivots exactly.

Gesture library (keyframes on the arm angle, rest = -16):

| Gesture | Keyframes | Duration |
|---------|-----------|----------|
| Wave | -16, -150, -118, -150, -118, -16 | 1.6 s |
| Point (up-right) | -16, -110 (hold), -16 | 0.4 in, hold, 0.5 out |
| Cheer (both arms) | ±16 → ±140 → ±120 → ±140 → ±16 | 1.2 s |
| Shrug | ±16 → ±40 → ±16, body y +2 | 0.6 s |

## 4. Idle life

```tsx
<motion.g animate={reduce ? undefined : { y: [0, -6, 0] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}>…</motion.g>
<motion.ellipse /* ground */ animate={reduce ? undefined : { scaleX: [1, 0.82, 1], opacity: [1, 0.7, 1] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }} />
```

Same duration and ease on both, or the shadow lags the body.
Sleep: after N s with no pointer/scroll/key activity set mood "sleepy"; any activity
wakes. 15–25 s for a launcher.

## 5. Scroll reactions

Velocity lean (whole page):
```tsx
const { scrollY } = useScroll();
const v = useVelocity(scrollY);
const lean = useSpring(useTransform(v, [-3000, 0, 3000], [-12, 0, 12], { clamp: true }),
                       { stiffness: 140, damping: 16 });
// style={{ rotate: lean }}
```

Section progress (character acts while its section crosses the viewport):
```tsx
const ref = useRef(null);
const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
const p = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });
const y = useTransform(p, [0, 1], [80, -80]);
const turn = useTransform(p, [0.3, 0.5, 0.7], [-1, 0, 1]);   // feed as lookX
```

Discrete beats from progress (change mood once, not every frame):
```tsx
useMotionValueEvent(scrollYProgress, "change", (v) => {
  const next = v < 0.33 ? "idle" : v < 0.66 ? "thinking" : "happy";
  if (next !== moodRef.current) { moodRef.current = next; setMood(next); }
});
```

## 6. Moods

| Mood | Eyes | Accent | Trigger examples |
|------|------|--------|------------------|
| idle | pills, blink, gaze | none | default |
| happy | ^ ^ arcs | wave once | hover, greeting, success |
| thinking | pills ×0.85 high, offset up-right | antenna pulse 0.7 s | request in flight |
| listening | pills ×1.15 | antenna pulse 1.1 s | mic open, user speaking |
| speaking | pills + glowing mouth scaled by volume | antenna pulse | TTS / voice reply |
| sleepy | flat lines | floating "z" | inactivity |
| surprised (opt.) | circles | jump y -8 | error, new message |
| sad (opt.) | pills tilted, lower lid via plate | droop arms +10° | failure, offline |

Feed voice volume into a motion value (`talk.set(volume)`), map to mouth scaleY 0.25–1.

## 7. Entrances and state changes

- Entrance: spring from scale 0.4, y +24, opacity 0 (stiffness 380, damping 22), after
  ~900 ms so it never competes with LCP.
- Wrap anything that leaves the DOM in `<AnimatePresence>`.
- Use `whileHover={{ scale: 1.06 }}` and `whileTap={{ scale: 0.92 }}` on clickable
  characters; skip both under reduced motion.
