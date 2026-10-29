# Network18 Group Consumer Apps — Design Research Dossier

Compiled 2026-10-29 for the Playbook Design "News & media industry hub" (Network18-flavoured). Evidence-based; every claim is tagged **[verified]** (cited source), **[obs]** (observed product behaviour / widely documented but not from a primary citation), or **[uncertain]**.

Products studied: News18 (app + 12–14 language web editions), Moneycontrol, CNBC-TV18, Firstpost, News18 Shorts / new digital bets, plus global reference apps (NYT, The Guardian, Artifact) for aspirational direction.

---

## 0. Corporate context (why the portfolio looks like this in 2026)

- **Entertainment is gone.** Viacom18's media + JioCinema business merged into Star India on **14 Nov 2024**, forming **JioStar** (post-money value ₹70,352 cr; held Viacom18 46.82% / Disney 36.84% / RIL 16.34%; Network18 keeps only an indirect 13.54% stake in Viacom18). **[verified]** (Business Standard, Deccan Herald, exchange4media, 14 Nov 2024). So "Network18 app portfolio" in 2026 = **news + markets only** — no JioCinema, no Colors, no sports streaming.
- **TV18 + E18 (Moneycontrol) folded into Network18** under the Dec 2023 scheme of arrangement — one listed entity holding both TV news and digital. **[verified]** (Storyboard18/afaqs, Dec 2023).
- Scale positioning from company releases: Network18 calls itself the **#1 digital news network in India, 350mn+ monthly reach** (Q1 FY27 release) and reports FY26 consolidated operating revenue of **₹2,121 cr**; new growth bets named in results coverage are **Moneycontrol Fintech** (lending/FD distribution, incl. an HDFC lending partnership) and **Creator18** (creator/influencer business). **[verified]** (NSE investor releases via search; exchange4media/afaqs Q2 FY26 coverage). Exact figures extracted via secondary summaries — treat precise numbers as **[uncertain]** until checked against the PDF.
- News18 Lokmat (Marathi) became a wholly owned subsidiary in FY26 (bought remaining 50% for ₹25 cr). **[verified]** (Q2 FY26 coverage).

**Design implication:** an industry hub flavoured by Network18 needs exactly three app archetypes — multilingual news reader, markets/fintech super-app, business live-TV app — plus a YouTube-first international brand (Firstpost) that has no significant native app.

## 1. Portfolio map

| Property | What it is | Platforms | Scale signals | Monetisation |
|---|---|---|---|---|
| **News18** | Flagship multilingual news brand: News18.com + ~20 TV news channels (CNN-News18, News18 India + state/language channels incl. News18 Bangla, Gujarati, Kannada, Tamil Nadu, Keralam, Odia, Urdu, Assam NE, Punjab/Haryana/Himachal, Rajasthan, UP/UK, MP/CG, Bihar/Jharkhand, J&K, Lokmat) | Android, iOS, web, PWA | App Store IN: **4.6★, 4.8k ratings, #27 News top-free**; Play: 10M+ installs (AppBrain: Network18 dev acct ≈6 apps, ~50M installs total, News18 & Moneycontrol both 10M+); News18.com reported 63M+ monthly UVs (mediainfoline) | Ads (display, pre-roll, native); no consumer paywall **[verified ratings/installs; monetisation obs]** |
| **Moneycontrol** | India's biggest markets + business news app (quotes BSE/NSE/MCX/NCDEX, portfolio, watchlist, F&O, MFs, news, forum, live CNBC audio/TV) | Android, iOS, iPad, web | Play: **32.7M installs, ~440K ratings, 3.49★** (appgoblin, Oct 2026); App Store IN: **4.2★, 68k ratings, #99 Finance top-free**; 1M+ paying Pro subscribers (Oct 2024, "top-15 globally" per Press Gazette ranking) **[verified]** | Heavy ads + **Moneycontrol Pro** (IAP: ₹99–119/mo, ₹249–289/3mo, ₹499–999/yr) + **MC SuperPro** (₹599/mo, ₹2,999/yr IAP; launched 2025 at intro ₹2,499/yr) + Moneycontrol Fintech (loans, FDs) **[verified via App Store IAP list]** |
| **CNBC-TV18** | Business live-TV + markets news app of the #1 English business channel; sister Hindi CNBC Awaaz & Gujarati CNBC Bajar stream inside Moneycontrol | Android, iOS, web (cnbctv18.com) | App Store: **4.7★, 3.1k ratings** — small but affluent audience **[verified]** | Ads + **CNBC-TV18 ACCESS** membership (IAP: ₹29/wk, ₹5,900/yr; version notes claim ₹10,000/yr list price — mismatch) — events, networking, newsroom tours, not a content paywall **[verified]** |
| **Firstpost** | English global-affairs brand, pivoted YouTube-first ("Vantage" with Palki Sharma): 219k→1M YouTube subs Jan–Apr 2023, **5M subs by Jul 2024**, "fastest-growing Indian news platform on YouTube", **>60% audience outside India**; ~2/3 viewership international per FY26 release | Web + YouTube; **no current official mobile app found** (old 2011 iOS app defunct; only third-party RSS wrappers on stores) **[verified growth figures; app absence [obs]]** | Ads/YouTube revenue **[obs]** |
| **CNN-News18 / live TV inside News18 app** | 15+ live channels streamable in the News18 app | in-app | App Store description: "15+ live channels" **[verified]** | Ads **[obs]** |
| **Others** | Forbes India (licensed magazine + site), History TV18 (A+E JV), Better Interiors/Better Photography, Overdrive (auto) **[verified via Wikipedia/CARE list; Overdrive status [uncertain]]** | web/print | — | Ads, events |

