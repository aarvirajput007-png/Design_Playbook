# Elena: prototype and motion for Adunbox Reporting with a Co-pilot

Inputs: maya-brief.md (acceptance 3, 10, 11, 12), kai-research.md, noor-direction.md (motion tone, the "anatomy of a move" settle, the citation ring), arjun-flows.md (16 screens, flows (a)–(d), linked names, static list, notes to Elena), docs/studio-engine.md (Final design step 9 and the prototype gate), data/studio-lessons.json (L1–L6), `Prototype` / `ProtoLink` in src/studio/designs/types.ts, `prototypeCheck` and `MOTION_MS` in src/studio/fidelity.tsx, `wirePrototype` and `nameFor` in src/studio/toBoard.tsx, the smart-animate code in src/board/Player.tsx (around lines 600–760), and the v3 prototype in mcAiWebsite.v3.tsx.
Fair test: I did not open `adunbox-reporting-ai` or scratchpad images 307–313.

---

## 0. What our Player actually does, and the four decisions that follow from it

I read the Player rather than assume Figma. These facts drive every choice below.

| Player fact (src/board/Player.tsx) | Consequence for this design |
|---|---|
| Smart animate matches layers by their **full name path** from the frame (`Topbar/Tabs/Tab · Teams`). When a path occurs twice, **only the first one is matched** (`namePaths`, `if (!out.has(path))`). | Every duplicate path, even on a layer that doesn't change, is treated as "old-only + new-only": it fades out and fades back in, so it flickers on every smart link. |
| A matched layer whose box changes size is animated with **`scale()`**, not width/height. Children are nested DOM, so **they scale too**. | Any matched container that grows or shrinks stretches its text during the transition. The table-wrap going from 1304 to 960 would stretch every cell by 36% for 250ms. This is the "dancing" in L1. |
| `ownMove` subtracts a moving parent's **translation** from its child, but not the parent's **scale**. | A moving child inside a scaling parent travels twice (double travel and overshoot). |
| Old-only layers fade out over **0.6× the duration**, on top. New-only layers fade in over the **full** duration. | A swap in place (old text out, new text in at the same spot) dips. At about 30% of the way through both are faint, so you see a pale double image. Dissolve does not do this: the new screen fades in over an old screen that stays solid, so pixels that are the same in both never dim. |
| Layers without a `data-name` are named from their text (`nameFor`: `Row · <first 28 chars>`, text layers by their content). | When any text inside an unnamed container changes (29 → 7, a view name, 10:42 → 10:12), the container gets a new name and its **whole subtree stops matching**. That produces a ghost. |
| A matched leaf whose solid fill changes blends the colour. If either fill is missing (transparent), it **snaps** instead. | The citation tint only blends if rows carry an explicit `--surface` fill. |
| `easing: 'gentle'` maps to the GENTLE spring, which runs **600ms whatever `ms` says**. | `gentle` is effectively off the motion scale. I use `ease-out` everywhere. |
| A hover that navigates reverts **without a transition** when the pointer leaves the hotspot's original rectangle. | The ring fades in over 150ms and snaps off. That's acceptable for a 1px ring and I accept it. |

**Decision 1: smart animate only where the table is pixel-identical between the two screens.** That covers every link inside the Co-pilot panel (finding → working → answer, finding → confirm → applied → undone, blocked ↔ pending, the hover ring). Any link that changes table geometry (panel open/close, filter, drill, loading, empty) or swaps the view uses **dissolve**: nothing travels, nothing stretches, and unchanged pixels never dim. "The table never jumps" holds by construction.

**Decision 2: the panel opens by dissolve, not by slide.** Arjun and Noor asked for smart 250 with the table reflowing. In our Player that reflow is a `scale()` of the table viewport and footer, which stretches every mono figure. The panel fades in over the right-hand columns at 250ms and fades out at 200ms. The slide is proposal P2 (§5), and it only needs a Player change.

**Decision 3: the signature settle is visible in the prototype.** Arjun said not to animate the bridge on navigate, because its 40ms stagger is in-screen motion. The Board has no in-screen motion, so if we don't do this the owner never sees the signature in Play. On 03 Jules parks the bridge's **bar segments only** (shapes, no text). working → answer is a smart 400: the segments come out of the before bar to their places (the exploded view assembling), while the leaders and labels fade in. There is no stagger, because the Player can't do per-layer delay. The 40ms stagger stays a production spec. Noor arbitrates.

**Decision 4: one extra screen, `findings-cite` (02h).** The citation ring on hover needs a real screen, because ProtoLink has no change-to-variant. That makes 17 screens. It is offFlow because it's a hover state, and it is still leavable.

---

## 1. The `prototype` object (paste into the FinalDesign as is)

Screen ids are Arjun's, plus `findings-cite`. Every linked layer name must exist **once** on its screen. The gate checks this, and the Board wires the first match.

