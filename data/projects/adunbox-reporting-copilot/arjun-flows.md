# Arjun: screens, layout, flows and the Iris plan for Adunbox Reporting with a Co-pilot

Inputs: maya-brief.md (acceptance 1–14), kai-research.md (f1–f11, R1–R9 / C1–C9), noor-direction.md, before-1..7, docs/studio-engine.md (Never repeat a lesson, Design for growth, Final design steps 0 and 7–9), data/studio-lessons.json (L1–L6), src/iris/taxonomy.ts and studies.tsx, the `iris` and `prototype` fields in src/studio/designs/types.ts, `irisFindings` / `prototypeCheck` in src/studio/fidelity.tsx, and the Adunbox UI v1.1 shell (`.app` 64px rail, `.topbar` 56, `.tabs` 44, `--h-lg` 36, `--h-sm` 28).
Fair test: I did not open `adunbox-reporting-ai` or scratchpad images 307–313.

All names, buyers and figures below are **illustrative**, built from the shapes in before-1..7. Frame size is **1440×900**.

---

## 0. Layout decisions I'm making (and where they differ from Noor)

Noor's constraints hold: one view control with full names, a docked Co-pilot 384px wide, 36px rows, Compare as the only row-height change, and no colour on the chrome. Within them, I own the layout. Six decisions:

1. **The Co-pilot docks *under* the toolbar, not under the topbar.** The panel runs from y152 to y900. The topbar, level tabs and toolbar span the full width in every state, so opening the Co-pilot moves **nothing** above the table (L1, to the pixel). This is also the correct information architecture: the level, date, filters and search govern everything below them, both the table and the Co-pilot. The panel's context line repeats this.
2. **The view switcher lives in the topbar, right after the title** ("Facebook report  ·  [★ Default view ⌄]  [● Modified]"). The view is the report's identity: which report am I looking at. Level and filters are what the view contains. "Modified" is a separate chip, so the switcher never changes width.
3. **Freshness, timezone and Refresh move to the right end of the level-tab row:** `Data as of 10:42 · UTC−04:00  ⟳`. The timezone is always visible without a click (acceptance 6). Freshness sits next to the action that changes it (proximity). The date button then carries only the range, at a fixed 360px.
4. **The drill path is a chip in the toolbar's filter-chip slot** (`↰ Trailblazers › Sahil Kumar ✕`), not a breadcrumb ahead of Search. Search and Filters never shift when you drill. A drill scope *is* a filter, so it looks like one (similarity).
5. **Action state goes in the Name cell; the marker column holds only the finding ordinal.** A trailing 22px chip in the name cell shows "Paused", "Budget changed" or "Pending approval", with an icon and a word. Noor ruled one marker per row by priority. I split them because a finding row that was then paused needs to show both: "02" (why we looked) and "Paused" (what we did). The marker column stays 44px and never holds a word that doesn't fit.
6. **Column order puts the decision first.** Pinned: select, marker, Name, **Profit**. Then the **P&L** group (Spend, Revenue, ROI), then Tracker, then Traffic source. With the Co-pilot open, Profit, Spend, Revenue and ROI are always on screen (Kai f9, brief problem 3).

---

## 1. Screens Jules builds (16 screens; all `page: 'report'`)

All 16 screens are states of one page, so the continuity gate compares them all. 13 are flow steps. 3 are page states listed in `offFlow`.

