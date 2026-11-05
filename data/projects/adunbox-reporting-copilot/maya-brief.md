# Adunbox Reporting · Facebook Report with a Co-pilot — Brief (Maya)

Request type: **add-on + redesign** of an existing module (Reporting › Facebook Report). Not a new product: every current capability stays; the Co-pilot is added to the same screen.

## What the owner asked for, in his words
- "Redesign the Reporting panel and add a Co-pilot to the screen, making it a clean design."
- "Also they have to add the Co-pilot in this while make it more polish and premium as design, co-pilot should be meaningful to the media buyers how it can help then also prototype it."

## Audience
Facebook media buyers (individual, ~29 in one account, grouped into 8 teams) and their team leads / heads of media. They live in this report all day: checking spend against ROI by the hour, deciding what to pause, scale or move, and answering "why did this move". Leads scan Teams, then drill to Media Buyers › Ad Accounts › Campaigns › Ad Sets › Ads. Money is real and moves every hour; a wrong pause or budget change costs actual spend.

## Problem — what is broken in today's report (from before-1..7)
1. **Saved views are unreadable.** Two separate rows of saved-view chips: starred ones in the header ("MY Late…", "Our Cam", "Our Adset", ⋯) and view chips under it ("Default…", "Paus…", "Pause St…", "Mid Day …", "Clone …", "Profit …", "+ 2 …", ⋯). Nearly every label is truncated, so a buyer can't tell views apart without hovering; two overflow ⋯ menus plus a "+2" do the same job; it isn't clear how the two rows differ.
2. **Cramped, truncated control bar.** Saved views, Benchmarks hit, Search, date range and ⋯ Actions share one row: Search collapses to "S." with a cut-off placeholder, the date range clips "24 Hrs" at its right edge, and the hour stamps (0 Hrs / 24 Hrs) read like data, not times. Filters / Columns / Refresh / collapse sit on a third row. Three stacked toolbars (~260px) before the first data row.
3. **The 29-row table is hard to scan.** Only 16–17 of 20 rows fit; 29 buyers paginate at 20/page, so the full picture never fits and the Total row (29) sits under a partial page. Every name is a blue link, so 29 equally loud names compete; the per-row globe and history icons are unlabelled and appear on some rows only, breaking the name column's rhythm. Thirteen metric columns force horizontal scroll (CPC, Profit, LP CTR, CR, Spend with Tax are off-screen by default), and while the name column stays put, the metric that decides the call (Profit) is off-screen by default.
4. **Colour carries little meaning and no hierarchy.** Green/red is used on ROI and Profit text and on a 2px trend glyph at the row edge — the only "is this winning" signal is a tiny squiggle and coloured text. Red/green alone fails colour-blind users. Blue is used for links, active tab, selected view, primary buttons and scrollbars alike. Profit is printed "$-2,045.29" (sign after the currency).
5. **Number formatting fights the reader.** USD shown with Indian lakh grouping ($1,96,843.39; 28,94,928) — mixed conventions on a dollar report; no compact form for large values; no units on CR (24.28 vs 3,000.00).
6. **Anomalies go unnoticed.** Visible today, nothing flags them: Aditya Rawat EPC $7,350.00 and CR 3,000.00 (impossible vs peers at ~$2); Operations and External Partners have identical Spend, Impressions and Clicks ($6,563.53 / 10,78,422 / 3,01,460 — likely double-counting); Management spent $6,581 for 2 conversions (−99.80%); Arbitrage, Operations, External Partners at −100% ROI with spend running; Teams total spend $4,72,830.62 vs Media Buyers total $4,59,933.82 with identical revenue. "Benchmarks hit 0" says nothing about which benchmark or why.
7. **Wasted space and weak empty states.** Teams view (8 rows) leaves ~40% of the canvas blank; pagination and "Showing 1 to 8 of 8" are pushed below the fold.
8. **Powerful features are hidden.** Compare periods and Show $0 Spend are toggles buried in ⋯ Actions; the Manage Display Columns drawer (Tracker / Traffic Source groups, templates, drag order, Save As New, Delete Template) covers the whole report so you can't see the effect of a change.
9. **No help deciding.** The report shows numbers; the buyer still has to find losers, work out why they moved and go elsewhere (Rule Engine, Spend Alert, Ads Manager) to act.

## Scope — must stay (every existing capability, nothing removed)
- Header: report title, Spend Alert, notifications, dark-mode toggle, account menu, star/favourite view.
- Saved views: starred views and view list, create/rename/delete/clone, overflow for many views.
- Benchmarks hit indicator (with count).
- Search within the current level.
- Date range: presets (Today, Last 1/2/5 Hours, Yesterday, Last 24/48 Hours, Last 3/7 Days, Last Week, Last 30 Days, This Month, Last Month, Last Year), two-month calendar, start/end hour pickers, timezone selector, Apply/Cancel.
- ⋯ Actions: Compare periods, Show $0 Spend.
- Level tabs: Teams, Media Buyers, Category, Ad Accounts, Campaigns, Ad Sets, Ads.
- Filters popover: Where [field] [operator] [value], Add Filter, Clear All, Apply/Cancel.
- Columns: Manage Display Columns (search, Select All, Tracker and Traffic Source groups with all metrics incl. Unique Clicks, Landing Page Clicks, Conversion Value, Payout, CPV), Columns Order (Default / Template, select template, drag order), Apply, Save As New, Cancel, Reset Columns, Delete Template.
- Refresh, collapse.
- Table: row select + select all, per-row trend indicator, per-row globe (geo) and history actions, sortable metric columns (Spend, Impressions, Clicks, Conversions, Revenue, ROI, Visits, EPC, CPC, Profit, LP CTR, CR, Spend with Tax), Total row, pagination with page size, "Showing x to y of n".

