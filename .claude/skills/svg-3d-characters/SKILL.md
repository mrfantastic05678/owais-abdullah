---
name: svg-3d-characters
description: |
  Designs and animates pseudo-3D SVG characters for React and Next.js with Motion
  (motion/react): robots, animals, mammals, beasts, kids, anime characters, princesses,
  superheroes and original game characters. Covers small floating assistants that open a
  chat, and large hero or section characters that react to the pointer, scroll position
  or app state. Includes the shading recipe that makes flat SVG read as a 3D render,
  anatomy per character type, parallax head turns, moods, blink, visemes, limb, tail and
  cape rigs, drag-and-snap launchers, scroll scenes, templates, worked examples and
  pitfalls. This skill should be used when users ask to create, redesign or animate a
  mascot, character, avatar or assistant figure, make a character look more 3D, add a
  character to a hero section, or make one follow the mouse or react to scrolling. It
  does not build WebGL/three.js models (it says when to switch) and only creates
  original characters, never copies of existing franchises.
---

# SVG 3D Characters

Build characters as layered, gradient-lit SVG animated with Motion. They read like a
3D render, weigh a few KB, theme with CSS variables, stay crisp at any size and cost
nothing when idle. True WebGL is the exception, not the default.

## Before Implementation

| Source | Gather |
|--------|--------|
| **Codebase** | Motion import path (`motion/react` vs `framer-motion`; never both), theme tokens in global CSS, Tailwind config, existing mascot assets, where overlays mount (layout / client shell) |
| **Conversation** | Character size and role (corner assistant, hero, section guide), what triggers motion (pointer, scroll, chat state, clicks), brand colours, personality |
| **Skill references** | `references/character-types.md` (pick the type first), `shading-recipe.md`, `anatomy.md`, `animation-patterns.md`, `examples.md` (closest worked example), `pitfalls.md` |
| **User guidelines** | CLAUDE.md rules (no hard-coded hex in components, SSR-safe patterns, reduced motion) |

Only ask the user for THEIR requirements (character type, role, size, triggers,
personality, colours). Characters are original: never recreate a franchise character,
even renamed. People are depicted respectfully and never sexualised, kids especially.
The craft is in this skill.

## Decide the build

| Need | Build |
|------|-------|
| Corner assistant, 48–96 px, opens chat | `CharacterFace` + `CharacterLauncher.template.tsx` |
| Hero character, 220–480 px, reacts to pointer | `HeroCharacter.template.tsx` (parallax + tilt ≤ 8°) |
| Character that acts out a story on scroll | `ScrollScene.template.tsx` (sticky stage, 2–4 beats) |
| Non-robot (animal, kid, anime, hero, princess, beast) | Swap the face plate for skin + `Eye`/`Mouth` from `rig-parts.template.tsx`; add `Tail`/`Cape`/hair via `useSecondary` (`character-types.md`) |
| Real rotation past ~25°, physics, lighting that moves | WebGL (three.js / R3F), lazy-loaded, one per page. Out of scope here |

Pseudo-3D holds up to roughly ±25° of apparent head turn. Past that the trick shows.

## Workflow

1. **Silhouette first, in flat colour.** One readable blob (head-body), 2–3 attached parts
   (antenna, arms, ears). Check it at 48 px: if the read fails tiny, it fails everywhere.
2. **Define the light** once: key light top-left, rim light bottom-right, contact shadow
   below. Every gradient obeys it (`shading-recipe.md`).
3. **Shade in layers**, back to front: back parts → body → body rim → contact AO → ears →
   gloss → face plate (visor) → eyes (glow) → glass reflection → cheeks → FX.
4. **Tokens**: put every colour in CSS variables (`--char-hi/body/shade/deep`, visor,
   eye, accent). The character keeps ONE palette in light and dark themes.
5. **Rig**: group parts into parallax layers and pivot groups (`animation-patterns.md`).
   Each moving limb rotates about its joint point, never its bounding-box centre.
6. **Expressions**: a `mood` prop switches eye shapes and small accents. Moods map to
   app state, not to timers.