**"News18 Shorts":** no standalone Shorts app exists **[verified: no listing or launch coverage found]** — short-form video is a *format inside* the News18 app ("short videos for daily top stories" in the App Store description) and a Shorts section on news18.com **[obs]**.

**Languages:** the News18 app ships **12 languages** — "English, Hindi, Bengali, Marathi, Gujarati, Kannada, Tamil, Malayalam, Telugu, Punjabi, Assamese and Odia" (App Store listing, quoted) **[verified]**. The web/TV network adds **Urdu** (news18.com Urdu edition live since 2017, News18 Urdu channel) and TV18 was described as "20 news channels in 16 languages" — so "~14 languages" is right for the *brand*, 12 for the *app*. The brief's claim of ~14 is plausible at brand level but the app onboarding number to copy is 12 **[verified]**.

## 2. Core flows per app archetype

### 2A. News reader (News18 / Firstpost archetype)

Verified feature inventory (News18 App Store listing + version notes): 12-language selection, For You personalised feed with card layout, AI Summary & Headline view toggles, "Ask News18" AI search, election live result tallies, live cricket scores, 15+ live TV channels with PiP, short-video format, bookmarks, offline reading, photo galleries, breaking alerts in 12 languages, home-screen widget. **[verified]** Everything below marked [obs] is standard News18/Indian-news-app behaviour not individually citable.

#### Screen 1 — Onboarding: language picker
1. Grid/list of 12 languages, **each label set in its own script** (हिंदी, বাংলা, मराठी, ગુજરાતી, ಕನ್ನಡ, தமிழ், తెలుగు, മലയാളം, ਪੰਜਾਬੀ, অসমীয়া, ଓଡ଼ିଆ + English) — the App Store confirms 12 app languages **[verified]**; native-script labels are the universal Indian-app convention (Dailyhunt, ShareChat) **[obs]**.
2. Single-select with a clearly visible default (English or device language) **[obs]**.
3. "You can change this later" reassurance line **[obs]**.
4. Skip affordance (language ≠ account; no login wall) **[obs]**.
5. Immediately followed by **topic/category selection** feeding the For You feed ("personalised feed based on selected categories" — App Store) **[verified]**.
6. Notification permission primer *after* value is shown, framed around breaking news **[obs]**.

#### Screen 2 — Home feed
1. **Breaking-news strip/ticker** pinned at top (red band, auto-scrolling) **[obs — universal on News18 web/TV]**.
2. Horizontal category tabs: For You · Latest · India · Elections · Cricket · Movies · Video · Shorts … **[obs, mirrors news18.com nav]**.
3. Lead story card (full-bleed image, kicker, headline, timestamp), then mixed card sizes **[obs]**; v12.28 moved For You to a card layout **[verified]**.
4. **AI Summary / Headline view toggle** on feed items **[verified — v12.27 notes]**.
5. Live TV entry point persistently visible (tab or floating chip) **[obs]**.
6. Web stories / shorts rail (horizontal, 9:16 thumbnails) **[obs]**.
7. In-feed display ads every 4–6 cards + sticky bottom banner — ad-dense is the house reality **[obs]**.
8. Event-driven widgets slotted at top in season: election tally strip, cricket scorecard chip **[verified that both features exist; placement obs]**.