```ts
prototype: {
  start: 'report',
  flowName: 'Co-pilot at 10am: find, explain, act, save (flows a–d)',
  flows: [
    { start: 'blocked', name: 'View-only buyer: request approval (flow c, role-blocked)' },
    { start: 'loading', name: 'State: first load (Co-pilot reading)' },
    { start: 'error', name: 'State: Meta sync failed' },
    { start: 'empty', name: 'State: nothing losing in a saved view' },
  ],
  links: [
    // ---------- (a) open the Co-pilot → losing-spend findings for this level ----------
    {
      from: { screen: 'report', layer: 'Rail · Co-pilot' },
      action: 'navigate', to: 'findings',
      animation: { type: 'dissolve', ms: 250, easing: 'ease-out' },
      why: 'Fades: the 40px rail out; the panel in over the right-hand columns, which go under it; the table’s right edge moves from x1384 to x1040 under the fade. Still: topbar, tabs, toolbar, column header, rows 1–16, total and footer y, identical pixels that never dim. Dissolve, not smart: our Player resizes by scale(), which would stretch every cell 36% while the table narrows.',
    },
    {
      from: { screen: 'findings', layer: 'Button · Collapse Co-pilot' },
      action: 'navigate', to: 'report',
      animation: { type: 'dissolve', ms: 200, easing: 'ease-out' },
      why: 'Reverse of opening, a step faster: the panel fades and the columns it covered come back; the rail and its "3" fade in. Nothing above the table moves.',
    },
    {
      from: { screen: 'findings', layer: 'Co-pilot · Panel' },
      trigger: 'key', key: 'Escape',
      action: 'navigate', to: 'report',
      animation: { type: 'dissolve', ms: 200, easing: 'ease-out' },
      why: 'Escape closes the panel exactly like the collapse button, so the keyboard has the same way out.',
    },
    {
      from: { screen: 'findings', layer: 'Finding 02 · Head' },
      trigger: 'hover',
      action: 'navigate', to: 'findings-cite',
      animation: { type: 'smart', ms: 150, easing: 'ease-out' },
      why: 'The citation ring: hovering the finding’s $ figure and title fades a 1px --primary ring onto Rohan Verma’s Profit and Spend cells, and his row fill blends to --primary-50. Nothing moves. 150 is Noor’s hover speed; leaving reverts at once.',
    },
    {
      from: { screen: 'findings-cite', layer: 'Finding 02 · Head' },
      action: 'navigate', to: 'confirm',
      animation: { type: 'smart', ms: 250, easing: 'ease-out' },
      why: 'Clicking a finding opens its review, the same card as "Pause 4 ad sets" (review, not commit: Cancel is there). The head holds; the card body fades in below; finding 03 is pushed down; the ring stays on Rohan’s row.',
    },

    // ---------- (b) ask / explain why a row moved → drill to the driver ----------
    {
      from: { screen: 'findings', layer: 'Finding 01 · Explain' },
      action: 'navigate', to: 'working',
      animation: { type: 'smart', ms: 200, easing: 'ease-out' },
      why: 'Moves: findings 02 and 03 slide down to make room (translate only). Holds: finding 01’s head (ordinal, chip, $ figure, title) at y244, to the pixel. Fades: 01’s why and actions out; the question echo and the step list in. In the table, Sahil’s row blends to --primary-50 and his ring fades in.',
    },
    {
      from: { screen: 'findings', layer: "Chip · Starter · Why did Sahil's ROI drop" },
      action: 'navigate', to: 'working',
      animation: { type: 'smart', ms: 200, easing: 'ease-out' },
      why: 'The starter asks the same question as Explain, so it lands in the same thread with the same motion. The starter row holds; the chip itself does not travel.',
    },
    {
      from: { screen: 'working', layer: 'Steps · Explain 01' },
      action: 'navigate', to: 'answer',
      animation: { type: 'smart', ms: 400, easing: 'ease-out' },
      why: 'The signature settle. The bridge bars (parked on 03 as 1px shapes at the before bar’s end) come apart to their places, while the leaders, the mono labels and the answer text fade in. The step list fades out; the question echo holds; findings 02–03 move down to the peek. 400 is the top of the scale and Noor’s "finish within 400". A click stands in for "done" until there is a delay trigger (P1).',
    },
    {
      from: { screen: 'working', layer: 'Button · Stop' },
      action: 'navigate', to: 'findings',
      animation: { type: 'smart', ms: 200, easing: 'ease-out' },
      why: 'Stop puts finding 01 back as it was: the steps and echo fade, the why and actions fade back, findings 02–03 rise, and Sahil’s ring fades out. Same 200 as going in.',
    },
    {
      from: { screen: 'answer', layer: 'Driver · Catalyst_Health_US' },
      action: 'navigate', to: 'drill',
      animation: { type: 'dissolve', ms: 200, easing: 'ease-out' },
      why: 'A drill changes the table’s entities (29 buyers → 40 campaigns) and its row height (36 → 48), so nothing should travel: the new table, with Catalyst_Health_US ringed, fades in over the old one. The topbar, tabs bar, toolbar and Co-pilot frame are identical, so they stay solid; only the active tab, the chips and the rows change.',
    },
    {
      from: { screen: 'answer', layer: 'Button · Show in table' },
      action: 'navigate', to: 'drill',
      animation: { type: 'dissolve', ms: 200, easing: 'ease-out' },
      why: 'Same destination and the same motion as clicking the driver: Show in table is the answer’s one primary.',
    },
    {
      from: { screen: 'drill', layer: 'Chip · Drill path' },
      action: 'navigate', to: 'answer',
      animation: { type: 'dissolve', ms: 150, easing: 'ease-out' },
      why: 'The ✕ on the drill chip goes back to Media buyers with the answer kept. Faster than going in (150), because going back should feel immediate.',
    },
    {
      from: { screen: 'answer', layer: 'Button · Close answer' },
      action: 'navigate', to: 'findings',
      animation: { type: 'smart', ms: 250, easing: 'ease-out' },
      why: 'Finding 01 folds back in place: the answer, bridge and How I got this fade out; findings 02–03 rise from the peek to y392/540; the head never moves. Sahil’s ring fades out.',
    },
    {
      from: { screen: 'answer', layer: 'Co-pilot · Panel' },
      trigger: 'key', key: 'Escape',
      action: 'navigate', to: 'findings',
      animation: { type: 'smart', ms: 250, easing: 'ease-out' },
      why: 'Escape closes the answer, not the panel: one level at a time, the same fold as Close.',
    },

    // ---------- (c) propose → review impact → confirm → result + Undo ----------
    {
      from: { screen: 'findings', layer: 'Finding 02 · Pause 4 ad sets' },
      action: 'navigate', to: 'confirm',
      animation: { type: 'smart', ms: 250, easing: 'ease-out' },
      why: 'Growth in place (Noor T2): finding 02’s head holds at y392; its why and actions fade; the card frame, entities, impact and footer fade in below; finding 03 is pushed down out of view. In the table, Rohan’s row blends to --primary-50 and is ringed. The card is the one new bordered region, so the eye goes to it.',
    },
    {
      from: { screen: 'confirm', layer: 'Button · Cancel pause' },
      action: 'navigate', to: 'findings',
      animation: { type: 'smart', ms: 200, easing: 'ease-out' },
      why: 'Cancel folds the card back into the finding: the card fades out, the why and actions fade back, finding 03 rises. Nothing was sent to Meta.',
    },
    {
      from: { screen: 'confirm', layer: 'Card · Frame 02' },
      trigger: 'key', key: 'Escape',
      action: 'navigate', to: 'findings',
      animation: { type: 'smart', ms: 200, easing: 'ease-out' },
      why: 'Escape is Cancel on the confirm card, never Confirm.',
    },
    {
      from: { screen: 'confirm', layer: 'Button · Pause 4 ad sets' },
      action: 'navigate', to: 'applied',
      animation: { type: 'smart', ms: 200, easing: 'ease-out' },
      why: 'The card becomes its result in the same place. The 4 entity rows hold (same names and ids); only each row’s status word swaps (Active → Paused becomes ✓ Paused, ✕ Failed). The footer fades; Undo · 29:41 and the next step fade in; the frame eases to its new height. In the table, Rohan’s name chip "3 ad sets paused" fades in, and the toast fades in. Short (200), because Applying should feel instant.',
    },
    {
      from: { screen: 'applied', layer: 'Button · Undo pause' },
      action: 'navigate', to: 'undone',
      animation: { type: 'smart', ms: 200, easing: 'ease-out' },
      why: 'Undo folds the result back into finding 02, with its history line added (fades in); the name chip fades out; the toast message swaps to "Resumed 3 ad sets" inside the same fixed-width toast.',
    },
    {
      from: { screen: 'applied', layer: 'Toast · Undo' },
      action: 'navigate', to: 'undone',
      animation: { type: 'smart', ms: 200, easing: 'ease-out' },
      why: 'The toast’s Undo is the same action as the card’s, with the same motion.',
    },
    {
      from: { screen: 'undone', layer: 'Finding 02 · Pause 4 ad sets' },
      action: 'navigate', to: 'confirm',
      animation: { type: 'smart', ms: 250, easing: 'ease-out' },
      why: 'Pause is offered again and grows the same card in place; the history line fades out under it.',
    },
    {
      from: { screen: 'blocked', layer: 'Button · Request approval' },
      action: 'navigate', to: 'pending',
      animation: { type: 'smart', ms: 200, easing: 'ease-out' },
      why: 'The card collapses to one request line in place (frame eases shorter, entities fade); Rohan’s name chip "Pending approval" fades in.',
    },
    {
      from: { screen: 'blocked', layer: 'Button · Cancel pause' },
      action: 'navigate', to: 'findings',
      animation: { type: 'smart', ms: 200, easing: 'ease-out' },
      why: 'The same Cancel as on confirm: the card folds back into finding 02.',
    },
    {
      from: { screen: 'blocked', layer: 'Card · Frame 02' },
      trigger: 'key', key: 'Escape',
      action: 'navigate', to: 'findings',
      animation: { type: 'smart', ms: 200, easing: 'ease-out' },
      why: 'Escape is Cancel here too.',
    },
    {
      from: { screen: 'pending', layer: 'Button · Cancel request' },
      action: 'navigate', to: 'blocked',
      animation: { type: 'smart', ms: 200, easing: 'ease-out' },
      why: 'Withdrawing the request reopens the blocked card in place; the Pending chip fades out of the row.',
    },
    {
      from: { screen: 'pending', layer: 'Button · Back to findings' },
      action: 'navigate', to: 'findings',
      animation: { type: 'dissolve', ms: 200, easing: 'ease-out' },
      why: 'Dissolve, not smart, because 02 doesn’t carry the Pending chip (open issue I2); smart would make the chip vanish as if the request had been cancelled.',
    },

    // ---------- (d) apply a finding as a filter → save as a view ----------
    {
      from: { screen: 'findings', layer: 'Button · Filter table to losing spend' },
      action: 'navigate', to: 'filtered',
      animation: { type: 'dissolve', ms: 150, easing: 'ease-out' },
      why: 'A filter is a query: 29 rows become 7, the table hugs, two chips and Modified appear, and the tab count reads 7. The rows don’t slide; the new result fades in over the old in 150, as Linear and Airtable views swap. Smart would scale the table-wrap as it hugs and squash every row.',
    },
    {
      from: { screen: 'filtered', layer: 'Button · Undo filter' },
      action: 'navigate', to: 'findings',
      animation: { type: 'dissolve', ms: 150, easing: 'ease-out' },
      why: 'The exact reverse, at the same speed: undoing a filter is as cheap as applying it.',
    },
    {
      from: { screen: 'filtered', layer: 'Chip · Modified' },
      action: 'navigate', to: 'save-view',
      animation: { type: 'dissolve', ms: 150, easing: 'ease-out' },
      why: 'The view menu fades in under the switcher in place, as Figma’s own popovers appear (no drop, no scale). The page under it is identical and stays solid.',
    },
    {
      from: { screen: 'filtered', layer: 'Button · View switcher' },
      action: 'navigate', to: 'save-view',
      animation: { type: 'dissolve', ms: 150, easing: 'ease-out' },
      why: 'The switcher opens the same menu at "Save as new", with the same motion as the Modified chip.',
    },
    {
      from: { screen: 'save-view', layer: 'Button · Save view' },
      action: 'navigate', to: 'saved',
      animation: { type: 'dissolve', ms: 150, easing: 'ease-out' },
      why: 'The menu fades away, the switcher’s name crossfades to "Losing spend · buyers", Modified fades out and the toast fades in. Dissolve, because the switcher hugs its name and smart would scale it.',
    },
    {
      from: { screen: 'save-view', layer: 'Button · Cancel save' },
      action: 'navigate', to: 'filtered',
      animation: { type: 'dissolve', ms: 100, easing: 'ease-out' },
      why: 'Closing a menu is the quickest motion in the set (100): it should feel instant without a cut.',
    },
    {
      from: { screen: 'save-view', layer: 'Menu · Views' },
      trigger: 'key', key: 'Escape',
      action: 'navigate', to: 'filtered',
      animation: { type: 'dissolve', ms: 100, easing: 'ease-out' },
      why: 'Escape closes the menu and only the menu, like Cancel.',
    },
    {
      from: { screen: 'saved', layer: 'Finding 02 · Pause 4 ad sets' },
      action: 'navigate', to: 'confirm',
      animation: { type: 'dissolve', ms: 200, easing: 'ease-out' },
      why: 'Continues into (c) in one sitting. Dissolve, because 09 is drawn in Default view with 29 rows while 08 is the saved 7-row view (open issue I1); smart would fly 22 rows in.',
    },

    // ---------- states (playable flows, each with a way out) ----------
    {
      from: { screen: 'loading', layer: 'Steps · Reading' },
      action: 'navigate', to: 'findings',
      animation: { type: 'dissolve', ms: 250, easing: 'ease-out' },
      why: 'Skeleton → data: the real rows and the first findings fade in over the skeleton, which matches the column widths, so nothing shifts. A click stands in for "done" (P1: delay 1,500).',
    },
    {
      from: { screen: 'loading', layer: 'Button · Stop reading' },
      action: 'navigate', to: 'report',
      animation: { type: 'dissolve', ms: 200, easing: 'ease-out' },
      why: 'Stopping the read closes the Co-pilot to its rail; the panel fades as on Collapse.',
    },
    {
      from: { screen: 'error', layer: 'Button · Retry sync' },
      action: 'navigate', to: 'loading',
      animation: { type: 'dissolve', ms: 150, easing: 'ease-out' },
      why: 'Retry starts a read, so it goes to the reading state (Arjun had → report; a retry that skips straight to fresh data would be a lie). The warning freshness line crossfades to "Checking…".',
    },
    {
      from: { screen: 'error', layer: 'Co-pilot · Retry' },
      action: 'navigate', to: 'loading',
      animation: { type: 'dissolve', ms: 150, easing: 'ease-out' },
      why: 'The Co-pilot’s Retry on its failed step is the same retry as the freshness line’s.',
    },
    {
      from: { screen: 'empty', layer: 'Button · Clear filters' },
      action: 'navigate', to: 'findings',
      animation: { type: 'dissolve', ms: 200, easing: 'ease-out' },
      why: 'Clearing the filters brings back the 29 buyers and the findings. It goes to 02 (Arjun had → report) because clearing filters must not close the Co-pilot the buyer has open.',
    },
    {
      from: { screen: 'empty', layer: 'Co-pilot · Clear filters' },
      action: 'navigate', to: 'findings',
      animation: { type: 'dissolve', ms: 200, easing: 'ease-out' },
      why: '"2 findings outside this filter → Clear filters" in the panel goes to the same place with the same motion.',
    },
  ],
  static: [
    // chrome
    { layer: 'Button · Spend Alert', why: 'Existing capability, unchanged; shown on the components sheet.' },
    { layer: 'Button · Notifications', why: 'App chrome; outside this feature.' },
    { layer: 'Button · Theme', why: 'App chrome; light only is delivered (Noor’s v1.1 gap).' },
    { layer: 'Button · Account', why: 'App chrome; outside this feature.' },
    { layer: 'Button · View switcher', why: 'Wired on 06 (opens the menu at Save as new); on other screens it opens the same menu, which 07 shows.' },
    { layer: 'Chip · Modified', why: 'Wired on 06; on 05 drill it opens the same Save menu that (d) proves.' },
    // level tabs and freshness
    { layer: 'Tab · Teams', why: 'Level switch: an existing capability with no change in flow.' },
    { layer: 'Tab · Media buyers', why: 'The active level on most screens; elsewhere a level switch with no change in flow.' },
    { layer: 'Tab · Category', why: 'Level switch, as above.' },
    { layer: 'Tab · Ad accounts', why: 'Level switch, as above.' },
    { layer: 'Tab · Campaigns', why: 'Active on 05 (drill scope); elsewhere a level switch.' },
    { layer: 'Tab · Ad sets', why: 'Level switch, as above.' },
    { layer: 'Tab · Ads', why: 'Level switch, as above.' },
    { layer: 'Button · Refresh', why: 'Refresh is proven by the error → Retry → loading path.' },
    // toolbar
    { layer: 'Input · Search', why: 'Existing capability, unchanged.' },
    { layer: 'Button · Filters', why: 'The Filters popover is unchanged capability, shown on the components sheet.' },
    { layer: 'Chip · Filter · Spend > $0', why: 'Removing a filter chip is ordinary filtering; Undo filter proves the Co-pilot’s chips come off.' },
    { layer: 'Chip · Filter · Team ≠ Internal', why: 'As above.' },
    { layer: 'Chip · Filter · Profit < $0', why: 'As above.' },
    { layer: 'Chip · Filter · vs Oct 19–25', why: 'Removing Compare on 05 is the date popover’s job; the drill chip is the wired way back.' },
    { layer: 'Chip · More filters', why: 'Opens the Filters popover (components sheet).' },
    { layer: 'Chip · Benchmarks', why: 'Opens the benchmarks list; existing capability.' },
    { layer: 'Button · Date range', why: 'The date and Compare popover is unchanged capability (components sheet).' },
    { layer: 'Button · Columns', why: 'The Columns popover is unchanged capability (components sheet).' },
    { layer: 'Button · More', why: 'Show $0 spend and Export; existing capability.' },
    // table
    { layer: 'Checkbox · Select all', why: 'Selection bar is a footer-slot variant on the components sheet.' },
    { layer: 'Header · Name', why: 'Sorting is an existing capability.' },
    { layer: 'Header · Profit', why: 'Sorting, as above.' },
    { layer: 'Header · Spend', why: 'Sorting, as above.' },
    { layer: 'Header · Revenue', why: 'Sorting, as above.' },
    { layer: 'Header · ROI', why: 'Sorting, as above.' },
    { layer: 'Header · Conv.', why: 'Sorting, as above.' },
    { layer: 'Header · EPC', why: 'Sorting, as above.' },
    { layer: 'Header · CR', why: 'Sorting, as above.' },
    { layer: 'Header · Visits', why: 'Sorting, as above.' },
    { layer: 'Header · LP CTR', why: 'Sorting, as above.' },
    { layer: 'Header · Impr.', why: 'Sorting, as above.' },
    { layer: 'Header · Clicks', why: 'Sorting, as above.' },
    { layer: 'Header · CPC', why: 'Sorting, as above.' },
    { layer: 'Header · Spend w/ tax', why: 'Sorting, as above.' },
    { layer: 'Name · Drill', why: 'Row drill by name is proven by the driver → drill path (b).' },
    { layer: 'Row action · Explain', why: 'Asks the same question as Finding 01 · Explain, which (b) proves.' },
    { layer: 'Row action · Geo', why: 'Existing capability (the old globe icon), unchanged.' },
    { layer: 'Row action · History', why: 'Opens the row timeline in the panel, which reuses the answer component.' },
    { layer: 'Select · Page size', why: 'Pagination is existing capability.' },
    { layer: 'Button · Previous page', why: 'Pagination, as above.' },
    { layer: 'Button · Next page', why: 'Pagination, as above.' },
    // Co-pilot panel
    { layer: 'Button · Collapse Co-pilot', why: 'Wired on 02; from later states the rail state after an action isn’t drawn (01 is the 10am state), so collapsing there would appear to undo the result.' },
    { layer: 'Finding 01 · Explain', why: 'Wired on 02; on other states it starts the same explain thread (b).' },
    { layer: 'Finding 01 · Show rows', why: 'Selects the finding’s rows; the citation ring (02h) and drill prove grounding.' },
    { layer: 'Finding 02 · Explain', why: 'Same explain thread as finding 01; one explain path is enough.' },
    { layer: 'Finding 02 · Show rows', why: 'As Finding 01 · Show rows.' },
    { layer: 'Finding 02 · Pause 4 ad sets', why: 'Wired on 02, 08 and 11; on 06 filtered it opens the same card as 09.' },
    { layer: 'Finding 03 · Explain', why: 'Same explain thread; one explain path is enough.' },
    { layer: 'Finding 03 · Show rows', why: 'As Finding 01 · Show rows.' },
    { layer: 'Button · Show more findings', why: 'Reveals findings 04–05 in the same list (growth case).' },
    { layer: 'Button · Filter table to losing spend', why: 'Wired on 02; repeated in the summary strip on other states.' },
    { layer: "Chip · Starter · Why did Sahil's ROI drop", why: 'Wired on 02; on other states it asks the same question.' },
    { layer: "Chip · Starter · Who's over CPC benchmark", why: 'Opens a new question; the explain path (b) proves the question path.' },
    { layer: 'Chip · Starter · Compare with last week', why: 'As above; Compare itself is shown on 05.' },
    { layer: 'Input · Ask', why: 'The composer is shown empty; typed questions land in the same working → answer thread.' },
    { layer: 'Button · Send', why: 'Needs typed text; the result is the same working → answer thread.' },
    { layer: 'Toggle · How I got this', why: 'Open on 04 and folded on 05: both states are drawn; toggling is in-screen.' },
    { layer: 'Driver · CPC', why: 'CPC is a scrolled-off column with the panel open; its ring is a production behaviour (scroll into view), not prototyped.' },
    { layer: 'Driver · CR', why: 'As Driver · CPC.' },
    { layer: 'Driver · Catalyst_Health_US', why: 'Wired on 04; on 05 the driver is already the ringed row.' },
    { layer: 'Button · Show in table', why: 'Wired on 04; on 05 the table already shows it.' },
    { layer: 'Button · Close answer', why: 'Wired on 04; on 05 the drill chip is the way back.' },
    { layer: 'Button · Save as view', why: 'Same save path as (d), which proves it.' },
    { layer: 'Chip · Follow-up 1', why: 'Opens a new question; (b) proves the question path.' },
    { layer: 'Chip · Follow-up 2', why: 'As above.' },
    { layer: 'Chip · Next · Find similar losers in Mavericks', why: 'Opens a new question; the explain path (b) proves the question path.' },
    { layer: 'Link · Ads Manager', why: 'Opens Meta Ads Manager in a new tab; outside the prototype.' },
    { layer: 'Link · Reconnect', why: 'Opens Meta’s reconnect flow; outside the prototype.' },
    { layer: 'Button · Show $0 spend', why: 'Toggles hidden $0 rows, an existing capability.' },
    { layer: 'Switch · Notify me', why: 'A preference on the pending request; nothing to navigate to.' },
    // view menu (07)
    { layer: 'Input · Search views', why: 'Search in the view menu; the same component with 3 or 30 views (components sheet).' },
    { layer: 'Input · View name', why: 'Prefilled "Losing spend · buyers"; Save view is the wired action.' },
    { layer: 'Segmented · Personal / Shared', why: 'Personal is preselected; sharing is a property of the same save.' },
    { layer: 'Menu · View · Default view', why: 'Switching views is an existing capability (one menu, components sheet).' },
    { layer: 'Button · Manage views', why: 'Existing capability; outside this flow.' },
  ],
  offFlow: [
    { screen: 'findings-cite', why: 'The hover state of 02 (citation ring on Rohan Verma’s cells). It is reached by hovering Finding 02 · Head and is left by moving off it (instant revert) or by clicking the head (→ confirm). Its other controls can’t be reached without leaving the hover, so they aren’t steps.' },
  ],
  by: 'elena',
},
```

