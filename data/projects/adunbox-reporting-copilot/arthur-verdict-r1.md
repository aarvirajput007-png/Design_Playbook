# Arthur — visual verdict, round 1 · Adunbox Reporting (Facebook report + Co-pilot)

06 Nov 2026. I judged by eye at full size (1440×900), each draft next to the wall. I started with the owner's three references (`owner-brightly-attendance-table.png`, `owner-taskory-teams-tasks.png`, `owner-taskory-teams-members.png`), then compared against Mercury, Vercel, Linear, Datadog and Amplitude.
Contact sheets (screens 01 and 02 next to Brightly and Taskory): `scratchpad/team/adx/arthur/sheet-{a,b,c,v1}-vs-owner.png`.
Pixel samples taken to back the colour notes: every draft and v1 use a cool blue-grey canvas `#F5F7FA` and a navy rail `#13202F`. Taskory uses a warm grey shell `#F3F2F0` / `#DEDDD8` around a white sheet. Brightly uses a white sheet on a neutral `#DADADA` surround.

## Calibration

| | Score | Owner |
|---|---|---|
| v1 (jules-shots) | **4.5** | 4–5 |
| Direction A | **5.5** | "better than v1, lacks soul" (below 7) |
| Direction B | **6.0** | same |
| Direction C | **6.0** | same |

I agree with the owner. All three are calmer than v1: one colour signal instead of red and green on every row, no arrows in cells, a Co-pilot that leads with one finding. None of them is alive. Shrink the contact sheets to thumbnail size and the three drafts look almost the same: a dense grey grid next to a dark navy rail. At the same size the owner's references still read as warm, airy pages with texture in every row. Calm got fixed. Soul is still missing. I can't separate B and C by more than half a point. B wins on surfaces and restraint, C wins on life. Neither is a 7.

---

## Direction A: 5.5

**Surfaces & depth.** It is almost entirely flat. The table sits flush in the page, the Co-pilot is a full-height white column behind a hairline, and the shell is navy. There is only one surface plane. `owner-taskory-teams-tasks.png` gets depth from three planes and no shadows: a warm shell, a white sheet, then a tinted tray holding a white table card. `owner-brightly-attendance-table.png` puts its KPI cards on a faint grey fill above a rounded table container. A has neither move.

**Type scale & hierarchy.** A has the one real point of view among the three. The Co-pilot headline ("3 buyers are losing $586 an hour. Start with Sahil.", about 20px bold) is the only large type on any draft. But the page has no title at its scale: "Facebook report" is 17px in the top bar. Taskory sets "Teams" at about 34px light with a 15px section title ("All tasks") under it, so the page has three clear levels. In A the table, tabs and toolbar all sit at 13–14px. Monospace runs across every number column, every chip count and the chart axis. Brightly and Taskory use proportional figures throughout, and their numbers still align.

**Colour.** Spending colour on meaning was done right. But the headline puts "$586" in saturated red at headline size, and the two top Profit cells are red too. That is the loudest thing on the page and it reads as an alarm, not as settled. Brightly limits colour to small things (an orange time, a soft pill with a dot), and its loudest element is the near-black primary button. The cool navy plus blue-grey palette is the generic admin template. The owner's references are warm-neutral (Taskory) or pure neutral (Brightly).

**Density & breathing room.** Rows are 40px and each holds 8 figures in mono, with no grouping. The page has no gutter rhythm: the table runs edge to edge between the rail and the Co-pilot. Brightly uses 56px rows, a two-line identity cell and a wide outer gutter. Taskory splits the list into titled groups with air between them.

**Life.** It has one inline visual, the hourly bar chart in the Co-pilot, and that is good. The table has no visual anchor at all: no avatar or initials, no bar, no pill. Brightly's clock-in timeline (`10:02 AM •— 8h 58m —• 09:10 PM`) turns a number into a picture inside the row. Taskory gives every row a micro progress bar and an outline type chip. `vercel-analytics-ranked-panels.png` puts a grey bar behind each label sized to its value, so you see the ranking before reading a number. A's 29 rows are 29 lines of text.

