# The quality bar for Studio final designs

Set by the owner on 2026-11-04 after rating GenStudio v2 "10/100": Studio's designs must reach at
least the level of Banani-generated product UI and good real-world work. Iris, the critiques and
the reviews only count if the screens look like this.

## Reference set (what the owner shared)

- **Banani · "New B-Roll Project"** (AI video builder). It uses three columns:
  - a 64px icon rail
  - a light-grey config column (#F7F8FA): numbered sections with a blue line icon, an 18px
    semibold title and a 14px grey helper; the product photo sits in a dashed drop zone; a
    pale-blue "I noticed:" AI callout; 96px circular presenter photos, the selected one with a
    blue ring; one full-width blue primary with the cost in 12px grey beneath
  - a pale-blue preview pane: a centred title, a big blurred preview with a white play circle and
    a dark status pill, white spec chips, and three big-number stats
- **Banani · "AI Creation Wizard" (GenStudio):**
  - a white sidebar with section labels; a breadcrumb top bar
  - a 28px heading with a 16px subline
  - step cards: done (pale green, check, Edit), active (white, thin blue border, number badge,
    "AI Recommended" chip, four ~165px portrait cards, right-aligned primary), upcoming (muted grey)
  - a right column with an AI insight card, a 9:16 preview with a soft gradient, and a summary
    card of label/value rows
- **Banani · "Guided Creation Flow":**
  - a pill breadcrumb stepper
  - numbered blue badges with 22px titles
  - a large product image with a selected border
  - persona cards, and goal cards in a 2×2 grid
  - a dark cinematic preview with a frosted "Ready to Generate" panel
- **Marketing sites (Boostbites, Good Beet, AuraVet):** one confident display headline, large
  real photography, one strong primary, stat rows, and lots of air.

## What they share (the bar)

1. **Light, airy surfaces.** Tinted neutrals, white cards, soft 1px borders and subtle shadows,
   8–12px radii.
2. **One saturated primary**, used for the main action and the selected state only.
3. **Hierarchy you can see across a room.** Headings 24–32px, section titles 18–22px, body 16px,
   helpers 14px, 12px only for meta.
4. **Generous space.** 24–32px inside cards and 32–48px between sections. Nothing touches an edge.
5. **Clear numbered steps** with obvious done, active and upcoming states.
6. **Large real imagery.** Portrait cards of 96–165px or more, big product shots. When a large
   visual has no source, use a designed abstract or blurred treatment, never an upscaled crop.
7. **Short, human copy.** About 60–140 words a screen. No process noise in the UI: no `*`,
   no "q5", no "PM", no "placeholder". Those caveats go in the rationale.

## How Studio enforces it

1. **Reference first.** Before building, Jules names 2–3 reference screens (from this file or
   Seen-in) and the traits taken from each. Doing this rather than copying is the
   no-template rule.
2. **Real imagery.** Use the owner's assets, or licensed stock saved under
   `public/studio/<project>/` with a `CREDITS.md` (Unsplash licence). Never show a crop above
   ~1.3× its source pixels.
3. **Craft gate (automatic).** Every screen must pass all checks of `craftCheck` in
   `src/studio/fidelity.tsx`:
   - words on screen
   - share of words at ≤12px
   - no text under 12px
   - a heading of 24px or more
   - WCAG AA contrast
   - one primary colour (no more than two primary controls)
   - no process noise
   - no tight boxes
4. **Visual critic (separate agent).** It gets the screenshots and this file, never the
   designer's reasoning. It scores hierarchy, space, colour, imagery and copy from 0 to 10
   against the references, and the design ships at 8 or more. Below 8, its notes go back to
   Jules.
5. **Board fidelity.** After export, all three checks must be clean:
   - pixel diff vs source
   - geometry: 0 drift, as opened and after relayout
   - Figma payload: 0 missing layers