**Gate walk-through (by hand, before Jules runs it):**
- Reachable from `report`: findings, findings-cite, working, answer, drill, confirm, applied, undone, filtered, save-view, saved. From `blocked`: pending. `loading`, `error` and `empty` are flow starts. That is all 17 screens.
- Every reached non-start screen has a link out: findings (4), findings-cite (1), working (2), answer (4), drill (1), confirm (3), applied (2), undone (1), filtered (4), save-view (3), saved (1), pending (2).
- Every duration is in {100, 150, 200, 250, 400}, and every easing is `ease-out`.
- Dead clickables: the static list is by **name**, so Jules must use these exact names. Any extra clickable he draws gets a static entry with its why, sent to me for review. Left-nav rail items: Jules adds `Nav · <item>` entries with "App navigation; outside this feature."

---

## 2. Motion spec per transition

There are six transition families. "Holds" means pixel-identical in both screens, which the Player skips, so it cannot move.

### T1 · Panel open/close: dissolve 250 in, 200 out, ease-out (01 ↔ 02; 14 → 01)
- **Holds:** topbar, level tabs and freshness, toolbar, table top y156, group header, column header (y180–212), rows 1–16 at their y, pinned columns and Profit to ROI, total y808, footer y844, composer y848.
- **Fades:** the rail (40px, badge "3") out; the panel (x1056–1440) in. Under the fade, the columns past x1040 (Conv. … Impr.) are covered, and the table's right border/radius goes from x1384 to x1040. The footer pager moves from right-aligned at 1384 to right-aligned at 1040. Under a dissolve this reads as a crossfade, not as travel.
- **Never:** any vertical change. Measured through continuity, not by eye.