| # | id | Name | Purpose (one line) |
|---|---|---|---|
| 01 | `report` | 01 Report · Co-pilot closed | 10am landing: Media buyers level, 29 rows, Co-pilot as a 40px rail with "3" waiting. |
| 02 | `findings` | 02 Co-pilot · Findings | The first thing the Co-pilot says is ranked findings about these 29 rows (losing, check, scale), never a greeting. |
| 03 | `working` | 03 Co-pilot · Working | Explain/ask in progress: a numbered step list of what it is reading, with failures kept visible. |
| 04 | `answer` | 04 Co-pilot · Answer + how I got this | Why Sahil's ROI moved: the anatomy bridge (signature), cited drivers, and "How I got this" open. |
| 05 | `drill` | 05 Drill to driver · Compare on | Table drilled to Sahil's 40 campaigns vs Oct 19–25, driver row ringed. This is the compare state and the 40-row scale case. |
| 06 | `filtered` | 06 Table filtered by Co-pilot | Losing-spend rule applied as two ordinary filter chips. 7 rows (small-table case). View shows "Modified". |
| 07 | `save-view` | 07 Save as view | View menu open at "Save as new": name prefilled, Personal/Shared. |
| 08 | `saved` | 08 View saved | Switcher shows the new view's full name. Toast. Findings still there. |
| 09 | `confirm` | 09 Confirm · Pause 4 ad sets | Finding 02 grows in place into the one confirm card: entities, Active → Paused, $ impact, undo terms. |
| 10 | `applied` | 10 Applied · Verified · Undo | Per-entity result (3 paused, 1 failed with reason), Undo countdown, row chip, toast, next step. |
| 11 | `undone` | 11 Undone | Undo landed: rows active again, a line in the finding's history, and Pause offered again. |
| 12 | `blocked` | 12 Confirm · View-only role | The same card for a buyer who can't pause. The primary becomes "Request approval from Team lead", with the reason given. |
| 13 | `pending` | 13 Approval requested | Card collapses to "Requested from Priya Nair · 10:44 · Pending". The row chip reads "Pending approval". |
| 14 | `loading` | 14 Loading | Skeleton rows match the column widths. The Co-pilot shows its reading steps, with no fake findings. |
| 15 | `error` | 15 Sync error | Meta sync failed. Data stays (as of 10:12). Freshness turns to a warning. The Co-pilot's failed step and Retry are visible. |
| 16 | `empty` | 16 Empty · nothing losing | Saved view with no rows. The table and the Co-pilot both say what's true and offer the next step. $0-spend rows hidden, one click to show. |

**Continuous test path (10 screens, one sitting):** 01 → 02 → 03 → 04 → 05 → 04 → 02 → 06 → 07 → 08 → 09 → 10 → 11. The role-blocked path (12 → 13 → 02) is a second flow. 14–16 are opened from the states list.

**Deliberately not separate screens** (they are states inside screens above, or later work): the selection bar (it takes the footer slot, same 44px, component variant), the Filters, Date and Columns popovers (unchanged capability, shown in the components sheet), and the row history timeline (it opens in the panel and reuses the answer component).

---

## 2. Layout (exact px at 1440×900)

### 2.1 Shared shell: identical in all 16 screens (continuity gate)

Two vertical alignment lines run through the page. **x80 is the container edge**: the search input border and the table-wrap border. **x92 is the content start**: the title text, the first tab label, the search icon and the row checkbox.