#### Screen 3 — Article page
1. Kicker/section label + headline + byline + timestamp (updated + published) **[obs]**.
2. Hero image with credit; body with inline images, tweets, videos **[obs]**.
3. **AI summary block** ("In Brief") near the top **[verified — AI article summaries, v12.22]**.
4. **Live blog variant**: reverse-chron timestamped updates with "LIVE" pulse, auto-refresh, key-events anchor list — standard across news18.com live coverage **[obs]**.
5. Text-size control, bookmark, share (WhatsApp-first in India) **[obs]**.
6. Related stories + "next article" swipe-through **[obs]**.
7. Ad slots: mid-article MREC(s), sticky bottom, interstitials between swipes **[obs]**.
8. **Web story format** (tap-through 9:16 AMP stories) exists as a separate content type on News18 web **[obs]**.

#### Screen 4 — Video & Shorts feed
1. Vertical swipe feed, 9:16, auto-play ("short-form video news for daily top stories" **[verified]**).
2. News-card overlay: headline + kicker on the video, not just captions **[obs]**.
3. Progress dots/bar + mute toggle + share **[obs]**.
4. Live TV grid: 15+ channels with language/channel logos **[verified count]**, now with PiP **[verified]**.
5. Pre-roll ads on VOD **[obs]**.

#### Screen 5 — Notifications & widgets
1. Breaking alerts in all 12 languages **[verified]**; typical Indian news apps send 10–40 pushes/day — design an alert-frequency/topic settings screen **[obs]**.
2. Notification inbox/center in-app **[obs]**.
3. Home-screen **News18 widget** **[verified — v12.28]**.
4. Election mode: live result tallies **[verified — v12.22]**; seat-share visualisations on web **[obs]**.
5. Cricket: live scores **[verified]**, score pinned as ongoing notification during matches **[obs]**.

**Firstpost delta:** web-first, long-form explainer + opinion; its signature surface is the **Vantage** daily global-affairs video show (YouTube: 219k→1M subs Jan–Apr 2023; 5M by Jul 2024; >60% audience international) **[verified]**. A Firstpost-flavoured screen should read as "global affairs explainer": dateline-heavy headlines, world map graphics, video lead.

### 2B. Markets app (Moneycontrol)

Verified feature inventory (App Store description + press): Sensex/Nifty/stocks/F&O/MF/commodities/currencies across BSE, NSE, MCX, NCDEX; line/area/candlestick/OHLC charts; portfolio; watchlist; news with text-to-speech; **forum message board (still shipped — named in the current App Store description)**; personal loans & FDs (Moneycontrol Fintech); live CNBC Awaaz / CNBC Bajar / CNBC Prime HD streams; Pro = ad-free + research. **[verified]**

#### Screen 1 — Home / markets overview
1. **Index ribbon**: SENSEX & NIFTY 50 with value, abs change, % change, green/red arrows; GIFT Nifty pre-open **[obs; indices verified]**.
2. Market-status chip (Pre-open / Live / Closed) with IST timings **[obs]**.
3. Top gainers/losers, 52-wk high/low modules **[obs]**.
4. News feed interleaved with Pro-locked stories (crown/lock badge) **[obs; Pro locks verified as concept]**.
5. Watchlist peek + "My Portfolio" summary card **[verified features; layout obs]**.
6. Fintech cross-sell cards (personal loans, FDs — verified in listing) **[verified]**.
7. Heavy ad load on free tier (3.49★ Play rating partly reflects ad complaints per review-analysis reports) **[verified-ish; kimola summaries]**.

#### Screen 2 — Watchlist
1. Ticker rows: symbol, exchange tag (NSE/BSE), LTP, change, % change, sparkline **[obs]**.
2. Green/red semantics on every number; Indian convention = green up / red down **[obs]**.
3. Add-stock search with symbol + company name + exchange disambiguation **[obs]**.
4. Sort/group controls; swipe actions (alert, remove) **[obs]**.
5. **Empty state**: "Add stocks to track them live" + popular-stocks suggestions **[obs]**.
6. Alerts entry: price/percent triggers ("stock alerts & real-time triggers" in version history) **[verified]**.

