---
name: "Axion Ventures"
description: "Architectural Signal & Instrument Craft design system for Axion Ventures"
colors:
  orange: "#ff4518"
  orange-ink: "#b82807"
  orange-wash: "rgba(255, 69, 24, 0.1)"
  cobalt: "#1a4bff"
  cobalt-deep: "#1035c2"
  cobalt-glow: "#5e87ff"
  stage: "#0b0d10"
  stage-surface: "#13171d"
  stage-ink: "#f4f4f0"
  stage-muted: "#a4acb8"
  stage-cobalt: "#5e87ff"
  stage-vermilion: "#ff5a33"
  chalk: "#f4f4f0"
  chalk-raised: "#ffffff"
  chalk-ash: "#e7e6e0"
  obsidian: "#111315"
  ink-mid: "#2c313a"
  ink-soft: "#505661"
  ink-faint: "#636a76"
  rule: "rgba(17, 19, 21, 0.14)"
  rule-strong: "rgba(17, 19, 21, 0.32)"
  input-border: "rgba(17, 19, 21, 0.28)"
  swiss-grid-line: "rgba(17, 19, 21, 0.055)"
  blueprint-grid-line: "rgba(255, 255, 255, 0.12)"
typography:
  display:
    fontFamily: "\"Archivo Variable\", \"Archivo\", ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.85rem, 6.8vw, 6rem)"
    fontWeight: 780
    fontStretch: "112%"
    lineHeight: 0.91
    letterSpacing: "-0.04em"
  display-xl:
    fontFamily: "\"Archivo Variable\", \"Archivo\", ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.45rem, 5.2vw, 4.5rem)"
    fontWeight: 780
    fontStretch: "108%"
    lineHeight: 0.94
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "\"Archivo Variable\", \"Archivo\", ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.95rem, 4vw, 3.25rem)"
    fontWeight: 740
    fontStretch: "108%"
    lineHeight: 0.98
    letterSpacing: "-0.03em"
  title:
    fontFamily: "\"Archivo Variable\", \"Archivo\", ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.45rem, 2.5vw, 2.05rem)"
    fontWeight: 700
    fontStretch: "104%"
    lineHeight: 1.06
    letterSpacing: "-0.024em"
  lede:
    fontFamily: "\"Archivo Variable\", \"Archivo\", ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.0625rem, 1.35vw, 1.25rem)"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "normal"
  body:
    fontFamily: "\"Archivo Variable\", \"Archivo\", ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.03125rem"
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: "normal"
  body-sm:
    fontFamily: "\"Archivo Variable\", \"Archivo\", ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.6
  ui:
    fontFamily: "\"Archivo Variable\", \"Archivo\", ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.4
  ui-sm:
    fontFamily: "\"Archivo Variable\", \"Archivo\", ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 700
    lineHeight: 1.2
  label:
    fontFamily: "\"JetBrains Mono\", ui-monospace, SFMono-Regular, monospace"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "0.02em"
    fontFeature: "tabular-nums"
  meta-xs:
    fontFamily: "\"JetBrains Mono\", ui-monospace, SFMono-Regular, monospace"
    fontSize: "0.6875rem"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "0.02em"
    fontFeature: "tabular-nums"
rounded:
  none: "0px"
  sm: "2px"
  md: "4px"
  lg: "6px"
  full: "9999px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  container-sm: "20px"
  lg: "24px"
  xl: "32px"
  container-xl: "48px"
  section-sm: "64px"
  section-lg: "96px"