| Region | x | y | Contents and rules |
|---|---|---|---|
| Nav rail | 0–64 | 0–900 | Adunbox `.rail`, unchanged. |
| Topbar | 64–1440 | 0–56 | Padding 0 24 0 28 (title text at x92). Left: "Facebook report" 16/600 · 16 gap · **View switcher** `.btn-secondary` 36h, hug, max 264 (★ 16 + full name ≤24 chars 13/500 + ⌄), never truncates ≤24 chars · 8 gap · `Modified` chip 22h (only when dirty; it sits outside the switcher, so the switcher never resizes). Right (ends x1416, gaps 8): Spend Alert `.btn-secondary` (icon + label) · Bell 36 · Theme 36 · Avatar 36. |
| Level tabs | 64–1440 | 56–100 | `.tabs` padding-left 16 (first label at x92). Teams 8 · Media buyers 29 · Category 12 · Ad accounts 64 · Campaigns 412 · Ad sets 1,286 · Ads 3,904. Tab 14/500 with count in mono 12. Right end, at x1424: `Data as of 10:42 · UTC−04:00` mono 12 `--muted` + Refresh `.btn-ghost.btn-sm.btn-icon` 28. |
| Toolbar | 64–1440 | 100–152 | Controls 36h at y108–144, padding 0 16. Left from x80: **Search** `.input-group` 240 (never shrinks) · 8 · **Filters** btn (icon + "Filters" + mono count pill), hug ~104 · 8 · **chip slot**: drill-path chip first, then filter chips (22h, gap 8), max 3, then "+N more" · grow · **Benchmarks** chip "2 of 5 hit" ~136 · 8 · **Date range** `.btn-secondary` **fixed 360**, mono `Oct 26, 2026 00:00 → Nov 01, 2026 24:00` (full, never clipped; Compare lives inside its popover) · 8 · **Columns** ~104 · 8 · **⋯** 36 (Show $0 spend, Export) ending at x1424. Budget: 1344 wide, fixed items 1020, chip slot ≥ 324. |
| Table-wrap top | 80 → right edge | 156 | Gap of 12 below the toolbar controls. r12, 1px `--line`, `--surface`. |
| Column-group header | in wrap | 156–180 | 24h, `.overline` 11/16: **P&L** (spans Profit, pinned, plus Spend, Revenue, ROI) · **Tracker** · **Traffic source**. |
| Column header | in wrap | 180–212 | 32h, 12/16 500 `--muted`, numeric headers right-aligned, sort glyph on the active column. Sticky. |
| Body | in wrap | 212–808 | 596 tall. **36px rows → 16 full rows plus a 20px peek of row 17** (the peek tells you there are more rows). Hover `--sunken`, selected `--primary-50`, cited = `--primary-50` + 1px `--primary` inset. |
| Total row | in wrap | 808–844 | 36h sticky, `--sunken`, mono 13/600, "Total · 29 buyers". |
| Footer | in wrap | 844–888 | 44h. Left: `1–29 of 29` mono 12. Page size select 32 `50 / page`. Pager on the right. The selection bar replaces this slot (same 44). |
| Bottom gutter | — | 888–900 | 12. |

**The table hugs its rows when there are fewer than 16** (06 filtered, 16 empty). The total and footer follow the last row, and the canvas below stays `--bg`. This is the one `allowShift` I'm asking for: "Total and footer y follows row count (29 / 7 / 0)". The other is Noor's Compare row height (36 → 48).

### 2.2 Co-pilot region (x and widths)

| State | Panel / rail | Table-wrap | Rule |
|---|---|---|---|
| **Closed** (01) | Rail x1400–1440, y152–900, 40 wide, 1px `--line` left border. Radar icon button 32 at y164 + mono badge "3". | x80–1384 (**1304**) | 16 gutter between table and rail. |
| **Open** (02–16) | Panel x1056–1440, y152–900, **384** including the 1px left `--line`, flush (no radius, no shadow), padding 16 (content x1072–1424, 352 wide). | x80–1040 (**960**) | Only width changes. Header, tabs, toolbar, table top, column header, total and footer y stay identical to 01. |

**Panel internal regions (every open screen):**

| Region | y | Contents |
|---|---|---|
| Header | 152–212 (60) | "Co-pilot" 16/24 600 at y164 · context line 12/16 `--muted` at y188: `Media buyers · Oct 26–Nov 01 · 2 filters` · collapse `.btn-ghost.btn-md.btn-icon` 32 at the right. **The bottom rule at y212 lines up with the table's column-header rule at y212** (one line across the page). |
| Body (scrolls) | 212–804 (592) | Summary strip 212–244 (32, sticky): `5 findings · −$586/hr losing · 2 to check` mono 12 + "Filter table to losing spend" `.btn-ghost.btn-sm`. Then findings / answer / card. |
| Starters | 804–844 (40) | Up to 3 `.chip` 28h (y810–838), one row, scoped to the view: "Why did Sahil's ROI drop?" · "Who's over CPC benchmark?" · "Compare with last week". |
| Composer | 844–888 | `.input-group` 36 at y848–884, centred on the table footer band. Placeholder "Ask about these 29 buyers…" + send icon 28. |
| Bottom | 888–900 | 12. |

**Finding block (collapsed): 148 tall, separated by 1px `--line` dividers, not boxed.** Padding 16 top and bottom.
- Row A, 24 tall (+16): ordinal mono 12 `--faint` "01" · type chip 22 (Losing ▼ / Check △ / Scale ▲, each with icon and word) · grow · **$ at stake mono 16/24 600, right-aligned at x1424**.
- Row B, title 14/20 600, at +48 (2 lines max, then ellipsis and tooltip).
- Row C, why 13/20 `--ink-2`, at +72.
- Row D, actions `.btn-sm` 28 at +104 (gap 8; after 3 actions, a ⋯).

