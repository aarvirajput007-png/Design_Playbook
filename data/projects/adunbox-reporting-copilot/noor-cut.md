# Noor: the cut, round 2 (4 screens)

This page lists what to remove. It does not set a direction. Rule L7: calm before complete. Each screen has one thing that speaks, and everything else stays quiet until someone asks for it. Calm does not mean flat. Depth and detail go into the one thing that speaks, not into extra things.

Clutter I measured in round 1: v1 ran red/green with ▲▼ on all 29 rows, used mono across the chrome ("Data as of", date, tab counts, findings header), showed rank badges 01/02/03 in rows, put "Losing"/"Check" chips with numbers 01/02 on every finding, gave each finding 2–3 buttons, and let suggestion chips clip at the panel edge. Its answer stacked headline, big delta, bar, 3 driver deltas, driver row, open "How I got this" and 3 actions. Its confirm showed 4 Meta IDs with status dots. Its applied screen had Undo twice (card and toast) plus a "Next" button and a "3 paused" chip. In the directions: A and C each add a chart or KPI strip above or beside the findings, and B and C put a comparison table plus a chart in the answer.

## Global cuts (no screen shows these by default)
- Deltas, arrows or second figures inside table cells. One figure per cell.
- Red/green on rows that are fine. Colour goes only on the rows the Co-pilot names, and only on Profit.
- Rank badges, row icons (globe, history, trend glyph) and in-row status chips. Show them on hover or selection.
- Counts on level tabs (8 / 29 / 412…). Column group headers (P&L / Tracker). Active-filter chips in the toolbar: the toolbar shows a "Filters · 2" label, and the chips open on click.
- Benchmarks hit, "Data as of" and the refresh stamp in the header. Move them to the ⋯ menu or the table footer, in quiet text.
- Mono anywhere except table figures.
- Suggestion chips and starter prompts. The composer stays as a single quiet field.
- Finding numbers (01, 02), type chips ("Losing") and a findings-count header.
- Charts and sparklines, and KPI strips above the table.
- "How I got this", formulas, Meta IDs and source lines. The claim itself is the link that highlights the cited rows (AC 12). Method sits behind one click.
- Toasts that repeat what the panel already says.

## Per-screen cut

| | 1 · Needs attention | 2 · Why | 3 · Confirm before Meta | 4 · Applied, with undo |
|---|---|---|---|---|
| **One job** | Tell the buyer which loss to deal with first. | Explain in one sentence what drove that loss. | Let the buyer approve one exact spend change, knowing its cost. | Show that the change landed and can be reversed. |
| **Speaks** | The top finding: one sentence with the $/hr at stake, and its row in the table marked to match. | The driver sentence, with the one number that proves it. | Before → after (e.g. $1,500 → $900/day) and the confirm button. | "Budget lowered to $900/day" and Undo. |
| **Present, quiet** | Findings 2–3 as one line each (name + $/hr), no body text. The table and toolbar at rest. | The cited cells highlighted in the table (one tint, no boxes). One primary action ("Review budget change"). A "How I got this" link. | The entity name and account in grey. "Nothing changes on Meta until you confirm · undo 30 min" as one line. Cancel. | The saving ($/hr) in grey. A one-word "Edited" mark on the row, shown on hover. The remaining findings, collapsed. |
| **Cut / behind a click** | Body text and buttons on findings 2+. Charts. Count header. "Show 2 more" (put it at the end of the list as a text link only). Composer prompts. | Big delta numerals. Bar or line chart. Driver mini-table (CPC/CR/EPC). Second campaign line. Formula. Save as view. Follow-up chips. Other findings below the answer. | Entity list with IDs and status dots. Spend-so-far and spend-left boxes. Big "Saves" figure (move it into the button's sentence or under before → after). Edit link. Other findings. | Per-entity result list (show "1 failed · see why" only when one fails). Timeline (proposed/confirmed/applied). "Next" or "Find similar". Toast. Countdown digits (write "until 11:06"). |

## Budget per screen (Jules counts these. Over budget means it doesn't ship.)

| | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| Colours carrying meaning (besides the one accent) | 2 (loss red, check amber) | 1 (red) | 1 (red) | 1 (green tick) |
| Emphasised elements in viewport (colour, weight ≥600, size ≥18px, filled button) | 4 | 4 | 3 | 3 |
| Words in Co-pilot before its first action | 25 | 35 | 20 | 12 |
| Buttons visible in Co-pilot (filled + outline) | 2 | 2 | 2 | 1 |
| Coloured rows in table | ≤ 3 | ≤ 2 (cited) | 1 | 1 |

The page chrome (header, tabs, toolbar) does not count toward these budgets. It must not change between screens 1–4 (L1).

## Deferred: do not cram these into the 4 screens
- **AC 3(d) Apply as filter / saved view** goes on a later screen. On screen 2 it is at most a text link.
- **AC 5 Saved views** (3 and 30 views, manage menu) goes in its own view-menu screens. Here it is one "Default view" control.
- **AC 6 Full date and timezone** is one click away. The toolbar shows the short form.
- **AC 7 at 8, 300 and empty / loading / error** goes on state screens. These 4 are tested at 29 rows only, but the row counts still hold (≥ 15 rows closed, ≥ 12 open).
- **AC 9 Compact number option** is a later setting. US grouping and −$ apply now.
- **AC 11 View-only and approval states** go on a later screen. The confirm flow here is for a buyer with rights.
- **AC 13 Growth paths** (more findings, longer names, more columns) go on component sheets.
- **AC 4 Nothing removed** is a full audit on the complete set. Here, items only need to be reachable, not visible.
- **In scope now:** AC 1, 2, 3(a–c), 8, 10, 12 (as click-to-highlight), 14.