## Scope — new
**Co-pilot on the same screen**, tied to media-buyer jobs, aware of the current level, date range, filters and selection:
1. **Find losing spend** — ranks where money is being lost now (e.g. buyers/campaigns with ROI < 0 and spend still running), with $ at risk per hour/day.
2. **Explain a move** — "why did ROI drop for Sahil since yesterday": which metric moved (CPC up, CR down, EPC), which child (ad account/campaign/ad) drove it, against which period.
3. **Flag anomalies & data issues** — impossible values (EPC $7,350, CR 3,000), duplicate rows (Operations = External Partners), tracker gaps (spend with 0 conversions).
4. **Act safely** — propose pause / budget change / alert / rule, showing the money impact, the exact entities affected, and how to undo; nothing touches Meta without explicit confirmation; every action logged and reversible where the platform allows.
5. **Apply to the table** — a Co-pilot answer can become a filter, sort, saved view or column set in one click (the table stays the source of truth).

**Visual redesign**: one clean header, readable saved views, a calmer table built for 29 → 300+ rows, colour with meaning.

**Clickable prototype** of the Co-pilot's main flows.

## Exclusions
- Other traffic sources (Google, TikTok…) and other Adunbox modules (Campaign creation, Rule Engine editor, Scoreboard, Ops Centre) — linked to, not redesigned.
- Backend, data model, AI model choice, real Meta API wiring.
- Changing metric definitions or how totals are computed (we flag mismatches; we don't redefine them).
- Mobile app. (Narrow desktop / laptop 1280px is in scope.)
- Team libraries, permissions/RBAC design beyond showing "you can't act on this" states.
- The owner's own version (adunbox-reporting-ai) — not viewed, not used as reference (fair test).

## Success
A media buyer opening the report at 10am can, in under a minute, see which of their buyers/campaigns are losing money, understand why, and safely pause or adjust the worst one from the same screen — without losing any filter, view, column or date control they have today, and with a screen that looks more polished and premium than today's.

## Acceptance criteria (measurable)
1. **Owner's words — polish:** the redesigned report is visibly more polished and premium than before-1..7, judged by Noor and Arthur against the owner's Taste references (data/taste/references.json, excluding adunbox-reporting-ai under the fair-test rule); critic score ≥ 8 and BASICS PASS.
2. **Owner's words — meaningful Co-pilot:** every Co-pilot surface (entry point, card, answer, action) maps to one named media-buyer job (find losing spend, explain a move, flag anomaly, act safely, apply to table). No generic chat greeting, no empty "Ask me anything" as the primary state; the first thing it shows is a finding about the data on screen.
3. **Owner's words — prototype:** a clickable prototype covers at least: (a) open Co-pilot → see losing-spend findings for the current level; (b) ask/explain why a row moved → drill to the driver; (c) propose an action → review impact → confirm → see result + Undo; (d) apply a finding as a filter/saved view to the table. Every control in those flows is wired; no dead ends.
4. **Nothing removed:** every capability in "Must stay" is reachable in the new design, ≤ 2 clicks from the report (checked item by item against before-1..7).
5. **Saved views:** no saved-view label is truncated at the default width for names up to 24 characters; one place for views (starred + all), overflow handled by one control; works with 3 and with 30 views.
6. **Header:** report controls take ≤ 2 rows above the table at 1440px; Search and date range never truncate their content (full "Oct 26, 2026 00:00 → Nov 01, 2026 24:00" and timezone visible or one click away).
7. **Table scale:** at 1440×900 at least 15 data rows are visible with the Co-pilot closed and ≥ 12 with it open; the name column and a chosen key metric (default Profit or ROI) stay pinned while scrolling horizontally; designed and shown at 8, 29 and 300 rows, plus empty (no data / $0 spend hidden) and loading/error states.
8. **Colour with meaning:** green/red reserved for performance (gain/loss) and always paired with a sign, icon or label (passes colour-blind check); one accent for interaction; all text ≥ 4.5:1 contrast; negative money written −$2,045.29.
9. **Number format:** US grouping for USD ($1,96,843.39 → $196,843.39), one format per column, compact option for large values; units shown on rates (%).
10. **Co-pilot doesn't cover the work:** opening the Co-pilot keeps the header, tabs, filters and the selected row in place (L1 — never rebuilds the page); the table reflows, it isn't hidden.
11. **Act safely:** every Co-pilot action shows affected entities, $ impact estimate, a confirm step, and Undo/revert or a clear "can't be undone" label; actions respect role (view-only state shown).
12. **Grounded:** every Co-pilot claim cites the rows/metrics/period it came from and can be clicked to highlight them in the table.
13. **Design for growth:** components (view chip, metric cell, Co-pilot card, action confirm) have growth paths: longer names, more views, more columns, more findings, empty state.
14. **Lessons:** none of L1–L6 repeated (states side by side, measured basics, Iris techniques chosen before drawing).

## Questions (assumed — the team proceeds; the owner can overturn)
See project JSON `questions`.
