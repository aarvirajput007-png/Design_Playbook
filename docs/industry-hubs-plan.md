# Industry hubs — research synthesis and build plan

Sources: three research dossiers (2026-10-29) — `research-aviation.md`, `research-aigen.md`, `research-kits.md`
(full texts with 70+ cited links live in the session scratchpad; key findings are folded in here).

## What the research settled

1. **Industry is a lens, not a fork.** The references that win (Mobbin, the block libraries) organize by the
   job of a screen first and layer industry on top as content, vocabulary and constraints. We keep one
   component system; industry hubs aggregate and flavour it. Never fork components per industry.
2. **The unit of value is a complete flow with rationale** — the `kit-auth-onboarding` model. Industry kits
   die when they are component dumps, edge-case-free, or carry fake inconsistent data.
3. **One storyline per hub.** One named traveller, one PNR, one trip, reused on every screen; one prompt,
   one model, one credit balance spending down across the AI studio. Continuity is what makes it believable.
4. **Unhappy paths are first-class**: the delayed flight, the blocked prompt, the empty wallet.
5. **2–3 opinionated tastes, not 10.** Taste = the same flow in a different visual direction, drawn from
   directions verified in the wild.
6. **Paste-ability is the retention mechanic.** A hub is "used" when its screens paste clean into Figma.

## Pilot hubs (phase 1)

**Aviation / Travel** and **AI creative tools** — the user's named industries; ranked #3 and #2 for pattern
richness in the taxonomy. (**Fintech is the evidence-backed #1** — Mobbin monetises it separately — and is
the recommended third hub.)

### Hub: Aviation

- **Storyline**: Maya Chen · Meridian Air (fictional, IATA "M7") · SFO → LIS · flight M7 214 · PNR `K7Q4RD`
  · fare family "Flex" · seat 14C → upgraded 3A · 40-minute delay on the return leg.
- **Flow kits** (each = one Kits item, screens in order, 3 platforms):
  1. *Book a flight* — 8 screens: search → results → fare family → seat map → passengers → extras →
     payment → confirmation. Taste: **Premium flag-carrier** (deep navy/burgundy + champagne, serif display).
  2. *Day of travel* — 5 screens: trip home → check-in → boarding pass → flight status / gate change →
     IROPS rebooking with vouchers. Taste: **Modern glass travel** (dark, instrument-panel, map-canvas).
- **New components** (Library, 9 variations each, feeding the kits): seat map · fare-family comparison ·
  boarding pass (PassKit anatomy) · flight search form · flight result/segment row · itinerary timeline ·
  flight status / gate change · price calendar (±3-day matrix) · baggage picker · IROPS rebooking list.
- **Later tastes** (phase 2 variants of Book a flight): Budget-bright (Ryanair-class, upsell-heavy),
  Metasearch utility (data-dense, price-delta colours).
- **Illustrations**: 12 subjects (empty trips, missed connection, price watch, bag tracking, offline at
  35,000 ft, delayed with voucher, document check, tier-up, payment failed…).

### Hub: AI creative tools (image/video generation)

- **Storyline**: prompt *"isometric glass terrarium city at dusk, volumetric light"* · model "Aurora 2.1" ·
  768 credits at the start, spent down across screens (image 4 cr, 10s 1080p video 220 cr) · one flagged
  prompt, one failed generation with refund.
- **Flow kits**:
  1. *Generate* — 6 screens: prompt workspace (reference chips, model picker, AR) → queue/progress →
     results grid → vary/upscale → comparison → export with credit preview. Taste: **Pro-dark studio**.
  2. *Studio & billing* — 5 screens: asset library (search-by-prompt) → explore feed with prompt reveal →
     credits & plans → moderation block → failed generation + refund. Taste: **Playful-gradient consumer**
     (shows the range; screens shared where sensible).
- **New components**: prompt composer with reference chips · model/version selector · parameter panel
  (seed/steps/negative) · style-preset gallery · generation progress card (queued/generating/failed/flagged)
  · result grid with hover actions · credit meter + per-action cost · comparison slider · remix/lineage ·
  moderation states.
- **Later tastes**: Editorial-light (Firefly/Recraft), Dense power-tool (Leonardo/Krea).
- **Illustrations**: 13 subjects (empty gallery, moderation block, out of credits, relax-queue wait,
  how-to-prompt onboarding, connection lost mid-generation…).

### The lens (scaffolding, built once)

- `industry` tags on kits, style kits, illustrations and flavoured component *variations* (the audit already
  mapped ~12 travel variations and the whole `ai` category).
- An **Industries** view: pick an industry → its kits, its style kits, its illustration set, and every
  flavoured component variation in one place.

## Build order

- **Wave 1** — lens scaffolding + first 5 components per hub (the ones the kits need most: seat map, fare
  matrix, boarding pass, search form, result row · prompt composer, model selector, progress card, result
  grid, credit meter).
- **Wave 2** — remaining gap components + first flow kit per hub (*Book a flight*, *Generate*).
- **Wave 3** — second flow kits + illustration sets wired with the accent system + logic sheets with domain
  rationale (fare rules before seats because…; credits shown pre-generation because…).
- **Wave 4 (phase 2)** — taste variants of the flagship flows; fintech hub kickoff.

Every wave ends with the standard gates: tsc + render smoke + codegen ×3 + screenshot review + Figma-paste
check, and domain data follows the dossiers' realism packs (flight-number/PNR formats, credible credit costs).

## Open decisions

1. Illustration artwork: generated via the owner's ChatGPT pipeline (proven quality) and wired in, or
   attempted by agents in the Vol. 01 sculptural style?
2. Confirm taste pairings above, or swap (e.g. Book a flight in Budget-bright first)?
3. Fintech as the third hub after these two?
