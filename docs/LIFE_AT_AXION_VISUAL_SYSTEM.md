# Life at Axion Visual System

This document describes the reusable Night Shift visual primitives integrated into the Axion Ventures website (`axion-website`). It preserves Axion's industrial typography, engineering cobalt, Assure vermilion/orange, and static-first Cloudflare Workers architecture while giving the site a repeatable framework for edge-integrated character scenes, after-hours studio environments, and future Life at Axion episodes.

## 1. Visual Tokens (`src/styles/global.css`)

| Token | Value | Purpose |
| :--- | :--- | :--- |
| `--color-studio-lamp` | `#f5b963` | Warm tungsten lamp accent for subtle ambient glows, registration hairlines, and decorative borders on dark surfaces. |
| `--color-studio-lamp-soft` | `#f8d8a8` | High-contrast warm caption and role text over `#0b0d10` / `#181d25` dark studio surfaces. |
| `--color-studio-window` | `#132245` | Cool after-hours twilight exterior wash paired with warm interior lamp highlights. |
| `--color-studio-frame` | `#161a22` | Flat frame backdrop behind pre-rendered scenes and cropped studio portraits. |

Blending primitives in `src/styles/global.css`:
- `.studio-vignette-left`, `.studio-vignette-dark`, `.studio-vignette-engineering`, `.studio-vignette-assure`: tone-matched directional scrims guaranteeing WCAG contrast where headlines meet edge-to-edge photography.
- `.studio-mask-x`: horizontal alpha feather for multi-zone landscape scenes bridging across split band backgrounds.
- `.studio-mask-cast`: perimeter dissolve calibrated to blend the seven-character cast lineup into `#0b0d10` without clipping Ethan or Ops.
- `.studio-eng-band-bg`: desktop light-to-deep-cobalt (`#e6ecff` to `#0f1f4d`) background split anchoring the Engineering band.

Existing brand tokens remain authoritative:
- Display & UI font: `Archivo Variable`
- Metadata & labels: `JetBrains Mono` (`tabular-nums`)
- Engineering blue: `#1a4bff` / `#0f1f4d` / `#e6ecff`
- Assure orange: `#ff4518` / `#ff5a33` / `#2b130d` / `#fae6df`
- Obsidian-on-Orange rule: never place white or chalk text on `#ff4518` or `#ff5a33`.

## 2. Reusable Components (`src/components/studio/`)

1. **`StudioPicture.astro`**
   - Renders responsive `<picture>` markup with WebP `srcset` and JPEG fallback.
   - Applies `loading="eager"` + `fetchpriority="high"` strictly when `priority={true}` (LCP image only), and `loading="lazy"` otherwise.
   - Always declares explicit `width` and `height` attributes to prevent layout shift (`CLS = 0`).

2. **`CastLineupStage.astro`**
   - Borderless dark-stage ensemble presentation dissolving `cast-lineup` into `#0b0d10` with subtle ambient glow and bottom floor fade.
   - Used across the homepage `StudioBand`, `/about`, and `/life-at-axion`.

3. **`StudioBand.astro`**
   - Full-bleed Night Shift editorial storytelling stage with directional scrim, optional ambient lamp wash, scroll-driven subtle depth, mobile vertical fade, and integrated `CastLineupStage` footer.

4. **`CharacterCastGrid.astro`**
   - Displays the seven canonical characters (`Ethan`, `Stallard`, `Builder`, `Editorial`, `Intel`, `Strategist`, `Ops`) in a tight `gap-px` architectural matrix with bottom gradient-dissolved portraits.
   - Keeps individual character workstation desk studies behind accessible lightbox triggers (`Workstation study`) so cards stay uncluttered.

5. **`LifeAtAxionMediaShelf.astro`**
   - Renders the three studio locations (`Workshop`, `Infrastructure`, `Boardroom`) as a panoramic dark-plate triptych with scrim-integrated captions, followed by darkroom-matted turnaround reference sheets and the published episode list driven by `getPublishedEpisodes()`.
   - When no episodes are published, displays an honest in-production notice with newsletter signup instead of unfinished drafts or placeholder audio.