#### Screen 3 — Stock detail
1. Price header: LTP, change, %, day range, volume, bid/ask **[obs]**.
2. Chart with range tabs (1D…5Y) and type switcher — line/area/candlestick/OHLC **[verified types]**.
3. Tab strip: Overview · News · **Forum** · Technicals · F&O · Financials · Peers **[forum verified; tab set obs]**.
4. Technicals: moving averages, pivot levels, RSI/MACD gauges ("Trade Like a Pro — technical ratings and trends" is a Pro tool) **[verified Pro tool names]**.
5. F&O block: futures price, OI, option chain link **[obs; F&O coverage verified]**.
6. News-to-ticker linkage: stories tagged to the symbol inline on the stock page — MC's defining pattern **[obs]**.
7. Pro locks inline: "Deep Dive" quant insights, "Spot Winners" (200+ scanners), "Expert Edge" ideas, "Track Holdings" (star-investor portfolios) **[verified Pro feature names — afaqs/mediainfoline 2024]**.
8. Buy/Sell handoff to brokers (MC Transact exists as a separate iOS app) **[verified app exists]**.

#### Screen 4 — Portfolio tracker
1. Current value, invested, day's P&L, overall P&L (green/red) **[obs]**.
2. Holdings list with per-stock P&L; add via manual entry or broker/statement import **[obs]**.
3. Asset tabs: Stocks · MF · everything else **[obs; MF coverage verified]**.
4. Allocation donut + performance vs NIFTY benchmark **[obs]**.
5. Privacy eye-toggle to mask values **[obs]**.
6. Empty state: "Import or add your first holding" **[obs]**.

#### Screen 5 — Pro paywall
1. Lock badge on premium story cards; tap → plan sheet **[obs]**.
2. Verified price points to use: **Pro ₹99–119/mo, ₹249–289/3mo, ₹499–999/yr; SuperPro ₹599/mo, ₹2,999/yr** (App Store IAP) **[verified]**; promos run as low as ₹499+GST/yr via coupons **[verified via aggregator, low-reliability]**.
3. Benefit list: ad-free app+desktop, exclusive research & ideas, 5 premium-article shares/mo **[verified]**.
4. 1M+ subscriber social proof line used in MC's own marketing **[verified]**.
5. SuperPro upsell tier: Alpha Generators from 4 SEBI-registered analysts, hand-picked chart patterns, **AI stock alerts on WhatsApp** **[verified — Storyboard18, Jul 2025]**.
6. Restore purchases / login (subscriptions are cross-platform) **[obs]**.

#### Screen 6 — Community / forum
1. Per-stock message boards (legacy "MMB") still listed in the app description **[verified]**; threads sorted latest/top, with heavy spam-report affordances (user complaints documented) **[obs]**.
2. Poster handle + sentiment tag (bullish/bearish) **[obs]** / **[uncertain]**.

### 2C. Live TV news (CNBC-TV18 / News18 live)

Verified inventory (CNBC-TV18 App Store listing): live NSE/BSE market coverage, Sensex/Nifty tracking, customisable market & news alerts, personalised feed by chosen sectors/indices/stocks, live TV + video up to 1080p, ACCESS membership (₹29/wk, ₹5,900/yr IAP; marketed at ₹10,000/yr). **[verified]**

#### Screen 1 — Live player
1. 16:9 player with LIVE badge + viewer-quality selector (up to 1080p **[verified]**).
2. **Market ticker overlay/ribbon during market hours**: scrolling NIFTY/SENSEX/stock LTPs under the video — signature of Indian business TV **[obs — on-air graphic, mirrored in-app]**.
3. Schedule rail ("what's on now / next") with show cards (e.g., morning markets show, closing bell show) **[obs]**.
4. Channel switcher where multiple feeds exist (News18 app: 15+ channels **[verified]**; Moneycontrol streams CNBC Awaaz/Bajar/Prime HD **[verified]**).
5. PiP support **[verified for News18 app]**.
6. Below-player live blog of the segment / top market stories **[obs]**.
7. Audio-only mode for commute listening **[uncertain]**.

