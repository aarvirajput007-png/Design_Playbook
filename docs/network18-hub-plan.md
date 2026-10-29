# Network18 hub — build plan (client-portfolio hub, builds first)

Supersedes `industry-hubs-plan.md`: Network18 is live client work and is THE hub. Aviation was only an
illustrative example during planning; the aviation/AI dossiers stay on the shelf as reference research. No
further hub starts until this one has been used in a real client deliverable and fixed from that test. Evidence: `docs/research/research-network18.md` (all claims
sourced; brand hexes are sampled approximations until official guidelines arrive).

## Portfolio reality (verified)

News-only group post-JioStar (Nov 2024): **Moneycontrol** (32.7M Play installs — the flagship), **News18**
(10M+, 12 app languages), **CNBC-TV18** (small but affluent; rebranded Mar 2026), **Firstpost** (web/YouTube
first, no current app → no dedicated kit in v1). Monetisation anchors: Moneycontrol Pro ₹99/mo–₹999/yr,
SuperPro ₹599/mo–₹2,999/yr (1M+ paying subs); CNBC-TV18 "ACCESS" ₹5,900/yr events membership.

## 1 · Brand design systems (Styles section, real branding per owner decision)

Four kits in the existing Styles machinery — palette, type, shape, components, Copy CSS / Tailwind /
Figma-page export — so brand switches are token swaps:

| Kit | Direction | Key tokens (sampled; replace with official when provided) |
|---|---|---|
| **News18** | urgency red on navy, multi-script | red `#ec2027`, navy `#061836`, breaking-strip semantics |
| **Moneycontrol** | markets utility | MC blue, semantic `gain`/`loss` green/red as first-class tokens, tabular numerals, lakh/crore formats |
| **CNBC-TV18** | business navy/blue (post-rebrand; gold unverified — flagged) | navy/blue-led, ticker-overlay tokens |
| **NewsNext** (aspirational pitch direction) | Guardian/NYT restraint + Artifact AI-reader patterns | `#052962`-class editorial navy, serif display, AI-summary surfaces |

## 2 · Flow kits (three archetypes, 3 platforms each; Android weighted — it is the install base)

1. **News reader — News18** (7 screens): language picker (native scripts) + topics onboarding → home feed
   with breaking strip → article (incl. AI Summary / Headline toggle) → live blog (timestamped updates) →
   shorts feed → election live tallies → notifications & home-screen widget.
2. **Markets — Moneycontrol** (6 screens): markets home (indices, ticker ribbon) → watchlist → stock detail
   (Overview / Forum / Technicals / F&O tabs) → portfolio → Pro paywall (real tier maths) → community (MMB).
3. **Live TV — CNBC-TV18** (4 screens): live player with market-hours ticker overlay → channel schedule →
   PiP state → alerts setup.

**Storylines (P5):** one reader (Hindi + English, follows elections and cricket), one investor (NSE symbols,
one NIFTY trading day flowing through watchlist → detail → portfolio → Pro upsell), one market-hours
broadcast day. Unhappy paths included: data-saver mode, offline reading, market-closed states, paywall hit.

## 3 · New components (India-media gaps, standard 9-variation model)

Wave A: market ticker ribbon · stock/watchlist row (lakh/crore, gain/loss) · breaking-news strip ·
live-blog timeline · script-aware language picker.
Wave B: election tally + seat map · cricket scorecard · AI summary/headline toggle · Pro content-lock
(paywall flavoured) · lite/data-saver states.

## 4 · Illustrations

12 subjects from the dossier (empty watchlist, offline reading, notification moment, paywall moment,
election night, cricket special, no saved stories…). Pipeline: owner's ChatGPT workflow preferred
(pending confirmation) → wired with the Vol. 01 accent system.

## 5 · The lens

`industry`/`brand` tagging + an Industries/Hub view aggregating: these kits, the four brand style kits,
the illustration set, and existing flavoured variations (the `ai` category already covers "Ask News18"-class
surfaces; paywall, notification centre, video player, stories, live badge all apply).

## Build waves

- **W1**: 4 brand style kits + lens scaffolding + components Wave A.
- **W2**: Moneycontrol markets kit + components Wave B.
- **W3**: News18 reader kit + CNBC-TV18 live-TV kit + illustrations wiring.
- **W4**: NewsNext pitch-taste variants of the flagship screens.
- **After W4**: real-deliverable test (one actual client screen end-to-end through Form → Figma); fixes from that test come before any new hub is even considered.

Gates per wave: tsc · render smoke · codegen ×3 · screenshot review · Figma-paste check · data follows the
dossier realism pack (NIFTY/SENSEX conventions, verified price points, native-script language names).

## Standing requests to the owner

- Official brand assets (hexes, logos, fonts) to replace sampled values.
- Confirmation on the illustration pipeline (ChatGPT workflow vs agent-attempted).
