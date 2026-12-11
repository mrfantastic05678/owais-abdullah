# Anatomy, proportions and what failed

## Proportions that read as "cute"

- Head-body as ONE mass (gumdrop / rounded square, `rx` ≈ 40% of width). Separate heads
  double the part count and halve readability at small sizes.
- Face plate (visor/screen) ≈ 75% of body width, upper-middle. Eyes sit slightly below
  the plate's centre; lower eyes = younger, cuter.
- Eyes: tall pills (w:h ≈ 9:14 in a 120 viewBox) spaced ~28 units apart. Close-set eyes
  read worried, wide-set read dopey.
- One accent part on top (antenna, sprout, ear tuft) in the warm counter colour. It gives
  the silhouette a unique read and a pulse target for "thinking".
- Cheeks: soft blush on the body just below the plate's lower corners.
- Total parts visible at mascot size: body, plate, eyes, antenna, two arms, two ears.
  That is the ceiling.

## Parts by size

| Rendered size | Include | Leave out |
|---------------|---------|-----------|
| 24–48 px (avatars) | Body, plate, eyes, antenna | Arms, ears, cheeks, FX |
| 48–120 px (launcher) | + paddle arms, ear bolts, cheeks | Hands, fingers, feet, mouths at rest |
| 120–300 px (cards, empty states) | + mouth shapes, eyebrows via plate bevel, simple props | Fingers |
| 300 px+ (hero) | + mitten hands, feet/hover base, props, extra parallax layers, secondary motion | Anything not driven by a state or the light model |

## Arms: the iteration that worked

| Version | Shape | Verdict |
|---------|-------|---------|
| 1 | Straight capsules (13×24, rx 6.5) rotated 14°, behind body; ear bolts at eye height | Good base, felt stuck-on |
| 2 | Thin arms, ball shoulder joints on the body edge, ball hands | Read as stick/spider legs; joints read as knobs |
| 3 | Chunky arms in FRONT of the body edge, cuff line, mitten hand + thumb | Hands unreadable at 70 px, looked lumpy |
| 4 ✓ | Back to v1 placement, polished: tapered paddle (5 r shoulder → 7 r end, 19 long), cylinder gradient, highlight streak, behind body, contact AO on body, ear bolts in a dark ring | Reads as arms at every size |

Paddle path (local coords, hanging down from the shoulder at 0,0):

```
M -5 0 A 5 5 0 0 1 5 0 L 7 19 A 7 7 0 0 1 -7 19 Z
```

Shoulders at (15, 71) and (105, 71) on a body spanning x 18–102: about half the arm
hides behind the body, which IS the shoulder. Rest angles ±16° (outward).

## General lessons

- Users judge limbs first. Budget iterations for them; ship the preview early.
- When a part "doesn't look like X", remove detail before adding it.
- Joints, bolts and balls are knobs unless the character is big. Hide joints behind mass.
- Anything symmetrical and static looks dead: let one arm be the gesture arm.
- Keep the face plate darker than the body; emissive eyes need a dark field to glow.
- Check every change at the smallest size the character renders.

## Non-robot characters

The same recipe works for creatures, blobs, food, plants:

| Character | Body | Face plate | Accent part | Limbs |
|-----------|------|-----------|-------------|-------|
| Blob / slime | Rounded drop, translucent gloss bigger | None, eyes on body with dark sclera | Drip | None; squash-and-stretch instead |
| Animal (cat, fox) | Bean body | Muzzle patch lighter than body | Ears (triangles, inner ear gradient) | Paddle paws |
| Plant / sprout | Pot + leaf head | None | Leaves (sway on scroll) | Leaves as arms |
| Product mascot (cup, box) | The product's silhouette | Label area as face | Steam / lid | Paddles |

Keep: one mass, one light, AO where parts meet, emissive or high-contrast eyes.
