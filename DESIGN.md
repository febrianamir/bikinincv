---
name: BikininCV
description: A free, private CV builder that works like a desk with A4 paper on it.
colors:
  brand-orange: "#ff7f2a"
  ink: "#1a1a1a"
  desk: "#eceef1"
  paper: "#ffffff"
  mist: "#f2f3f5"
  slate: "#5c6370"
  hairline: "#d9dce1"
  destructive: "#c62828"
typography:
  display:
    fontFamily: "Plus Jakarta Sans Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "4.5rem"
    fontWeight: 800
    lineHeight: 0.98
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Plus Jakarta Sans Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 800
    lineHeight: 1.11
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Plus Jakarta Sans Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.56
    letterSpacing: "-0.025em"
  body-lead:
    fontFamily: "Plus Jakarta Sans Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.56
  body:
    fontFamily: "Plus Jakarta Sans Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Plus Jakarta Sans Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.43
  label-field:
    fontFamily: "Plus Jakarta Sans Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.33
  wordmark:
    fontFamily: "Plus Jakarta Sans Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 800
    letterSpacing: "-0.025em"
rounded:
  sheet: "3px"
  sm: "4.8px"
  md: "6.4px"
  lg: "8px"
  xl: "11.2px"
  panel: "14.4px"
  full: "9999px"
spacing:
  hairline: "1px"
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "20px"
  xl: "28px"
  section: "80px"
  section-wide: "112px"
  gutter: "16px"
  gutter-wide: "24px"
  container: "72rem"
components:
  button-primary:
    backgroundColor: "{colors.brand-orange}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "0 10px"
    height: "32px"
  button-primary-hover:
    backgroundColor: "#ff9955"
    textColor: "{colors.ink}"
  button-primary-hero:
    backgroundColor: "{colors.brand-orange}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: "0 20px"
    height: "44px"
  button-outline:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "0 10px"
    height: "32px"
  button-outline-hover:
    backgroundColor: "{colors.mist}"
  button-ghost-hover:
    backgroundColor: "{colors.mist}"
    textColor: "{colors.ink}"
  input:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "4px 10px"
    height: "32px"
  tabs-list:
    backgroundColor: "{colors.mist}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "3px"
    height: "32px"
  tabs-trigger-active:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
  paper-panel:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "20px 28px"
  editor-section-card:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "16px"
  a4-sheet:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sheet}"
  nav-link:
    textColor: "{colors.slate}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "4px 8px"
  nav-link-active:
    textColor: "{colors.ink}"
  ink-band:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    padding: "80px 16px"
  template-swatch-selected:
    backgroundColor: "#fff2ea"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
---

# Design System: BikininCV

## Overview

**Creative North Star: "The Paper Desk"**

BikininCV is a cool grey work surface with white paper laid on it. Every screen is built from the same three materials: the desk (the ground), paper panels (where you work: forms, settings, lists), and the A4 sheet (what you make, always at true 210:297 proportion). The editor draws this literally, form on the left and the CV sheet on the desk on the right; the landing page now opens inside a working copy of that editor and keeps the same materials all the way down: desk ground, white panels for features, steps and FAQ, real template sheets, and one ink band to close.

The voice is quiet and tool-like. Ink type in one sans family, heavy and tightly tracked at headline sizes, plain at body sizes. Colour is almost absent: one warm orange, used where the app asks for attention (the focused field, the primary action, the selected template) and nowhere else. Depth is paper physics, not UI chrome: sheets lift off the desk with a long soft shadow; panels lie flat with a hairline edge.

The CV itself is a separate print system (the PDF templates, their own fonts and accent colours). The interface frames that output and never competes with it.

**Key Characteristics:**
- Desk grey ground, white paper panels with hairline borders, A4 sheets at true proportion.
- One accent, orange, for focus and the primary action only.
- Plus Jakarta Sans throughout; extra-bold, negatively tracked headlines.
- Flat panels; only paper sheets cast shadows.
- One dark surface per page at most: the ink close band.

## Colors

A near-monochrome cool-grey and ink world with a single warm orange accent.

### Primary
- **Signal Orange** (brand-orange): the primary button fill, the focus ring and focused-field border (as the `--ring` token, shown at 50% as a 3px halo), the orange frame that tracks the focused field on the hero sheet, the selected template swatch (orange border over a 10% orange tint), legal-list markers, and the disc behind "CV" in the wordmark. Text placed on it is ink.

### Neutral
- **Ink** (ink): all primary text, the active nav link, h3 rules on the landing problem sheet, the selected-thumbnail outline, and the fill of the closing band.
- **Desk Grey** (desk): the ground everything sits on: the landing page, the footer, the editor preview pane, empty states (at 50%), step-card illustration wells (at 40%).
- **Paper** (paper): panels, cards, inputs, popovers, the header (at 90% with backdrop blur), and every CV sheet.
- **Mist** (mist): the tab-list track, secondary/ghost hover fills, and the muted fill used for the editor side panel (at 60%).
- **Slate** (slate): secondary text: body copy under headlines, descriptions, captions, inactive nav links.
- **Hairline** (hairline): every border and input stroke. One weight (1px), one colour.
- **Destructive Red** (destructive): errors and delete actions, used as a 10% tint fill with red text, not as a solid fill.