components:
  button-primary:
    backgroundColor: "{colors.obsidian}"
    textColor: "{colors.chalk}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "10px 20px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.cobalt}"
    textColor: "{colors.chalk-raised}"
  button-orange:
    backgroundColor: "{colors.orange}"
    textColor: "{colors.obsidian}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "10px 20px"
    height: "44px"
  button-orange-hover:
    backgroundColor: "{colors.obsidian}"
    textColor: "{colors.chalk-raised}"
  button-outline:
    backgroundColor: "{colors.chalk-raised}"
    textColor: "{colors.obsidian}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "10px 20px"
    height: "44px"
  button-outline-hover:
    backgroundColor: "{colors.obsidian}"
    textColor: "{colors.chalk-raised}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.obsidian}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "10px 20px"
    height: "44px"
  button-ghost-hover:
    backgroundColor: "{colors.chalk-ash}"
    textColor: "{colors.obsidian}"
  input-field:
    backgroundColor: "{colors.chalk-raised}"
    textColor: "{colors.obsidian}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "10px 14px"
    height: "48px"
  card-surface:
    backgroundColor: "{colors.chalk-raised}"
    textColor: "{colors.obsidian}"
    rounded: "{rounded.md}"
    padding: "28px"
  status-active:
    backgroundColor: "{colors.cobalt}"
    textColor: "{colors.chalk-raised}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "4px 10px"
  status-hold:
    backgroundColor: "{colors.chalk-ash}"
    textColor: "{colors.ink-mid}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "4px 10px"
  status-archive:
    backgroundColor: "{colors.chalk}"
    textColor: "{colors.ink-soft}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "4px 10px"
  bay-orange:
    backgroundColor: "{colors.orange}"
    textColor: "{colors.obsidian}"
    rounded: "{rounded.md}"
    padding: "20px"
  schematic-cobalt:
    backgroundColor: "{colors.cobalt}"
    textColor: "{colors.chalk-raised}"
    rounded: "{rounded.md}"
    padding: "20px"
---

# Design System: Axion Ventures

## Overview

**Creative North Star: "Swiss Kinetic Spec & Signal Grid"**

Axion Ventures operates like an engineering specification sheet turned live control panel: warm drafting-paper chalk ground (`#f4f4f0`) over an exposed 12-column hairline grid, disciplined obsidian typography (`#111315`), and two purposeful signal instruments: an International Orange (`#ff4518`) fixed-scope pricing bay and a Blueprint Cobalt (`#1a4bff`) interactive system schematic. Rather than hiding pricing, technical state, or paused venture status behind soft gradients and marketing fluff, every surface makes architecture, scope, and accountability inspectable at a glance.

The system balances crisp Swiss editorial grid rigor with kinetic clarity. Surfaces sit strictly flat against 1px structural rules and crisp 0px to 4px corners, using motion only for gentle `settle-in` entrance (starting at `0.92` opacity so above-the-fold prose never vanishes) and crisp `150ms` to `200ms` state feedback on interactive toggles, arrows, and schematic traces. Browser-surface theming enforces light mode throughout (`color-scheme: light`, `<meta name="theme-color" content="#f4f4f0">`), paired with an obsidian custom scrollbar (`#111315` thumb on `#e8e8e2` track turning `#1a4bff` on hover), International Orange text selection (`#ff4518` background with `#111315` ink), and orange input carets.

Visual rejections confirmed in the build include tracking cookies or deceptive UI patterns, decorative glassmorphism blurs over content cards, inflated SaaS gradients, uninlined icon fonts, and white text on International Orange fills.

**Key Characteristics:**
- Drafting-paper neutral ground (`#f4f4f0`) alternating with Chalk Ash (`#e8e8e2`), Signal White (`#ffffff`), and an Obsidian (`#111315`) footer anchor
- Exposed 12-column hairline grid (`rgba(17, 19, 21, 0.055)`) on hero and page headers, paired with a 40px × 40px Blueprint Cobalt grid (`rgba(255, 255, 255, 0.12)`) on live technical schematics
- Two calibrated signal accents: International Orange (`#ff4518`, paired exclusively with Obsidian ink `#111315`) and Blueprint Cobalt (`#1a4bff`, paired with Pure Signal White `#ffffff` and Cyan Signal LEDs `#38e8ff`)
- Self-hosted `Archivo Variable` (weights 400–800) paired with tabular `JetBrains Mono` (weights 400–600) for technical indices, durations, and gate diagnostics
- Progressive-enhancement static-first Astro architecture with hydrated React interactive islands (`HeroAssessmentBay`, `HeroBlueprintSchematic`, `EngageExplorer`, `SignalExplorer`, `AssessmentAdvisor`, `VentureModelToggle`, `ContactForm`)

## Colors

The palette pairs warm drafting-paper neutrals and deep obsidian ink with two functional signal families—International Orange for commercial action and fault/invalid indicators, and Blueprint Cobalt for live technical architecture, focus states, and interactive verification.

