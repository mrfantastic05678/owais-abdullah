# Character types: robots, animals, people, anime, heroes, beasts

The shading recipe, parallax rig and animation patterns are the same for every
character. What changes: proportions, face construction, materials and the parts that
carry secondary motion. Reusable code for those parts: `assets/rig-parts.template.tsx`.

## Ground rules for every type

- **Original designs only.** Never recreate an existing franchise character (a known
  anime hero, a Disney princess, a Marvel/DC hero, a game mascot), its costume, emblem,
  colour scheme or name, even "inspired by". Build from the genre's conventions instead
  (a princess archetype, a caped hero archetype).
- **People are depicted with respect.** Attractive means well-drawn: clear shapes, good
  colour, expressive face. No sexualised poses, exaggerated bodies or revealing outfits,
  and never for a child or a child-like character. Kids are drawn as kids: rounded,
  playful, fully clothed.
- **Diversity by default.** Skin tones come from a token set (below); pick to fit the
  brief, and do not default every human to one tone.
- **One mass first.** Whatever the type, the silhouette must read at its smallest size.

## Proportions (heads tall)

| Style | Heads tall | Head width : body width | Use for |
|-------|-----------|--------------------------|---------|
| Mascot blob / bot | 1 (head = body) | 1 : 1 | Corner assistants, avatars |
| Chibi / super-deformed | 2–2.5 | 1 : 0.8 | Kids, cute anime, game companions, small sizes |
| Cartoon kid | 3–4 | 1 : 0.9 | Kids, friendly guides |
| Stylised adult / princess | 5–6 | 1 : 1.1 | Hero sections, storytelling |
| Anime adult / superhero | 6.5–8 | 1 : 1.3 (hero shoulders wider) | Large hero art only |

Under 150 px rendered, use chibi or blob proportions for any type: realistic proportions
turn into noise when small.

## Robots and bots (the Otto family)

- Head-body mass, dark face plate, emissive eyes, one accent part (antenna).
- Materials: glossy plastic (strong gloss, sharp spec dot), brushed metal (linear stripes
  at 8% white, weaker gloss), glass (reflection wedge, bevel).
- Expressions live in the eyes on the plate; mouth only while speaking.
- Secondary motion: antenna ball lags the head (`useSecondary`).

## Animals and mammals (cat, fox, bear, bunny, panda, dog)

- Bean or pear body; head ~60% of the figure at mascot sizes.
- Muzzle patch lighter than the face (its own radial gradient) — gives the snout volume.
- Ears: triangles/ovals with an inner-ear gradient (pink/darker), drawn behind the head
  outline at the base; they flick (rotate 0 → -12° → 0, 180 ms) at random 4–9 s.
- Eyes: dark glossy ovals with two catchlights (big + small); no glow (animals are not
  emissive).
- Fur: suggest with 3–6 tuft shapes on the silhouette (cheeks, chest, tail tip), never
  strands. One lighter belly patch.
- Tail: pivot at the base, wag with `animate` keyframes or a looping sine (`Tail` part);
  wag faster when happy.
- Breathing: body scaleY 1 → 1.02 over 3 s, origin at the feet.
- Nose: small rounded triangle, darkest value on the face, with one spec dot.

## Beasts and creatures (dragon, monster, yeti, slime)

- Bigger mass, smaller eyes relative to head (power), horns or spikes as the accent part.
- Horns: cone gradient (light tip → dark base), drawn behind the head where they attach.
- Jaw: separate group pivoting at the hinge (`rotate(a hingeX hingeY)`) for roar / chew;
  inner mouth dark with a tongue gradient; teeth as small light triangles (no gore).
- Scales or spots: 3–5 shapes in a slightly darker tone, following the body curve.
- Wings: two layers (back wing darker), flap = rotate at the shoulder 0 → -25 → 0.
- Slime/blob: translucent — body gradient with 85% opacity stops, an inner darker blob,
  very large soft gloss; squash and stretch instead of limbs.
- Cute vs scary is mostly eyes and mouth: big eyes + small mouth = cute; small eyes +
  wide jaw = fierce. Keep brand sites on the cute side unless asked.

## Kids and cartoon people

- Round head (circle + slightly wider cheeks), big forehead, features in the lower half.
- Eyes: white sclera, coloured iris with a radial gradient (darker rim), black pupil, two
  catchlights; iris moves inside the sclera for gaze (clip the iris to the sclera).
- Eyelids: a skin-coloured lid shape that slides down for blinks (not scaleY on the eye),
  which also gives sleepy / happy half-lids.
- Eyebrows: separate paths; rotate ±10° and move ±2 units for emotion. They do most of the
  acting.
