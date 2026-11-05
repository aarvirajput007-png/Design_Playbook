# Noor: art direction for Adunbox Reporting with a Co-pilot

Inputs read: docs/studio-engine.md (rules, Art direction, Final design 0 and 7–9), data/studio-lessons.json (L1–L6), Maya's brief, Kai's research, before-1..7, the Adunbox UI v1.1 skill (locked stylesheet), data/taste/references.json and refs (frames pulled from the three videos with no notes, at scratchpad/team/adx/noor-frames/), src/iris/taxonomy.ts and studies.tsx, data/trend-talks.json.
Fair test: I did not open `adunbox-reporting-ai` or scratchpad images 307–313.

---

## 1. Visual intent and the signature move

**Intent.** The report should feel like a precise instrument for people who move real money every hour. The chrome is quiet and stays out of the way. All the colour comes from the data: gain and loss, plus one blue for whatever you can click. The table is the hero. It is dense, in calm mono figures, and you can read it top to bottom without anything shouting. The Co-pilot is not a chat bubble bolted on. It is a ranked findings column that talks in the table's own language (mono figures, cited cells, the same chips), so the redesign reads as one product rather than "report + AI".

**The signature move: "the anatomy of a move".** When the Co-pilot explains why a number moved (ROI for Sahil, Catalyst −3.63%), it splits the change into its ingredients, the way the owner's 10/10 reference splits a dish into labelled parts. One horizontal driver bridge runs from the before value to the after value. Each driver (CPC, CR, EPC, a child campaign) is a labelled segment. A hairline leader runs from each segment to a mono label, and each label is a citation: hover it and the exact cell in the table lights up. The segments settle in with a short stagger and then stop. That is the "subtle animation at the end" the owner named, used once per answer and never looped. Nothing else in the product animates like this, and that is what makes it the signature. It only appears where it carries meaning (explain a move, and a row's "why" view), never as decoration.

The supporting move, which makes the signature trustworthy, is the **citation ring**. Every Co-pilot number links to the cells it came from. Hovering or focusing a claim draws a 1px `--primary` inset ring with a `--primary-50` fill on those cells and scrolls them into view if needed. The table stays the source of truth.

---

## 2. Taste citations (owner's set, excluding the fair-test reference)

The set is consumer, marketing and mobile work. It contains **no dense data table, ops tool or assistant panel**, so I take traits from it, not layouts. For the table and the Co-pilot behaviour I cite Iris studies and the real products in Kai's research instead (§2b).