### T2 · Finding grows or folds in place: smart 200/250, and the settle at 400 (02 ↔ 03 ↔ 04, 02 ↔ 09, 11 → 09, 02h → 09, 12 → 02)
- **Holds:** the finding's head (Row A: ordinal, type chip, $ at stake right-aligned at x1424; Row B: title) at y244 (01) or y392 (02), and all of the table except the cited row.
- **Moves (translate only):** the findings below. For 03/04, findings 02/03 go down to the peek (row A at 726). For 09, finding 03 goes below the body clip. They come back up on fold.
- **Fades out (0.6× duration):** the finding's Row C (why) and Row D (actions).
- **Fades in:** question echo (03, then **held** into 04, because it has the same name on both), step list (03), answer text, How I got this, actions, follow-ups (04), card frame, entities, impact, undo terms and footer (09).
- **Signature (03 → 04, 400):** `Bridge · Segment · CPC / CR / Catalyst_Health_US` are 1px-wide shapes on 03, opacity 0, parked at the before bar's right end inside `Bridge 01`. On 04 they are at full width in place. The Player translates and scales each one out of the before bar, which is the exploded view assembling. `Bridge · Before` and `Bridge · After` are new-only, as are the leaders and labels, so they fade in over 400. The 20px headline delta fades in. Nothing loops. It plays once per answer.
- **Table:** the cited row's fill blends `--surface` → `--primary-50` (rows must have an explicit fill). The `Ring · <entity>` leaf fades in. Rohan's row on 09, Sahil's on 03/04.