- Mouth: a small set of shapes (visemes) swapped by state or volume: closed smile, open
  "A", round "O", wide "E", flat "M". See `Mouth` part.
- Hair: 2 layers — back hair (behind head, darker) and front bangs (over the forehead,
  lighter) — each with a sheen band (a lighter curved stroke at 30% white). Front hair
  sways with `useSecondary` (lags head by a spring).
- Clothes: flat-ish colour with one shade band on the side away from the light, and one
  fold line at the elbow/waist. Avoid logos.

## Skin tones (tokens)

```css
--skin-1: #F9D7C1; --skin-1-shade: #E7AE92;   /* light */
--skin-2: #E9B48E; --skin-2-shade: #C98962;
--skin-3: #C68A5E; --skin-3-shade: #9C633D;
--skin-4: #8D5A3B; --skin-4-shade: #6A3F27;
--skin-5: #5C3A27; --skin-5-shade: #3F2618;   /* deep */
--skin-blush: #F28B82;
```

Skin shadows are warm (toward red/orange), never grey. Highlights are soft and broad
(no sharp plastic spec dot on skin; use one only on the nose tip or lips for anime).

## Anime / manga style

- Large eyes (up to 1/4 of face height): tall iris with a dark top gradient (lash shadow),
  bright lower iris, two to three white highlights (one big oval at top-left, one small
  bottom-right), thick upper lash line, thin lower lash.
- Small nose (a single short stroke or shadow), small mouth.
- Hair as big chunky locks with sharp tips, 2–3 tones + a crisp sheen band ("angel ring")
  across the crown. Ahoge (single sticking-up strand) is the accent part.
- Shading is cel-like: one hard-edged shadow shape per part (path with the shade token),
  not soft radial gradients; add a soft gradient only on hair and eyes.
- Rim light: a thin light stroke along the side away from the key light — anime relies
  on it more than the bot recipe.
- Emotion marks (sweat drop, anger cross, blush lines, sparkles) are FX parts that
  appear with moods.

## Princesses and fantasy people

- Stylised adult or chibi proportions; tiara/crown, cape or long hair as the accent and
  secondary-motion part.
- Dress: an A-line silhouette with 2–3 vertical fold shapes and a hem that sways
  (skewX ±3° via `useSecondary` on scroll velocity).
- Metals (crown, jewelry): yellow-gold gradient (light → mid → brown), a sharp spec dot.
- Keep it fully original: no famous princess's dress colours + hair combination.

## Superheroes

- Strong silhouette: wide shoulders, V-taper, simple bold costume blocks (2–3 colours).
- Original emblem: a simple geometric mark (bolt, star, chevron) in a shield or circle —
  never an existing hero's logo.
- Cape: separate group behind the body, hinge at the shoulders; on scroll/pointer it
  follows with a lagging spring and a skew (`Cape` part). Idle: slow 3° flutter.
- Mask/eyes: white eye lenses with a dark outline read as "hero" instantly at small sizes.
- Poses: hands on hips (idle), fist up (cheer), flying (body rotated 70°, cape behind).

## Game characters

- Pick the sub-genre's shape language: round = friendly (platformer), square = sturdy
  (tank), triangular = fast/dangerous (rogue).
- Readable at 64 px is mandatory (game UIs show them small).
- Equipment as separate layers (weapon/tool in the front hand, shield on the back arm)
  so parallax and gestures move them.
- Gestures double as game feedback: hop on success, shake on damage (x ±3, 4 cycles),
  victory pose on completion.
- Pixel-art or 8-bit looks are a different technique (crisp `shape-rendering`, integer
  grid); this recipe is for smooth shaded characters.

## Parallax layers by type (front → back)

| Type | Layers |
|------|--------|
| Robot | eyes · face plate · gloss · arms/ears · body · antenna/back parts |
| Animal | nose/muzzle · eyes · cheeks · front ears tuft · head · back ear · body · tail |
| Human / anime | bangs · eyes+brows · nose/mouth · face · ears · back hair · neck/body · cape |
| Beast | jaw/teeth · eyes · horns front · head · wings · tail |

Front layers move with the gaze (+), back layers against it (−), the main mass stays.

## Sizes where each type works

| Type | Min readable size | Notes |
|------|-------------------|-------|
| Robot / blob | 24 px | Best for launchers |
| Animal (chibi) | 40 px | Ears carry the read |
| Kid / chibi human | 56 px | Eyes + hair carry the read |
| Anime / stylised adult | 160 px | Needs room for eyes and hair |
| Superhero full body | 200 px | Silhouette + cape |
