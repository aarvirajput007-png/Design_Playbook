# Thompson Motor · the cut (Noor, 06 Nov 2026)

What this covers: the edit made before anyone draws. It applies to the five mobile screens and the landing page. The system is the floor (L8). It lives in `src/studio/designs/thompson/` (system.css, tokens.ts, brand.tsx), and the style frame is `src/studio/designs/thompsonStyleFrame.tsx`. Designers extend the system with marked `x-` classes when a screen needs more depth or life. They never stay below it to "stay in the system".

## Rules for every screen (the budgets are counted per 360×800 viewport)
- **One thing speaks.** Each screen gets one emphasised element: display or title-1 size, the raised e2 card, or the milestone. It also gets exactly one filled ink primary. Everything else stays at body size, on e1 or tray, in ink or muted text.
- **Colours that carry meaning:** at most 2 status hues visible at once (ok, due, act). Each one always comes with an icon and a word. Milestone yellow is used for the brand only: the milestone object, the active-tab cap, the ghost-link underline and the focus ring. It never marks status, and it covers ≤3% of the viewport.
- **Fixed chrome (L1):** the app bar shows the car switcher on the left. On the right are the language button (one tap) and then SOS. Both sit at the same x/y on every screen, and the bottom nav has 4 tabs with icon above label. Nothing on any screen moves these.
- **Freshness:** every live value carries an "updated hh:mm" line. Kai found that stale status is the top trust complaint.
- **Indic:** labels may wrap to 2 lines and must never truncate. No fixed-height text boxes and no ALL CAPS. Indic line-height tokens switch on `[lang]`. Tamil and Telugu titles use `--tm-stretch-long` before they are allowed to wrap.
- **Not allowed anywhere:** marketing banners above the car (Kai finding 7), streaks, badges, coins, rating prompts before the invoice, icon-only actions, light-grey text that carries meaning, more than one card with display type, and hardware tiles that sit empty.

## 1. Daily home
- **Job:** "Is my car OK, and what do I do today?"
- **Speaks:** the next-milestone card. A verdict pill, "Next service in 1,240 km", the milestone object and **Book service**. When a due or alert is more urgent (PUC in 6 days, an insurance lapse, an e-challan), that alert takes the card's place and the milestone drops to a row. Only one item speaks at a time.
- **Quiet:** a "This month" group of 3 rows: km/l with ₹/km and a sparkline, petrol today at the nearest pump, and documents valid. "Log fuel" is a ghost link in the group header.
- **Cut:** remote controls and drive score (hardware upsell, shown as one opt-in row at the very bottom, never as a tile), offers, accessories, news, the rewards balance, the weather tip, and a second car card (the car switcher in the app bar handles that).
- **Budget:** 1 emphasised element · 1 primary · ≤2 meaning colours (the verdict pill plus at most one alert) · ≤12 words before the first action ("All good today · Next service in 1,240 km · or by 14 Dec") · 1 filled button, plus 1 ghost link.

## 2. Book a service (≤3 steps; the estimate shows before confirm)
- **Job:** pick a slot and pickup/drop, and see the price before saying yes.
- **Speaks:** step 1 is the date row: big 56px day chips plus time chips. Step 3 is the estimate total, in title-1 money.
- **Quiet:** two editable lines, "Pickup & drop: Home" and "Centre: Baner", each with "Change" (Ather, wall). The service package collapses to "Periodic service · 30,000 km · what's included ▸".
- **Cut:** a centre map on step 1 (it goes behind "Change"), upsell add-ons before confirm (they become an optional row on the estimate step, unchecked), a coupon field (it goes behind a link), and the step-progress illustration.
- **Budget:** 1 emphasised element per step · 1 primary (Continue / Confirm booking) · 0 status colours until confirmed · ≤8 words before the first action · 1 filled + 1 secondary button. Confirmation names a person and a slot ("Ravi Kumar will call by 6 PM · Tue 12 Nov, 10:00"). Without both, it does not look booked.