### Named Rules
**The Orange Means Act Rule.** Orange appears only on the primary action, focus, the current selection and the wordmark disc. It is never a section background, a heading colour, a decorative stripe or an icon tint. If a screen has more than one orange-filled button, one of them is wrong.

**The Ink On Orange Rule.** Buttons and chips filled with Signal Orange carry ink text; white on #ff7f2a fails contrast. The wordmark's white "CV" is the brand mark's one exception and is not a pattern to copy.

**The One Dark Band Rule.** Ink is a text colour. As a surface it appears once on a page, as the closing call-to-action band, with a paper-coloured headline and body text at 70% paper opacity.

## Typography

**Display Font:** Plus Jakarta Sans Variable (with ui-sans-serif, system-ui, sans-serif)
**Body Font:** Plus Jakarta Sans Variable (same stack; headings and body share one family)

**Character:** One geometric-humanist sans doing everything. Weight and tracking carry the hierarchy: 800 with tight negative tracking for headlines, 700 for small titles, 500 for labels, 400 for reading text.

### Hierarchy
- **Display** (800, 3rem mobile / 3.75rem sm / 4.5rem xl, line-height 0.98, -0.04em): the landing hero headline only. Capped at 4.5rem so the copy column stays narrow and the sheet beside it stays readable.
- **Headline** (800, 1.875rem / 2.25rem sm, -0.03em): landing section headings. The closing band runs larger (2.25rem / 3.75rem sm, -0.035em). App page titles use 1.875–2.25rem at 700–800 with tight tracking.
- **Title** (700, 1.125rem, tight tracking): card and step titles, feature terms, legal section heads (1.25rem).
- **Body Lead** (400, 1.125rem, slate): the paragraph under a hero or section headline, held to 44–52ch.
- **Body** (400, 1rem, 1.5): reading text, descriptions held to 60ch; legal prose at relaxed leading.
- **Label** (500, 0.875rem): buttons, nav, captions, meta. Field labels drop to 0.75rem.

Headings h1–h3 balance their lines; paragraphs use pretty wrapping. Numerals that count (step numbers) are tabular.

### Named Rules
**The Weight Not Case Rule.** Hierarchy comes from weight, size and tracking. There are no uppercase eyebrows, kickers or letter-spaced labels above headings; a heading stands on its own.

## Layout

One shared container (72rem max, 16px gutter, 24px from 640px) aligns every section's edges on content pages. Landing sections breathe at 80px vertical padding, 112px from 768px; app pages are denser (40px top, 16px panel padding, 12–16px gaps inside forms).

The landing hero breaks the container on purpose at 1280px and up: the copy column is fixed at 30rem against the container's left edge, and the editor panel runs off the right edge of the window and down to the fold, its right border and top-right corner dropped. Below 1280px copy stacks above the panel. Long-form content uses a 12-column split (5 for the heading or list, 7 for the paper), with the heading sticky on large screens.

The editor is a full-height app shell: 56px top bar, a 400–480px edit column on Mist over a desk-grey preview pane from 1024px; below that, Edit/Preview tabs switch between them. The preview sheet is held to 760px.

Template rows scroll horizontally edge-to-edge with snap below 1280px and settle into a five-column grid at 1280px.

Breakpoints are Tailwind's defaults (640, 768, 1024, 1280).

## Elevation & Depth

Panels are flat: white on desk grey, separated by a 1px hairline, never a shadow. Shadows belong to paper that has been lifted off the desk: CV sheets and template thumbnails. The sheet shadow is a tight 1px contact shadow plus a long, heavily negative-spread drop, so the sheet reads as resting a few millimetres above the surface rather than floating. The hero editor panel takes a larger version of the same drop because it is the one panel that stands up out of the page.

### Shadow Vocabulary
- **Sheet Rest** (`box-shadow: 0 1px 2px rgb(26 26 26 / 0.08), 0 24px 48px -28px rgb(26 26 26 / 0.35)`): A4 sheets and template thumbnails on the desk.
- **Lifted Panel** (`box-shadow: 0 -1px 0 rgb(255 255 255), 0 32px 64px -40px rgb(26 26 26 / 0.45)`): the hero editor panel only.
- **Tab Active** (Tailwind `shadow-sm`): the selected tab inside the Mist track.
- **Popover** (Tailwind `shadow-md`): menus, select lists, dialogs.

### Named Rules
**The Paper Casts, Panels Don't Rule.** If it is a sheet of paper (a CV page, a thumbnail), it gets Sheet Rest. If it is an interface panel (form, settings, list, FAQ), it gets a hairline border and no shadow.