### Primary
- **International Orange** (`#ff4518`): High-visibility commercial and interactive signal fill used on the hero assessment bay (`HeroAssessmentBay`), the Assessment Advisor header, primary orange action buttons, the active navigation underline, article unordered list dashes, text selection background, input caret color, the center square of the Axion logo mark, and the dot inside `hold` status pills.
- **Deep Signal Orange** (`#b82807`): Accessible high-contrast dark orange (`--destructive`) reserved for small monospace numerals, section/step indices (`01`–`04`, `01`–`09`), ordered list markers, inline link underlines in `.body-copy`, active mobile nav state, and invalid field borders (`aria-[invalid=true]`) on light chalk or white backgrounds.
- **Orange Signal Wash** (`rgba(255, 69, 24, 0.1)`): Translucent orange tint used as the background fill for rejected, failed, or warning gate banners in interactive case-study explorers (`EngageExplorer`, `SignalExplorer`).

### Secondary
- **Blueprint Cobalt** (`#1a4bff`): Technical system ground and primary interactive focus/hover color. Used as the base fill of `.blueprint-grid-bg` (`HeroBlueprintSchematic`), active `Status` pill fills, active step/tab highlights inside `EngageExplorer`, `SignalExplorer`, and `VentureModelToggle`, hover fills on obsidian buttons and navigation links, link underlines in `.article`, scrollbar thumb hover, and the global `:focus-visible` outline (`2px solid #1a4bff`, `outline-offset: 3px`).
- **Deep Blueprint Cobalt** (`#0f32b8`): Recessed cobalt plate fill inside the Blueprint Schematic for resting (`40%` opacity), selected (`90%` opacity), and paused-selected (`55%` opacity) node cards, the `BUS` terminal (`50%` opacity), and the bottom diagnostic readout panel (`75%` opacity).
- **Cyan Signal LED** (`#38e8ff`): High-luminance technical indicator used on live schematic trace lines, active junction dots, glowing live status LEDs (`box-shadow: 0 0 0 3px rgba(56, 232, 255, 0.22)`), the active `Status` pill indicator dot, and stack metadata readouts over Deep Blueprint Cobalt.

### Neutral
- **Chalk Bone** (`#f4f4f0`): Default page background (`--background`), browser `theme-color`, sticky header translucent backdrop (`95%` opacity with `backdrop-blur-sm`), recessed inset card backgrounds inside white sections, and inverse text on obsidian fills.
- **Pure Signal White** (`#ffffff`): Elevated surface plate (`--card`, `--popover`) for tier selector cards inside the orange bay, venture cards, case-study inspect buttons, form inputs/textareas, mobile nav drawer, and inverse typography on Blueprint Cobalt surfaces.
- **Chalk Ash** (`#e8e8e2`): Alternating full-bleed band surface (`--secondary`, `--muted`) used on the Ventures section, `hold` status badge background, interactive explorer header/hover fills, inline `<code>` chips, and custom scrollbar track.
- **Obsidian Ink** (`#111315`): Primary foreground ink (`--foreground`), display headings, primary button fill (`--primary`), dark footer ground, structural `1px` panel borders, custom scrollbar thumb, and required foreground ink on International Orange (`#ff4518`) surfaces.
- **Slate Ink** (`#2e333b`): Default reading ink for body copy (`.body-copy`, `.article`, `.lede`), hero sub-headline, tech stack pills, and `hold` status badge text.
- **Muted Technical Ink** (`#525862`): Secondary metadata ink (`--muted-foreground`) for turnaround durations, `SectionHeader` `number / label` tags, operating model details, policy numbers, table headers, and input placeholder text (`70%` opacity).
- **Faint Graphite** (`#676e7a`): Low-emphasis metadata dot color used inside `archive` status badges.
- **Hairline Rule** (`rgba(17, 19, 21, 0.14)`): Default border token (`--border`) applied globally via `* { border-color: var(--color-rule); }`, row dividers, principle cards, and table borders.
- **Strong Hairline Rule** (`rgba(17, 19, 21, 0.34)`): Reinforced border for the sticky header bottom edge, form input/textarea outlines, mobile menu button border, and dashed `1px` borders on paused venture availability callouts and `hold` status pills.
- **Input Border** (`rgba(17, 19, 21, 0.28)`): Base Shadcn `--input` border token in `:root`.
- **Swiss Grid Hairline** (`rgba(17, 19, 21, 0.055)`): Subtle vertical column guide lines rendered across `.swiss-grid-bg`.
- **Blueprint Grid Hairline** (`rgba(255, 255, 255, 0.12)`): Orthogonal `40px × 40px` hairline grid rendered over Blueprint Cobalt in `.blueprint-grid-bg`.