**Co-pilot craft.** The structure is sound: finding, then why, then confirm, then receipt. The receipt timeline on 04 (proposed → confirmed → applied) is the best moment in the three directions. What it lacks against the wall:
- `linear-agent-panel-beside-doc.png`: Linear's agent output is a compact summary card that sits inside the flow. A's confirm on 03 is a loose list of label/value rows with no card around the thing being changed.
- `mercury-agent-approve-transfer.png`: Mercury pairs a provenance line (who asked and when) with a ledger card where the amount is big and the From / To rows are quiet. A never shows the amount big: "$1,500.00 → $900.00" is 13px mono.
- `amplitude-agent-deep-dive.png`: Amplitude shows its work as a checklist while it analyses. A has no visible work state.

## Direction B: 6.0

**Surfaces & depth.** This is the only draft with two surface levels. The table and the Co-pilot are separate rounded white cards on the `#F5F7FA` canvas, and the Co-pilot puts its key figure in an inner card. That is the right instinct, and it is why the page reads calmer. But the two planes are cool grey on white with almost no value step between them. Taskory's warm shell → white sheet → tinted tray → white card has a visible step at every level. The navy rail still cuts the composition in two. Taskory's sidebar is on the same warm plane as its shell.

**Type scale & hierarchy.** It has no page title. A breadcrumb plus "Facebook report" at 17px does that job. The Co-pilot headings ("Three things need you", "Why Buvan is losing faster") are 17px semibold, which is barely above body text. Compare Taskory's 34px light "Teams" over 15px "All tasks", or the 30px-plus value in Vercel's KPI tab (`vercel-analytics-kpi-chart.png`). Monospace covers the table, the date picker ("Oct 30 – Nov 05, 2026") and the Co-pilot captions.

**Colour.** Profit is red in 7 of 20 rows, and red dots mark the flagged buyers, so red does two jobs. The Co-pilot bar chart uses saturated red bars. Brightly uses tinted pills and 1–2 orange values per screen. The brand-blue primary button and the tab underline are the default SaaS blue. Brightly and Taskory both use a near-black primary, which is part of why they feel considered.

**Density & breathing room.** Card padding and the Co-pilot's spacing are the best of the three, with a clear 24px rhythm. The table is still 36px rows × 8 mono columns with no row texture. The footer "1–20 of 29" with chevrons reads as an afterthought next to Brightly's paginated footer, where "Show 10 · Employees per page" sits on the same baseline as the page buttons.

**Life.** The "Live" green dot is good; Vercel uses the same move ("457 online"). There is one chart per Co-pilot state (the hourly bars, then a CPC line with a soft red fill). The table is lifeless: no identity cell, no in-row graphic. The `$600/day` chip on Buvan's row in 04 is the only moment where the table responds to the Co-pilot. Compare the floating bar and dark receipt toast in `mercury-transactions-bulk-edit.png`: the change is visible on the canvas, not only in the side panel.

**Co-pilot craft.** It has the clearest money moment of the three: "$1,200 › $600 per day" at about 20px mono inside a card on 03, then "Confirmed by Meta at 10:44" on 04. That is close to Mercury's ledger card. What it lacks:
- `mercury-agent-approve-transfer.png`: provenance (who proposed it, when, based on what) sits above the card there. B puts the reasoning one screen back.
- `datadog-bits-ai-beside-investigation.png`: entity chips in the answer (`flight-db`) exist in the canvas too. B names "Mavericks_Solar_US" as plain text that links to nothing on the page.
- `linear-agent-edit-review-restore.png`: a one-line statement of what changed, with "Highlight changes" to see the diff in place. B's "Undo · Available until 11:14" is right, but the table itself never highlights what moved.

## Direction C: 6.0

**Surfaces & depth.** It has a KPI strip card, a table card and a Co-pilot hero card that is the only element with a soft shadow. The Co-pilot column has a grey tint (`#F8FAFC`), so there are three planes. It is the closest to Brightly's arrangement (KPI cards above a rounded table container). But the KPI strip is one long box with four numbers and a sparkline wedged in. Brightly uses four separate cards on a faint fill, each with a label, a big number and one delta line. C's version reads as a toolbar, not as cards.

**Type scale & hierarchy.** The KPI values are 17px mono, the same size as the page title, so there is no headline number. In the Co-pilot card, "-$2,045.29" is the largest figure on the page, set in red mono at about 20px. That's right in intent, but it is the only step up anywhere. There is no page title at Taskory/Mercury scale: `mercury-transactions-overview.png` sets "Transactions" at about 28px and its headline balance larger still, with cents superscripted and smaller.

