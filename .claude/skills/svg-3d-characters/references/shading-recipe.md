# Shading recipe: flat SVG that reads as a 3D render

## The light model

Pick once, obey everywhere:

| Light | Direction | Shows up as |
|-------|-----------|-------------|
| Key | Top-left, slightly in front | Radial highlight on the body, gloss ellipse, specular dots, lighter left edge of limbs |
| Rim / bounce | Bottom-right, behind | Light stroke along the lower-right silhouette |
| Ambient occlusion | Where parts meet | Soft dark blur under the visor, where arms tuck in, under joints |
| Ground | Straight down | Blurred ellipse below the character |

If a highlight sits bottom-right anywhere, the illusion breaks.

## Palette tokens (one character, both themes)

```css
:root {
  --char-hi: #8BF0DE;        /* key-light highlight */
  --char-body: #2DD4BF;      /* base */
  --char-shade: #0F9E8E;     /* turning away from light */
  --char-deep: #0A5F57;      /* core shadow, AO */
  --char-visor-top: #0E3B36;
  --char-visor: #031110;
  --char-eye: #B9FFF1;       /* emissive */
  --char-blush: #FB7185;
  --char-accent-hi: #FFE7A3; /* antenna ball etc. */
  --char-accent: #F59E0B;
  --char-accent-deep: #9A4A06;
}
```

Derive the four body stops from one hue: hi = base +25% lightness, shade = base -15%,
deep = base -35% and slightly more saturated. Accent should be the complement or a warm
counterpoint (amber against teal) so small parts pop. Avoid violet unless the brand is
violet.

The character keeps its palette in dark mode: characters do not change colour with the
theme. Adjust only the ground shadow and any outline against the background.

## Gradient definitions (120×120 viewBox)

```tsx
<radialGradient id={id("body")} cx="34%" cy="26%" r="82%">
  <stop offset="0"    stopColor="var(--char-hi)" />
  <stop offset="0.42" stopColor="var(--char-body)" />
  <stop offset="0.82" stopColor="var(--char-shade)" />
  <stop offset="1"    stopColor="var(--char-deep)" />
</radialGradient>

<linearGradient id={id("rim")} x1="0" y1="0" x2="1" y2="1">
  <stop offset="0"   stopColor="#fff" stopOpacity="0.55" />
  <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
  <stop offset="0.8" stopColor="var(--char-hi)" stopOpacity="0" />
  <stop offset="1"   stopColor="var(--char-hi)" stopOpacity="0.85" />
</linearGradient>

<linearGradient id={id("limb")} x1="0" y1="0" x2="1" y2="0">   {/* cylinder */}
  <stop offset="0" stopColor="var(--char-body)" />
  <stop offset="0.55" stopColor="var(--char-shade)" />
  <stop offset="1" stopColor="var(--char-deep)" />
</linearGradient>

<radialGradient id={id("sphere")} cx="35%" cy="35%" r="70%">    {/* balls, bolts */}
  <stop offset="0" stopColor="var(--char-hi)" />
  <stop offset="1" stopColor="var(--char-deep)" />
</radialGradient>

<radialGradient id={id("spec")} cx="50%" cy="50%" r="50%">      {/* soft gloss */}
  <stop offset="0" stopColor="#fff" stopOpacity="0.85" />
  <stop offset="1" stopColor="#fff" stopOpacity="0" />
</radialGradient>

<linearGradient id={id("visor")} x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stopColor="var(--char-visor-top)" />
  <stop offset="1" stopColor="var(--char-visor)" />
</linearGradient>

<linearGradient id={id("glass")} x1="0" y1="0" x2="1" y2="1">
  <stop offset="0" stopColor="#fff" stopOpacity="0.4" />
  <stop offset="1" stopColor="#fff" stopOpacity="0" />
</linearGradient>

<radialGradient id={id("blush")} cx="50%" cy="50%" r="50%">
  <stop offset="0" stopColor="var(--char-blush)" stopOpacity="0.75" />
  <stop offset="1" stopColor="var(--char-blush)" stopOpacity="0" />
</radialGradient>
```

## Filters (keep to two)

```tsx
<filter id={id("glow")} x="-60%" y="-60%" width="220%" height="220%">
  <feGaussianBlur stdDeviation="1.8" result="b" />
  <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
</filter>
<filter id={id("soft")} x="-20%" y="-20%" width="140%" height="160%">
  <feGaussianBlur stdDeviation="2" />
</filter>
<clipPath id={id("clip")}><rect x="18" y="30" width="84" height="76" rx="34" /></clipPath>
```

- `glow` only on emissive parts (eyes, mouth, screen icons). Catchlights go OUTSIDE it.
- `soft` for AO and contact shadows, always clipped to the surface they fall on.
- Scale `stdDeviation` with the character: ~1.5% of viewBox width.
- Never animate filter values per frame; they repaint the whole element.

## Layer order (back → front)

1. Back parts: antenna stem + ball, arms (tucked behind body)
2. Body fill (radial)
3. Body rim stroke (inset 0.75)
4. Contact AO where arms tuck in (clipped, blurred, 30% opacity)
5. Ears / side bolts: dark ring (r+1, 50%) + sphere + tiny highlight
6. Body gloss: soft ellipse rotated -24° + sharp dot
7. Face plate AO (offset +3, blurred, clipped)
8. Face plate (visor gradient) + inner bevel stroke
9. Eyes (glow group) + catchlights
10. Mouth (when speaking, glow)
11. Glass reflection wedge
12. Cheeks (radial blush)
13. FX (sleep "z", sparkles, thought dots)

## Quick fixes when it "still looks flat"

| Symptom | Fix |
|---------|-----|
| Sticker look | Add the rim stroke and the deep stop; flats have neither |
| Parts look pasted on | Contact AO where they meet; make the back part darker than the body |
| Face looks printed | Visor AO underneath + bevel + glass reflection |
| Eyes dead | Glow filter + 1–2 catchlights, slightly off-centre toward the key light |
| Muddy | Too many gradients at similar values: push hi lighter, deep darker |
| Plastic-toy cheap | Lower gloss opacity to ~0.7; keep one sharp specular dot only |