## 3. Live service status + estimate approval
- **Job:** show where the car is now, and let the owner approve or decline added work with a photo and a price.
- **Speaks:** when approval is pending, the approval card speaks: photo/video, part, then part / labour / GST / total in a ledger, and **Approve** with **Not needed** beside it, plus the new bill against the old one. When nothing is pending, the ETA ("Ready by 5:30 PM") speaks as title-1.
- **Quiet:** the stepper. Done steps get a ✓ and a time, the current step gets ! "needs you" (the due hue), and future steps collapse into one hollow line ("Work, wash, delivery"). The advisor name and a call link go in the sub-line.
- **Cut:** six expanded future steps, the RO/job-card PDF (it moves to "Documents"), the dealer's promo, and a chat thread (call the advisor instead). Multiple added items are not stacked as cards: show one card at a time with "1 of 3" and the running total.
- **Budget:** 1 emphasised element · 1 primary · ≤2 meaning colours (ok for done, due for needs-you) · ≤10 words before the first action · 1 filled + 1 secondary. Prices and status meet AAA (pills are 7.8–8.1:1, measured).

## 4. Fuel log & mileage (the daily surface)
- **Job:** log a fill in 10 seconds, then see km/l and ₹/km.
- **Speaks:** the entry field. One number (litres or ₹, with a toggle) opens with the keypad up. The odometer is pre-filled from the estimate, and the pump is pre-filled from location.
- **Quiet:** after saving, the result line shows "17.8 km/l · ₹5.88/km · up 0.4". Below it sits one trend chart of the last 8 fills, then the list of fills as rows.
- **Cut:** a receipt scan as a competing button (it becomes an icon inside the field), CO₂ figures, leaderboards, fleet totals (fleet owners get these behind the car switcher, deferred), and multiple charts.
- **Budget:** 1 emphasised element (the field, then the result) · 1 primary (Save) · 0 meaning colours, because a trend uses ▲/▼ plus a word and no red or green · ≤4 words before the first action ("How much fuel?") · ≤3 taps plus one number (acceptance criterion 4).

## 5. Language & onboarding (under a minute)
- **Job:** choose a language, add the car by plate, done.
- **Speaks:** screen 1 is the language list. Each language is written in its own script at title-2 (English, हिन्दी, தமிழ், తెలుగు, मराठी, বাংলা) as 64px rows with a radio. The phone's locale is preselected. Screen 2 is a single plate field ("MH 12 RT 4521") that returns the car card with model and colour for confirmation.
- **Quiet:** the wordmark and milestone (brand moment, night surface, splash only). The OTP comes after the car is found, auto-read, with one retry link. Kai found that OTP loops are the #1 complaint.
- **Cut:** feature carousels, permission walls before value (location is asked for only at first fuel log or SOS), account forms (name and email come later), and terms text over 1 line.
- **Budget:** 1 emphasised element · 1 primary (Continue) · 0 meaning colours · 0 words before the first action on the language screen (the list is the content) and ≤6 on the plate screen · 1 filled button.

## 6. Landing page (1440; also works at 375)
- **Job:** an owner sees why to install the app (book, track, save on running costs, SOS) and downloads it.
- **Speaks:** the hero. "Every kilometre, looked after." sits with a Hindi line right below it, and the giant milestone object stands as the graphic (Rivian uses the model name the same way). One real app card floats beside it (the approval), and **Get it on Google Play** sits above the fold.
- **Quiet:** "Request a call back" as the secondary (Ather: Indian owners want a human), and a language switch in the nav. Below the fold come four sections, one per job, each shown as a real app screen in a different language (EN, HI, TA, TE). After that, one proof strip (500+ centres, an honest-pricing pledge) and an SOS section.
- **Cut:** car-model marketing (this is an owner page, not a sales page), the award marquee, a chat bubble covering content, video heroes, stock photos of families, and more than 2 CTAs in any viewport.
- **Budget (per 900px viewport):** 1 emphasised element · 1 filled primary · 0 status colours on the page except inside app screenshots · ≤20 words before the CTA (headline + Hindi line + one sentence) · 2 buttons above the fold.

## Deferred by name (not drawn in this round)
Pay & invoice, roadside SOS flow screens (only the SOS entry point is drawn), documents wallet, insurance and claims, service history, accessories, rewards, family sharing, fleet dashboards, connected-car controls, and the voice/IVR flow.

## Open decisions for the owner
1. **Brand colour:** milestone yellow on graphite and warm paper, with no blue. Every Indian OEM app on the wall is blue, teal or red. The yellow is the NH milestone cap and also the kaali-peeli taxi our fleet drivers run.
2. **SOS placement:** red pill at the top right of the app bar, the same place on every screen and hard to hit by accident (Adrenox also keeps SOS on screen), versus a bottom-nav slot.
3. **Copy:** the Hindi and Tamil strings in the style frame need a native-speaker pass before round 2.