## Shapes

Two corner families, kept apart. Interface pieces are softly rounded off one base radius of 8px (inputs, buttons, tabs, swatches at 8px; tab triggers and nav links at 6.4px; large paper panels at 14.4px). Paper is nearly square: A4 sheets and thumbnails take 2–3px, enough to stop a hard pixel edge, never enough to look like a card. Circles are reserved for the wordmark disc and colour dots. Borders are always 1px hairline; a 2px stroke appears only on focus-frame and selection outlines.

## Components

### Buttons
Compact, flat, quietly confident; built on shadcn radix-nova.
- **Shape:** gently rounded (8px).
- **Primary:** Signal Orange with ink text, 14px medium, 32px tall by default; the landing hero and close run it at 44–48px with 16px text and 20–24px side padding.
- **Hover / Focus:** hover lightens the fill to 80% orange; focus shows the orange border with a 3px 50% orange halo; press nudges down 1px. Disabled drops to 50% opacity.
- **Outline:** paper fill, hairline border, Mist on hover. The default secondary action ("See templates").
- **Ghost:** no fill until hover (Mist). Used in toolbars and list-tile menus.
- **Destructive:** 10% red tint with red text, not a solid red.

### Cards / Containers
- **Paper Panel:** white, 1px hairline, 14.4px radius, 20px padding (28px from 640px), internal rows divided by hairlines. Used for features, step cards, FAQ on the landing page.
- **Editor Section Card:** white, hairline, 8px radius, 16px padding, on the Mist side panel.
- **Shadow Strategy:** none; see Elevation.

### Inputs / Fields
- **Style:** 32px tall, 8px radius, 1px hairline stroke, transparent on paper, 10px side padding; 16px text on phones, 14px from 768px. Field label above at 12px medium, 6px gap.
- **Focus:** border turns orange with a 3px orange halo at 50%.
- **Error / Disabled:** red border with a 20% red halo; disabled at 50% opacity on a hairline tint.

### Tabs
A Mist track (3px inset, 32px tall, 8px radius) holding equal-width triggers; the active trigger becomes a paper chip with `shadow-sm`. Content/Design and Edit/Preview use this everywhere, landing hero included.

### Navigation
Sticky 56px header in paper at 90% with backdrop blur and a hairline bottom. Wordmark left; on the right, 14px medium slate links turning ink on hover and when active, the language select (flag plus code), and a primary "Create CV" button from 640px. Footer sits on desk grey with the wordmark, a slate tagline and plain links that underline on hover.

### The A4 Sheet (signature)
The product's object, shown wherever a CV appears: the hero's live MiniSheet, the template strip, step illustrations, the editor preview, list tiles. Always 210:297, white (or the template's background), nearly square corners, Sheet Rest shadow on the desk. On hover in the template strip it lifts 4px over 300ms on an exponential ease-out (cubic-bezier(0.16, 1, 0.3, 1)). The current selection is marked by a 2px ink outline offset 4px.

### Focus Frame (signature)
On the hero sheet, a 2px orange frame (3px radius) wraps the element the focused field writes to, gliding between targets over 500ms on the same exponential ease-out and fading in place when focus leaves. A 1px ink caret blinking in 1.1s steps invites typing before any field is touched. Under reduced motion every animation and transition collapses to a single instant step.

### Template Swatch
An 8px-radius hairline tile holding a 16px colour dot in the template's accent; selected state is an orange border over a 10% orange tint.

### CV Output (print system)
The PDF templates are their own system: Roboto, Inter, Arimo (for Arial) and Tinos (for Times New Roman), each template with its own accent (#2596be, #e28743, #063970, #297280, #176a52), solid/dashed/dotted heading rules, and ink #1a1a1a body text. Interface tokens never flow into the CV, and template accents never flow into the interface beyond colour dots.

## Do's and Don'ts

### Do:
- **Do** set content on desk grey and work surfaces on white paper with a 1px hairline (#d9dce1).
- **Do** show CVs and templates as real A4 sheets at 210:297 with 2–3px corners and the Sheet Rest shadow.
- **Do** keep orange to the primary action, focus, current selection and the wordmark, with ink text on any orange fill.
- **Do** set headlines in Plus Jakarta Sans 800 with negative tracking (-0.03em to -0.04em) and let slate 1.125rem body follow.
- **Do** align every section to the shared 72rem container with 16px / 24px gutters.
- **Do** honour reduced motion: the global rule collapses animations and transitions to one instant step.

### Don't:
- **Don't** use orange as a background band, heading colour, icon tint or decoration.
- **Don't** put white text on Signal Orange (the wordmark disc is the only exception).
- **Don't** add shadows to interface panels; only paper sheets cast them.
- **Don't** use more than one ink surface per page.
- **Don't** add uppercase eyebrows or kickers above headings.
- **Don't** let template accent colours into interface chrome, or interface tokens into the PDF.
