# Worked examples

Each example names its template, the pieces to configure and the moods it needs.

## 1. Corner chat assistant (Otto)

- Templates: `CharacterFace.template.tsx` + `CharacterLauncher.template.tsx`, host from
  `launcher-pattern.md`.
- Size 72 / 60 px. Moods: idle, happy, thinking, listening, speaking, sleepy.
- State mapping: request in flight → thinking; voice session listening/speaking →
  listening/speaking (mouth from mic/TTS volume); hover/bubble → happy; 25 s idle → sleepy.
- Bubbles: greeting once per session; one nudge at 35% scroll or 20 s with two actions
  ("Scope a project", "Talk").
- Panel opens from the character's corner; on mobile the character hides and the panel
  is a bottom sheet.

## 2. Hero character that follows the pointer

```tsx
"use client";
export function HeroCharacter() {
  const ref = useRef<HTMLDivElement>(null);
  const { lookX, lookY } = usePointerGaze(ref, 600);       // see HeroCharacter.template.tsx
  const rx = useSpring(useTransform(lookY, [-1, 1], [8, -8]), { stiffness: 120, damping: 14 });
  const ry = useSpring(useTransform(lookX, [-1, 1], [-8, 8]), { stiffness: 120, damping: 14 });
  return (
    <motion.div ref={ref} style={{ rotateX: rx, rotateY: ry, transformPerspective: 900,
      width: "clamp(220px, 32vw, 480px)", aspectRatio: "1" }}>
      <CharacterFace mood="happy" lookX={lookX} lookY={lookY} wave />
    </motion.div>
  );
}
```
- Waves once on entrance; idle afterwards. Hover on the primary CTA → character looks at
  it (set lookX/lookY toward the CTA's rect) and turns happy.
- Template: `assets/HeroCharacter.template.tsx`.

## 3. Scroll story: "how a project works"

- Template: `assets/ScrollScene.template.tsx`.
- 300vh section, sticky stage. Beats: 0–0.33 "Brief" (idle, holds a note), 0.33–0.66
  "Build" (thinking, antenna pulse), 0.66–1 "Ship" (happy, cheer gesture).
- Character slides -20vw → 20vw and looks the way it moves.
- Reduced motion: the three beats as a static row of stills with captions.

## 4. Empty state / 404

- Character 160 px, mood "sleepy" or a "confused" variant (eyes as circles, one arm up).
- One line of copy, one action. Character looks at the action button.
- No loops beyond blink; this page should feel calm.

## 5. Form feedback buddy

- 56 px character beside a form. Focus a field → looks at it. Typing → listening.
  Submit → thinking. Success → happy + wave. Error → surprised, looks at the first
  invalid field.
- Map each to a real form state; never animate without a state change.

## 6. Loading indicator

- 40 px character, mood "thinking", antenna pulse; replace with the result when ready.
- Use only for waits > 1 s; shorter waits get a plain skeleton (a character flashing for
  200 ms is noise).

## Choosing moods for a new character

1. List the app states the character can observe.
2. Give each state at most one expression and one gesture.
3. Drop states that change faster than ~300 ms (they would flicker).
4. Everything else stays idle.