| # | Reference | Trait taken (exactly) | Not copied |
|---|---|---|---|
| T1 | **entrepreneurship-digitaltransformation-l** ("Rosso" pasta site, the owner's only rating: looks 10, works 10, "showing the ingredients, their names and the subtle animation in the end") | The exploded view. One whole thing (the dish) comes apart into named parts, with hairline leader lines to small labels, then settles. This becomes the anatomy-of-a-move bridge (§1). Also: one composition per moment, with large calm space around the exploded object. | Serif display type, food photography, the cream and maroon palette, scroll-driven hero choreography, oversized headlines. None of it exists in Adunbox v1.1, and an ops table can't carry it. |
| T2 | **minimalist-gym-tracker-and-planner** (frames 3–5, 9–11) | A stat tile grows in place into its detail sheet (shared element): the big number stays the big number, and the detail opens beneath it. Monochrome surfaces where the only colour is the small delta pill. This becomes a Co-pilot finding expanding into its answer in place: the finding's $ figure keeps its size and position (L1), and the explanation opens below it. | The dark theme, rounded phone tiles, a chart on every tile, the bottom tab bar. |
| T3 | **e-magazine-app-motion-ui** (frames 5–9) | Ordinals as the index: "01 02 03" make the ranking itself the visual structure. This becomes the finding rank. Findings are ranked by $ at stake and numbered "01, 02, 03" in mono, and the same ordinal appears as the row marker in the table, so finding 02 and its rows visibly belong together. | Giant display numerals (we cap at 20px per the Adunbox scale), yellow, magazine serif, swipe-card gestures. |
| T4 | **pallet-ross** (frames 1, 6, 9) | "The content is the colour." The page is near-white and neutral, and every saturated colour comes from the content. Here the content is gain and loss and the one interactive blue. The chrome contributes no colour. | Fanned or scattered cards, light oversized headlines, very small body and nav text (listed in its issues). |
| T5 | **agentix** (restraint only) | Restraint around one loud element, with the accent used for exactly one job (there, the italic phrase and the CTA). Here `--primary` is used only for interaction, and the single filled button per region is the only filled blue. | The painterly imagery and pixel glass tiles: that is exactly the AI-chrome trend we avoid (trend talk tt-liquid-glass: glass stays at controls only, and not on a dense ops table). |

Owner's issues I'm guarding against, from the set's own `issues`: tiny secondary text and low-contrast grey labels (snacks, pallet-ross, family-splash, nutrition). Nothing here goes below 12px, and all text meets 4.5:1 or better.

### 2b. Where the set has nothing to offer: Iris studies and real products
- **Iris `action-in-context`**: selection count and bulk action in one pale strip, one filled button, numbers right and text left. Use it for the selection bar and the table grid.
- **Iris `first-next-then`**: numbered, equal-sized steps with an explicit order. Use it for the Co-pilot's "working" step list and the confirm flow.
- **Iris `less-but-louder`**: exactly two or three sizes with big jumps between them. Use it inside each Co-pilot card: the $ figure leads, and the text is the detail.
- **Iris `one-thing`**: one decision isolated in space. Use it for the confirm card.
- Real products (sources Kai opened): Stripe Sigma "View SQL" is the model for "How I got this". Shopify Sidekick's confirm-before-write and Datadog Bits' Ask/Verify are the model for the confirm card and the verified state. Linear agent guidelines (visible status and steps) are the model for the working state. Google Ads and Meta recommendations (target, lift, expiry, Apply/Dismiss) are the model for the finding anatomy. AG Grid shows pinned columns and column groups.

---

## 3. Visual language inside Adunbox UI v1.1

The Adunbox stylesheet is used verbatim. Everything below is either an existing token or class, or a marked `/* EXTENSION */` with `x-` classes built only from tokens. **Gap to note:** v1.1 has no dark-mode tokens, but the product has a theme toggle. The toggle stays, and the design is delivered in light only. I'm flagging this for the owner rather than inventing dark values.

### Colour roles (exact tokens)
| Role | Token / hex | Where, and where never |
|---|---|---|
| Ink | `--ink #0F1B2D` values, names · `--ink-2 #334155` labels · `--muted #64748B` secondary · `--faint #94A3B8` meta and ordinals | Never `#000` or pure greys. |
| Surfaces | `--surface #FFF` table, panel · `--bg #F5F7FA` page · `--sunken #F8FAFC` header, totals, hover · `--line #E4E9F0` dividers · `--line-2 #D6DDE7` control borders | Panel and table share `--surface`. They are separated by one `--line`, never by a tint or shadow. |
| **Interaction (the one accent)** | `--primary #0984E3`, `--primary-hover #0773C7`, `--primary-50 #EAF4FD` (selected row, citation fill), `--primary-ink #05609F` | Active tab, focus ring, the one filled button per region, links, selected rows, citation ring. **Row names are not blue links.** They are `--ink` 13/500, with an underline and a drill chevron on hover (signifier). |
| **Gain** | text `--success-ink #14812A` + "+" sign + ▲ 12px glyph · marks `--success #1DB235` (dot or marker only) | `#1DB235` is ~2.6:1 on white, so it is **never used for text**. |
| **Loss** | text `--danger-ink #B30202` + "−" (U+2212) + ▼ 12px glyph · marks `--danger #F40202` | `#F40202` text fails at 13px, so it is used for marks only. Destructive buttons use `.btn-danger` (danger-ink on white). |
| **Data issue / anomaly** | `--warning-50 #FFF6E5` + `--warning-ink #9A5B00` + triangle-alert icon + the word "Check" | Deliberately **not** red: a tracking break must not read as a loss (Iris status-colour misuse). EPC $7,350, CR 3,000, and Operations = External Partners are warnings, not losses. |
| Co-pilot | **No own hue.** Neutral surface, ink type, mono figures, the same chips as the table. | No gradient, glow, sparkle, purple, or "AI" tint anywhere. |
| Toast | `#1E2A3B` (from the stylesheet) | "Paused 4 ad sets · Undo" appears only after an action. |

Win and loss are never shown by colour alone. Every signed figure carries a sign, every status chip carries a word, every marker carries an icon, and every pattern must pass a deuteranopia and protanopia simulation.

### Type scale (only v1.1 sizes: 11 / 12 / 13 / 14 / 16 / 20)
- Table cell: Inter 13/20 for names (500), JetBrains Mono 13/20 for numbers (400). Totals row: mono 13/20 600.
- Column header: 12/16 500 `--muted`. Column-group header ("Traffic source · Tracker · Outcome"): `.overline` 11/16.
- Level tabs: `.tab` 14/500, counts in mono 12.
- Topbar title: `.t-title` 16/600, "Facebook report".
- Co-pilot panel title: 16/600. Finding title: `.t-strong` 14/600. Finding body: 13/20 `--ink-2`. Finding $ at stake: **mono 16/24 600** (`.t-title` size). Rank ordinal: mono 12 `--faint`.
- Anatomy headline delta ("−13.54 pts ROI"): **mono 20/28 600**, the only 20px figure on the screen (scale-contrast, used once).
- Driver labels on leaders: mono 12/16.

### Number formatting (one format per column)
- Money: `$196,843.39` with US grouping, never lakh. Negatives: **`−$2,045.29`** (U+2212 minus before the currency). Compact mode (Columns › Format): `$196.8K`, `$1.27M`, with the same mode on every money column.
- Counts: `2,894,928`. Compact: `2.89M`.
- Rates: `9.91%`, signed when it is a performance delta (`+9.91%`, `−3.63%`). CR always carries `%`. EPC and CPC show 2 decimals.
- Δ under a value (Compare on): mono 12 `+12.4%` or `−8.1%` with ▲/▼ on a second line. Two lines don't fit a 36px row, so Compare switches rows to 48px (the v1.1 `.table td` default). This costs rows (about 12 visible), and the toolbar says so ("Comparing with Oct 19–25"). It is the one sanctioned height change, and Noor accepts it as an `allowShift`.
- Mono is tabular by construction. Right-align every numeric column, header included.
- Dates and times in mono: `Oct 26, 2026 00:00 → Nov 01, 2026 24:00 · UTC−04:00`.

### Spacing rhythm and grid (4px; tokens only)
- Page side gutter **16** (dense data page; the v1.1 32 gutter would waste 32px of table width). Gap from toolbar to table: 12.
- Table cell padding 0 × 12 (`x-table-dense`). Checkbox+marker column 44. Name column 224 (pinned). Key metric pinned right of the name (default Profit 120, ROI 96).
- Co-pilot panel width **384**, padding 16, finding to finding 16 with a `--line` divider between them, inside a finding 8 (title → body) and 12 (body → actions).
- Same job, same gap, everywhere: chips 8, buttons in a group 8, label → control 8.

### Radius
`--r-md 8` for controls, `--r-sm 6` for chips and row buttons, `--r-lg 12` for the table-wrap, popovers and the one confirm card. The docked panel is **flush with no radius**: it is part of the page, not a floating card.

### Elevation
- The docked Co-pilot has no shadow, only a 1px `--line` left border. It pushes the table and does not float over it.
- Popovers and menus (views, date, filters, columns) use `--shadow-pop`. Columns uses a popover or side sheet that leaves the table visible (no full-screen drawer with a scrim, because you must see the effect).
- The modal shadow is used only for a destructive "can't be undone" confirm, if one exists. The normal confirm is inline in the panel.

### Icons
Lucide stroke 1.5: 16px in 36/32 controls and tabs, 14px in row actions, 12px in chips and markers. The Co-pilot entry uses **`radar`** (a scan metaphor), not sparkles, a wand, stars, a brain or a robot. Per-row globe and history actions become one consistent 28px `.btn-ghost.btn-sm.btn-icon` pair that appears on hover or focus on **every** row. They never appear on some rows only, so the name column's rhythm holds.

### Density at 1440×900 (measured budget, Co-pilot open or closed)
Topbar 56 → level tabs 44 → toolbar 52 (8 + 36 + 8) → column groups 24 + headers 32 → **body** → sticky total 36 → footer 44 (pagination, or the selection bar in the same slot).
Body = 900 − 288 = 612px. At **36px rows (`--h-lg`)** that is **17 rows**, the same with the panel open, because the panel only takes width. That clears the acceptance targets of ≥15 rows closed and ≥12 open. A 40-row set scrolls under a sticky header and sticky total. Rows stay 36px (13px type, 8px vertical padding) and are not shrunk to 32: 13px mono on a 32px row is legible, but row actions at 28px need the 36 row.

### Co-pilot panel: visual treatment
A plain column that talks in the table's own language. There is no greeting, no avatar and no gradient header. The header is a 56px row: "Co-pilot" (16/600) · a context chip (`Media buyers · Last 7 days · 2 filters`) · a collapse button. Below it, ranked findings are separated by dividers (no card per finding). The composer is pinned at the bottom: a 36px `.input-group` with placeholder "Ask about these 29 buyers…" and three context starters as `.chip`s above it. Collapsed, it is a 40px rail with the `radar` icon and a mono count badge.

### Motion tone: calm, short, purposeful
150ms ease for hover and focus. 240ms `--ease` for the panel opening, where the table reflows its width and nothing moves vertically (L1). The citation ring fades in over 150ms and scroll-into-view is smooth. The anatomy bridge's segments stagger 40ms each and finish within 400ms. Applied state: the row marker crossfades in 150ms and the toast slides 8px. Nothing bounces, loops or shimmers except the skeleton. Every animation respects `prefers-reduced-motion` (instant swap).

---

## 4. Iris techniques the visual language must carry
Arjun and Elena plan the rest. These are the ones my rules depend on:

- `status-colour`: gain/loss/data-issue each as colour + sign/icon + word, with anomaly kept as warning and not red. Follows Iris taxonomy and the action-in-context study.
- `loud-accent`: `--primary` does one job (interaction). Follows Agentix (T5) and study one-thing.
- `scale-contrast` / `size-hierarchy`: three levels per Co-pilot card ($ figure 16 mono, title 14, body 13), with the anatomy delta at 20 used once. Follows study less-but-louder.
- `alignment`: numbers right in mono, text left, grouped column headers, pinned identity and key metric. Follows study action-in-context and AG Grid.
- `similarity`: the same chip means the same thing in the table, the filter row and the Co-pilot ("Check", "Paused", "01"). The finding ordinal equals the row marker. Follows T3.
- `common-region`: the selection bar in the footer slot, and the confirm card as the one bordered region in the panel. Follows study action-in-context.
- `dividers`: findings separated by hairlines, not boxed.
- `progressive-disclosure`: "How I got this" is collapsed under every answer (filters, period, formula), one click open. Follows Stripe Sigma View SQL.
- `motion-signal`: the citation ring and the applied row's marker change. Follows T1 settle and Iris.
- `instant-feedback` + `peak-end`: Confirm gives an immediate "Applying…" in place, then Verified per entity with Undo and a next step. Follows Datadog Verify.
- `one-primary`: one filled button per region (panel footer or confirm card, selection bar, popovers).
- `signifier`: names drill (chevron and underline on hover, not blue); row actions are 28px ghost icons with labels in tooltips.
- `empty-guidance`: no findings ("Nothing losing money in this view · last checked 10:42"), no rows, $0 hidden.

---

## 5. Per-surface direction

### Header, views and controls (≤ 2 report-control rows above the table)
- **Topbar (56, app chrome):** "Facebook report" 16/600 · **View switcher**, a `.btn-secondary` showing the current view's **full name** (≤24 chars, never truncated), a ★ if starred, and a 6px `--primary` dot plus "Modified" when it differs from the saved view. Right side: Spend Alert (`.btn-secondary` with icon and label), bell, theme, avatar, each a 36px icon button. The **view menu** is the one place for views: Starred on top, then All (searchable, with Personal/Shared/Locked chips and a count). Footer actions: Save · Save as new · Manage. It works the same with 3 or 30 views. *(Arjun owns the final placement. My constraint is one control and full names, never two chip rows.)*
- **Row 1, level tabs (44, `.tabs`):** Teams · Media buyers · Category · Ad accounts · Campaigns · Ad sets · Ads, each with a mono count. When drilled, a breadcrumb sits **in the toolbar's left slot** ("Trailblazers › Media buyers"), so the tab row never changes height.
- **Row 2, toolbar (36 controls):** Search (`.input-group`, min 240) · Filters (with an active count pill) · active filter chips inline (wrap → "+3 more" chip) · grow · Benchmarks (`chip` with a mono count and a word: "2 of 5 hit", which opens a list) · **date range** (`.btn-secondary`, mono, full range and tz, never clipped; Compare lives in the date popover per library date-picker-web-3) · Columns · ⋯ (Show $0 spend, Export) · Refresh. Growth: below 1100px content width, Benchmarks and Columns go icon-only with tooltips. **Search and date never shrink.**

### The table
- Full-width `--surface` in a `.table-wrap` (r 12), with a 16 gutter.
- Column groups as overline headers: Traffic source (Spend, Impr., Clicks, CPC) · Tracker (Visits, Conv., Revenue, EPC, CR, LP CTR) · Outcome (Profit, ROI).
- **Pinned left:** checkbox + marker · Name · the key metric (Profit by default, changeable in Columns). There is a hairline shadow edge only while scrolled.
- 36px rows. Zebra is off; dividers are `--line`. Hover is `--sunken`, selected is `--primary-50`, cited is a `--primary-50` fill with a 1px `--primary` inset ring.
- ROI and Profit show sign + colour-ink + ▲/▼. Every other figure is ink. An impossible value keeps its figure (never hidden or struck through) and is shown in `--warning-ink` with a 12px triangle-alert icon before it and a tooltip ("EPC $7,350.00 · ~3,500× peer median · likely tracking"). The row marker carries the finding's "Check" chip.
- Sticky total row: `--sunken`, mono 600, labelled "Total · 29 buyers". If the total disagrees with another level, a "Check" chip with a tooltip shows it.
- States, each shown: 8 rows (no 40% blank canvas: the table hugs its rows and the empty area holds the Co-pilot rail and a quiet "8 teams · all shown"), 29 rows, 300 rows (paginated at 50, with a page-size select), empty filter result, no data for the range, $0 spend hidden, loading skeleton matching column widths, and a sync error ("Data as of 10:42 · Retry").

### Co-pilot panel
- **Findings (the first state; never a greeting):** each finding is ordinal (mono 12 faint) + type chip (Losing / Check / Scale) + title 14/600 ("Management: $6,581 spent, 2 conversions") + the $ at stake in mono 16/600 (`−$274/hr`) + one line of why + actions as `.btn-sm` (Explain · Show rows · Pause…). The ordinal matches the row marker in the table.
- **Answer + "How I got this":** short text (≤3 lines) and then the **anatomy bridge** (signature) for explain-a-move: before value → driver segments → after value, with leader lines and mono labels that each carry a citation ring. Under it, a collapsed "How I got this" shows the filter chips, the period ("vs previous 7 days"), the formula (`ROI = (Revenue − Spend) / Spend`) and "Read 29 rows · 3 ad accounts". Actions: **Apply as filter** (the one filled button), Save as view, and follow-up chips.
- **Working:** a numbered step list (Read 29 buyers ✓ · Compared vs prior 7 days ✓ · Checked tracking …). A failed step stays visible in `--danger-ink` with its reason.
- **Confirm card (the one bordered card, r 12, Iris one-thing):** title "Pause 4 ad sets in Catalyst". It lists the affected entities by name and id (mono 12), with each row ringed in the table. Before → after is shown as `Active → Paused` or `$500.00/day → $350.00/day`. Estimated impact: `saves ~$612/day` in mono 16. Then "Applies to Meta now" and the undo terms ("Undo for 30 min"), or `chip-warning` "Can't be undone". Footer: Cancel (secondary) · **Pause 4 ad sets** (primary, verb + count). Role-gated: the primary is replaced by "Request approval from Team lead" with a reason line. It is never hidden.
- **Applied / verified / undo:** the card collapses to a result line per entity (✓ Paused, or ✕ Failed with the reason "Advantage campaign budget on"). The table rows' markers change to a neutral "Paused" chip with a pause icon. Toast: "Paused 3 of 4 ad sets · Undo". The "Undo" stays on the result line until it expires (a countdown in mono). Then a next step ("Find similar losers in Mavericks").

### Row markers
- The trend squiggle is removed. A 20px marker column sits after the checkbox and holds **one** marker at a time, by priority: Co-pilot finding ordinal chip ("01" with the type's icon at 12px, in the type's chip style) → action state (Paused, Budget changed, Pending approval, as a neutral chip with an icon) → empty.
- Gain or loss is never shown here (that is the ROI cell's job), so the column doesn't duplicate meaning.
- The history icon in the row actions opens the entity timeline (changes, Co-pilot actions, alerts) in the Co-pilot panel. It does not open a new surface.

### Alternative considered (for the owner, not chosen by me)
Direction B is a "briefing" Co-pilot: a 120px findings strip above the table instead of a docked column. It is more glanceable at 10am, but it costs about 3 rows of table height and can't hold answers or the confirm card, so it would still need a panel. I recommend A (docked column). The owner decides.

---

## 6. My inspection checklist (every review; no section left blank)

1. **Lessons L1–L6, each pass or fail.** L1: panel open vs closed, finding vs answer vs confirm vs applied, popovers open. The header, tabs, toolbar, table header, selected row and total keep their size and place to the pixel. L2: I run `basics.mjs` myself after Jules's last change and need BASICS PASS. L3: states flipped side by side at full size (below). L4: n/a unless illustration appears. L5: the direction is ours and is cited here. L6: each technique in §4 is judged against its Iris study or example.
2. **Gates:** `continuity.mjs` with `page` set on every screen, with every `allowShift` reason accepted or rejected by me; `basics.mjs`; craft gate; the Adunbox §10 audit `AUDIT CLEAN` in every state (row mismatch, heights, fonts, spacing, black, multiple primaries).
3. **Side by side against Taste refs, at full size:**
   - Anatomy bridge vs T1 frames 6–8: are the parts readable as the named ingredients, with clean leaders, a settle and no loop?
   - Finding → answer expansion vs T2 frames 3–5: does the $ figure keep its size and place while the detail opens?
   - Ordinals vs T3: do the rank and row marker read as one system?
   - Whole screen vs T4 (pallet-ross 1): is all the colour content, with no chrome colour?
   - Accent count vs T5: is blue only interactive, with exactly one filled button per region?
   - Also against before-1..7: is each of the brief's nine problems visibly fixed?
4. **Colour:** text contrast ≥4.5:1 measured (especially `--success-ink` and `--danger-ink` on `--primary-50` and `--sunken`). Colour-blind simulation of the table and findings. No `#1DB235` or `#F40202` text. Warning never used for loss. No hue outside v1.1 tokens.
5. **Numbers:** `−$` format, US grouping, one format per column, `%` on rates, right-aligned mono, compact mode consistent, totals labelled.
6. **Density:** count visible rows at 1440×900, with ≥15 closed and ≥12 open (target 17/17). Also checked at 1280 and with 40 rows continuous. Pinned columns hold while scrolling.
7. **Spacing and alignment:** 4px grid. Table left edge = toolbar left edge = tab text start. Panel internal gaps the same on every finding, answer and confirm card.
8. **Co-pilot meaning (acceptance 2, 11, 12):** each surface maps to a named job. Every claim has a citation that rings real cells. The confirm card has entities, before → after, $ impact, undo or "can't be undone", and the role state. No sparkle, gradient or greeting.
9. **Growth:** 3 vs 30 views, 24-character view names, long buyer names (truncate with tooltip in the name column only), 1 vs 8 findings, 15 columns, an empty panel, a 300-row table.
10. **Prototype:** I play flows (a)–(d) end to end. Every control is wired with no dead ends, motion is calm (≤400ms, nothing jumps or flashes), reduced-motion works, and keyboard focus is visible.
11. **Score:** each section out of 10. The set reaches the owner only at 8+ in every section with BASICS PASS and no repeated lesson. Findings are tied to a screen and a layer, with change requests concrete enough for Jules to act on.
