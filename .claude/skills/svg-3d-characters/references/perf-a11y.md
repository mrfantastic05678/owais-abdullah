# Performance, SSR and accessibility

## Budget

| Item | Target |
|------|--------|
| Character component | < 8 KB gzipped JS beyond Motion |
| Filters per character | ≤ 2 (glow, soft), small regions |
| Infinite loops | ≤ 2 (bob + shadow), transform/opacity only |
| Per-frame React renders | 0 (motion values only) |
| Characters animating at once | 1 launcher + 1 section character |
| Main-thread cost when idle | ~0: pause loops when the tab is hidden (browsers throttle rAF) and when off-screen (`useInView`) for section characters |

## Rules

- Animate `transform` and `opacity`. Never animate `filter`, `stdDeviation`, gradient
  stops or path `d` per frame.
- `will-change: transform` only on the moving wrapper, not on every SVG node.
- Section characters: `const inView = useInView(ref)`; run loops only when `inView`.
- Do not mount a character on routes where it is hidden (studio, admin).
- Chat/voice/3D code behind the character loads on intent (hover, focus, click) or
  `requestIdleCallback`, never in the main bundle.

## SSR (Next.js App Router)

- Characters are Client Components (`"use client"`). Static parts render on the server
  fine; window access only in `useEffect`.
- Read `localStorage`/`sessionStorage` in `useEffect`; render a hidden state until ready
  (the launcher reveals after ~900 ms anyway).
- `useId()` for gradient ids is hydration-safe; `Math.random()` ids are not.

## Accessibility

- Decorative character: `aria-hidden="true"` on the SVG.
- Meaningful character (it is the button): the button carries the label, the SVG stays
  hidden from AT.
- Reduced motion (`useReducedMotion`): no bob, blink, pulse, wave, scroll lean or tilt;
  entrance becomes a fade; gaze may stay (user-driven) but consider freezing it too.
- Contrast: speech bubbles and panels use theme tokens that pass 4.5:1; emissive eyes are
  decoration and need no ratio.
- Never block content: keep 20 px from edges, hide on mobile when the panel is open,
  avoid covering cookie banners and sticky CTAs (offset when they show).

## Testing checklist

1. `npx tsc --noEmit`, `npm run lint`.
2. View at the smallest rendered size and the largest, light and dark.
3. OS reduced motion on: nothing loops.
4. 320 px wide: character does not cover tap targets; bubble fits.
5. Keyboard: Tab reaches the character, Enter opens, Escape closes, focus returns.
6. Performance panel: no long tasks while idle; scroll stays at 60 fps with the
   character visible.