#### Screen 2 — Alerts & personalisation
1. Alert builder on indices, stocks, sectors **[verified: "customisable market alerts"]**.
2. Feed personalisation by sector/index/stock selection at onboarding **[verified]**.
3. ACCESS membership pitch screen: events, webinars, newsroom tours, journalist interaction — a **membership**, not a content paywall; price anchor ₹10,000 → ₹5,900 **[verified]**.

## 3. India-media-specific patterns generic libraries lack

1. **Script-aware language picker.** 12 options, each in its own script, each script with its own metrics: Devanagari/Gurmukhi hang from a headline (shirorekha); Tamil/Malayalam run wide; Bengali/Odia have deep descenders. Use the **Noto Sans/Serif** family or Mukta/Hind (Indian-type-foundry staples) per script; never render native labels in a Latin-only font's fallback **[obs — standard i18n practice; language list verified]**. Line-height needs +15–25% vs Latin for Indic scripts **[obs]**.
2. **Breaking-news strip.** Full-width red band above the feed, auto-cycling headlines, "BREAKING"/"बड़ी खबर" prefix, chevron to the story. TV-channel DNA carried into the app **[obs]**.
3. **Live blog timeline.** Reverse-chron entries with HH:MM IST timestamps, pinned "Key Events" index, red LIVE pulse, auto-update toast ("3 new updates"). Used for budget day, elections, cricket, breaking **[obs; News18 election live tallies verified]**.
4. **Election result widgets.** Party-wise tally bar (seats won + leading, party colours), majority-mark line (e.g. 272/543), constituency **seat map** choropleth, swing needles on TV. In-app: compact tally strip on home + full results hub. News18 app shipped "election coverage with live result tallies" in v12.22 **[verified]**; party-colour conventions (saffron/green/blue) are shared national vocabulary **[obs]**.
5. **Cricket scorecard.** News18's cricket vertical is CricketNext **[obs]**. Compact chip: IND 287/4 (42.3) vs AUS, CRR, batter/bowler lines; expands to full scorecard + ball-by-ball commentary (a text live blog variant); pinned live notification during matches **[obs]**.
6. **Market ticker ribbon.** Endless horizontal scroll of index/stock LTPs with ▲/▼ and % in green/red; on business TV it's burned into the broadcast, in apps it's the header ribbon during market hours (pre-open 9:00–9:15, live 9:15–15:30 IST) **[obs; NSE/BSE coverage verified]**.
7. **Short-video vertical feed with news cards.** Unlike TikTok-style UGC, each short carries an editorial headline overlay + kicker + brand bug; swiping is story-to-story, with a "read full story" deep link **[obs; shorts format verified]**.
8. **Ad-dense layouts done tolerably.** Reality: sticky bottom banner + in-feed natives + mid-article MRECs + interstitials; MC's 3.49★ Play rating is partly ad/clutter complaints **[verified-ish via review-analysis]**. Tolerable version: reserve fixed ad slots (no layout shift), label "AD", never between a headline and its lede, cap interstitial frequency, and sell Pro/ad-free against it (MC's actual model) **[obs + verified Pro ad-free]**.
9. **Lite / data-saver mode.** Image-off or low-res toggle, text-first rendering for 2G/3G cohorts; News18 shipped PWAs for low-end devices (Hindi/Bengali PWA launch) **[verified PWA initiative; in-app data-saver toggle [uncertain]]**.
10. **AI summary layer.** News18 now ships AI Summary + Headline view and "Ask News18" search **[verified]** — an India-scale answer to Artifact-style summarisation; design as a toggle chip on cards and a collapsible block on articles.
11. **WhatsApp as a channel.** Share targets WhatsApp first; SuperPro delivers AI stock alerts **on WhatsApp** **[verified]** — include WhatsApp-green share/alert affordances.
12. **Numbering in lakh/crore.** ₹2,121 crore, 1.2 lakh — Indian digit grouping (1,23,456) across markets UI **[obs; convention]**.

## 4. Visual tastes across the portfolio

> Hexes below from logo-database sampling or press descriptions, not official brand guides — sample from live product before shipping. Flagged accordingly.

