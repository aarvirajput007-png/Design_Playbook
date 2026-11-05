# Thompson Motor · After-service app + landing page — brief (Maya)

Owner asleep; no questions asked. Assumptions are at the bottom. Requirements only — the visual direction is the team's (L5). This page is all the planning; the team draws next.

## Who uses it
- **Private owners after purchase** across tier 1–3 cities: first-time car owners (unsure what service means, fear of being overcharged), families (one car, several drivers, a parent who books), older owners (55+, larger text, less app-fluent).
- **Fleet / taxi owner-drivers** (1–10 cars, Ola/Uber/tourist permits): uptime and cost per km matter more than anything; heavy, daily use.
- **Languages at launch:** English, Hindi (Devanagari), Tamil, Telugu, Marathi (Devanagari), Bengali. Implications: Indic scripts need ~20–30% more line height (matras above/below the line); strings run 30–40% longer than English (Tamil the longest), so no fixed-width labels, buttons wrap to two lines, no ALL CAPS; numbers stay in Western digits with Indian grouping (₹1,24,500); dates DD MMM; language switch is one tap from anywhere, not buried in settings. Voice/IVR help for low-literacy users is an assumption (below).

## After-service jobs (by importance)
1. Book service — slot, centre, pickup & drop, transparent estimate up front.
2. Live service status — stages (received → inspected → in work → washing → ready), with **estimate approval** for added work (photo/video of the part, price, approve/decline line by line).
3. Pay & invoice — UPI first; invoice explained line by line (part vs labour vs GST).
4. Roadside assistance / SOS — one tap, shares location, works on weak network, calls if data fails.
5. Reminders — service due (km and date), PUC expiry, insurance renewal, warranty end.
6. Documents wallet — RC, PUC, insurance, licence, invoices; offline; DigiLocker import.
7. Insurance renewal and claims; warranty & extended warranty purchase.
8. Service history — every visit, cost, parts replaced; shareable for resale.
9. Genuine accessories & parts — fitment to *this* car.

## Daily engagement — ranked by real value × frequency
| # | Use | Freq. | Needs hardware? |
|---|-----|-------|-----------------|
| 1 | Fuel / charge log → real mileage (km/l, ₹/km) — 10-second entry, or scan the pump receipt | every fill (2–3×/wk; daily for fleet) | No |
| 2 | Alerts that cost money if missed: PUC, insurance, service due, e-challan check by plate | weekly-ish, high stakes | No (Parivahan/challan lookup) |
| 3 | Today's fuel price at nearby pumps + cheapest nearby | daily | No |
| 4 | Expense tracker — fuel, tolls/FASTag, parking, service; monthly ₹/km (fleet's core tool) | daily for fleet | No |
| 5 | Car health at a glance — next service in X km, tyre/battery age, open recalls | daily glance | Estimated without; live with connected car |
| 6 | Daily drive summary — km, trips, driving score, fuel used | daily | **Yes** (connected-car / OBD dongle) |
| 7 | Remote: lock status, AC pre-cool, find my car, EV charge % | daily | **Yes** |
| 8 | Rewards for on-time service & logging (redeem at service) | per action | No |
| 9 | Weather/season tips in local language (monsoon tyre check, summer coolant) | weekly, not daily | No |

The daily home must be fully useful **without** connected hardware (rows 1–5, 8); hardware rows appear as upgrades, never as empty tiles. No streaks, badges or quizzes for their own sake.

## Draw-first screens (one job each)
1. **Daily home** — "Is my car OK and what do I do today?": one thing speaks (the most urgent due/alert or the next service), mileage and today's fuel price quiet beneath, SOS always reachable.
2. **Book a service** — pick slot + pickup/drop and see the estimate before confirming, in ≤3 steps.
3. **Live service status + estimate approval** — where the car is now, and approve/decline an added job with photo and price.
4. **Fuel log & mileage** (the daily surface) — log a fill in 10 seconds, see km/l and ₹/km trend.
5. **Language & onboarding** — choose language (each shown in its own script), add the car by plate/VIN, done in under a minute.
6. **Landing page (desktop 1440)** — tell an owner why to install it (book, track, save on running costs, SOS) and get them to download; shows the app in Indian context, in more than one language.

## Design system expectations
- **Own system**, not a kit: Thompson Motor brand (wordmark, colour, iconography) invented by the team; tokens for colour, type, spacing, radius, elevation; components for the 6 screens (status stepper, estimate line item, due/alert card, log entry, language picker, SOS, bottom nav, buttons, inputs). Depth and life are expected (L7/L8).
- **Type:** one family with matching Latin + Devanagari + Tamil + Telugu + Bengali (e.g. Noto Sans/Mukta/Hind family or Anek, which ships Indic scripts) — verified, not assumed; Indic line-height tokens separate from Latin.
- **Accessibility:** body ≥16px, scales to 200% without breaking; touch targets ≥48px; WCAG AA contrast, AAA for status and prices, usable in outdoor sunlight (no light grey on white for meaning); status never by colour alone; screen-reader labels in the chosen language.
- **Offline / low bandwidth:** documents, last service status and SOS work offline; app shell <5 MB of first-load assets on 3G; images lazy and compressible; every screen has a no-network state.

## Acceptance criteria (testable)
1. Each of the 5 mobile screens and the landing page is drawn in **English and Hindi**, plus one screen in **Tamil**; no text clips, overlaps or truncates mid-word in any.
2. Book a service completes in **≤3 steps** from home, with the estimate visible before confirm.
3. Estimate approval shows, per added item: photo, part, labour, price incl. GST, approve/decline — and the new total updates.
4. A fuel fill can be logged in **≤3 taps + one number** (litres or ₹), and mileage shows in km/l and ₹/km.
5. The daily home contains no element that requires connected-car hardware to be meaningful; hardware features are an opt-in upgrade.
6. SOS is reachable in **one tap from every app screen** at the same position (L1).
7. Body text ≥16px; all targets ≥48×48px; all text passes WCAG AA (measured), status/price AAA.
8. Every status (due, overdue, in work, ready) is distinguishable without colour (icon or label).
9. Each screen has exactly one primary action and one emphasised element per viewport (L7, measured by Noor's budget).
10. Landing page at 1440 has a download CTA above the fold, works at 375 wide without horizontal scroll, and shows the app in at least two languages.

## Assumptions
- Thompson Motor is a fictional mass-market Indian brand (hatchbacks, SUVs, one EV), ~500 dealer service centres; we invent the brand identity.
- Platform: Android-first (≈95% of target users), mobile 360–412 wide; iOS parity later.
- Languages above; others (Kannada, Malayalam, Gujarati, Punjabi) added later via the same tokens. Voice help and IVR fallback are in scope as a pattern, not drawn in round 1.
- Payments via UPI; invoices with GST; DigiLocker for RC/licence; challan data via public Parivahan lookup.
- Most cars have no connected hardware; a connected-car tier exists for new models and an optional OBD dongle.
- Fleet owners are served by the same app with a multi-car switcher, not a separate product; deeper fleet dashboards deferred.
- Deferred by name: accessories shop, insurance claim flow, extended-warranty purchase, service history, documents wallet, rewards detail, family sharing — after the owner picks a direction.