### T3 · Card changes state in place: smart 200 (09 → 10 → 11, 12 ↔ 13)
- **Holds:** finding 02's head; the 4 entity rows' name and mono id (`Entity · <ad set id>` keeps its name across 09/10/12).
- **Swaps in place:** only each entity row's status text (`Active → Paused` → `✓ Paused` / `✕ Failed · reason`). These are small, inside a held row, and crossfade at 200.
- **Leaf resize:** `Card · Frame 02` eases to its new height. It is a leaf rect, so only its 1px border and r12 stretch for 200ms. That's acceptable, and nothing inside it is scaled.
- **Fades:** the footer (Cancel · Pause 4 ad sets) out; `Undo · 29:41` and the next chip in (10). On 11 the card fades out, the history line fades in and Row C/D fade back.
- **Table:** `Chip · Row status · Rohan Verma` fades in (10, 13) and out (11). The name text must not change width when the chip appears (fixed width, §4 R1).
- **Toast:** `Toast` is a fixed-width box (360) bottom-left of the table at x96, y≥832, matched across 10/11. Its message text layers are named per message (`Toast · Text · Paused 3 of 4`, `Toast · Text · Resumed 3`), so only the words crossfade and the box never scales. On 09 → 10 the toast is new-only, so it fades in. **The 8px rise is production only:** it would need a parked toast on 09.

