---
name: TKG Ventures
description: Warm paper, cool night and confident service typography.
colors:
  paper: "rgb(247 245 241)"
  paper-raised: "rgb(255 255 255)"
  paper-sunk: "rgb(239 236 229)"
  ink: "rgb(28 26 23)"
  ink-soft: "rgb(85 80 74)"
  ink-mute: "rgb(111 105 96)"
  line: "rgb(223 218 209)"
  line-strong: "rgb(199 193 181)"
  night: "rgb(14 18 25)"
  night-soft: "rgb(26 32 41)"
  night-line: "rgb(44 52 64)"
  accent: "rgb(31 92 168)"
  accent-ink: "rgb(27 76 138)"
  accent-soft: "rgb(230 237 247)"
  accent-contrast: "rgb(255 255 255)"
  accent-bright: "rgb(127 182 242)"
  danger: "rgb(163 47 42)"
  ok: "rgb(22 111 78)"
  lighting-accent: "#795125"
  lighting-ink: "#68451E"
  lighting-soft: "#F7EDDD"
  lighting-bright: "#F3CC92"
  lighting-glow: "#DDAF70"
typography:
  display:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "5.5rem"
    fontWeight: 600
    lineHeight: 0.92
    letterSpacing: "-0.045em"
  headline:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "2.75rem"
    fontWeight: 600
    lineHeight: 1.06
    letterSpacing: "-0.032em"
  title:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.022em"
  body:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "1rem"
    lineHeight: 1.65
    letterSpacing: "0em"
  label:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "0.1em"
  caption:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "0.8125rem"
    lineHeight: 1.5
    letterSpacing: "0.004em"
  lighting-hero:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(3rem, 8vw, 6rem)"
    fontWeight: 600
    lineHeight: 0.98
    letterSpacing: "-0.035em"
rounded:
  card: "1.25rem"
  panel: "1.75rem"
  field: "0.75rem"
  pill: "9999px"
spacing:
  section: "5rem"
  section-lg: "7.5rem"
  shell-mobile: "1.25rem"
  shell-tablet: "2.5rem"
  shell-wide: "4rem"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.pill}"
    padding: "0.8125rem 1.375rem"
  button-primary-hover:
    backgroundColor: "{colors.accent-ink}"
  button-accent:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-contrast}"
    rounded: "{rounded.pill}"
    padding: "0.8125rem 1.375rem"
  button-ghost:
    backgroundColor: "rgb(255 255 255 / 0.6)"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0.8125rem 1.375rem"
  button-inverse:
    backgroundColor: "transparent"
    textColor: "{colors.paper}"
    rounded: "{rounded.pill}"
    padding: "0.8125rem 1.375rem"
  field-control:
    backgroundColor: "{colors.paper-raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    padding: "0.75rem 1rem"
  chip:
    backgroundColor: "{colors.paper-raised}"
    textColor: "{colors.ink-soft}"
    rounded: "{rounded.pill}"
    padding: "0.375rem 0.75rem"
  card:
    backgroundColor: "{colors.paper-raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
---

# Design System: TKG Ventures

## Overview

**Creative North Star: "Paper and Evening Light"**

Warm paper supports readable service content; cool night supports large, confident headings and supplied photography. Archivo gives headings their compact presence; Inter keeps navigation and forms calm. Lighting extends this incumbent system with warm gold through the existing scoped accent mechanism.

This is a source-derived reference, not a visual acceptance report. Sources: `src/app/globals.css`, `tailwind.config.ts`, `src/config/theme.ts`, `src/config/lighting.ts`, and shipped header, division-card, form and lighting components. Browser inspection and screenshots were unavailable; rendered layout and appearance remain unverified. The North Star is descriptive documentation, not a newly approved brand claim.

This captures the public application's reusable vocabulary, not every literal across every surface. Deliberate incumbent exceptions include the black mask stop (#000), WhatsApp green (#25D366), the journey camera tint (#cfe0ff), the wordmark's 1.125rem sizing and the global focus outline's 3px radius. Email templates retain their own delivery-safe typography and radii; these are not global website tokens. Preserve these contextual exceptions unless their own surface is being redesigned.

**Key Characteristics:**

- Warm neutral content surfaces and cool dark hero sections.
- Tight Archivo headings paired with readable Inter text.
- Pill actions, softly rounded containers and restrained ambient depth.
- Division-scoped accents with separate light-ground and night-ground roles.