- **News18** — news urgency, TV DNA. Logo navy `#061836`, red `#ec2027`, white `#ffffff` (logotyp.us sampling, low-reliability) **[verified source, approximate values]**. In product: red for breaking/live/badging on white cards, navy for chrome/depth; channel lozenge "18" device. Dense but card-based since the v12.28 card layout **[verified]**.
- **Moneycontrol** — utilitarian markets terminal wrapped in a news app. Deep corporate **blue** masthead/brand (sample the live app; ≈ navy-blue family) **[obs]**, with the real palette carried by **market semantics: green = up, red = down** on every number, and a gold/crown accent for Pro locks **[obs]**. Data-dense tables, small type, high contrast; dark mode is table-stakes for traders **[obs]**.
- **CNBC-TV18** — business premium, newly minimal. CNBC India unveiled a **new logo in March 2026**: the multicoloured peacock replaced by a minimalist identity with a **blue upward-pointing arrow embedded in the "N"** **[verified — exchange4media/Storyboard18]**. Old peacock palette for reference: `#F36F21 #C8234A #FDB813 #22B24C #6460AB` (whatthelogo sampling) **[verified source, approximate]**. Direction for a kit: navy/ink + single blue accent + market green/red; "business navy/gold" is plausible for ACCESS-tier premium surfaces but gold is **[uncertain]** — blue-led is what's verified.
- **Firstpost** — red/black editorial, global-affairs serious; its centre of gravity is the Vantage video brand (dark studio, red/white type) **[obs]**. Treat as: near-black ink, signal red, generous serif headlines, world-datelines.
- **Aspirational references for a redesign pitch:**
  - **The Guardian** — the benchmark for a *designed* news system: Guardian blue `#052962` + red `#c70000`, Guardian Headline serif, pillar-coloured sections, card system that survives density **[obs — documented in Guardian design system/brand pages]**.
  - **NYT** — restraint: black/white, Cheltenham headlines + Franklin UI, almost no chrome colour so photography and one accent carry hierarchy; best-in-class live blogs and election needles **[obs]**.
  - **Artifact (2023–24, Instagram founders; acquired by Yahoo 2024)** — AI-first reader: summarise button, headline rewrite, deep personalisation signals — directly relevant since News18 already ships AI Summary/Ask News18 **[verified News18 features; Artifact history obs]**.

## 5. Illustration subjects

Empty/special states these apps genuinely need (style: flat-with-depth, brand accent, bilingual-caption-ready):

1. Empty watchlist — telescope/magnifier over a candlestick skyline ("Track your first stock").
2. Empty portfolio — folder/briefcase with ₹ coin, import arrow ("Add or import holdings").
3. No saved stories / empty bookmarks — bookmark ribbon over stacked article cards.
4. Offline reading — newspaper + cloud-off/plane; downloaded-stack motif.
5. Notification permission moment — bell with breaking-news badge, red accent, muted phone in background.
6. Paywall / Pro moment — crown or lock over research document + chart line (MC gold/crown convention).
7. Market closed — sleeping bull & bear with moon + IST clock showing 15:30.
8. Election special — ballot box + tally bars in party colours + India-map outline.
9. Cricket special — bat/ball + scoreboard chip; rain-delay variant (covers on pitch).
10. No search results / Ask-AI fallback — spark/compass over question mark.
11. Live TV error / stream down — TV test-card with static, retry dial.
12. No internet / lite mode — low-signal bars + text-only page motif.

All **[obs]** — states derived from verified features (watchlist, portfolio, bookmarks, offline reading, alerts, Pro, live TV, elections, cricket).

## 6. Copy & data realism

All headlines below are **fictional**, written in each house style for mock data (never present as real).

**News18 English** (urgent, kicker + pipe style):
- "Breaking | Cabinet Clears New Metro Corridor For Pune, Work To Begin Next Year"
- "Monsoon Live Updates: IMD Issues Orange Alert For Mumbai, Schools Shut In 3 Districts"
- "Exclusive | Inside The Village That Votes Before Sunrise"

**News18 हिंदी**: "बड़ी खबर: दिल्ली-एनसीआर में बदलेगा मौसम, IMD ने जारी किया अलर्ट" · "LIVE: संसद का शीतकालीन सत्र, आज इन मुद्दों पर हंगामे के आसार"