### T4 · The table's query changes: dissolve 150/200 (02 ↔ 06, 04 ↔ 05, 08 → 09, 13 → 02, 14 → 02, 16 → 02, 15 → 14)
- **Holds solid:** everything identical (chrome, panel frame, header rows).
- **Crossfades:** rows, tab counts, chips, the view name, Modified, freshness, toasts. Nothing travels, so a 29 → 7 filter or a 36 → 48 drill can't fly rows across the table.

### T5 · View menu: dissolve 150 in, 100 out (06 ↔ 07, 07 → 08)
The popover fades in place, as Figma's own menus do (Figma UI muscle memory). No drop, no scale, no parked copy on 06.

### T6 · Citation ring on hover: smart 150 (02 → 02h), instant revert
- **Holds:** everything.
- **Blends:** `Finding 02 · Head` fill `--surface` → `--sunken`; `Row · Rohan Verma` fill `--surface` → `--primary-50`.
- **Fades in:** `Ring · Rohan Verma · Profit`, `Ring · Rohan Verma · Spend` (1px `--primary` inset leaves).

### Smart-animate pairs Jules keeps identical (name **and** parent chain) on every screen of a smart link

| Region | Path (each segment is a `data-name`) |
|---|---|
| Panel shell | `Co-pilot · Panel` › `Co-pilot · Header`, `Co-pilot · Summary`, `Co-pilot · Body`, `Co-pilot · Starters`, `Co-pilot · Composer` |
| Findings (flat in `Co-pilot · Body`, see R1) | `Finding 0N · Head`, `Finding 0N · Why`, `Finding 0N · Actions`, `Divider · 0N` (N = 1, 2, 3) |
| Explain thread (03/04) | `Answer 01 · Question` (03 = 04, held), `Steps · Explain 01` (03 only), `Answer 01 · Text`, `Bridge 01` › `Bridge · Segment · CPC` / `· CR` / `· Catalyst_Health_US` (03 parked = 04 placed), `Answer 01 · How I got this`, `Answer 01 · Actions`, `Answer 01 · Follow-ups` |
| Confirm card (09/10/12/13) | `Card · Frame 02` (leaf), `Card · Title 02`, `Entity · <id>` ×4 (each holds `Entity · Name`, `Entity · Id`, and a status text named per state), `Card · Impact`, `Card · Terms`, `Card · Footer` (09/12), `Card · Result` (10), `Card · Request` (13) |
| Table rows | `Table` › `Table · Viewport` › `Row · <entity name>` › `Cell · <column>`; `Ring · <entity> · <column>` as a sibling leaf in the row; `Chip · Row status · <entity>` inside `Cell · Name`; `Marker · 0N` inside `Cell · Marker` |
| Toast | `Toast` (fixed 360) › `Toast · Text · <message>`, `Toast · Undo` |