### Named Rules
**The Obsidian-on-Orange Rule.** Never place white (`#ffffff`) or chalk (`#f4f4f0`) text over International Orange (`#ff4518`); always pair `#ff4518` fills with Obsidian Ink (`#111315`) to maintain WCAG AA >=4.5:1 contrast, and use Deep Signal Orange (`#b82807`) whenever orange accents appear as small text or numerals on light chalk/white grounds.

**The Focus-Ring Contrast Rule.** Global `:focus-visible` uses a `2px solid #1a4bff` outline with `3px` offset; when an interactive control sits on an International Orange (`#ff4518`) surface (such as the tier switch), override `:focus-visible` to `#ffffff` (`outline-offset: 2px`) so focus remains crisp against warm saturation.

## Typography

**Display Font:** `"Archivo Variable", "Archivo"` (self-hosted via `@fontsource-variable/archivo`, fallback `ui-sans-serif, system-ui, sans-serif`)
**Body Font:** `"Archivo Variable", "Archivo"` (self-hosted variable sans, fallback `ui-sans-serif, system-ui, sans-serif`)
**Label/Mono Font:** `"JetBrains Mono"` (self-hosted weights 400, 500, 600 via `@fontsource/jetbrains-mono`, fallback `ui-monospace, SFMono-Regular, monospace`)

**Character:** Tight, high-density neo-grotesque display headings (`-0.022em` to `-0.036em` tracking with `0.94`–`1.06` leading) collide cleanly with uppercase, wide-tracked, tabular monospace metadata (`JetBrains Mono`) to give editorial prose the precision of an engineering specification.

### Hierarchy
- **Display** (`800`, `clamp(2.85rem, 6.2vw, 5.5rem)`, line-height `0.94`, letter-spacing `-0.036em`): `.display-hero` used exclusively for the homepage first-viewport `h1` (`text-wrap: balance`).
- **Display XL** (`800`, `clamp(2.5rem, 5.4vw, 4.75rem)`, line-height `0.96`, letter-spacing `-0.032em`): `.display-xl` used for inner `PageHeader` `h1` titles.
- **Headline** (`700`, `clamp(2rem, 4.2vw, 3.5rem)`, line-height `1`, letter-spacing `-0.028em`): `.display-lg` used for major section close statements such as the homepage Contact CTA heading.
- **Title** (`700`, `clamp(1.5rem, 2.6vw, 2.15rem)`, line-height `1.06`, letter-spacing `-0.022em`): `.display-md` used for `SectionHeader` `h2` titles, case study titles, venture card names, and service row headings (plus `.article h2` at `clamp(1.5rem, 2.5vw, 2rem)` and `.article h3` at `1.35rem`, weight `600`).
- **Lede** (`400`, `clamp(1.0625rem, 1.35vw, 1.25rem)`, line-height `1.5`): `.lede` introductory copy inside `PageHeader` and section summaries.
- **Body** (`400`, `1rem` base / `1.03125rem` `.body-copy` / `1.0625rem` `.article`, line-height `1.6`–`1.68`): Editorial and case-study prose in Slate Ink (`#2e333b`) with `text-wrap: pretty`, `600` weight bolding in Obsidian (`#111315`), and `tabular-nums` inside tables.
- **Label** (`500`–`600`, `0.75rem` `.label-mono` and `11px`–`13px` inline monospace labels, letter-spacing `0.02em`, sentence case, `tabular-nums`): Technical indices, status badges, node labels, stack tags, turnaround timings, and `link-arrow` actions (never below an `11px` floor).

### Named Rules
**The Tabular Monospace Rule.** Every numeric index, fee (`A$490`, `A$9,900`), year, turnaround duration, table cell, and `JetBrains Mono` label enforces `font-variant-numeric: tabular-nums` so columns and interactive switches never jitter horizontally when toggled.

## Layout

Page structure anchors to `.container-page`, a centered `90rem` (`1440px`) maximum-width frame with responsive inline padding (`20px` base, `32px` from `48rem` `md`, `48px` from `80rem` `xl`). Major vertical sections alternate full-bleed surface bands (`bg-chalk` with `.swiss-grid-bg`, `bg-chalk-ash`, `bg-chalk-raised`, and `bg-obsidian` footer) separated by full-width `1px solid #111315` horizontal borders, with `64px` (`py-16`) vertical section padding expanding to `96px` (`md:py-24`) on tablet and desktop.

