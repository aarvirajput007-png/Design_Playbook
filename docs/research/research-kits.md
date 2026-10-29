# Industry hubs research — what makes industry kits USED, and what the library already has

Research for: industry hubs (kits + styles + illustrations per industry) in Playbook_Design.
Date: 2026-10-29. Sections A1–A4 are web research (sources at the end; anecdotal claims marked). Sections B1–B2 are a read-only audit of `/Users/kapilsingh/Desktop/Playbook_Design` (data/library.json — 152 components; src/styles/kits.ts — 12 style kits; src/illustrations/index.ts — 6 pieces).

---

## A1 · How the best references organize by industry (evidence)

**Mobbin — industry is a top-level axis, but the unit of value is the *flow*, not the component.**
- Third-party reviews list Mobbin's app categories as Finance, Travel, Medical, Health & Fitness, Shopping, Music, Food & Drink, Education, Business, Entertainment (creatypestudio.co; Glide community post). Patterns (Onboarding, Content, Purchase, Layout…) and Elements (Bar, Container, Control…) are separate orthogonal filter groups — industry × pattern × element.
- Scale: a 2026 review of Mobbin's MCP server cites 621,500+ screens and 142,200+ flows "from shipped apps across fintech, e-commerce, health, productivity, social, and SaaS" (chatforest.com). *Uncertainty: live counts and the exact category list could not be verified on mobbin.com itself from here.*
- Strongest industry signal: Mobbin sells a paid **Finance+ add-on** covering "12+ categories including banking, payments, lending, investing, crypto, insurance, prediction markets" (Mobbin sales page via search) — finance is the only industry deep enough to merit its own paid tier, i.e. the richest distinct pattern space.
- Takeaway: Mobbin wins because everything is **real shipped product** (real data, real edge cases) organized as complete flows; industry is a filter over reality, not a themed template.

**Figma Community — generic systems dominate; industry kits are long-tail.**
- The Community hosts 4,770+ free UI kits (uithings.com). The consistently most-cited kits are *generic*: Untitled UI ("used by 320,000+ designers" — vendor claim), Frames X (3,500+ components), Material 3, Cards (70+ card layouts spanning eCommerce/accounting/crypto). No travel- or health-specific kit shows up in any 2025 roundup.
- *Uncertainty: no source gives duplicate/like counts per industry kit; rankings by actual traction would need the Figma Community site's popularity sort directly.* What the good kits contain: both screens AND components, usually 2–4 visual directions ("tastes") per pattern, not dozens.

**shadcn / Tailwind-style block libraries — organized by the JOB of the section, never by industry.**
- shadcn.io: 6,000+ blocks across ~56 categories — hero, pricing, CTA, dashboard, form, footer, integration (shadcn.io; adminlte.io review). Shadcnblocks (1,350+ blocks): product-categories, CTA cards, integration catalog, application shell/admin; e-commerce appears only as a content flavor of generic blocks. Tailark organizes marketing guides by section type (hero, feature grid, logo cloud, pricing).
- Takeaway: the dominant successful taxonomy in the code world is **axis 1 = what the screen/section does; industry = a content + style layer applied on top**. This matches how Playbook_Design already works (generic components + industry-flavoured variations + style kits).

**UI8 / Envato & Dribbble — industry is a per-product theme, finance most visible.**
- UI8 organizes by product type (UI kits, design systems, wireframes, icons, illustrations, Framer/Webflow templates); its own tags are design disciplines, not industries. Industry shows up per product: finance/investment kit (CashCraze), crypto kit, coffee-shop kit, AI calorie tracker; travel was thin in results. Dribbble's visible tags are generic; fintech is the most prominent industry tag. *Low confidence on completeness — single search pass.*

## A2 · What designers say they need entering an unfamiliar industry