---

## 3. Microinteraction states

| State | Draw as | Wired? | Spec |
|---|---|---|---|
| **Hover on a Co-pilot figure → citation ring** | **Real screen `findings-cite` (02h)**: 02 plus the finding head `--sunken`, Rohan's row `--primary-50`, and two `Ring ·` leaves on Profit and Spend. | Yes: hover → smart 150, instant revert; click head → 09. | Pin `motion-signal` on 02h as well as 04. Continuity: the same page, so it must pass with 02 to the pixel. |
| Citation on a bridge driver (04) | **Component variant** of the driver label (rest / hover: underline + `--primary-ink`) and of the metric cell (rest / cited / cited-hover). | No (its cells are scrolled off with the panel open). | Production: hover rings the cell and scrolls it into view (smooth, 250). |
| **Confirm pressed** | **Component variants** of the primary button: Rest / Hover (`--primary-hover`) / Pressed (`--primary-ink` fill) / **Applying** ("Pausing 4 ad sets…" + 16px spinner, **width locked to Rest**, so no resize) / Disabled. | No: ProtoLink has no press or change-to. With P1 it becomes a real screen `applying` (09b). | Production: Pressed on pointer-down, Applying within 100ms, then the result. |
| **Undo countdown** | Static on 10: `Undo · 29:41`, mono 12, **fixed 5-character slot**, so ticking digits never shift the line. **Component variants:** Fresh (29:41) / Last minute (00:59, still neutral, no red) / Expired ("Undo expired · Resume 3 ad sets…", which opens a new confirm). | No: ticking can't be prototyped (it would need 1-second delays). | Production: ticks each second, tabular mono; on expiry it crossfades 150 to Expired. |
| Finding head hover (any finding) | Component variant: `--sunken` fill. | Only finding 02 (via 02h). | 150 ease-out. |
| Row hover, row actions | Component variant (`--sunken`, ghost actions visible). | No (static). | 150. |
| Toast enter/exit | One toast component, fixed 360. | Fade only in the prototype. | Production: rise 8px + fade 150 in, fade 150 out; auto-dismiss 6s; while an Undo is in it, it stays until the undo expires or the toast is dismissed. |