On 02 the findings sit at y244 / 392 / 540, with "Show 2 more findings" 688–724.

**Growth in place:** an expanding finding keeps rows A and B at the same y (Noor T2, L1). Expansion opens below; findings underneath are pushed down and the next one peeks in at the bottom.
- **04 answer:** finding 01 expands at y244 to 482 tall (question echo 20 · answer text ≤3 lines · anatomy bridge 120 · How I got this, open, 112 · actions 28 · follow-up chips 22). It ends at y726, and finding 02's row A peeks in at 726–804.
- **09 confirm:** finding 02 expands at y392 into the bordered card (r12, 1px `--line-2`), 340 tall. Finding 01 stays collapsed above it.

### 2.3 Columns (widths fixed per column; a property of the view)

| Block | Column | Width |
|---|---|---|
| Pinned | Select (checkbox at x92) | 36 |
| Pinned | Marker (finding ordinal chip, icon + "01") | 44 |
| Pinned | Name (13/500 ink, drill chevron on hover; row actions 28 ghost on hover/focus on every row: Explain · Geo · History) | 224 |
| Pinned | **Profit** (sign + ink colour + ▲/▼) | 128 |
| P&L | Spend 120 · Revenue 128 · ROI 104 | 352 |
| Tracker | Conv. 88 · EPC 112 · CR 88 · Visits 96 · LP CTR 88 | 472 |
| Traffic source | Impr. 104 · Clicks 96 · CPC 80 · Spend w/ tax 120 | 400 |

Pinned total is 432. The full table is 1,656 wide. Widths assume JetBrains Mono 13 at about 7.8px per character plus 12+12 padding, so `−$12,045.29 ▼` fits Profit and `△ $7,350.00` fits EPC.