Practitioner articles converge on a sequence (no systematic research found; treat as practitioner consensus):
1. **Competitor patterns first** — study platforms that support the same key activity, find what they do *consistently* (Joseph Dickerson); users' existing expectations from the tools they already use reduce learning curves (Yale usability). → An industry hub should show the **canonical patterns users already know** (the Google Flights passenger stepper, the Airbnb date range), named as such.
2. **Business drivers & KPIs** before pixels (Dickerson); industry reports for market context (BestHub).
3. **Domain vocabulary + SME mental models** — build a mental model of use cases with subject-matter experts before designing (Rubrik Design). → A hub needs a **vocabulary layer**: fare classes, PNR, layover, cabin; seed/steps/guidance/negative prompt for gen-AI.
4. **Realistic, consistent data.** Lorem-ipsum-style content hides layout failure (uniform word lengths; real headlines break mock layouts — uxdesign.cc "Lorem ipsum will destroy your design") and misleads stakeholders about progress. Realistic data should "tell a believable and consistent story" across screens — same user, same booking, end to end (UX Power Tools); and designs should be tested against the perfect-to-terrible content range (dev.to "design with ugly data"). → **One coherent storyline per industry kit** (one traveler, one PNR, one delayed flight) beats random realistic-looking strings.
5. **Regulatory/convention constraints.** Verified examples found in the audit itself: App Store guideline 4.8 (Apple sign-in parity) and App Review 3.1.1 (restore purchase) are already cited in kit-auth-onboarding notes — that is exactly the layer designers want per industry. For aviation, the IATA bar-coded boarding pass (BCBP) standard exists but *no designer-facing IATA UX guidance surfaced in searches — mark unverified; worth a direct IATA.org check*. For health, privacy constraints (HIPAA-style data minimisation) are commonly cited but weren't verified in this pass.

## A3 · Failure modes of industry kits → design principles for OUR kits

Failure modes (anecdotal — practitioner blogs/threads; no measured abandonment data exists):
1. **Too generic / built for every app** — official and mega-kits support "every possible application, not your product"; teams import then spend time detaching, overriding, renaming (designsystemscollective, read.cv/nicolas).
2. **Reference-only fate** — a designer who tried many kits reports never using them beyond inspiration; lightly-customized kit output looks derivative (designproject.io).
3. **No edge cases / unhappy paths** — "kits never handle the messy real-world scenarios" (Reddit via search). Industry kits die here hardest: the delayed flight, the blocked prompt, the exhausted credits.
4. **Static visuals without behavior or rationale** — a Figma dropdown shows a look; a real component carries open/close/focus logic (uxtools.kit.com). The design-notes analogue: a kit without the *why* can't teach an unfamiliar domain.
5. **Fake, inconsistent data** — random names/numbers that change between screens destroy believability (A2 §4).
6. **One-click duplication inflates downloads** — anyone is "one click away" from duplicating, so downloads ≠ use (uxtools.kit.com).