**Colour.** This is the most disciplined table: it has almost no red, and only Profit carries the sign. The Co-pilot's 02 chart uses deep crimson bars below zero against grey bars above zero, which is heavy for the panel's size. The "Profit by hour" sparkline in the KPI strip is the default blue line with a blue fill. The wall explicitly lists Vercel's default blue area fill under "avoid".

**Density & breathing room.** The KPI strip, toolbar and table header are stacked with only about 8px between them, so the top 250px feel crowded. The Co-pilot column has a dead zone of about 150px between "24 other buyers…" and "Earlier today" on 01 and 04. The air isn't placed on purpose.

**Life.** It has the most life of the three: a KPI strip with a sparkline, a sparkline inside the hero card, an "Earlier today" activity log with actors and times (the right idea from `mercury-agent-activity-log.png`), and a "Budget lowered" chip on the table row. But each element is small and grey, so together they add up to busy, not alive. The table still has no identity cell, avatars or initials, and no in-row graphic. Brightly and Taskory both make the row itself carry the picture (the timeline, the progress bar).

**Co-pilot craft.** The "Needs you now" hero card, with name, amount, sparkline, one sentence and two buttons, is the most product-like answer in the three directions. Problems:
- The confirm on 03 is a form (current budget, then a new-budget input, then a callout, then two reassurance lines), not a ledger. `mercury-agent-approve-transfer.png` puts the effect in one compact card with a big amount.
- The "Earlier today" log is plain grey text with clock icons. Mercury's log is full sentences with the money in them and actor avatars plus a time on the right.
- `amplitude-agent-deep-dive.png`: no visible work state.
- `linear-agent-panel-beside-doc.png`: "Worked for 3 minutes" provenance is missing. C has "checked 10:14" in the header, which is close.

---

## The 5 biggest gaps shared by A, B and C

1. **No surface system: one cool flat plane with a navy rail.** All three (and v1) use the same `#F5F7FA` canvas and `#13202F` rail. The rail is the darkest, largest mass on the screen, and it carries nothing.
   *Wall:* `owner-taskory-teams-tasks.png` and `owner-taskory-teams-members.png`. The sidebar and shell are one warm grey plane, the work sits on an inset white sheet, and groups sit in tinted trays holding white cards. Depth comes from value steps, with no shadows and no dark chrome. `owner-brightly-attendance-table.png` is the same idea in pure neutral.

2. **No type hierarchy above 17px, and monospace everywhere.** There is no page title, no headline number and no section titles. Every figure, date and count is set in mono, so the page reads as a terminal, not as a product.
   *Wall:* `owner-taskory-teams-tasks.png` has a large light page title, underline tabs and a medium section title. `vercel-analytics-kpi-chart.png` has large proportional KPI values with small delta chips. `mercury-transactions-overview.png` sets its headline amount large, proportional, with cents de-emphasised.

3. **Rows have no visual anchor or in-row picture.** All 29 rows are a name plus 8 mono numbers. There is nothing for the eye to land on and no shape to scan.
   *Wall:* `owner-brightly-attendance-table.png` has a two-line identity cell with an avatar and a clock-in/out timeline drawn in the row. `owner-taskory-teams-tasks.png` has a micro progress bar and an outline chip per row. `vercel-analytics-ranked-panels.png` puts a value-sized bar behind each label.

4. **Colour is cool, default and alarm-red.** Brand blue is the primary, saturated red marks headline figures and chart bars, and the cool blue-grey neutrals carry no warmth. Nothing feels chosen.
   *Wall:* `owner-brightly-attendance-table.png` uses a near-black primary, soft tinted status pills with a dot, and orange on a single value only. `owner-taskory-teams-tasks.png` uses a warm off-white shell, one dark filled button and outline secondaries.

5. **The Co-pilot is text in a column, not a crafted object that belongs to the page.** Answers are stacked paragraphs and label rows. Money changes aren't presented as a ledger with provenance. The canvas doesn't react to what the Co-pilot names or changes, and there is no visible work state.
   *Wall:* `mercury-agent-approve-transfer.png` has a provenance line plus a ledger card with a big amount. `linear-agent-panel-beside-doc.png` keeps the agent on the same surface and puts its output in a summary card. `datadog-bits-ai-beside-investigation.png` uses entity chips shared with the canvas. `mercury-transactions-bulk-edit.png` shows the change on the canvas with a precise receipt toast. `amplitude-agent-deep-dive.png` shows its steps while it works.

No direction goes to the gates. All three come back for round 2.