The hero and page-header grids expose `.swiss-grid-bg`: 4 vertical hairline columns below `48rem` and 12 equal hairline columns (`calc(100% / 12)`) at `48rem` and above. On the homepage first viewport, desktop (`lg`) splits `7:5` between the monumental `h1`, concrete intro, and interactive `HeroAssessmentBay` (left 7 columns) and the full-height `HeroBlueprintSchematic` (right 5 columns). Custom Tailwind breakpoint `--breakpoint-xs` (`30rem` / `480px`) supplements standard `sm` (`40rem`), `md` (`48rem`), `lg` (`64rem`), and `xl` (`80rem`) breakpoints, keeping all layouts overflow-free down to `320px`.

### Named Rules
**The Exposed Structural Grid Rule.** Grid columns are not invisible scaffolds; hero and header sections render `.swiss-grid-bg` vertical hairlines (`rgba(17, 19, 21, 0.055)`), and technical schematics render `.blueprint-grid-bg` `40px × 40px` orthogonal lines (`rgba(255, 255, 255, 0.12)`), tying typography, buttons, and cards directly to visible engineering coordinates.

## Elevation & Depth

This is a **strictly flat, surface-and-rule system**. Cards, interactive bays, navigation drawers, and buttons rely on crisp `1px` or `2px` structural borders (`#111315` for primary modules and `rgba(17, 19, 21, 0.14)` for internal divisions) and surface stepping (`#f4f4f0` -> `#e8e8e2` -> `#ffffff`) rather than drop shadows.

### Named Rules
**The Flat-By-Default Rule.** Cards, buttons, panels, and mobile drawers carry zero wide drop shadows; hierarchy and selection are communicated through `1px` to `2px` obsidian or chalk borders and clear surface contrast.

## Shapes

Geometry is crisp, rectilinear, and technical across every surface:
- **Section Bands, Cards & Interactive Bays (`0px` radius):** Full-width horizontal sections, dividers, architectural panels (ventures, assessments, contact container, `HeroAssessmentBay`, `HeroBlueprintSchematic`, `EngageExplorer`, `SignalExplorer`, `AssessmentAdvisor`, `VentureModelToggle`), `.article` blockquotes (`1px solid #111315` left border), and the square geometric `Logo` (`36 × 36` SVG viewBox with `1.5px`–`2px` strokes) stay sharp at `0px`, preventing nested rounded card borders.
- **Micro Badges & Segmented Pills (`2px` radius, `--radius-sm`):** `Status` pills (`Production`, `Deployed`, `On hold`, `Paused`), tech-stack chips, schematic node buttons, and segmented toggle buttons (`VentureModelToggle`).
- **Interactive Controls & Drawers (`4px` radius, `--radius-md` / `--radius-card`):** Action buttons, inputs, textareas, tier buttons inside interactive bays, and the mobile nav drawer.
- **Circular Indicators Only (`9999px` radius):** Reserved strictly for the `HeroAssessmentBay` pill switch track/thumb and `6px`–`10px` status LED dots.
- **Dashed Border State Semantics:** Solid `1px` borders denote active, verified, or commercial components; dashed `1px` borders (`border-dashed`) denote paused, on-hold, or non-operational concepts (`Status` `hold` tone, venture `availability` disclosure boxes, and `Nexus Mutual` / `MunchRun` nodes and bus traces inside `HeroBlueprintSchematic`).

### Named Rules
**The Dashed-Means-Paused Rule.** Paused or on-hold concepts (`Nexus Mutual`, `MunchRun`) and `hold` status badges must render with `1px dashed` borders and open ring indicators rather than solid borders or glowing LEDs, visually distinguishing unlaunched concepts from live production systems.

## Components

Every component is built for tactile clarity, deterministic `150ms`–`200ms` transitions, and WCAG AA `>=44px` interactive hit targets (`h-11` / `min-h-11` for buttons/nodes, `h-12` / `min-h-12` for inputs and primary bay CTAs).