**Principles for Playbook_Design industry hubs** (each maps to a failure mode):
- **P1. Industry = content + vocabulary + constraints layered onto the existing generic system**, exactly as the block libraries do (A1) and as the library already does with travel-flavoured variations. Don't fork components per industry.
- **P2. Ship complete flows, not component dumps** — the `kit-auth-onboarding` model (7 numbered screens × 3 platforms, each with rationale) is the right unit; an industry hub = 1–2 such flows + the style kit + the flavoured variations index.
- **P3. 2–3 opinionated tastes per screen, not 10** — matches what the good Figma kits actually contain, and avoids the mega-kit detach-and-override trap.
- **P4. Every variation keeps its `notes` rationale, now including domain *why*** (e.g. "fare rules shown before seat selection because…", "resend locked 30s"), plus the regulatory citations pattern already used (guideline 4.8, 3.1.1 → IATA BCBP, HIPAA-adjacent).
- **P5. One consistent storyline per industry** — one named traveler, one PNR, one trip (SFO→LIS, delayed 40 min); one prompt, one seed, one credit balance — reused across every screen of the hub.
- **P6. Include the unhappy paths as first-class variations** — delay/cancel/offline-at-the-airport; blocked prompt/rate limit/failed generation (ai-usage and offline-state show the house style for this already).
- **P7. Paste-ability is the retention mechanic** — a hub is "used" when its screens paste clean into Figma (per the project's zero-effort-paste principle), since downloads/duplicates are a vanity metric (failure mode 6).

## A4 · Industry taxonomy, ranked (for a product-designer consultant's shelf)

Ranked by (a) evidence of distinct pattern richness, (b) consultant demand, (c) leverage from what the library already has. Confidence: moderate — pattern-richness evidence is strong for finance (Mobbin Finance+), circumstantial elsewhere.

| # | Industry | Why it earns a shelf | Library head start |
|---|----------|---------------------|--------------------|
| 1 | **Fintech / banking** | The only industry Mobbin monetises separately (12+ subcategories); deepest distinct patterns (balances, transactions, KYC, cards, limits) | transaction-row, balance-card, budget-progress, amount-input, keypad, payment-methods, receipt, fintech-split kit |
| 2 | **AI tools (assistants + generation)** | Fastest-moving pattern space; 2025–26 kits and roundups are dominated by AI surfaces | entire 20-component `ai` category, ai-aurora kit |
| 3 | **Aviation / travel** | Hard, distinct, non-transferable patterns (seat map, fare matrix, boarding pass, itinerary timeline); Mobbin top-level Travel category | travel-glass + luxury-dark kits, ~12 structurally travel variations (B1a) |
| 4 | **E-commerce / retail** | Biggest coverage in block marketplaces; checkout is the most-studied flow in UX | product-card, cart-item, order-summary, order-tracking, variant-selector, add-to-bag, promo-code, pedalyn kit |
| 5 | **SaaS / dev-tools** | The consultant's bread and butter; Linear/Stripe/Vercel conventions already pervade the library's notes | saas-bento + dev-terminal kits, side-nav, command-menu, kpi-card, pricing-table |
| 6 | **Health & wellness** | Mobbin splits Medical vs Health & Fitness; privacy/consent constraints make it genuinely different | wellness kit, activity-heatmap, progress patterns |
| 7 | **Media / streaming** | Distinct playback + feed patterns already half-built | video-player, mini-player, stories, now-playing, podcast-row, feed-post, live-badge |
| 8 | **Food delivery / mobility** | Last-mile tracking is its own pattern family (live maps, couriers, ETAs) | order-tracking (all 9), map-pin, countdown |
| 9 | **Education / ed-tech** | Mobbin category; gamified progress is distinct (streaks, mastery) | kids-play kit, setup-checklist, leaderboard, badge |
| 10 | **Crypto / gaming** | Overlaps fintech but with its own dark-glass aesthetic and live-odds patterns | neon-lottery kit, sparkline-row, countdown |
| 11 | **Real estate** | Viable but patterns largely overlap travel-search (map + listing + filters) — shelve later or merge into a "search & book" super-pattern | map-pin, gallery, slider filters |
| 12 | **Social** | Pattern-rich but least differentiated per client work | feed-post, comment-thread, stories, reactions |

---

## B1 · Existing coverage map

### B1a · Aviation / Travel — what already serves it

**Style kits (src/styles/kits.ts):**
- `travel-glass` — "Coastal Glass": ocean gradient, frosted glass cards, sunny accent, explicitly `industry: 'Travel'`; hero is a stay-search card ("Where to? · Algarve · Jun 12–19 · 2 guests"), aurora layout, Syne/Manrope. The one purpose-built travel style.
- `luxury-dark` — "Midnight Luxe": `industry: 'Luxury & hospitality'`; hero is a grand-hotel page (Maison Noir, "Reserve a stay", River Suite €640/night). Serves premium-hotel / hospitality side of travel.
- `editorial` — "Quiet Editorial" (`industry: 'Publishing'`) leans travel in content: eyebrow "The long read · Travel", travel-essay hero. Secondary fit for travel-journal surfaces.

**Components / variations with genuinely travel-flavoured content (data/library.json, by id / variation label):**
- `date-picker` / date-picker-web-1 "Stay range (Airbnb)" — check-in/checkout split field, range band. The core booking-dates pattern.
- `stepper` / stepper-android-1 "Passengers dialog (Flights)" — Google Flights passengers counter; stepper-web-2 "Guests (Airbnb)".
- `tabs` / tabs-android-1 "Primary tabs with icons" — Flights/Hotels tabs with flight result cards; `segmented` / segmented-android-2 "Primary tabs" (travel-app content).
- `slider` / slider-web-1 "Price range + histogram (Airbnb)"; slider-android-2 "Range slider" (hotel filters sheet).
- `chip` / chip-web-1 "Filter chips with icons" (Airbnb filters); `filter-bar` / filter-bar-android-1 "M3 filter chips" + filter-bar-android-3 "Filter sheet" (airline/flight filters); filter-bar-ios-1/-3 (hotel sort/filter).
- `map-pin` / map-pin-web-1 "Price pins" (Airbnb price capsules), map-pin-android-3 "Route with destination" (route + ETA chip), map-pin-web-2 "Teardrop + place card".
- `gallery` / gallery-web-2 "Listing hero grid" (Airbnb-style listing photos); `rating` / rating-web-3 "Stars with sub-ratings" (stay reviews); `review-summary` (listing reviews).
- `order-tracking` — the whole component (9 variations) is a live-status timeline/map/Live Activity pattern that transfers directly to flight status; order-tracking-ios-2 "Live Activity" is the Dynamic-Island ETA pattern airlines use.
- `receipt` / receipt-android-3 "Expressive header" — notes mention booking + **PNR**; receipt family covers booking confirmations.
- `fullscreen-overlay` / fullscreen-overlay-android-3 "Booking confirmed"; `success-state` / success-state-ios-3 "Liquid Glass confirmation" (booking/check-in confirmation content).
- `notification-center` / ios-1 & ios-3 & android-1 (boarding-pass / boarding notifications in demo content); `offline-state` / offline-state-ios-3 "Cached content notice" (airport/booking offline content — key airline edge case).
- `modal-wizard` / modal-wizard-ios-1 "Sheet with progress" (flight/trip flow content); `time-picker` / time-picker-web-1 "Booking slot grid (Calendly)" (slot-picking pattern).
- `carousel` / carousel-web-1 (flights/trips demo), `photo` / photo-web-3 "Travel card with scrim".
- `countdown` (sale/launch timers — transferable to check-in-opens / boarding countdowns).
- AI × travel overlap: `ai-reasoning` (all 8 variations use fare/cabin/airport comparison as demo content), `ai-thinking` / ai-thinking-web-1 (airline baggage-fare research), `ai-agent-plan` / ai-agent-plan-ios-1 "Live Activity on the Lock Screen" (flight-fare agent), ai-agent-plan-web-1/2 (booking agent), `ai-summary` / ai-summary-ios-2 (flight + hotel check-in email), `ai-command-bar` / ai-command-bar-ios-1 (boarding/booking/flight rows), `ai-suggestions` / ai-suggestions-web-3 (itinerary follow-ups).

Note: much of this is travel used as *demo copy* inside generic components; only date-picker-web-1, stepper-android-1/web-2, tabs-android-1, slider-web-1/android-2, chip-web-1, filter-bar (android-1/-3), map-pin-web-1, gallery-web-2 and the travel-glass kit are structurally travel patterns.

**Illustrations:** none travel-specific (6 generic pieces: welcome, setup, together, milestone, first-project, lost-found).

### B1b · AI-generation tools — what already serves it

**Style kits:** `ai-aurora` — "Aurora AI" (`industry: 'AI product'`): aurora gradient, glass prompt box, assistant hero with deep-research card. Adjacent: `dev-terminal` "Terminal Dev" (`industry: 'Developer tools'`) for API-console/dev-facing AI surfaces; `neon-lottery` glassy-dark gradient language overlaps with gen-AI studio aesthetics.

**Components — the entire `ai` category, 20 components × ~9 variations each (≈180 variations), by id:**
- Conversation core: `ai-composer` (prompt input w/ attachments, tools, voice), `ai-message`, `ai-streaming` (stop affordances), `ai-thinking`, `ai-suggestions` (starter + follow-up prompts), `ai-history` (sidebar, projects, ⌘K search).
- Trust & control: `ai-citations`, `ai-reasoning` (collapsed/expanded/live), `ai-tool-call` (agent steps, failure state), `ai-agent-plan` (plan approval gates, computer-use, Live Activity), `ai-response-actions` (copy/rate/regenerate + feedback flows).
- Generation-specific: `ai-image-grid` (prompt + 2×2 grid, aspect-ratio chips, vary/upscale/download, U/V buttons, "Still generating") — the closest thing to a Midjourney-style surface; `ai-artifact` (split chat/output, Preview–Code tabs, version picker); `ai-inline-edit` (Ask-AI selection menu, word-level diff accept/reject).
- Input: `ai-attachments` (chips, upload progress, unsupported-file error), `ai-voice` (orb, waveform, captions), `ai-command-bar`, `ai-model-picker` (trade-offs + plan gating).
- Monetisation: `ai-usage` — "Usage & limits": quota meter + nudge (ai-usage-web-1), rate-limit banner (web-2), **credit balance bento** (web-3), settings meter (ios-1), glass limit banner (ios-2), upgrade sheet (ios-3), circular meter card (android-1), rate-limit snackbar (android-2), credits screen (android-3). This is the credit-meter coverage.
- Supporting generics with AI-flavoured variations outside the ai category: `tile` / tile-web-2 (AI "Suggested" hint), `inline-edit` / inline-edit-web-3 "AI rewrite in place", `tag-input` / tag-input-web-3 "AI-suggested tags + limit", `chip` / chip-web-3 "Suggestion chips", `upload-progress`, `file-upload`, `command-menu`.

**Illustrations:** none AI-specific.

---

## B2 · Gap lists (10 biggest gaps per industry)

### Aviation / Travel — missing from the library
Evidence base: recurring elements in flight-booking concepts/case studies (seat maps, fare transparency, boarding passes — Contra portfolios), Mobbin Travel flows, and the booking funnel itself. Nothing below exists in library.json even as a variation.
1. **Seat map / cabin selector** — colour-coded availability, per-seat pricing, class toggle; the single most distinct aviation component.
2. **Fare comparison matrix / branded fares** — Basic–Main–Flex columns with included/paid baggage, change rules; `pricing-table` exists but is SaaS-generic.
3. **Boarding pass card** — QR/Aztec (IATA BCBP) code, gate/seat/group/sequence, add-to-wallet, offline-first; currently only demo copy inside notification variations.
4. **Flight search form** — origin/destination with swap button, one-way/round-trip/multi-city toggle, dates + pax + cabin as one unit (the pieces exist separately: date-picker-web-1, stepper-android-1).
5. **Flight result card / itinerary segment row** — times, duration bar, layover chips ("1 stop · 2h 10m in AMS"), airline mark, price; appears only as background content in tabs-android-1.
6. **Itinerary timeline** — multi-segment trip day view mixing flight + hotel + transfer, layover warnings, "arrives +1 day" convention.
7. **Flight status surface** — departures-board row / gate-change alert with the delayed→boarding→final-call→closed status vocabulary (order-tracking covers parcels, not gates).
8. **Price calendar / flexible-dates grid** + price-watch toggle — the cheapest-day matrix pattern from Google Flights/Skyscanner.
9. **Check-in flow kit** — seat + bags + passport/API capture (file-upload-android-1's passport card is the only trace) incl. document scan state; natural `kit-` candidate alongside kit-auth-onboarding.
10. **Hotel room-rate card with cancellation-policy states** — refundable vs non-refundable rate rows, "free cancellation until…" (travel-glass hero implies it; no component does it). Plus dual-timezone time display as a micro-pattern.

### AI-generation tools — missing from the library
Evidence base: Recraft/Scenario/Corel docs (reference-image modes, model-first flows, parameter panels, reuse menus); the ai category covers chat assistants deeply but generation *studios* thinly (ai-image-grid is the only studio surface).
1. **Prompt composer with reference chips** — reference images as typed chips with roles (style vs subject vs character) and per-reference strength sliders; composer switches to "reference mode" when images are selected (Recraft pattern). ai-composer has attachments, not references.
2. **Parameter panel** — aspect ratio, seed, steps, guidance, negative prompt, batch size; docked side/bottom column with a collapsible Advanced section (Scenario's right-hand settings column).
3. **Style / preset gallery picker** — visual style tiles with thumbnails and a "none" state; variant-selector is commerce-flavoured, ai-model-picker is text-first.
4. **Generation queue / job list** — queued·running·failed rows, batch progress, per-job credit cost, cancel; the "Add to Queue" pattern.
5. **Canvas editing surfaces** — inpaint mask brush, outpaint/expand handles, select-region-and-edit; ai-inline-edit covers text diffs only.
6. **Iteration tree / version lineage** — vary/remix chains with "reuse all parameters" and "use as reference" actions (Scenario's reuse menu); ai-artifact's version picker is linear documents, not image lineage.
7. **Asset library grid with prompt metadata** — search by prompt text, filter by model/ratio/date, collections and boards; gallery exists but has no prompt-metadata anatomy.
8. **Upscale / export dialog** — resolution tiers, format choice, credit-cost preview before confirm (pairs with ai-usage).
9. **Moderation / safety states** — blocked-prompt message with policy explanation and rephrase/appeal path; the unhappy path every real tool has and every kit lacks (failure mode 3).
10. **Explore / community feed with prompt reveal + remix** — public grid where tapping shows the full prompt and parameters with a one-tap remix; plus (stretch) video-gen controls: frame strip / duration scrubber. 

---

## Sources

**A1 — organization:** [creatypestudio.co Mobbin review](https://creatypestudio.co/mobbin/) and [follow-up](https://creatypestudio.co/?p=11372) (categories, Patterns/Elements filters); [Glide community](https://community.glideapps.com/t/replicate-beautiful-app-screen-designs/16302) (category list); [Tiny Startups](https://tinystartups.com/tools/mobbin) (scale, flows); [Mobbin MCP review](https://chatforest.com/reviews/mobbin-mcp-server/) (621k+ screens, 142k+ flows); Mobbin Finance+ add-on (via search snippet — verify on mobbin.com); [uithings.com](https://uithings.com/free-figma-ui-kits) (4,770+ kits); [Untitled UI blog](https://www.untitledui.com/blog/figma-ui-kits) (vendor claims); [shadcn.io/blocks](https://www.shadcn.io/blocks); [adminlte.io block-library review](https://adminlte.io/blog/shadcn-ui-block-libraries/); [shadcnblocks.com](https://www.shadcnblocks.com/blocks/product-categories); [Tailark](https://pro.tailark.com/blog); [UI8 on Dribbble](https://ui8.dribbble.com); [toolradar UI8](https://toolradar.com/tools/ui8); UI8 Product Hunt listings.
**A2 — needs:** [Joseph Dickerson](https://www.josephdickerson.com/blog/2019/06/10/lessons-in-ux-designing-in-an-industry-you-dont-know/); [Rubrik Design](https://medium.com/rubrik-design/design-like-a-boss-conquering-enterprise-software-design-challenges-with-limited-domain-knowledge-91e7846fa7ee); [BestHub](https://besthub.dev/articles/how-to-quickly-master-a-new-business-domain-as-a-designer-de18d29bcd25); [Yale usability](https://usability.yale.edu/ux/discovery/get-to-know-your-user/market-industry-research); [The Designership](https://www.thedesignership.com/blog/a-complete-guide-to-primary-and-secondary-research-in-ux); [Lorem ipsum will destroy your design](https://uxdesign.cc/lorem-ipsum-will-destroy-your-design-11b3dc3ba721); [UX Power Tools real-data guide](https://medium.com/ux-power-tools/a-step-by-step-guide-to-bringing-real-data-to-your-designs-part-1-of-2-gif-warning-3b33483bc79a); [Design with ugly data](https://dev.to/domhabersack/design-with-ugly-data-3pf5); [uxplanet counterpoint](https://uxplanet.org/should-we-use-lorem-ipsum-in-product-design-f1a09b9fd3ec).
**A3 — failure modes:** [designproject.io](https://designproject.io/blog/should-you-use-figma-ui-kits/); [designsystemscollective](https://www.designsystemscollective.com/i-stopped-using-material-design-ios-figma-ui-kits-heres-why-29491f491469); [read.cv/nicolas "on ui kits"](https://read.cv/nicolas/on-ui-kits); [uxtools.kit.com "using UI kits in 2025"](https://uxtools.kit.com/posts/using-ui-kits-in-2025); Reddit r/UXDesign comment (via search snapshot — anecdotal).
**B2 evidence:** flight-booking concept portfolios on [Contra](https://contra.com/p/2cAo2RNF-routes-for-user-flight-booking-ux-redesign) ([seat maps / fare transparency / boarding pass examples](https://contra.com/p/7b2MAvWY-airline-checkout-mobile-booking-experience)); [Recraft prompt panel docs](https://www.recraft.ai/docs/recraft-studio/image-generation/prompt-panel); [Scenario image-generation docs](https://help.scenario.com/en/articles/overview-of-the-image-generation-interface) and [basics](https://help.scenario.com/articles/3030682355-image-generation-basics).
**Known gaps in this research:** no verified Figma Community duplicate/like counts; Mobbin's live taxonomy unverified first-hand; no designer-facing IATA UX guidance found (BCBP standard exists); Midjourney/Ideogram UIs not directly observed; failure-mode evidence is anecdotal practitioner opinion, not measured data.
