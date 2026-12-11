# Large characters and scroll scenes

## Large (hero / section) characters

Scaling the mascot up exposes its simplicity. Add depth, not decoration:

| Add | Why |
|-----|-----|
| 5–7 parallax layers (back accessories, back arm, body, front arm, face plate, eyes, front props) | More layers = more convincing turn |
| Whole-figure pointer tilt: `rotateY`/`rotateX` ±8° with `transformPerspective: 900` on the wrapper | Adds real perspective on top of parallax |
| Secondary motion: antenna ball lags the head (spring on its x) | Weight |
| Squash and stretch on hops (scaleY 0.92 / 1.06) | Life |
| Hands (mittens) and a hover base or feet | Size can show them now |
| Rim light that shifts with the turn (move the rim gradient's x1/x2 by lookX) | Light feels fixed in the world |
| Shadow that offsets opposite the tilt | Grounds it |

Pointer tilt wrapper:
```tsx
const rx = useSpring(useTransform(lookY, [-1, 1], [8, -8]), { stiffness: 120, damping: 14 });
const ry = useSpring(useTransform(lookX, [-1, 1], [-8, 8]), { stiffness: 120, damping: 14 });
<motion.div style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}>
  <CharacterFace lookX={lookX} lookY={lookY} … />
</motion.div>
```

Keep tilt ≤ 10°; beyond that the flat SVG layers show their edges.

Note: the taste skill bans tilt on cards and UI. A character turning toward the pointer
is a character behaviour, not a card effect; keep it to the character only.

Sizing: render with CSS `width: clamp(220px, 32vw, 480px)`; the viewBox scales. Bump
`stdDeviation` and stroke widths proportionally only if you change the viewBox.

## Scroll-driven scenes

Pattern: one sticky stage, the character pinned, the story driven by section progress.

```tsx
function ScrollScene() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });

  const x = useTransform(p, [0, 0.5, 1], ["-20vw", "0vw", "20vw"]);
  const lookX = useTransform(p, [0, 0.5, 1], [1, 0, -1]);      // looks where it's going
  const [mood, setMood] = useState<Mood>("idle");
  useMotionValueEvent(scrollYProgress, "change", (v) =>
    setMood(v < 0.3 ? "idle" : v < 0.7 ? "thinking" : "happy"));

  return (
    <section ref={ref} style={{ height: "300vh" }}>
      <div style={{ position: "sticky", top: 0, height: "100vh", display: "grid", placeItems: "center" }}>
        <motion.div style={{ x }}><CharacterFace mood={mood} lookX={lookX} /></motion.div>
        {/* captions keyed to the same thresholds */}
      </div>
    </section>
  );
}
```

Rules:
- One scene per page, two on a long page. Everything else on the page stays still.
- 2–4 beats per scene (states), each readable without motion.
- Mobile: shorten (200vh) or replace with a static sequence of the beats.
- Reduced motion: render the beats as a plain list of stills, no pinning.
- GSAP ScrollTrigger is fine if the project already uses it for pinning; do not add both
  engines for one scene.

## When to switch to WebGL (three.js / R3F)

Switch only if the brief needs: rotation past ~25°, the character walking around 3D
space, dynamic lighting, physics, or many characters in one scene. Then: lazy-load the
canvas, one context per page, a still image fallback, pause when off-screen, and keep
the SVG version as the fallback and for the small launcher.