**Prototype-only** (exists as a transition, not as a drawn state): the parked bridge segments on 03 (the settle), the panel fades, and the hover revert.
**Production-only** (spec'd, not playable in our Player): the 40ms bridge stagger, the countdown ticking, the 8px toast rise, scrolling a cited off-screen column into view, Pressed/Applying, and the `prefers-reduced-motion` instant swap.

---

## 4. Risks for smart animate in our Player, and how Jules avoids them

| # | Risk | Where it would hit us | Jules does this |
|---|---|---|---|
| R1 | **Scale, not resize**: a matched container that changes size stretches its text. | Finding wrapper (148 → 482 / 340), confirm card (340 → result), toast (hug), the view switcher (hug), tab counts, a name cell gaining a chip. | **Grow by siblings, never by resizing a named parent.** Finding wrappers are `display: contents` (toBoard walks their children into `Co-pilot · Body`, so no box exists to scale). The card border is a **leaf** `Card · Frame 02` absolutely positioned behind its content. Toast fixed 360. Persistent text with changing neighbours gets a fixed width (`Cell · Name` text max-width fixed, not hug). Every link that changes table size is a dissolve (§1). |
| R2 | **Double travel**: `ownMove` cancels a moving parent's translation but not its scale, so a child inside a scaling parent overshoots. | The footer pager inside a narrowing footer; findings 02/03 inside a growing wrapper. | Same as R1: no scaling parent has moving children. `Co-pilot · Body` (y212–804) and `Table · Viewport` keep the same box on every smart pair. |
| R3 | **Duplicate name paths**: only the first is matched, and the rest fade out and in. That flickers on layers that **didn't change**. | Rows (`Row`), cells (`Cell`), dividers, step items, entity rows, chips, the 15 headers. mc-ai v3 shipped with 72 duplicate paths (`Chips · Follow-ups/Chip ×3`, `Points/Point ×3`), measured with the script below. | Unique names on everything inside a smart-linked screen: `Row · Sahil Kumar`, `Cell · Profit`, `Divider · 02`, `Step · 1 · Read 40 campaigns`, `Entity · <id>`, `Header · CPC`. Linked names stay unique per screen (gate). Target: **0 duplicate paths on all 17 frames.** |
| R4 | **Auto-names from text**: unnamed containers are named `Row · <first 28 chars>`, so when the text inside changes the whole subtree unmatches and ghosts. | Tab row (29 → 7), freshness (10:42 → 10:12), summary strip (`5 findings · −$586/hr…` → `Applied to table · Undo`), switcher, Undo countdown. | A `data-name` on **every container** on the path to anything that changes, and the same name in every state. Only leaf text may change content, and then only inside a fixed-width box. |
| R5 | **Swap-in-place dip**: old-only fades at 0.6×, new-only fades at 1×, so at about 30% both are pale (a double image). | Any large in-place swap under smart. | Big swaps use dissolve (T1, T4, T5). Under smart, swaps are limited to short words in a held row (entity status, toast message). |
| R6 | **Parked layers** catching pointers or failing gates. | Bridge segments parked on 03. | Shapes only, no text. `aria-hidden`, `pointer-events: none`, opacity 0 (the Player's `pointAt` already lets opacity-0 through). Add a continuity waiver like v3's `Dialog · Sources`: "Bridge segments parked at opacity 0 on 03 so 03 → 04 plays the settle; invisible on 03." |
| R7 | **Fill snap instead of blend**: a transparent → solid fill can't blend. | Cited row tint, finding hover. | Rows and finding heads carry an explicit `--surface` fill in every state. |
| R8 | **`gentle` easing** is a 600ms spring whatever `ms` says. | Any link. | `ease-out` only. |
| R9 | **Frame fill or size differs**: a full-frame fill crossfade, or scroll offsets restored per screen. | All 17 frames. | Every frame is exactly 1440×900 with the same `--bg` fill and no page scroll. The drill's scrolled table is baked into positions. |
| R10 | **Escape with no link** leaves Play in windowed mode. | Screens without an Escape link. | Expected. Only 02, 04, 07, 09 and 12 own Escape. Testers should know. |

**Duplicate-path check** (Jules runs it on the exported Board, after "Open in Board"; it should print `NO DUPLICATE PATHS`):

```js
// node dupaths.mjs data/boards/studio-adunbox-reporting-copilot.json Studio
import fs from 'node:fs';
const [file, pageMatch = 'Studio'] = process.argv.slice(2);
const b = JSON.parse(fs.readFileSync(file, 'utf8')); const doc = b.doc ?? b; const nodes = doc.nodes; let total = 0;
for (const pg of doc.pages.filter((p) => p.name.includes(pageMatch))) for (const fid of pg.children) {
  const seen = new Map();
  const walk = (id, pre) => { for (const c of nodes[id]?.children ?? []) { const n = nodes[c]; if (!n) continue; const p = pre ? `${pre}/${n.name}` : n.name; seen.set(p, (seen.get(p) ?? 0) + 1); walk(c, p); } };
  walk(fid, '');
  const d = [...seen].filter(([, k]) => k > 1);
  if (d.length) { total += d.length; console.log(`${nodes[fid].name}: ${d.length}, e.g. ${d.slice(0, 4).map(([p, k]) => `${p.split('/').slice(-2).join('/')} ×${k}`).join(' | ')}`); }
}
console.log(total ? `DUPLICATE PATHS: ${total}` : 'NO DUPLICATE PATHS');
```

---

## 5. Proposals (no engine code changed) and open issues

**P1 · After-delay trigger.** Add `trigger: 'delay'` with `delayMs` to `ProtoLink`. `wirePrototype` maps it to `{ type: 'AFTER_TIMEOUT', timeout }`; the Player already runs AFTER_TIMEOUT (Player.tsx, the after-delay effect). `prototypeCheck` already counts any link with a `to` as a way out. Uses: working → answer after 1,200ms; a new `applying` screen (09b, primary in its Applying variant) → applied after 1,200ms; loading → findings after 1,500ms. Without P1, the "AI is working" moments are clicks on the step list, which a tester has to be told about. **I recommend P1:** working → answer is the one moment where the Co-pilot proves it is reading the data.

**P2 · Smart animate should resize, not scale, containers with children** (animate width/height or a clip inset, and let children lay out). This would make the panel open a true smart 250: the panel slides 384px out of the rail, and the table's right edge and pager travel 344px while every cell stays crisp. That is what Arjun and Noor drew. Until then, T1 is a dissolve.

**P3 · Duplicate-path check in the prototype gate** (the script above, as a 5th section "Prototype: every layer matches once"). The v3 numbers show it isn't caught today.

**Open issues for Arjun (flows), not mine to decide:**
- **I1 · 08 → 09 changes the view.** Saved shows "Losing spend · buyers" with 7 rows, and 09 is drawn in Default view with 29 rows. Wired as a dissolve so nothing flies. Fix options: (a) the continuous path returns to Default view before (c); or (b) draw 09–11 in the saved view (Rohan is one of the 7). Recommend (a): it's one link (`Button · View switcher` on 08 → a Default view menu state), and (c) stays one set of screens.
- **I2 · 13 → 02 loses the "Pending approval" chip.** 02 is the pre-request state. Wired as a dissolve. Fix: a findings state for the view-only buyer with the chip, or route Back to findings to 12 → Cancel.
- **Deviations from arjun-flows.md:** error Retry → **loading** (not report); empty Clear filters → **findings** (not report); loading gains `Steps · Reading` → findings; states 14–16 are **flow starts** (playable, and gated for dead clickables) instead of offFlow; new hover screen 02h.