### Buttons
- **Shape:** Crisp rectilinear corners (`4px` radius) with `14px` weight `600` `Archivo Variable` label and `8px` (`gap-2`) spacing to an inline `16 × 16` square-cap `1.5px` SVG arrow (`IconArrow`).
- **Primary (`default`):** Obsidian background (`#111315`) with Chalk Bone text (`#f4f4f0`), padding `10px 20px` (`h-11`, `44px`; `h-10` `40px` in compact header CTA).
- **Signal Action (`orange`):** International Orange background (`#ff4518`) with Obsidian Ink (`#111315`), padding `10px 20px` (`h-11`).
- **Hover / Focus:** Primary shifts to Blueprint Cobalt (`#1a4bff`) with Pure Signal White text (`#ffffff`) over `150ms`; Orange shifts to Obsidian (`#111315`) with Pure Signal White text (`#ffffff`); Focus renders the `2px` Blueprint Cobalt outline (`3px` offset).
- **Secondary / Outline / Ghost / Link:** `outline` uses `1px solid #111315` border on `#ffffff` (or `#f4f4f0` on the close card) turning solid Obsidian with white text on hover; `ghost` uses transparent ground turning `#e8e8e2` on hover; `link` uses `#1a4bff` text with `hover:underline`, while `.link-arrow` pairs `12px` uppercase `JetBrains Mono` text with a `3px` arrow nudge (`180ms cubic-bezier(0.22, 1, 0.36, 1)`).

### Chips
- **Style:** `Status` badges (`2px` radius, `1px` border, `4px 10px` padding, `11px` sentence-case `JetBrains Mono` with `0.02em` tracking) paired with a `6px` circular indicator dot (`rounded-full`); stack tags use `2px` radius, `1px solid rgba(17,19,21,0.14)`, `#ffffff` fill, and `11px` `JetBrains Mono` in Slate Ink (`#2e333b`).
- **State:** `active` tone uses `#1a4bff` fill, `#111315` solid border, `#ffffff` text, and `#38e8ff` LED dot; `hold` tone uses `#e8e8e2` fill, dashed `rgba(17,19,21,0.34)` border, `#2e333b` text, and `#ff4518` dot; `archive` tone uses `#f4f4f0` fill, hairline rule border, `#525862` text, and `#676e7a` dot.

### Cards / Containers
- **Corner Style:** `4px` radius (`--radius-card`) across all cards and interactive modules.
- **Background:** Pure Signal White (`#ffffff`) on Chalk Bone (`#f4f4f0`) or Chalk Ash (`#e8e8e2`) grounds; Chalk Bone (`#f4f4f0`) for inset cards inside white bands (such as the Principles and Policy Index cards).
- **Shadow Strategy:** Flat at rest (see `Elevation & Depth`); `0 6px 18px rgba(17, 19, 21, 0.16)` only on the active tier plate in `HeroAssessmentBay`.
- **Border:** `1px solid #111315` on major venture cards, contact close card, policy index card, and all interactive explorers; `1px solid rgba(17, 19, 21, 0.14)` on secondary principle cards; `1px dashed rgba(17, 19, 21, 0.34)` on paused venture availability callouts.
- **Internal Padding:** `16px`–`20px` (`p-4`–`p-5`) on compact interactive bays and principle cards; `24px`–`32px` (`p-6`–`p-8`) on venture and contact containers; `48px` (`md:p-12`) on the homepage contact close card.

### Inputs / Fields
- **Style:** `48px` height (`h-12`, `min-h-32` / `128px` on `Textarea`), `4px` radius, `1px solid rgba(17, 19, 21, 0.34)` (`border-rule-strong`), `#ffffff` fill, `10px 14px` padding (`px-3.5 py-2.5`), `1rem` (`16px`) Obsidian text with `rgba(82, 88, 98, 0.7)` placeholder.
- **Focus:** Shifts border to Blueprint Cobalt (`#1a4bff`) (`focus-visible:border-cobalt focus-visible:outline-none`).
- **Error / Disabled:** Validation errors set `aria-[invalid=true]:border-orange-ink` (`#b82807`); disabled fields use `disabled:cursor-not-allowed disabled:opacity-50`.

### Navigation
- **Style & Typography:** Sticky top bar (`h-16` / `64px` mobile, `h-[4.5rem]` / `72px` desktop) in `rgba(244, 244, 240, 0.95)` with `backdrop-blur-sm` and `1px solid rgba(17, 19, 21, 0.34)` bottom border. Houses the `32px × 32px` geometric `Logo` + stacked wordmark (`Axion` `13px` weight `800`, `Ventures` `11px` weight `700` `#525862`), 5 `14px` weight `500` journey-aligned links (`Assessments`, `Services`, `Work`, `Ventures`, `About`), and `40px`-tall Obsidian `Contact` button. Policies and secondary links live cleanly in the footer and governance sections.
- **States & Mobile:** Resting links use `#2e333b` turning `#1a4bff` on hover; active route (`aria-current="page"`) renders `#111315` with a `2px` `#ff4518` bottom bar. Below `768px` (`md`), a native `<details id="mobile-nav">` menu button (`44px` tall, `#ffffff` fill, `11px` sentence-case `JetBrains Mono`) opens a `4px`-radius `#ffffff` drawer (`2px solid #111315`, flat with zero wide shadow) containing the 5 primary links plus `Contact Axion` (`44px`-minimum targets), auto-closing on `astro:page-load`.