**Visible columns:**
- **Co-pilot closed (scroll area 872):** Profit, Spend, Revenue, ROI, Conv., EPC, CR, Visits, LP CTR (9 metrics), with 48px of Impr. peeking under a 24px right-edge fade.
- **Co-pilot open (scroll area 528):** Profit, Spend, Revenue, ROI, Conv. (5 metrics), with 88px of EPC peeking. A citation on a scrolled-off column scrolls it into view (Noor's ring).

**Rows visible:**
- 36px rows: 16 + peek, closed and open (acceptance ≥15 closed, ≥12 open). 29 rows fit one page at 50 per page. 40 rows scroll under the sticky header and total. 300 rows are 6 pages.
- **48px rows (Compare, 05):** 596 / 48 = **12 + 20px peek**, open. This passes ≥12 exactly. It's checked at 40 rows.

### 2.4 Per-screen deltas from the shell

| id | Topbar view | Active tab | Chip slot | Table | Co-pilot body |
|---|---|---|---|---|---|
| 01 report | ★ Default view | Media buyers 29 | 2 user filters (`Spend > $0`, `Team ≠ Internal`) | 29 rows, markers 01/02/03 on 3 rows | Rail, badge 3 |
| 02 findings | same | same | same | same rows; hovering a finding rings its rows | Summary + findings 01–03 + "Show 2 more" |
| 03 working | same | same | same | Sahil's row cited | 01 rows A–B kept; question echo; steps 1–4 (`stepper`): ✓ Read 40 campaigns · ✓ Compared Oct 26–Nov 01 vs Oct 19–25 · ◌ Splitting ROI change into CPC, CR, EPC · ○ Check tracking. "Stop" ghost btn-sm. |
| 04 answer | same | same | same | Sahil's ROI and Profit cells ringed | 01 expanded: bridge `+9.9% → −3.6%` with segments CPC +$0.07 · CR −0.8 pts · Catalyst_Health_US −$3,940; How I got this open (filter chips, `vs Oct 19–25`, `ROI = (Revenue − Spend) / Spend`, `Read 40 campaigns · 3 ad accounts`); primary **Show in table**, Save as view, Close; follow-ups |
| 05 drill | same + Modified | **Campaigns 40** (scoped) | `↰ Trailblazers › Sahil Kumar ✕` · `vs Oct 19–25 ✕` | 40 rows at 48 (Δ line), sorted by ROI Δ, Catalyst_Health_US ringed and scrolled into view; Total · 40 campaigns | Answer kept, How I got this collapsed to one 36 row; line `Showing Sahil's 40 campaigns in the table` |
| 06 filtered | Default view + **Modified** | Media buyers **7** | `Profit < $0` · `Spend > $0` (ordinary chips; tooltip "added by Co-pilot") + the 2 user filters → `+1 more` | 7 rows, table hugs | Summary strip: `Applied to table · Undo` |
| 07 save-view | menu open | same | same | same | same |
| 08 saved | ★ **Losing spend · buyers** (21 chars) | same | same | same | same; toast `View saved · Personal` |
| 09 confirm | Default view | Media buyers 29 | 2 user filters | Rohan Verma's row cited | 02 card: title "Pause 4 ad sets in Catalyst_Health_US"; 4 entity rows 28 (name, mono id, `Active → Paused`); impact `saves ~$274/hr · ~$6,576/day` mono 16; `Applies to Meta now · Undo for 30 min`; footer Cancel · **Pause 4 ad sets** |
| 10 applied | same | same | same | Rohan's name cell chip `⏸ 3 ad sets paused`; toast `Paused 3 of 4 ad sets · Undo` | Card becomes results: ✓ ×3, ✕ 1 "Advantage campaign budget is on · change it in Ads Manager ↗"; `Undo · 29:41` mono; next chip "Find similar losers in Mavericks" |
| 11 undone | same | same | same | chip removed; toast `Resumed 3 ad sets` | 02 back to a finding + history line `Paused 10:44 · undone 10:46` mono 12 |
| 12 blocked | same | same | same | Rohan's row cited | Same card; primary **Request approval from Team lead**; reason `Pausing needs a Team lead on Catalyst · your role: Buyer` |
| 13 pending | same | same | same | name chip `◷ Pending approval` | Card: `Requested from Priya Nair (Team lead) · 10:44` · Cancel request · Back to findings · "Notify me" switch on |
| 14 loading | same | same | same | 16 skeleton rows (cells match column widths), total skeleton | Steps only (Reading 29 buyers…); summary strip reads `Checking…` |
| 15 error | same | same | same | data kept; freshness line → `⚠ Data as of 10:12 · Meta sync failed 10:38 · Retry` (`--warning-ink`) | Summary `Findings use data from 10:12`; failed step in `--danger-ink`: "Read Meta spend · token expired on 2 ad accounts · Reconnect ↗" |
| 16 empty | ★ Losing spend · buyers | Media buyers 0 | `Profit < $0` · `Spend > $0` | Table hugs: header + 160 empty block "No buyers are losing money right now" + `Clear filters`; footer `14 buyers with $0 spend hidden · Show` | `Nothing losing money in this view · checked 10:42` + "2 findings outside this filter" → Clear filters |

### 2.5 Growth: each case is an instance or property edit

| Case | How it grows |
|---|---|
| More columns | Add to a group (group = property). Pinned set is a view property `pinned: ['name','profit']` (swap to ROI = edit). Scroll area and peek fade absorb any count. Column widths from the per-type width token (money 120/128, rate 88–104, count 96–104). |
| Narrow (1280) | Toolbar: Benchmarks and Columns go icon-only (36) with tooltips; chip slot shows 2 then "+N". Open table = 784 → pinned 432 + P&L 352 exactly. Search and date never shrink. |
| More findings | Body scrolls under the sticky summary. 1 finding: no "Show more". 8: "Show 5 more". 0: empty guidance (16). Finding actions wrap to ⋯ after 3. |
| Long names | Row name truncates at 224 with tooltip (only the name column truncates). Finding titles clamp at 2 lines. View names ≤24 chars are always full. Longer names truncate in the switcher only and show on 2 lines in the menu. Entity rows in the confirm card truncate the name and keep the mono id. |
| More views | One menu: search (always), Starred (max 5, then "Show all starred"), All (scrolls, max-height 360), each row with a Personal/Shared/Locked chip. Same component with 3 or 30 views. |
| More levels or tabs | Tabs auto-layout. Room to x~1100 before the freshness meta, then "More ⌄". |
| More filters | Chip slot shows 3, then "+N more" opens the Filters popover. |
| More entities in an action | Card lists 5, then "+N more ad sets" expands in place. The impact line totals all. |
| More rows | 50 per page default. 40 scroll. 300 paginate. The Total label carries the count. |
| More Co-pilot actions | New action types (budget, alert, draft rule) reuse the same confirm card: `before → after` row + impact + undo term as properties. |

---

## 3. Flows (Elena's links; layer = `data-name`, unique per screen)

Format: **screen** → *trigger on layer* → **screen** (action). Use `smart` where layers persist. All of these screens share one page, so smart animate is the default. Durations come from MOTION_MS.

### (a) Open the Co-pilot → losing-spend findings for this level
1. **report** → click `Rail · Co-pilot` → **findings** (navigate, smart 250: only width changes; the table reflows and nothing moves vertically)
2. **findings** → click `Button · Collapse Co-pilot` → **report** (navigate, smart 250)
3. **findings** → key `Escape` → **report** (navigate)

### (b) Ask / explain why a row moved → drill to the driver
1. **findings** → click `Finding 01 · Explain` → **working**
2. **findings** → click `Chip · Starter · Why did Sahil's ROI drop` → **working** (the typed or starter path lands in the same thread, because Explain asks the same question)
3. **working** → click `Steps · Explain 01` → **answer** (stand-in for "done"; see note to Elena)
4. **working** → click `Button · Stop` → **findings**
5. **answer** → click `Driver · Catalyst_Health_US` → **drill**
6. **answer** → click `Button · Show in table` → **drill**
7. **drill** → click `Chip · Drill path` (✕) → **answer** (back to Media buyers; the answer stays)
8. **answer** → click `Button · Close answer` → **findings** (finding 01 collapses in place)

### (c) Propose an action → review impact → confirm → result + Undo (and the role-blocked branch)
1. **findings** → click `Finding 02 · Pause 4 ad sets` → **confirm** (card grows from finding 02; rows A and B stay put)
2. **confirm** → click `Button · Cancel pause` → **findings**
3. **confirm** → click `Button · Pause 4 ad sets` → **applied**
4. **applied** → click `Button · Undo pause` → **undone**
5. **applied** → click `Toast · Undo` → **undone**
6. **undone** → click `Finding 02 · Pause 4 ad sets` → **confirm**
7. *Flow 2, "View-only buyer: request approval", starts on* **blocked** → click `Button · Request approval` → **pending**
8. **blocked** → click `Button · Cancel pause` → **findings**
9. **pending** → click `Button · Cancel request` → **blocked**
10. **pending** → click `Button · Back to findings` → **findings**

### (d) Apply a finding to the table as a filter → save as a view
1. **findings** → click `Button · Filter table to losing spend` → **filtered**
2. **filtered** → click `Button · Undo filter` → **findings**
3. **filtered** → click `Chip · Modified` → **save-view**
4. **filtered** → click `Button · View switcher` → **save-view**
5. **save-view** → click `Button · Save view` → **saved**
6. **save-view** → click `Button · Cancel save` → **filtered**; key `Escape` → **filtered**
7. **saved** → click `Finding 02 · Pause 4 ad sets` → **confirm** (continues into (c) in one sitting)

### States (offFlow, but leavable)
- **loading** → click `Button · Stop reading` → **report**
- **error** → click `Button · Retry sync` → **report**
- **empty** → click `Button · Clear filters` → **report**

### Static (look clickable, not wired, with why), for Elena's `static` list
- `Button · Save as view` on answer: same save path as (d), which proves it.
- `Chip · Next · Find similar losers in Mavericks` on applied: it opens a new question, and the explain path (b) proves the question path.
- Level tabs other than the active one, Search, Filters, Date range, Columns, ⋯, Benchmarks, Spend Alert, Bell, Theme, Avatar, row actions, pager, Composer: these are existing capabilities with no change in flow, and they are shown in the components sheet.

**Notes to Elena:**
- `ProtoLink.trigger` has no after-delay, so working → answer is a click on the step list. If you add `'delay'` to the type, use 1,200ms there and on the "Applying…" moment.
- Don't animate the anatomy bridge on navigate. Its 40ms stagger is in-screen motion, owned by Jules.

---

## 4. Iris plan (shape of `FinalDesign.iris`)

Proposed intents (Jules may tighten the wording; each op has techniques below):
- **differentiate:** Money being lost and data in doubt stand out from everything else and never look alike: loss is danger-ink with − and ▼, a tracking problem is amber "Check", and blue only ever means "you can click this".
- **group:** A finding and the rows it is about read as one thing (same ordinal, same chip, citation ring), and the controls above govern the table and the Co-pilot together.
- **sequence:** Finding → why → confirm → verified → undo, in that order, one decision at a time, with an ending that always offers the next step.
- **infer:** Without being told, a buyer can see what the Co-pilot read, how fresh it is, what will change at Meta, and how to take it back.

```ts
iris: [
  // differentiate (Noor carried)
  { op: 'differentiate', technique: 'status-colour', why: 'Loss, gain and a data issue each carry colour + sign/icon + word; an impossible EPC is amber "Check", never red, so a tracking break is not read as a loss (1 in 12 men can’t rely on red/green).', example: 'badge' },
  { op: 'differentiate', technique: 'loud-accent', why: '--primary does one job (interaction): active tab, focus, links, the one filled button per region, selection and the citation ring. Row names are ink, not 29 blue links as today.', example: 'one-thing' },
  { op: 'differentiate', technique: 'scale-contrast', why: 'The anatomy headline delta is the only 20px figure on the page, used once per answer, so the size of the move is read before its parts.', example: 'less-but-louder' },
  { op: 'differentiate', technique: 'motion-signal', why: 'The citation ring fades in on the cited cells and the applied row chip crossfades, so the eye goes to exactly what the Co-pilot is talking about or just changed; never looped.', example: 'loading' },
  // differentiate (Arjun: flow)
  { op: 'differentiate', technique: 'isolation', why: 'The confirm card is the one bordered region in the panel, with space around it and the other findings pushed away, so the money decision is the only thing in view.', example: 'one-thing' },
  { op: 'differentiate', technique: 'elevation', why: 'Only temporary surfaces float (view menu, date, filters, columns, toast); the docked Co-pilot is flush with a hairline, so nothing reads as covering the table.', example: 'popover' },

  // group (Noor carried)
  { op: 'group', technique: 'alignment', why: 'Numbers right in mono, text left; one x80 container edge and one x92 content line from title to checkbox; the panel header rule meets the table header rule at y212.', example: 'action-in-context' },
  { op: 'group', technique: 'similarity', why: 'Finding 02’s ordinal chip is the same chip in the table’s marker column; Co-pilot filters are ordinary filter chips; one chip style per meaning everywhere.', example: 'place-for-everything' },
  { op: 'group', technique: 'common-region', why: 'The selection bar owns the footer slot and the confirm card is the one boxed region, so an action is visibly tied to what it acts on.', example: 'action-in-context' },
  { op: 'group', technique: 'dividers', why: 'Findings are separated by hairlines, not cards, so a dense ranked list stays calm and scannable.', example: 'divider' },
  // group (Arjun: IA)
  { op: 'group', technique: 'proximity', why: 'Freshness, timezone and Refresh sit together; the drill path sits with the filters it behaves like; the toolbar sits directly above both table and Co-pilot because it governs both.', example: 'list-row' },
  { op: 'group', technique: 'chunking', why: 'The P&L / Tracker / Traffic source column groups break 15 metrics into three named sets, and the confirm card breaks an action into entities, change, impact and undo.', example: 'table' },

  // sequence (Noor carried)
  { op: 'sequence', technique: 'size-hierarchy', why: 'Inside every finding: $ at stake (mono 16) → title (14/600) → why (13), three levels only, so the money is read first.', example: 'less-but-louder' },
  { op: 'sequence', technique: 'progressive-disclosure', why: '"How I got this" opens on the first answer and folds to one row afterwards; more findings, filters and entities sit behind "Show N more", so the first screen stays decisive.', example: 'ai-reasoning' },
  { op: 'sequence', technique: 'one-primary', why: 'One filled button per region: Show in table (answer), Pause 4 ad sets (confirm), Save view (menu). Findings themselves carry no primary, so nothing pushes spend changes.', example: 'action-in-context' },
  { op: 'sequence', technique: 'peak-end', why: 'Applied ends in per-entity verified results, a live Undo and a next step; failure, undo, empty and pending each end with a next action, never a dead end.', example: 'toast' },
  // sequence (Arjun: flow)
  { op: 'sequence', technique: 'reading-path', why: 'Down the left: view → level → search/filters → names; across the top-right: date → Co-pilot; findings are ranked top-down by $ at stake, so the 10am scan ends on the worst loss.', example: 'order-interruption' },
  { op: 'sequence', technique: 'step-indicator', why: 'The working state is a numbered step list (read, compare, split, check tracking) with failures kept, so the buyer sees progress and what the answer rests on.', example: 'first-next-then' },
  { op: 'sequence', technique: 'first-last', why: 'Level tabs keep Teams first and Ads last (the drill order); the most-used Media buyers sits second; in the topbar the view (first) and the account (last) are the anchors.', example: 'tabs' },

  // infer (Noor carried)
  { op: 'infer', technique: 'instant-feedback', why: 'Confirm turns into "Applying…" in place within 100ms, then per-entity Verified; Apply as filter shows the chips and the row count at once.', example: 'ai-tool-call' },
  { op: 'infer', technique: 'signifier', why: 'Names show a chevron and underline on hover (drill), row actions are labelled 28px ghost icons on every row, drivers on the bridge are underlined citations; nothing clickable has to be guessed.', example: 'dropdown' },
  { op: 'infer', technique: 'empty-guidance', why: '"Nothing losing money in this view · checked 10:42" and "No buyers are losing money right now · Clear filters · 14 with $0 spend hidden · Show" say what is true and give the next step.', example: 'empty-state' },
  // infer (Arjun: flow)
  { op: 'infer', technique: 'smart-default', why: 'The Co-pilot opens on findings for the current level, date and filters; the save-view name is prefilled; Profit is pinned by default and ranking uses the losing-spend rule, all visible and changeable.', example: 'ai-suggestions' },
  { op: 'infer', technique: 'familiar-convention', why: 'Views behave like Airtable/Linear views (one switcher, Modified, Save / Save as new); confirm-before-write follows Shopify Sidekick; date presets and compare follow the Stripe/Vercel picker.', example: 'date-picker' },
  { op: 'infer', technique: 'peek', why: 'Row 17 and the next column show 20–48px under a fade, and the next finding peeks under an open answer, so more rows, columns and findings are inferred without scrollbars shouting.', example: 'table' },
],
```

Every technique above must be pinned on at least one screen, or the Iris gate fails. Pin map for Jules:

| Screen | Techniques to pin |
|---|---|
| 01 | alignment, chunking, first-last, reading-path, peek, signifier, loud-accent |
| 02 | similarity, dividers, size-hierarchy, smart-default, status-colour |
| 03 | step-indicator |
| 04 | scale-contrast, progressive-disclosure, motion-signal |
| 05 | proximity (drill chip) |
| 07 | elevation, familiar-convention |
| 09 | isolation, common-region, one-primary |
| 10 | peak-end, instant-feedback |
| 16 | empty-guidance |

---

## 5. Open questions for the owner (max 3)

1. **Who approves a blocked action, and for how long does a request live?** Recommended default: the buyer's own Team lead (named on the team). The request shows in their bell and in their Co-pilot findings, and it expires at the end of the day in the account timezone. Nothing is applied after expiry.
2. **How long is Undo available after the Co-pilot pauses or re-budgets?** Recommended default: 30 minutes with a visible countdown. After that, the same entity offers "Resume…" as a new confirmed action, with an entry in the row's history. For changes Meta can't reverse, the card says "Can't be undone" before you confirm.
3. **Should the Co-pilot be open when the report loads?** Recommended default: it opens on the first visit of the day when there is at least one finding, and is remembered per user after that. Otherwise it stays the 40px rail with a count. Opening it costs only width (960 vs 1304), never rows.
