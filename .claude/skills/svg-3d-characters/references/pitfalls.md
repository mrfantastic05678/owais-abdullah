# Pitfalls: symptom → cause → fix

Real problems hit while building characters this way. Check here before debugging.

## Look

| Symptom | Cause | Fix |
|---------|-------|-----|
| Looks like a flat sticker | Single fill, no rim, no deep stop | Radial body gradient with 4 stops + rim stroke (`shading-recipe.md`) |
| "Not 3D enough" after shading | Head never turns; all parts move together | Parallax layers moving in opposite directions with gaze |
| Arms look stuck on | Capsules beside the body, no contact | Tuck the shoulder behind the body, add clipped AO where they meet |
| Arms look like stick/spider legs | Thin limbs + ball ends | Fewer, chunkier parts; paddles at small sizes |
| Extra knobs on the body | Visible ball joints / bolts near limbs | Hide joints behind mass; keep bolts only as "ears" away from arms |
| Hands unreadable | Fingers/mittens at < 200 px | Paddle ends; hands only on hero-size characters |
| Eyes look dead | No glow, no catchlight, light plate | Dark plate, glow filter, catchlights outside the filter |
| Character changes colour in dark mode | Tokens redefined in `.dark` | One palette in `:root`; adjust only shadows/outlines |
| Muddy, low contrast | Stops too close in value | Push highlight lighter and deep darker |
| Looks generic / "AI-made" | Glows, gradients everywhere around the character too | Keep the page calm; the character is the one expressive thing |

## Rig and animation

| Symptom | Cause | Fix |
|---------|-------|-----|
| Waving arm detaches or swings around the wrong point | `style={{ rotate }}` with `fill-box` origin, or guessed `originX/Y` | SVG `rotate(a jx jy)` attribute from a motion value |
| Blink squashes toward the top | Missing `transformBox: "fill-box"` + `transformOrigin: "center"` | Set both on the eye group |
| Eyes jitter / page janks on mouse move | Gaze stored in React state | `useMotionValue` + `useSpring`, applied via `style` |
| Gradients break on the 2nd instance | Duplicate SVG ids | Prefix ids with `useId()` (strip `:`) |
| Gradient missing after conditional render | `<defs>` inside a branch that unmounted | Keep `<defs>` at the top of every instance, unconditional |
| Ground shadow out of sync with bob | Different duration/ease | Same duration, same ease, same repeat |
| Ground shadow sits off to the right, not under the body | Centred with `left-1/2 -translate-x-1/2` while Motion animates its `scaleX`: Motion writes an inline `transform` that replaces the class translate, so only `left: 50%` remains and the shadow shifts right by half its width | Centre without a transform: `absolute inset-x-0 mx-auto w-[62%]`. Or let Motion own it: `style={{ x: "-50%" }}` with `left-1/2`. Rule: never mix a CSS-class transform with Motion transform animation on the same element. Verify: shadow rect centre equals button rect centre |
| Timers fire after unmount (warnings, stuck blink) | Nested `setTimeout`s not tracked | Push every timer to an array, clear all in cleanup |
| Click fires after a drag | `onClick` follows `pointerup` | `dragMoved` ref set in `onDragStart`, checked and cleared in `onClick` |
| Character off-screen after resize | Absolute x/y not recomputed | Resize listener: recompute side x, clamp y |
| Character covers the chat/panel it opened | Stayed where it was dragged | On open, animate to its side's bottom corner |
| Lazy chat misses the "open voice" event | Event fired before the chunk loaded | Pass `{view, id}` as props to the lazy component |
| Mood flickers while scrolling | `setState` on every scroll change | `useMotionValueEvent` + compare with a ref before setting |

## Platform

| Symptom | Cause | Fix |
|---------|-------|-----|
| Hydration mismatch | `localStorage`/`window` read during render, `Math.random` ids | Read in `useEffect`; `useId` |
| Two animation engines in the bundle | Both `framer-motion` and `motion` installed | Migrate imports to `motion/react`, uninstall `framer-motion` |
| `ssr: false` error | `next/dynamic` with `ssr:false` in a Server Component | Call it at module top level in a Client Component |
| Drag does nothing on touch | Page scroll steals the gesture | `touch-action: none` on the draggable element |
| `cmd /c` MCP/CLI args mangled on Windows Git Bash | MSYS path conversion turns `/c` into `C:/` | Edit the JSON by hand or set `MSYS_NO_PATHCONV=1` |

## Process

| Symptom | Cause | Fix |
|---------|-------|-----|
| Many rounds of "still doesn't look right" | Wiring into the app before the look is approved | Iterate in `assets/preview.html` or a design canvas first |
| User says "the first one was better" | Over-correcting by adding parts | Keep each version; go back and polish instead of reinventing |
| Changes look fine in code, wrong on screen | Judging SVG from source | Always look at a render at the real size before claiming done |