6. **`StudioLightboxDialog.astro`**
   - Accessible native `<dialog>` image viewer using `showModal()`, built-in `Escape` dismissal, backdrop click dismissal, and focus restoration.

7. **`StudioSceneFrame.astro`**
   - Retained for editorial contexts inside article bodies where a bordered photographic plate is intentional.

8. **`PageHeader.astro` (`scene` backdrop mode)**
   - Secondary pages opt into full-height right-hand atmospheric backdrops by passing `scene`, `scenePosition`, and optional `scenePriority`. Desktop blends seamlessly through the matching tone vignette; mobile bleeds full-width flush at the bottom of the header with a top fade.

## 3. Multi-Zone Band Architecture (`src/pages/index.astro`)

- **Engineering band:** single semantic DOM switching from vertical flow (tint -> Ethan full-bleed bridge -> deep cobalt capability list) on mobile/tablet to a three-zone horizontal sweep (`#e6ecff` copy -> unobstructed Ethan -> `#0f1f4d` `fdeAreas` column) on desktop.
- **Assure band:** single semantic DOM darkroom where Stallard and the magnifying glass point directly into a translucent dark-glass panel displaying the four real `slopCheckAreas`.

## 4. Character Placement Rules

- Characters support the commercial engineering narrative; they never obscure headlines, pricing, or calls to action.
- Preserve exact character designs, proportions, materials, and roles. Stallard has a smooth rounded ochre top shell with flat dark grey circular side ear discs and no antenna.
- Reserve Ethan for engineering delivery context (`/`, `/services`), Stallard for verification and evidence context (`/`, `/assure`, `/slopcheck`), and the wider ensemble for studio culture and editorial context (`/life-at-axion`, `/about`).
- Avoid boxing studio scenes in generic caption-bar cards when a surface-integrated backdrop or triptych plate fits the layout.

## 5. Motion Rules (`src/styles/motion.css`)

- Animate compositor properties (`opacity`, `transform`) only.
- Wrap all spatial or ambient animations inside `@media (prefers-reduced-motion: no-preference)`.
- Gate scroll-driven parallax behind `@supports (animation-timeline: view()) and (animation-range: entry)`, declaring `animation-timeline` and `animation-range` after the `animation` shorthand.
- No heavy runtime 3D engines (Three.js/WebGL) or autoplaying background videos.

## 6. Replacing Assets from Astra's Render Pipeline

All website derivatives live under `public/images/life-at-axion/`:

- `scenes/` — Responsive focal scenes (`-640w.webp`, `-960w.webp`, `-1248w.webp` or `-1344w.webp`, plus JPEG fallback).
- `cast/` — `cast-lineup.webp` and uniform `474x540` `portrait-<id>.webp` crops.
- `locations/` — Balanced `960x600` triptych plates (`workshop`, `infrastructure`), `572x316` `boardroom` and `desk-<id>` studies, plus widescreen `1344x756` responsive header backdrops (`infrastructure-{640w,960w,1344w}.webp`, `workshop-{640w,960w,1344w}.webp`, and `-1200w.jpg`).
- `sheets/` — Optimised Contact Sheet and Model Study sheets.

To replace a reference-conditioned scene with a final 4K Astra render:
1. Export WebP derivatives at `640`, `960`, and `1344` (or `1248` / `1440`) wide plus a `1200w` JPEG fallback into `public/images/life-at-axion/scenes/`.
2. Update `src`, `srcsetWebp`, `fallbackSrc`, `width`, `height`, and `assetOrigin` for that entry in `src/data/life-at-axion.ts`.
3. Rebuild and run `npm run qa`. No layout or component changes are required.

## 7. Publishing a Completed Episode

1. Confirm final video (`webm` and `mp4`), poster image (`1280x720`), WebVTT captions (`en-AU`), and full text transcript are approved.
2. Place media files under `public/media/life-at-axion/` (or approved CDN host).
3. Add a `StudioEpisode` object with `status: 'published'` to `studioEpisodes` in `src/data/life-at-axion.ts`.
4. `LifeAtAxionMediaShelf.astro` automatically switches from the in-production panel to the accessible `<video controls>` episode shelf with captions and expandable transcripts.