### Interactive Control Bays & Schematics
- **Orange Assessment Control Bay (`HeroAssessmentBay`):** `4px`-radius `#ff4518` panel with `1px solid #111315` border. Houses a `role="switch"` toggle (`44px × 44px` hit target, `#111315` track, `#ffffff` `16px` thumb sliding `20px` in `200ms`), two selectable white tier cards (`A$490` / `A$9,900`, active card gains `1px` obsidian ring, `0 6px 18px rgba(17,19,21,0.16)`, and `#ff4518` dot), an obsidian `Book assessment` CTA linking to `/contact?topic=...`, and a hairline-separated summary footer.
- **Blueprint Cobalt System Schematic (`HeroBlueprintSchematic`):** `4px`-radius `.blueprint-grid-bg` panel (`#1a4bff` + `40px` white grid lines) with `1px solid #111315` border. Left `BUS` terminal routes a vertical spine and center-aligned branch traces into 4 `min-h-11` node buttons: live systems (`Fusion Engage`, `Fusion Signal`) use solid white-alpha borders, `#0f32b8` fills, solid cyan (`#38e8ff`) traces when selected, and glowing cyan LEDs; paused concepts (`Nexus Mutual`, `MunchRun`) use dashed borders, dashed traces, and hollow ring indicators. Selecting any node updates the recessed `#0f32b8` readout panel below (`#38e8ff` stack string + `Inspect` link).
- **Case Study & Scope Explorers (`EngageExplorer`, `SignalExplorer`, `AssessmentAdvisor`, `VentureModelToggle`):** All secondary interactive React islands follow the same `4px`-radius `1px solid #111315` outer plate with an Obsidian (`#111315`), International Orange (`#ff4518`), or Chalk Ash (`#e8e8e2`) header strip, `#1a4bff` active tab selection, `#1a4bff` 10%-tint pass state, and `rgba(255, 69, 24, 0.1)` + `#b82807` border fail/gate state.

## Do's and Don'ts

### Do:
- **Do** pair International Orange (`#ff4518`) backgrounds strictly with Obsidian Ink (`#111315`) text and Deep Signal Orange (`#b82807`) for small orange labels or indices on Chalk Bone (`#f4f4f0`) and Pure Signal White (`#ffffff`).
- **Do** use solid `1px` borders and glowing Cyan Signal LEDs (`#38e8ff`) for live production systems, and `1px dashed` borders with hollow rings for paused or on-hold concepts (`Nexus Mutual`, `MunchRun`).
- **Do** keep `font-variant-numeric: tabular-nums` (`tabular`) active on all `JetBrains Mono` labels, indices, pricing numerals, turnaround times, and data tables.
- **Do** enforce `min-h-11` (`44px`) minimum touch targets on buttons, navigation links, and schematic node triggers, and clamp all motion under `prefers-reduced-motion: reduce`.
- **Do** inline all geometric SVG icons (`1.5px` square-cap strokes) and keep `settle-in` entrance animations starting at `opacity: 0.92` so first-viewport content is immediately readable.

### Don't:
- **Don't** put white (`#ffffff`) or Chalk Bone (`#f4f4f0`) body/UI text on International Orange (`#ff4518`) surfaces.
- **Don't** use drop shadows on resting cards or containers; reserve shadows exclusively for active selection states in `HeroAssessmentBay` / `HeroBlueprintSchematic`, LED halos, and the mobile nav drawer.
- **Don't** introduce circular pills (`rounded-full`) on buttons, cards, or status tags; reserve `9999px` strictly for the `HeroAssessmentBay` switch track/thumb and status indicator dots.
- **Don't** import external icon-font packages (such as Lucide runtime glyphs) or uninlined icon sheets when extending components.
- **Don't** start hero or section reveal animations from `opacity: 0` or add dark-mode overrides (`color-scheme` is intentionally locked to `light`).