7. **Motion**: idle bob, blink, gaze, mood transitions, gestures. Drive gaze and scroll
   from motion values (no React renders per frame).
8. **Preview before wiring**: iterate in `assets/preview.html` (no build step) or a
   design canvas; get the user's eye on it. Expect 2–4 rounds on limbs and face.
9. **Integrate**: launcher or section component, lazy-load whatever the character opens,
   reduced-motion path, keyboard access.
10. **Verify**: type-check, view at the smallest and largest size, both themes, reduced
    motion on, 320 px width.

## Shading in one screen (full: `references/shading-recipe.md`)

- Body: `radialGradient` centred ~(34%, 26%), r ~82%: highlight → base → shade → deep.
- Rim: a 1.5 px stroke just inside the silhouette, `linearGradient` 0→1 diagonal: white
  55% at top-left fading to 0, then the highlight colour ~85% at bottom-right.
- Limbs: horizontal `linearGradient` (base → shade → deep) so they read as cylinders.
- Visor/face plate: vertical gradient, dark; a 1.2 px inner bevel stroke at 12% white;
  an ambient-occlusion copy under it (offset +3 px, blurred, clipped to the body).
- Eyes: light mint/white with a small `feGaussianBlur` glow merged over the source;
  white catchlight dots on top, outside the glow filter.
- Gloss: one soft radial-white ellipse rotated ~-24° near the key light + one sharp dot.
- Glass reflection: a curved wedge path, white 40% → 0, top-left of the visor.
- Cheeks: radial gradient pink 75% → 0. Never flat circles.
- Ground: a blurred ellipse below, scaled in sync with the idle bob.

## Anatomy rules that came from failures (full: `references/anatomy.md`)

| Tried | Result | Use instead |
|-------|--------|-------------|
| Straight capsule arms floating beside the body | Read as stuck-on pills | Tapered paddle arms (narrow shoulder, wide rounded end) tucked BEHIND the body |
| Thin arms with ball joints and ball hands | Read as stick/spider legs | Fewer, chunkier parts |
| Ball joints on the body edge | Read as extra knobs | Let the arm's top hide behind the body; add a soft contact shadow on the body instead |
| Mitten hands with thumbs at mascot scale | Noisy, unreadable at 64 px | Paddles; hands only on characters ≥200 px |
| Flat fills | Sticker look | Gradients + rim + AO + glow, per the recipe |

Rule of thumb: at small sizes every extra part costs readability. Add detail only when
the character is big enough to show it.

## Animation essentials (full: `references/animation-patterns.md`)

- **Gaze parallax (head turn)**: map pointer to `lookX/lookY` in -1..1 (smoothed with
  `useSpring`). Move layers by depth: back parts `-1.5`, gloss `-2.5`, face `+2.5`,
  eyes `+3` (viewBox units at 120 wide). Opposite directions sell the rotation.
- **Blink**: random 2.5–6 s gaps, 120 ms close, 20% chance of a double blink; scaleY to
  0.1 around the eye's own centre (`transformBox: "fill-box"`). Skip in happy/sleepy.
- **Limb pivots**: rotate with an SVG transform string from a motion value,
  `useTransform(angle, a => \`rotate(${a} ${jx} ${jy})\`)`. Exact joint, no origin bugs.
- **Idle**: bob 6 px over 3.4 s easeInOut; ground shadow scales 1 → 0.82 in sync.
  Centre the shadow with `inset-x-0 mx-auto`, never `left-1/2 -translate-x-1/2`: Motion's inline `transform` for `scaleX` wipes the class translate and the shadow drifts right (see `pitfalls.md`).
- **Scroll lean**: `useVelocity(scrollY)` → `useTransform([-3000,0,3000],[-12,0,12])` →
  `useSpring`. Small, physical, cheap.
- **Moods**: idle, happy (^ ^ eyes), thinking (eyes up-right, antenna pulse), listening
  (eyes wide, pulse), speaking (glowing mouth, scaleY from voice volume), sleepy (flat
  eyes, floating "z"). Add only moods the app can actually trigger.
