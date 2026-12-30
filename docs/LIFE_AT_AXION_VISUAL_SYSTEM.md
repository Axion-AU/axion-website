# Life at Axion Visual & Brand System

This document describes the brand hierarchy and reusable components behind *Life at Axion* within the Axion Ventures website (`axion-website`). It preserves Axion's industrial typography, engineering cobalt, Assure vermilion/orange, and static-first Cloudflare Workers architecture.

## 1. Brand Hierarchy

1. **Axion Ventures:** The commercial engineering and software assurance practice.
2. **Life at Axion:** Character-driven branded entertainment. An animated workplace comedy inspired by real events at Axion Ventures, designed to build familiarity, share how we think about software, and lead viewers naturally to Axion's engineering services and products.
3. **Night Shift:** One cinematic lighting aesthetic and setting within *Life at Axion*, not its permanent brand identity. Future episodes, artwork, and scenes may take place at different times of day, in different rooms, or outside the office.

Always preserve the recurring transparency line:
`Inspired by real events. Not necessarily accurate depictions of them.`

## 2. Visual Tokens (`src/styles/global.css`)

| Token | Value | Purpose |
| :--- | :--- | :--- |
| `--color-studio-lamp` | `#f5b963` | Warm tungsten lamp accent for subtle ambient glows and registration hairlines on dark surfaces. |
| `--color-studio-lamp-soft` | `#f8d8a8` | High-contrast warm role and link highlights over `#0b0d10` / `#181d25` dark surfaces. |
| `--color-studio-window` | `#132245` | Cool twilight wash paired with warm interior lamp highlights. |
| `--color-studio-frame` | `#161a22` | Flat frame backdrop behind pre-rendered scenes and portraits. |

Blending primitives in `src/styles/global.css`:
- `.studio-vignette-left`, `.studio-vignette-dark`, `.studio-vignette-engineering`, `.studio-vignette-assure`: tone-matched directional scrims guaranteeing WCAG contrast where headlines meet edge-to-edge artwork.
- `.studio-mask-x`: horizontal alpha feather for multi-zone landscape scenes bridging across split band backgrounds.
- `.studio-mask-cast`: perimeter dissolve calibrated to blend the ensemble cast lineup into `#0b0d10` without clipping characters.
- `.studio-eng-band-bg`: desktop light-to-deep-cobalt (`#e6ecff` to `#0f1f4d`) background split anchoring the Engineering band.

## 3. Reusable Components (`src/components/studio/`)

1. **`LifeAtAxionEpisodes.astro`**
   - Prominent top-of-page showcase on `/life-at-axion`.
   - When `studioEpisodes` has published entries, renders trailers, episodes, or clips with `<video controls>`, captions, optional memorable quote (`ep.quote`), transcripts, and contextual commercial links (`ep.relatedLinks`, such as SlopCheck or Axion Assure).
   - While Season One is unreleased, displays the clean `Season One. Coming soon.` invitation with `Get release updates` CTA and no internal production commentary.

2. **`CharacterCastGrid.astro`**
   - Renders the published cast in a tight `gap-px` architectural matrix with bottom gradient-dissolved portraits, archetype roles, and personality-led bios.
   - Schema is extensible (`StudioCharacter['id']` is `string`); emerging characters such as `Commercial` (`The Optimist`) stay staged in `upcomingStudioCharacters` until approved artwork is ready. Never render placeholders publicly or hardcode cast counts.

3. **`LifeAtAxionMediaShelf.astro`**
   - Renders recurring story locations (`The Workshop`, `Infrastructure`, `The Boardroom`) as a panoramic dark-plate triptych, followed by a quiet, demoted `Behind the scenes` section containing optional development sheets.

4. **`CastLineupStage.astro`**
   - Borderless dark-stage ensemble presentation dissolving `cast-lineup` into `#0b0d10`, used on `/`, `/about`, and `/life-at-axion`.

5. **`StudioBand.astro`**
   - Full-bleed homepage and landing-page feature band supporting `heading`, optional `tagline`, `summary`, CTAs, and `CastLineupStage`.

6. **`StudioPicture.astro`** & **`StudioLightboxDialog.astro`**
   - Responsive `<picture>` wrapper with explicit dimensions (`CLS = 0`) and an accessible native `<dialog>` viewer that binds a single `document` click handler across Astro ClientRouter swaps.

7. **`PageHeader.astro` (`scene` backdrop mode)**
   - Secondary pages opt into full-height right-hand atmospheric backdrops by passing `scene`, `scenePosition`, and optional `scenePriority`.

## 4. Character & Lighting Flexibility

- Preserve canonical proportions, colours, materials, and personalities (for example, Stallard has a smooth rounded ochre top shell with flat dark grey circular side ear discs and no antenna).
- New scenes may use daylight, warm office, outdoor, or Night Shift cinematography as episodes require.
- Characters support Axion's commercial positioning naturally; never invent customer outcomes, testimonials, or release dates.

## 5. Motion Rules (`src/styles/motion.css`)

- Animate compositor properties (`opacity`, `transform`) only.
- Wrap all spatial or ambient animations inside `@media (prefers-reduced-motion: no-preference)`.
- Gate scroll-driven parallax behind `@supports (animation-timeline: view()) and (animation-range: entry)`.
- No heavy runtime 3D engines (Three.js/WebGL) or autoplaying background videos.

## 6. Adding Assets, Characters & Episodes

- **Replacing scenes/locations:** export responsive WebP (`640w`, `960w`, `1344w`) + `1200w` JPEG fallback into `public/images/life-at-axion/` and update `src/data/life-at-axion.ts`.
- **Promoting an upcoming character (for example, `Commercial`):** add approved `portrait-<id>.{webp,jpg}` and `desk-<id>.{webp,jpg}` assets, update `cast-lineup`, move the entry from `upcomingStudioCharacters` into `studioCharacters`, and rebuild.
- **Publishing an episode or clip:** add approved video (`webm` / `mp4`), poster (`1280x720`), `en-AU` WebVTT captions, transcript, optional `quote`, and optional contextual `relatedLinks` to `studioEpisodes` with `status: 'published'`.