**Moneycontrol** (ticker-linked, number-first):
- "Nifty ends above 26,100 as IT stocks rally; Sensex adds 412 points"
- "Taking Stock | Why FIIs returned to banks this week"
- "Pro-locked: 'Deep Dive | Three midcap cement stocks the street is mispricing'"

**CNBC-TV18** (market-hours, quote-led): "Closing Bell: Nifty Bank hits record high; rupee steady at 86.40" · "'Capex cycle is real,' says [fund manager] as infra stocks re-rate"

**Firstpost/Vantage** (global, POV): "Vantage | Why the Arctic is the next shipping battleground" · "Explained: What the chip export rules mean for India"

**Tickers & indices** (real conventions, fictional values):
- Indices: **NIFTY 50 26,142.65 ▲ +0.42% · SENSEX 85,910.20 ▲ +0.38% · NIFTY BANK 58,340.15 ▼ −0.21% · INDIA VIX 12.84 ▼ · GIFT NIFTY (pre-open)** **[indices verified as MC/CNBC coverage; values fictional]**.
- Stock symbols (NSE style): RELIANCE, TCS, HDFCBANK, INFY, SBIN, ITC, TATAMOTORS, ADANIENT, ZOMATO, IRCTC; exchange tags NSE/BSE; F&O: "RELIANCE 28 NOV FUT", option chain strikes at 50-pt intervals; lakh/crore digit grouping (₹1,23,456; mcap in ₹ lakh cr) **[obs — standard NSE conventions]**.
- Market hours badge: "Market opens 9:15 AM IST" / "Closed · reopens Mon 9:15 AM".

**Pro pricing to mock (verified bands, App Store IAP, Oct 2026):** Moneycontrol Pro ₹99/mo · ₹249/3mo · ₹499–999/yr (anchor ₹999, offer ₹499); MC SuperPro ₹599/mo · ₹2,999/yr; CNBC-TV18 ACCESS ₹29/wk · ₹5,900/yr (anchor ₹10,000). **[verified]**

**Language names in native scripts** (the 12 app languages **[verified list]**): English · हिंदी (Hindi) · বাংলা (Bengali) · मराठी (Marathi) · ગુજરાતી (Gujarati) · ಕನ್ನಡ (Kannada) · தமிழ் (Tamil) · മലയാളം (Malayalam) · తెలుగు (Telugu) · ਪੰਜਾਬੀ (Punjabi) · অসমীয়া (Assamese) · ଓଡ଼ିଆ (Odia). Brand-level extra: اردو (Urdu — web/TV only).

## 7. Sources

**Corporate / portfolio**
- Business Standard — RIL/Viacom18/Disney complete merger (JioStar, 14 Nov 2024): https://business-standard.com/companies/news/ril-viacom18-and-disney-complete-merger-to-create-a-rs-70-352-cr-jv-124111401795_1.html
- Deccan Herald — Reliance–Disney merger completed: https://www.deccanherald.com/business/companies/reliance-and-disney-india-arm-merger-completed-3277116
- exchange4media — JioStar leadership/transaction completed: https://www.exchange4media.com/media-tv-news/reliance-disney-jv-transaction-completed-138714.html
- Storyboard18 — Network18/TV18/E18 scheme of arrangement (Dec 2023): https://www.storyboard18.com/quantum-brief/network18-and-tv18-announce-scheme-of-arrangement-18576.htm
- NSE investor releases (Network18): https://nsearchives.nseindia.com/corporate/Shambhu_15072026182223_NW18_Investor_Release_15072026.pdf (and 14 Jan / 18 Apr 2026 releases)
- exchange4media — Network18 Q2 FY26 results: https://www.exchange4media.com/media-tv-news/network18-posts-7-growth-in-operating-revenue-in-q2-fy25-148443.html
- afaqs — Network18 Q2 FY26 (Lokmat buyout, Fintech/Creator18): https://www.afaqs.com/news/mktg/network18-reports-7-revenue-growth-in-q2-fy26-10567711
- CARE Ratings — Network18 brand list: https://www.careratings.com/upload/CompanyFiles/PR/202412131255_Network_18_Media_and_Investments_Limited.pdf
- Wikipedia — TV18 channel table: https://en.wikipedia.org/wiki/TV18 · Network18 Group: https://en.wikipedia.org/wiki/Network18_Group

