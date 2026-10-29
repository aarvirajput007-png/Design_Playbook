# Aviation Digital Products — Design Research Dossier

Compiled 2026-10-29 for the Playbook Design "Aviation industry kit". Evidence-based; anything not directly verified in a cited source is flagged **[approx]** (approximated from product knowledge / needs visual verification) or **[uncertain]**.

Products studied via web research: Emirates, Qatar Airways, Singapore Airlines, Delta, United, Lufthansa, Virgin Atlantic, Ryanair, easyJet, Wizz Air, IndiGo, Skyscanner, Kayak, Google Flights, Hopper, Flighty, Apple Wallet passes, cargo.one (B2B). Baymard Institute's flight-booking research (120+ guidelines; tested AA, Air Canada, Delta, Emirates, Lufthansa, Ryanair, Southwest, Spirit, United, Virgin Atlantic) confirms the canonical flow areas: flight search → fare selection → checkout → accounts/loyalty.

---

## 1. Core flows

### 1A. Booking flow (the industry-defining funnel)

Canonical step order (verified against aviation booking-flow guides and Baymard's theme split: "Airfare Search and Fare Selection" then a 5-topic "Booking Checkout Process"):

**Search → Results → Fare selection → Seat map → Passenger details → Extras/ancillaries → Payment → Confirmation**

Budget carriers (Ryanair, Wizz) reorder slightly: fare bundle immediately after results, then seats and bags pushed hard *before* passenger details; ancillaries reappear again at check-in. A 2024 Austrian university thesis found the Ryanair app had the most dark patterns (10) of the travel apps examined; a 2026 analysis counts ~9 stages where users must actively decline upsells (insurance, seat reservation, priority boarding).

#### Screen 1 — Flight search
Must-haves (verified in booking-flow guides; universal across all carriers studied):
1. Origin / destination fields with airport autocomplete (code + city name, e.g. "DXB — Dubai International"); swap-direction button.
2. Trip type: round trip / one way / multi-city (metasearch adds "nearby airports" toggles).
3. Date picker — increasingly a **price calendar** (prices under dates; see §2).
4. Passenger count stepper grouped Adults / Children / Infants (with age ranges, e.g. "Children 2–11").
5. Cabin class selector (Economy / Premium Economy / Business / First).
6. Promo-code field (collapsed by default on most carriers) **[approx]**.
7. Loyalty login / "book with miles" toggle on full-service carriers **[approx]**.
8. Recent searches / destination inspiration row on app home screens **[approx]**.

#### Screen 2 — Results list
1. **Route card per itinerary** (see §2): depart/arrive times large, airport codes, duration, stops ("Nonstop" / "1 stop · 2h 10m in DOH"), airline logo + flight number, and the *lowest* fare-family price from.
2. Sort tabs: Best / Cheapest / Fastest (Google Flights, Kayak, Skyscanner pattern).
3. Filter rail/sheet: stops, times, airlines, bags, price slider (metasearch is filter-heavy; airlines lighter).
4. Date strip above results: ±3 days with price per day (airline sites) — Google Flights' date grid covers date combinations ±3 days either side, cells shaded green = cheapest, toward red = pricier.
5. Price-confidence layer on metasearch: Google "Prices are currently low — 20% cheaper than usual" banner [approx wording]; Hopper's buy-now/wait prediction with a hard "book by" deadline (company claims "95% accuracy" — their own claim).
6. Badging: "Cheapest", "Best", basic-economy warnings ("Seat selection for a fee").
7. On select: expandable detail (aircraft type, layover warnings, amenities row — Wi-Fi/power/legroom on Google Flights/Delta) **[approx]**.

Caveat from Google Flights guides: the grid shows the cheapest fare found per date, which may be a restrictive fare class.

#### Screen 3 — Fare family selection
The step generic kits always miss. Verified patterns:
1. 3–4 columns/cards per cabin: e.g. Virgin Atlantic **Economy Light / Classic / Delight**; United **Basic Economy / Economy / Economy (fully refundable)**; naming varies per airline so a kit needs editable tier labels.
2. Per-tier attribute list with ✓ / ✗ / fee icons: carry-on, checked bag, seat selection, changes, refundability, miles earn.
3. Price shown as *delta* from cheapest ("+ $58") or absolute per tier — both exist **[approx: both observed informally]**.
4. Middle/higher tier visually pre-emphasized; CMU UX critique documents United's modal highlighting the higher fare and disabling Basic until the user checks an "I understand the restrictions" box.
5. Mobile: columns collapse to swipeable cards or stacked accordions (Baymard audits "collapsed matrixes" as a review area).
6. Basic-economy restriction interstitial ("no changes, bag fees, board last") before continuing.

#### Screen 4 — Seat map
1. Fuselage-shaped vertical scroll; rows numbered, seats lettered A–K with aisle gaps (no "I" used — airline convention) **[approx: lettering convention widely documented]**.
2. Color encoding, 3+ states verified: available-free (green/neutral), occupied (grey/dark), paid/premium (brand color, often blue/orange); vendors (seatmap.pro) implement ordered color ramps low→high price tier. Conventions are NOT universal across airlines.
3. Price tiers as named zones: exit row / extra legroom / "Preferred" / front-of-cabin, each with its own fee.
4. Legend strip (colors → meanings) pinned above/below the map.
5. Selected-seat chip per passenger; passenger switcher when >1 pax.
6. Running total + "Skip seat selection" (free-seat options are often subdued or buried while paid seats get bright highlights — documented monetization dark pattern; scarcity labels like "only 3 Preferred seats left").
7. Tap target: seat cells ~32–44px touch targets on mobile **[approx — no published spec found]**.

#### Screen 5 — Passenger details
1. One form section per passenger, labeled "Adult 1", "Child 1".
2. Name fields with "as on passport/ID" helper text; title selector.
3. DOB, gender (per ICAO doc requirements), nationality + passport fields on international itineraries.
4. Frequent-flyer number + program dropdown per pax.
5. Contact block (email, phone) once for the booking.
6. Special assistance / meal preference (full-service carriers).
7. TSA Known Traveler / redress fields on US carriers **[approx]**.

#### Screen 6 — Extras / ancillaries
1. **Baggage picker** (see §2): checked-bag steppers per pax per direction with weight tiers (budget: 10kg vs 20kg price split) — Ryanair/Wizz sell bags, priority boarding, insurance, fast track here, each requiring an active decline.
2. Seat upsell re-offer if skipped.
3. Travel insurance card — historically pre-checked/obscured (Ryanair's 2010 insurance opt-out hidden in a country dropdown is the canonical dark-pattern example); modern EU flows require opt-in.
4. Priority boarding / fast track / lounge passes.
5. Meals & equipment (sports, instruments) on leisure carriers.
6. "No thanks, continue" path must be visible (CMU critique: United add-ons screen lacked a clear "No thanks" — anti-pattern to avoid).

#### Screen 7 — Payment
1. Order summary rail: itinerary recap + line items (fare, seats, bags, taxes) + total; case studies show keeping the fare visible in a persistent summary panel reduces drop-off from "last-minute cost increases".
2. Card form + wallets (Apple/Google Pay, PayPal); regional methods (UPI on IndiGo **[approx]**).
3. Pay with miles / cash+miles toggle (full-service).
4. Installments (Hopper, LATAM-style "fly now pay later") **[approx]**.
5. Billing address + country.
6. Fare rules / hazardous-goods consent checkboxes.
7. Price-change guard: verify price as soon as fare is selected; re-verify before purchase (liteapi booking-flow recipe guidance).

#### Screen 8 — Confirmation
1. Big success state + **PNR / record locator** (6-char alphanumeric, e.g. "G8X4KQ" — see §5).
2. Itinerary recap cards per leg.
3. "Add to calendar", "Download/Wallet", "Share itinerary".
4. Upsell row: hotel/car cross-sell (metasearch & airlines both).
5. Check-in opening time notice ("Check-in opens 48h before departure" — varies by airline).
6. Email-sent confirmation + manage-booking link.

### 1B. Manage trip & check-in flow

**Trip view → Check-in wizard → Boarding pass**

#### Trip view ("My Trips")
1. Trip card: route (origin→destination), dates, PNR, traveler names.
2. Per-leg status chip (On time / Delayed / Cancelled).
3. Countdown to departure; check-in CTA appears when window opens (24h US majors; 48h+ others; Ryanair ties window to whether you paid for seats) **[approx on exact windows]**.
4. Actions: change/cancel flight, select seats, add bags, upgrade offers.
5. Retrieve-booking form for logged-out users: PNR + last name (universal pattern).

#### Check-in wizard
1. Passenger selection (checkboxes for who's checking in).
2. Dangerous-goods acknowledgment screen (regulatory; universal) **[approx — regulatory requirement, visual treatment varies]**.
3. Passport/visa verification for international (scan or manual).
4. Seat review/change (another upsell touchpoint — Ryanair re-offers seats, insurance, priority at check-in per 2026 reporting).
5. Boarding-pass delivery choice: app / Apple-Google Wallet / email / print.
6. Confirmation with all passes listed.

#### Boarding pass (in-app + Wallet) — anatomy verified from Apple PassKit docs
Apple Wallet boarding-pass layout (pre-iOS 26 airline layout; still the canonical structure):
- **Header**: logo + logo text + up to 3 header fields — gate/flight at a glance; header fields are the ONLY fields visible when passes are stacked in Wallet.
- **Primary fields (2)**: origin and destination airport codes, large.
- **Auxiliary fields (up to 5)** — on boarding passes these sit ABOVE secondary fields (unique to this pass type): date/time, boarding group, class.
- **Secondary fields (up to 4)**: passenger name, terminal, gate, seat.
- Barcode zone: QR/Aztec (Aztec is common for IATA BCBP **[approx]**).
- Apple guidance: text only in fields (never baked into images); iOS does not wrap text — overlong values can vanish entirely.
- Airline in-app passes add: live status strip, TSA PreCheck indicator, sequence number, "SSSS" security flag space **[approx]**.

### 1C. Day-of-travel flow

**Flight status → gate changes → delay/IROPS rebooking**

#### Flight status screen (reference: Flighty, airline apps)
1. Route header: codes + cities, flight number, date.
2. **Timeline**: scheduled vs estimated times for departure/arrival, delta highlighted ("+45m" in amber/red); Flighty reviewers praise glanceable "content cards" and a map across the top half with tap-to-expand details.
3. Gate & terminal (dep + arr), baggage claim belt — a Travel Codex test found Flighty's gate/baggage data consistently correct.
4. Inbound-aircraft status ("Your plane is arriving from SFO, 20m late") — Flighty's "Above & Beyond" notification tier tracks the inbound plane's creeping delay.
5. Progress bar / plane-on-arc between airports during flight **[approx — ubiquitous in trackers]**.
6. Notification tiering: Flighty uses urgency-based custom tones; categories like "Basics" (gate info, delays) vs "Above & Beyond" (inbound aircraft).

#### IROPS / rebooking (reference: United's June 2023 self-service tool — best-documented)
1. Trigger: delay >60 min or cancellation → options surface automatically on app **home screen**.
2. "You've been rebooked" state showing the auto-assigned alternative first.
3. **Alternate flights list**: route cards with seats-left, "Select this flight" — one-tap rebook at no charge.
4. Eligibility-based vouchers (meal/hotel) delivered digitally in-app, no agent needed.
5. Escalation row: call / text / video chat with an agent.
6. Same tool mirrored on web for non-app users.
7. Rationale: ~50% of United customers already self-serve during disruptions; goal was shrinking agent lines. (User reception mixed — FlyerTalk anecdotes of failures.)
8. US DOT Cancellation & Delay Dashboard defines what carriers committed to for controllable disruptions — copy in this screen tends to distinguish "controllable" vs weather **[approx]**.

### 1D. B2B aviation surfaces (brief)
- **Air cargo booking (cargo.one)**: B2B marketplace where freight forwarders compare real-time rates from 200+ airlines/agents; rate types (live, contract, promotional, standard) compared side by side; booking + management console. Data-dense comparison table paradigm, closer to metasearch-utility than consumer airline. No public UI teardown found — **[uncertain on visual specifics]**.
- **Crew ops**: no strong public design documentation found in this research pass; pattern space (roster calendars, pairing sheets, legality clocks) is **[uncertain — not verified]**. Treat as out of scope for the kit or design from first principles.

---

## 2. Aviation-specific UI components (what generic libraries lack)

### Seat map
- Vertical fuselage silhouette; grid of seat cells grouped by cabin section, aisle gap(s) per aircraft type (3-3 narrowbody, 3-4-3 widebody) **[approx]**.
- State model (verified minimum): available-free, occupied, paid/premium, selected, unavailable/blocked. Vendor SDKs (seatmap.pro) support ordered color arrays mapping low→high price tiers.
- Named price zones with per-zone fee chips: Exit row, Extra legroom, "Preferred"/Up Front.
- Required chrome: legend strip, per-passenger selected-seat chips + switcher, running total, skip link, scarcity messaging ("3 left in Preferred" — documented pressure tactic; use honestly).
- Accessibility (from component-library docs): grid role, full keyboard nav, screen-reader seat labels ("12C, aisle, extra legroom, $24"); never color-only encoding — add icons ($, star, X).
- No published cell-size spec found; practical mobile range 32–44px square cells **[approx]**.

### Fare family comparison table
- 3–4 tier columns × 6–10 attribute rows (carry-on, checked bag, seat selection, changes, refund, miles earn, boarding group, lounge).
- Cell vocabulary: included ✓ / not included ✗ / "for a fee" / value ("23kg", "2 × 32kg").
- Desktop: side-by-side columns with sticky tier headers; mobile: swipeable cards or collapsed matrix (Baymard reviews "collapsed matrixes and features" as a pattern area).
- Recommended tier visually elevated (border/badge); anti-pattern on record: United's modal that disables Basic until an "I understand" checkbox (CMU critique).
- Verified real tier ladders to template from: Emirates **Special / Saver / Flex / Flex Plus** (economy checked bags 15/25/30/35kg per Business Traveller); Qatar economy **Lite / Classic / Convenience / Comfort**; Virgin Atlantic **Economy Light / Classic / Delight**; United **Economy Main / Economy Flexible** (+ Basic Economy).

### Boarding pass (incl. Wallet anatomy)
Verified from Apple PassKit docs — see §1B for full field breakdown. Component spec summary:
- Zones top→bottom: header (logo + ≤3 glance fields: gate, flight), primary (2 large airport codes, origin→destination), auxiliary row (≤5: date, boarding time, group, class — above secondary on boarding passes only), secondary row (≤4: name, terminal, gate, seat), barcode (QR/Aztec) + fine print.
- Header fields are the only visible layer in a stacked Wallet; design them to survive alone (flight no. + gate).
- iOS truncation: text doesn't wrap — fields with long city names must use codes or short labels.
- In-app airline variants layer on: live status banner, PreCheck badge, group/sequence, share/add-to-wallet CTAs **[approx]**.

### Flight status timeline
- Two-row time model per endpoint: Scheduled (struck-through or muted) vs Estimated/Actual (emphasized), delta chip ("+45 min") in amber/red.
- Phase states: Scheduled → Boarding → Departed → En route (progress arc/bar) → Landed → Arrived; gate + baggage-belt fields per endpoint.
- Inbound-aircraft row ("This plane arrives from SFO") — Flighty's differentiator; drives early delay prediction.
- Map header with route arc, tap-to-expand detail cards (Flighty's praised layout: map top half, glanceable cards below).
- Notification tiers: basics (gate, delay) vs advanced (inbound status), urgency-coded tones.

### Route card (itinerary summary)
- Left-time right-time anatomy: dep time + code | duration & stops in the middle (line/arc with stop dots, "1 stop · DOH 2h 10m") | arr time + code (+1 day superscript when overnight).
- Secondary row: airline logo, flight number, aircraft, cabin; price block right-aligned with "from" + fare basis caveat.
- Variants needed: results row, trip-view card, rebooking option (adds seats-left + "Select" CTA), cargo/B2B (adds rate type + capacity) **[approx on cargo visuals]**.

### Price calendar / date grid
- Google Flights date grid: matrix of dep×ret date combos ±3 days around chosen dates; cells shaded green (cheapest) → red (priciest); click cell = load those flights.
- Google Flights price graph: bar chart of lowest fares over ~60 days keeping trip length fixed; hover shows price by length of stay.
- Hopper color-coded calendar: green = cheaper, orange/red = pricier per day; plus prediction banner ("book now / wait") with deadline, and Price Freeze purchase.
- Airline-site variant: ±3-day strip above results with price per day.
- Caveat to design in: cheapest-cell price may be a restrictive fare — pair cells with fare-class hinting.

### Cabin class selector
- Dropdown or segmented control in search bar: Economy / Premium Economy / Business / First; distinct from fare family (verified definition: cabin = physical section, fare family = bundles within the cabin — AltexSoft/AlternativeAirlines).
- Metasearch merges it into the passenger popover (Google Flights) **[approx]**.

### Baggage picker
- Stepper per bag type per passenger per direction; weight-tier pricing (budget split e.g. 10kg vs 20kg — Ryanair/Wizz model) **[approx on exact tiers]**.
- Cabin-bag gauge/diagram showing size limits (budget carriers warn on bag size limits at check-in per 2026 Ryanair reporting).
- Running total; included-allowance banner driven by fare family (Emirates: 15–35kg by tier).
- Anti-pattern to avoid: pre-selected insurance/extras; EU flows now require active opt-in.

### IROPS rebooking list
- Disruption banner escalated to app home screen (United: auto-triggers at >60 min delay or cancel).
- "You've been rebooked" default card (auto-rebooking) + "View other flights" list of route cards with seats-left and one-tap free select.
- Voucher wallet section (meal/hotel) with eligibility logic, delivered digitally.
- Agent escalation row: call / text / video chat.
- Status vocabulary: On time / Delayed / Cancelled / Diverted; controllable-vs-weather framing per US DOT dashboard commitments **[approx on exact copy]**.

---

## 3. Visual tastes (4–5 directions seen in the wild)

> Hexes below are from third-party brand-color databases (brandcolorcode.com, colorfyi, Backpack design-system mirrors) — close approximations, not official guideline values. Verify by sampling live products before locking tokens.

### T1 — Premium flag-carrier
- **References**: Emirates (red #D71A21 + beige/gold accents), Qatar Airways (burgundy #660033, grey #666666), Singapore Airlines (navy #1D4886, gold-yellow #FCB130).
- **Palette direction**: one deep saturated signature (burgundy/navy/red) on warm ivory or near-black; metallic gold/champagne accent for loyalty & premium cabins.
- **Type**: refined — a serif or high-contrast display face for destination/cabin marketing, quiet humanist sans for UI **[approx — inferred from brand marketing, not a published type spec]**.
- **Surface/shape**: generous whitespace, full-bleed cabin/destination photography, thin rules, subtle gold keylines; cards with large radii and soft elevation.
- **Pick when**: the kit screen sells the journey (home, fare upgrade, lounge, first/business seat map).

### T2 — Budget-bright
- **References**: Ryanair (yellow #F4CA35 on blue #2B4779), easyJet (orange #FF5E00), Wizz Air (magenta #D3007F + purple #312782), IndiGo (indigo #001B94).
- **Palette direction**: one loud primary at full saturation used in huge fills; white type on it; price text biggest thing on screen.
- **Type**: heavy geometric/rounded sans, tight leading, ALL-CAPS price badges **[approx]**.
- **Surface/shape**: dense, small radii, stacked promo cards, sticky price-total bars, countdown chips; upsell interstitials are first-class citizens of the system (documented: 9–10 decline-to-proceed stages at Ryanair).
- **Pick when**: price-first flows, ancillary-heavy booking, seat/bag upsell screens.

### T3 — Metasearch utility
- **References**: Google Flights (Material neutrals + Google blue), Skyscanner Backpack (Sky Blue #0062E3, Dark Sky #05203C), Kayak (orange #FF690F on dark/neutral).
- **Palette direction**: neutral greys/white (or Dark Sky near-black), one trustworthy action blue, semantic green/red reserved for price deltas ("low/typical/high").
- **Type**: system-adjacent sans (Roboto/Backpack's Larken-free UI stack **[approx]**), tabular numerals for times/prices.
- **Surface/shape**: data-dense list rows, filter chips + left rail, 1px dividers, minimal imagery; color communicates data (green cheap cells), not brand.
- **Pick when**: results, filters, price calendar, comparison — anything analytical.

### T4 — Modern glass travel (consumer-app polish)
- **References**: Hopper (playful coral/pink UI with bunny illustration system; color-coded calendars), Flighty (dark, instrument-panel aesthetic, live-activity-first), modern airline app home screens.
- **Palette direction**: dark mode default or vivid gradient headers; coral/salmon (~#FA6866 **[approx]**) or aviation green-on-black; glassy blur cards over maps.
- **Type**: rounded/friendly sans (Hopper) or condensed technical sans + monospace flight data (Flighty) **[approx]**.
- **Surface/shape**: map as canvas, floating blurred cards, big live-status chips, lottie-ish mascot moments (Hopper), haptic/live-activity mindset.
- **Pick when**: day-of-travel screens, flight tracking, price-watch/prediction, boarding pass.

### T5 — Aviation ops / B2B SaaS
- **References**: cargo.one (forwarder rate-comparison console), Lufthansa Group corporate (deep navy #0A1D3D), airline trade portals (Qatar's NewFareFamilies trade pages).
- **Palette direction**: desaturated navy/slate + white, semantic status colors (on-time green, delay amber, cancel red) doing the heavy lifting.
- **Type**: plain grotesque, 12–14px data tables, tabular figures **[approx]**.
- **Surface/shape**: tables > cards, dense filter headers, rate-type chips (live/contract/promo — cargo.one's verified rate taxonomy), audit-trail detail panes.
- **Pick when**: crew/cargo/ops dashboards, agency booking tools, admin surfaces.

---

## 4. Illustration subjects (empty states, errors, onboarding)

1. **Empty trips** — suitcase at a doorway / passport with no stamps: "No upcoming trips" in My Trips.
2. **Missed connection / cancellation** — plane departing past a running figure or an unplugged jet bridge: IROPS error page; keep it empathetic, not comic.
3. **Search no-results** — radar/telescope scanning empty sky: "No flights for these dates — try nearby days" (pairs with price-calendar nudge).
4. **Price watch armed** — binoculars/bell on a luggage tag: Hopper-style "we're watching this trip" confirmation.
5. **Bag tracking** — conveyor belt with a tagged bag: baggage status empty/`in transit` states.
6. **Boarding pass ready** — phone at a gate scanner: check-in success moment.
7. **Offline at 35,000 ft** — paper plane in clouds / window seat view: offline/error state in-flight.
8. **Delayed flight waiting** — coffee cup + departures board: delay notice with voucher CTA.
9. **Seat upgrade moment** — reclined premium seat glowing: upgrade offer / bid-for-upgrade onboarding.
10. **Document check** — passport + magnifying glass: passport/visa verification step in check-in.
11. **Loyalty welcome / tier-up** — ascending plane leaving a metallic trail: onboarding to loyalty, tier achievement.
12. **Payment failed** — declined card with luggage tags: payment error, retry path.

---

## 5. Copy & data realism

### Airport pairs (realistic, mixed hub types)
- DXB → LHR (Dubai–London Heathrow, ~7h 50m) — premium long-haul.
- SIN → SYD (Singapore–Sydney, ~8h) — flag-carrier long-haul.
- DOH → JFK (Doha–New York, ~14h) — ultra-long-haul.
- ATL → ORD (Atlanta–Chicago O'Hare, ~2h) — US domestic trunk.
- STN → BCN (London Stansted–Barcelona, ~2h 10m) — budget city pair.
- BUD → LTN (Budapest–London Luton) — Wizz-style pair.
- DEL → BOM (Delhi–Mumbai, ~2h 15m) — IndiGo trunk route.
- FRA → MUC (Frankfurt–Munich, ~1h) — short feeder hop.
(Durations **[approx]** — plausible ranges, verify before printing in marketing.)

### Flight numbers (format verified)
Two-character IATA airline designator + 1–4 digits (+ optional operational suffix letter); designators can be alphanumeric (easyJet = U2). Real examples from sources: QF9 (PER–LHR), BA 222, WN 417. Plausible kit examples: EK203, QR701, SQ308, DL1847, UA523, LH2034, FR3102, U2 8461, W6 2207, 6E 318. Don't exceed 4 digits.

### PNR / record locator (format verified)
Typically **6 alphanumeric characters**, generated per reservation system (7–8 char systems exist); ambiguous characters (0/O, 1/I/L) often avoided; multi-airline trips can carry multiple PNRs. Also labeled "booking reference", "confirmation code". Good fake examples: `G8X4KQ`, `MZT7RC`, `K4YWPD` (avoid real-looking sequential codes).

### Fare family names (verified real)
- Emirates: Special / Saver / Flex / Flex Plus (economy & business; first = Flex / Flex Plus).
- Qatar Airways economy: Lite / Classic / Convenience / Comfort (+ Business Lite).
- Virgin Atlantic: Economy Light / Classic / Delight.
- United: Basic Economy / Economy Main / Economy Flexible.
- Fictional-but-plausible for the kit: **Lite / Smart / Flex / Flex+** or **Saver / Classic / Comfort / Freedom**.

### Times, durations, prices
- Use 24h or localized 12h with +1-day superscript on overnight arrivals ("22:40 → 06:55 +1").
- Durations "7h 50m"; layovers "2h 10m in DOH".
- Price ranges **[approx — directional, from observed market norms]**: budget intra-Europe one-way €19.99–€89.99 (two-decimal price points are a budget-carrier signature); US domestic economy $89–$420; long-haul economy return $600–$1,400; business long-haul $2,800–$6,500. Show "from" pricing with per-person caveat.

### Loyalty tiers (fictionalize; real patterns for plausibility)
Real-world pattern: 4 tiers, metal/gem-named, entry tier branded (Emirates Skywards Blue→Silver→Gold→Platinum; Delta Silver→Diamond Medallion; Qatar Privilege Club Burgundy→Platinum) **[approx — from general knowledge, not re-verified this pass]**.
Kit-safe fictional sets: **Horizon Club: Blue / Silver / Gold / Platinum**, or **AeroPoints: Member / Silver / Gold / Onyx**; mileage copy: "12,450 miles to Gold", "Tier valid through Mar 2027".

### Microcopy patterns observed
- Scarcity: "Only 3 seats left at this price" (use sparingly; documented pressure pattern).
- Prediction: "Prices are unlikely to drop — book by Nov 4" (Hopper model).
- Disruption: "Your flight is delayed. You're rebooked on UA 523 — or choose another flight." (United self-service model); offer "No change needed" affordance.
- Basic-economy warning: "No changes · Seat assigned at check-in · Board last."

---

## 6. Sources

**Booking flow & fare UX**
- Baymard — Flight Booking & Airlines UX: https://baymard.com/industries/flight-booking-and-airlines-ux (120+ guidelines; airlines tested list)
- Mito — Mastering online booking flow in aviation, pt 1: https://mito.hu/digital/how-to-master-your-online-booking-flow-in-aviation-part-1/
- liteAPI — Booking flow recipes: https://docs.liteapi.travel/docs/booking-flow-recipes
- WebDesignerDepot — Airlines' seat-selection UX & dark patterns: https://webdesignerdepot.com/how-airlines-leverage-ux-and-dark-patterns-to-monetize-seat-selection
- CMU UXA — How UX designers get us to spend more on flights: https://cmu-uxa.notion.site/Opinion-How-are-UX-designers-getting-us-to-spend-more-money-on-flights-f0fdd165cda64b84b79dd6081cf1e784
- AltexSoft — Fare family glossary: https://www.altexsoft.com/glossary/fare-family/
- Alternative Airlines — Fare families & upgrades: https://www.alternativeairlines.com/fare-families-fare-upgrade
- Qatar Airways trade portal — New Fare Families: https://www.qatarairways.com/tradeportal/en/NewFareFamilies.html
- Business Traveller — Emirates changes fare types (2015): https://www.businesstraveller.com/news/emirates-changes-fare-types-and-rewards/
- UpgradedPoints — Emirates review (fare tiers): https://www.upgradedpoints.com/travel/airlines/emirates-review/

**Seat maps**
- seatmap.pro — custom price colors SDK: https://seatmap.pro/knowledge-base/renderer/sdk/pricecolors/
- HappyFares — Seat map colours & symbols explained: https://www.happyfares.in/blog/?p=12546

**Metasearch & prediction**
- Google Flights guides (date grid/price graph): https://www.australianfrequentflyer.com.au/google-flights-guide ; https://thechampagnemile.com.au/?p=53372 ; https://thepointsguy.com/news/google-flights-interface-update
- Hopper — welcome/product: https://media.hopper.com/articles/welcome-to-hopper ; TechCrunch on Hopper: https://techcrunch.com/?p=1356633 ; TravelPulse launch coverage: https://www.travelpulse.com/news/technology/new-hopper-app-predicts-airfare-prices-alerts-when-to-book ; UX teardown: https://screensdesign.com/showcase/hopper-flights-hotels-cars

**Boarding pass / Wallet**
- Apple — Defining wallet pass metadata: https://developer.apple.com/documentation/walletpasses/defining-the-metadata-of-your-wallet-pass.md
- Spatie — Apple Wallet field zones: https://spatie.be/docs/laravel-mobile-pass/v1/apple-wallet/field-zones
- Airship — Mobile Wallet reference: https://docs.airship.com/guides/wallet/user-guide/reference
- Pushwoosh — pass builder: https://docs.pushwoosh.com/product/messaging-channels/apple-wallet-passes/pass-builder/index.md

**Day-of-travel & IROPS**
- United newsroom — self-service disruption rebooking + vouchers (Jun 2023): https://united.mediaroom.com/2023-06-22-Uniteds-New-App-Feature-Helps-Customers-Re-book-and-Receive-Meal-and-Hotel-Vouchers-Automatically
- Business Traveller / TravelPulse / FlyerTalk coverage: https://www.businesstraveller.com/business-travel/2023/06/23/united-launches-new-app-features-to-assist-with-travel-disruption/ ; https://www.flyertalk.com/articles/united-adds-rebooking-and-vouchers-to-mobile-app.html
- MacStories — Flighty review: https://www.macstories.net/reviews/flighty-a-pro-level-ios-app-for-frequent-travelers/
- The Sweet Setup — Flighty design & notifications: https://thesweetsetup.com/flightys-beautiful-design-fast-push-notifications-make-it-one-of-the-best-flight-tracking-apps-on-the-app-store/
- Travel Codex — Flighty test drive: https://www.travelcodex.com/a-test-drive-of-the-flighty-app-a-new-flight-tracking-tool/

**Budget-carrier patterns / dark patterns**
- FeedBagel — Ryanair dark UX patterns 2026: https://feedbagel.com/post/ryanair-dark-ux-patterns-summer-2026-refresher
- FH OÖ thesis — Dark patterns in Austrian travel booking apps: https://pure.fh-ooe.at/en/studentTheses/untersuchung-von-dark-patterns-in-kostenlosen-%C3%B6sterreichischen-re/
- Business Today — IndiGo/India dark-patterns survey: https://www.businesstoday.in/amp/latest/corporate/story/indigo-flight-disruptions-80-flyers-hit-by-airlines-dark-patterns-nationwide-survey-finds-506325-2025-12-11

**Brand colors (third-party approximations)**
- brandcolorcode.com: /ryanair (#2B4779, #F4CA35), /emirates (#D71A21), /qatar-airways (#660033, #666666), /singapore-airlines (#FCB130, #1D4886), /delta-air-lines (#003366, #C01933), /easyjet (#FF5E00), /wizz-air (#D3007F, #312782), /indigo-airlines (#001B94), /lufthansa (#0A1D3D), /american-airlines-group (#0078D2, #C30019)
- Skyscanner Backpack mirror: https://www.oppadu.com/tools/design-systems-site/brand/skyscanner.html (#0062E3, #05203C)
- Kayak: https://colorfyi.com/ar/brands/kayak (#FF690F)

**Formats & data**
- Wikipedia — Record locator: https://en.wikipedia.org/wiki/Record_locator ; Flight number: https://en.wikipedia.org/wiki/Flight_number ; Airline codes: https://en.wikipedia.org/wiki/Airline_codes
- AltexSoft — Record locator glossary: https://www.altexsoft.com/glossary/record-locator/
- AirHelp — What is a PNR: https://www.airhelp.com/en-int/blog/what-is-pnr-number/

**B2B**
- cargo.one — intro & press: https://help.cargo.one/hc/en-us/articles/28081706311581-Introduction-to-cargo-one ; https://www.aviationbusinessnews.com/cargo/air-cargo-digital-transformation-cargo-one/ ; https://www.stattimes.com/amp/air-cargo/e-booking-platforms-driving-digital-change-in-air-cargo-1354701
