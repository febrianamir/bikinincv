---
version: 1
slug: "src-pages-landingpage-tsx"
primary_target: "src/pages/LandingPage.tsx"
related_targets: []
---

# Landing page (/)

Scope: the landing route only (src/pages/LandingPage.tsx and its parts). Mode: Persuade.

- Audience: Indonesian and English-speaking job seekers, fresh graduates to job switchers.
- Action: start a CV ("Create your CV"); secondary: browse templates.
- Proof: the product itself (live editor, real template thumbnails, the Andi Pratama sample). No user counts, testimonials or press.
- Constraints (user, this round): keep the brand (orange #ff7f2a, ink #1a1a1a, desk #eceef1, Plus Jakarta Sans, the Bikinin(CV) logo); keep the current copy and sections in both languages; the problem to fix is that the page looks generic.

## Direction contract

THESIS: The landing page opens inside the product. The first screen is a small working editor in which typing your details rewrites an A4 sheet as you type. It refuses the stock split hero of a static mockup beside a headline, and the row of equal icon cards below it.

OWN-WORLD: The app's own surfaces. Desk grey ground. White paper panels with hairline #dfe2e6 borders. Real A4 sheets at true proportion. Orange appears only where the app uses it: the focus ring and the primary action. Ink type in Plus Jakarta Sans 800 for headlines. Field, tab and sheet are the component language; there are no decorative tiles.

STORY: The visitor reads "Make a CV that gets read." They type their name and watch the sheet change, which makes them believe it is real, free and private. They press "Create your CV" and land in the editor with what they typed already filled in. Further down, the existing sections confirm the claim, the templates invite a choice, and the page closes on a strong ink-coloured band.

FIRST VIEWPORT: On desktop, the left column (30rem) holds the headline at 72px (4.5rem; larger would force a wider column and shrink the sheet below a readable size), the body copy, "Create your CV" (primary, orange), "See templates", and the reassurance line. The right 7/12 holds the editor panel: a white panel with rounded top corners that runs off the bottom of the viewport. It has a top bar with the CV name, then Content/Design tabs with Full Name, Job Title, Phone, Email, Location and Summary fields on the left and a live A4 sheet on the right. Phones show only Full Name and Job Title so the sheet stays in view. An orange focus frame on the sheet tracks the focused field. On mobile, the copy comes first, then the panel.

FORM: Live editor hero. Position 1 of 7 on the ordered list; dealt as card 3 of 3 and chosen by the user. seed:1ea74bd13db03155. Signature interaction: field-to-sheet focus linking, with one orange frame gliding between the bound elements (exponential ease-out; it jumps instantly under reduced motion). The Design tab restyles the sheet in each of the five templates.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Unresolved

- None.