- **Reduced motion**: `useReducedMotion()`; no loops, no bob, no blink; gaze and mood
  changes may stay because they follow the user's own input.

## Never

- Drive per-frame motion through React state (pointer, scroll, gaze): use motion values.
- Rotate SVG parts about `fill-box` centres when they hinge at a joint.
- Reuse SVG `id`s across instances: prefix with `useId()`.
- Hard-code colours in the component: CSS variables, one palette for both themes.
- Ship a character that loops forever with no reduced-motion path.
- Put the character in front of content it hides, or above 44 px tap targets on mobile.
- Load chat or 3D code eagerly because the character exists: lazy-load on intent.
- Add every mood/gesture idea: each one must map to a real state or action.
- Mix `framer-motion` and `motion` packages (two copies of the engine ship).

## Output checklist

- [ ] Silhouette readable at 48 px; parts count fits the size
- [ ] One light direction; rim, AO, glow, gloss, reflection present
- [ ] Colours in CSS variables; same palette in both themes
- [ ] Unique gradient/filter ids per instance (`useId`)
- [ ] Gaze and scroll via motion values; limbs pivot at joints
- [ ] Every mood maps to an app state; blink and idle loops respect reduced motion
- [ ] Interactive character is a real `<button>` with `aria-label`, `aria-expanded`, focus ring
- [ ] Drag (if any) distinguishes click vs drag; position persisted; stays on screen on resize
- [ ] Whatever the character opens is lazy-loaded
- [ ] Type-check passes; viewed at min/max size, both themes, reduced motion, 320 px

## Assets

| File | Use |
|------|-----|
| `assets/CharacterFace.template.tsx` | Robot-style face: layered shading, gaze parallax, moods, blink, wave pivot. Rename, recolour, reshape |
| `assets/rig-parts.template.tsx` | `useSecondary`, `usePointerGaze`, `useBlink`, organic `Eye` (iris + eyelid, anime option), `Mouth` visemes + `visemeFromVolume`, `Tail`, `Cape` |
| `assets/CharacterLauncher.template.tsx` | Floating corner assistant: drag/snap, persisted side, greeting/nudge bubbles, opens chat |
| `assets/HeroCharacter.template.tsx` | Large pointer-reactive character with tilt, shadow and wave-on-enter |
| `assets/ScrollScene.template.tsx` | Pinned scroll story with beats, captions, reduced-motion still list |
| `assets/preview.html` | Zero-build preview: 48/72/220 px, moods, pointer gaze, wave, theme toggle. Iterate here first |

All `.tsx` templates type-check under TypeScript strict with `motion` 13 / React 19.
Copy them into `components/<name>/`, drop the `.template` suffix, and fix the imports.

## References

| File | Read when |
|------|-----------|
| `references/character-types.md` | Robots, animals, beasts, kids, anime, princess, superhero, game characters: shapes, tokens, layers, minimum sizes |
| `references/shading-recipe.md` | Making it look 3D; colour tokens; gradient/filter definitions |
| `references/anatomy.md` | Proportions, part choices by size, what failed and why |
| `references/animation-patterns.md` | Gaze, blink, moods, gestures, idle, scroll lean, Motion API notes |
| `references/scale-and-scenes.md` | Hero-size characters, pointer tilt, scroll-driven scenes, when to go WebGL |
| `references/launcher-pattern.md` | Floating corner assistant: drag/snap, speech bubbles, opening a lazy chat |
| `references/examples.md` | Six worked builds: corner assistant, hero, scroll story, 404, form buddy, loader |
| `references/pitfalls.md` | Symptom → cause → fix for look, rig, platform and process bugs |
| `references/perf-a11y.md` | Performance budget, SSR safety, accessibility, testing |

Official docs: https://motion.dev/docs/react-use-scroll ·
https://motion.dev/docs/react-scroll-animations · https://motion.dev/docs/react-use-spring ·
https://motion.dev/docs/react-use-reduced-motion · https://motion.dev/docs/react-upgrade-guide
