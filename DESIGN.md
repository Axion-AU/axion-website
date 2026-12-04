---
name: "Axion Ventures"
description: "Quiet Warm Linen editorial design system for Axion Ventures"
colors:
  paper: "#f8f6f3"
  surface: "#ffffff"
  inset: "#efece8"
  ink: "#1c1917"
  ink-mid: "#44403c"
  ink-soft: "#57534e"
  ink-faint: "#78716c"
  rule: "rgba(28, 25, 23, 0.1)"
  rule-strong: "rgba(28, 25, 23, 0.24)"
  accent: "#2563eb"
  accent-hover: "#1d4ed8"
  accent-wash: "rgba(37, 99, 235, 0.08)"
  danger: "#b91c1c"
typography:
  display:
    fontFamily: "\"Instrument Serif\", Georgia, serif"
    fontSize: "clamp(2.65rem, 5.8vw, 4.35rem)"
    fontWeight: 400
    lineHeight: 1.06
    letterSpacing: "-0.02em"
  display-xl:
    fontFamily: "\"Instrument Serif\", Georgia, serif"
    fontSize: "clamp(2.25rem, 4.5vw, 3.5rem)"
    fontWeight: 400
    lineHeight: 1.08
    letterSpacing: "-0.015em"
  headline:
    fontFamily: "\"Instrument Serif\", Georgia, serif"
    fontSize: "clamp(1.85rem, 3.2vw, 2.5rem)"
    fontWeight: 400
    lineHeight: 1.12
    letterSpacing: "-0.01em"
  title:
    fontFamily: "\"Instrument Serif\", Georgia, serif"
    fontSize: "clamp(1.45rem, 2.2vw, 1.85rem)"
    fontWeight: 400
    lineHeight: 1.18
    letterSpacing: "-0.01em"
  lede:
    fontFamily: "\"DM Sans\", ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.0625rem, 1.3vw, 1.2rem)"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "normal"
  body:
    fontFamily: "\"DM Sans\", ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.03125rem"
    fontWeight: 400
    lineHeight: 1.68
    letterSpacing: "normal"
  label:
    fontFamily: "\"DM Mono\", ui-monospace, SFMono-Regular, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.35
    letterSpacing: "0.02em"
    fontFeature: "tabular-nums"
rounded:
  none: "0px"
  sm: "2px"
  md: "4px"
  lg: "6px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  container-sm: "20px"
  lg: "24px"
  container-md: "36px"
  xl: "48px"
  section-sm: "56px"
  section-lg: "96px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.surface}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "10px 20px"
    height: "44px"
  button-outline:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "10px 20px"
    height: "44px"
  input-field:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "10px 14px"
    height: "48px"
  card-surface:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "28px"
---

# Design System: Axion Ventures

## Overview

Axion Ventures uses a quiet editorial paper palette (`#f8f6f3` Warm Linen ground, `#ffffff` surface frames, `#efece8` Stone Wash bands) paired with `Instrument Serif` display headings, `DM Sans` body text, and `DM Mono` metadata, with Signal Blue (`#2563eb`) as the sole interactive accent. Pages follow a calm single-accent rhythm inside a `68rem` reading frame (`container-page`), with subtle `1px` rules (`rgba(28, 25, 23, 0.1)`) and zero drop shadows.

## Colors

- **Warm Linen** (`#f8f6f3`): Default page background (`--color-paper`) and translucent header ground.
- **Pure White** (`#ffffff`): Surface panels (`--color-surface`) for assessment cards, venture frames, contact form container, and product screenshots.
- **Stone Wash** (`#efece8`): Alternating quiet section band (`--color-inset`) and footer ground.
- **Ink** (`#1c1917`), **Ink Mid** (`#44403c`), **Ink Soft** (`#57534e`): Primary display ink, reading prose, and secondary captions.
- **Signal Blue** (`#2563eb`, hover `#1d4ed8`): Single accent colour reserved for primary actions, text links, focus outlines, inline bullets, and the bottom-right corner bracket of the square logo mark.

## Typography

- **Display Font:** `"Instrument Serif"` (`400` normal and `400` italic, self-hosted via `@fontsource/instrument-serif`).
- **Body Font:** `"DM Sans"` (`400`, `500`, `600`, self-hosted via `@fontsource/dm-sans`).
- **Mono Font:** `"DM Mono"` (`400`, `500`, self-hosted via `@fontsource/dm-mono`), kept in sentence case at `>=11px` with `tabular-nums`.

## Rules

- Keep surfaces strictly flat with zero drop shadows and no nested rounded card borders.
- Keep `DM Mono` functional labels at `11px` or larger, in sentence case rather than multi-word all-caps.
- Reserve Signal Blue (`#2563eb`) as the only chromatic accent outside product screenshots.
- Enclose prose inside `68rem` containers and keep paragraphs concise (`<=62ch`).