## Colors

### Primary

The default deep blue belongs to shared interface chrome and unscoped forms. Use accent-ink for text on light surfaces and accent-bright on night surfaces.

### Secondary

The lighting family is warm gold: lighting-accent and lighting-ink work on paper, lighting-soft provides a quiet wash, and lighting-bright belongs on night. Lighting-glow is the configured emissive scene colour. Theme wrappers map these values into the shared accent CSS variables; do not replace the global blue.

### Neutral

Paper, paper-raised and paper-sunk separate page, card and inset areas. Ink, ink-soft and ink-mute establish reading hierarchy. Line and line-strong support subtle and stronger boundaries. Night, night-soft and night-line provide the inverted ground. Danger and ok communicate validation and success.

**The Two Grounds Rule.** Use the dark accent forms on paper and the bright form on night; preserve the existing inversion rules when nesting a light form in a dark section.

## Typography

Archivo headings use negative tracking that tightens with size. Inter body copy uses generous leading; small uppercase eyebrows use positive tracking. The frontmatter records the reusable roles.

The standard largest heading starts at h1 (3.75rem) and becomes display at the medium breakpoint. The lighting hero uses its own fluid role. Other observed scale steps are h3 (1.875rem), body-lg (1.125rem), lead (1.375rem) and display-xl (7rem); do not flatten these into one heading size. Eyebrows are uppercase; telephone numbers stay unbroken.

## Layout

The centred shell has a maximum width of 84rem. Its horizontal padding follows the three shell spacing tokens, changing at 768px and 1280px. Header height changes from 4.5rem to 5.25rem at 768px. Section rhythm uses section and section-lg; longer reading measures use 62ch or 68ch.

Division cards use one column, two from the medium breakpoint and three from the extra-large breakpoint, with a 1.25rem gap. Their image frame is 16:10 and their body padding is 1.5rem, increasing to 1.75rem at medium. The lighting hero uses a single column before its large-screen two-column split. Keep phone interfaces readable and forms operable without precision pointing.

## Elevation & Depth

Hairline borders and tonal layering do most of the work. Ambient raise, lift and float shadows are recorded exactly in the sidecar; interactive cards gain a stronger border and lift, with a small upward movement only for fine hover pointers. Translucent header materials use paper at 72% or 88% with blur; night panels use night at 72% with a light border.

Motion uses short reversible UI transitions rather than repeated entrances. Buttons and fields use 150ms, cards use 300ms, image hover uses 600ms; dropdowns and mobile sheets have separate opening and closing timings. Preserve reduced-motion and reduced-transparency alternatives.

## Shapes

Cards and image frames use the card radius; larger panels use the panel radius. Fields and choice tiles use the field radius. Buttons and chips are pills. Images are clipped inside their frames and edged with a subtle inset outline; avoid adding competing silhouettes.

## Components

- **Buttons:** Primary is ink on paper, switching to paper on night. Accent follows the current division. Ghost uses a light translucent fill and border; inverse supports dark ground. Shared buttons have a minimum height of 44px, a visible focus outline, and a 0.96 active scale unless reduced motion is requested.
- **Fields:** White surface, fine neutral border, 48px minimum height. Hover strengthens the border; focus changes it to accent and adds a three-pixel translucent ring. Invalid fields use danger. Keep real labels and error associations.
- **Chips:** Compact outlined pills with quiet text; hover uses the scoped soft accent and accent ink.
- **Cards:** White surface, fine border and ambient raise shadow. Interactive variants use lift on hover. Division cards retain an image frame, index, heading, summary and bottom-aligned action.
- **Navigation:** Translucent fixed chrome switches text and active states for dark sections. Desktop service menus are anchored panels; mobile navigation uses a sheet, keyboard focus management and Escape dismissal.
- **Lighting preview:** Use the supplied house photograph and marked roofline interaction. Keep the preview's illustrative purpose clear; missing photographs are not permission to invent installation imagery.

## Do's and Don'ts

### Do:

- **Do** retain Archivo/Inter, paper surfaces and cool night heroes.
- **Do** scope lighting gold through the existing accent variables.
- **Do** preserve focus feedback, touch targets and reduced-motion alternatives.
- **Do** use genuine, permissioned TKG photographs when available.

### Don't:

- **Don't** treat bright night accents as body text on paper.
- **Don't** replace missing installation photos with invented project work.
- **Don't** imply that this source extraction verifies rendered appearance.