**App listings & scale**
- News18 App Store (IN): https://apps.apple.com/in/app/news18-latest-news-updates/id395194912 (4.6★/4.8k, 12 languages, AI Summary, Ask News18, election tallies, PiP, widget)
- Moneycontrol App Store (IN): https://apps.apple.com/in/app/moneycontrol-markets-news/id408654600 (4.2★/68k, IAP price list, forum, chart types, CNBC streams)
- CNBC-TV18 App Store: https://apps.apple.com/us/app/-/id1353781941 (4.7★/3.1k, ACCESS IAP)
- AppGoblin — Moneycontrol Android: https://appgoblin.info/apps/com.divum.MoneyControl (32.7M installs, 440K ratings, 3.49★, updated Oct 2026)
- AppBrain — Network18 developer page: https://www.appbrain.com/dev/Network18/ (~6 apps, ~50M installs; News18 & MC 10M+ each)
- mwm.ai — News18 listing mirror: https://mwm.ai/apps/news18-latest-news-updates/395194912
- Kimola review analyses (MC ad/crash complaints): https://kimola.com/reports/reveal-moneycontrol-app-insights-user-discontent-unpacked-google-play-en-in-155468

**Monetisation**
- Storyboard18 — MC Pro crosses 1M paying subscribers (Oct 2024): https://www.storyboard18.com/brand-marketing/network18s-moneycontrol-pro-crosses-1-million-paying-subscribers-indias-largest-digital-subscription-platform-now-among-top-15-globally-45694.htm
- Storyboard18 — Super Pro launch (Jul 2025, ₹2,499 intro, Alpha Generators, WhatsApp AI alerts): https://www.storyboard18.com/brand-marketing/moneycontrol-launches-super-pro-an-ultra-premium-intelligence-led-markets-product-72881.htm
- afaqs — MC Pro at 500k subs + Pro tool names (Expert Edge, Trade Like a Pro, Spot Winners, Deep Dive, Track Holdings): https://www.afaqs.com/companies/moneycontrol-pro-gains-500000-paying-subscribers-in-36-months
- bestmediainfo — MC Pro 2019 launch features/pricing: https://bestmediainfo.com/2019/4/moneycontrol-launches-premium-platform-moneycontrol-pro
- GrabOn / Tapetide — current promo price bands (low reliability): https://www.grabon.in/moneycontrol-coupons/ · https://tapetide.com/compare/stock-research-subscription-prices-india

**Firstpost & reach**
- exchange4media — Firstpost 5M YouTube subs: https://www.exchange4media.com/industry-briefing-news/firstpost-records-5-mn-subscribers-on-youtube-135489.html
- afaqs — Vantage energises Firstpost YouTube (219k→1M): https://www.afaqs.com/companies/palki-sharmas-show-vantage-energises-firstposts-youtube-channel
- Storyboard18 — Firstpost fastest-growing, >60% international: https://www.storyboard18.com/brand-makers/firstpost-hits-5-mn-subscribers-becomes-fastest-growing-indian-news-platform-on-youtube-36318.htm
- mediainfoline — News18.com 63M UVs: https://www.mediainfoline.com/brand/news18-com-crosses-63-million-uvs

**Visual identity**
- exchange4media — CNBC India new logo (Mar 2026, arrow-in-N, peacock retired): https://www.exchange4media.com/industry-briefing-news/cnbc-india-unveils-new-logo-refreshes-brand-identity-across-network-153360.html
- Storyboard18 — CNBC rebrand: https://storyboard18.com/brand-marketing/cnbc-unveils-new-logo-refreshes-brand-identity-across-india-network-93622.htm
- logotyp.us — News18 palette sampling: https://logotyp.us/logo/news18/
- whatthelogo — CNBC-TV18 legacy peacock palette: https://whatthelogo.com/logo/cnbc-tv18/181276

**Language / platform history**
- MediaNama — News18.com live in Bengali, Urdu, Gujarati (2017): https://www.medianama.com/2017/11/223-news18s-website-live-bengali-urdu-gujarati/
- adgully — News18 app "India's first news app in 11 languages": https://www.adgully.com/news18-launches-india-s-first-news-app-in-11-languages-82036.html
- afaqs — News18 PWA launch (Hindi/Bengali): https://www.afaqs.com/media-briefs/61042_news18-launches-google-progressive-web-apps-in-hindi-and-bengali
