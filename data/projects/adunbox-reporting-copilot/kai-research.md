# Kai: research for Adunbox Reporting with a Co-pilot

Project: `data/projects/adunbox-reporting-copilot.json`. Fair-test rule followed: I did not open the `adunbox-reporting-ai` Taste refs or scratchpad images 307–313.

Method: I read all 7 current screens (`public/studio/adunbox-reporting/before-1..7.png`), Form's Iris taxonomy and studies, `data/library.json` and `data/trend-talks.json`, and ran 15 web searches and fetches. Each finding is labelled **Proven** (a primary or official source I opened), **Secondary** (press or a practitioner blog I opened) or **Assumption** (my inference, not sourced).

---

## 1. What the current screen does (measured from before-1..7)

| Area | What is there | Problem seen |
|---|---|---|
| Header row | Title "Reporting - Facebook Report", 3 starred saved reports ("MY Late…", "Our Cam", "Our Adset") + overflow, star button, Spend Alert, bell, theme, avatar | Saved-report names are cut to 6–8 characters, so you can't tell them apart. Starred reports and presets sit in two separate rows. |
| Preset row | Filter presets "Default…", "Paus…", "Pause St…", "Mid Day…", "Clone…", "Profit…", "+2…", "…" ; Benchmarks hit (0); search (shows as "S."); date range "Oct 26, 2026 0 Hrs → Nov 01, 2026 24 Hrs"; "…" Actions | Every preset name is truncated. The search field is ~100px wide. The date range is clipped ("24 Hrs" runs into the icon). There are 3 kinds of "saved thing" (starred reports, presets, column templates) with no shared model. |
| Level tabs | Teams · Media Buyers · Category · Ad Accounts · Campaigns · Ad Sets · Ads, with Filters, Columns, Refresh and collapse on the right | Works, but it reads as tabs, not as a drill-down hierarchy. Nothing shows the drill path (e.g. Team › Buyer). |
| Table | Name column with trend glyph (green/red), checkbox, globe badge, history icon. 15+ metric columns: Spend, Impressions, Clicks, Conversions, Revenue, ROI, Visits, EPC, CPC, Profit, LP CTR, CR, Spend with Tax… Totals row; pagination at 20/page | Horizontal scroll hides ROI and Profit off-screen (before-2 vs before-7). The only row status is a 3px red or green edge glyph. Money uses Indian lakh grouping with a $ sign ("$1,96,843.39"). Negative money is written "$-2,045.29". |
| Data anomalies visible | Aditya Rawat EPC **$7,350.00** while every other buyer is $1–6; CR **3,000.00**; Management ROI −99.8% on $6.5k spend; three teams at −100% ROI with $0 revenue | These are exactly what a co-pilot should catch (tracking break vs. real loss). The current UI shows them as plain red numbers. |
| Filters (before-3) | Popover: "Where [field] [op] [value]", Add Filter, Clear All, Apply/Cancel | It's a rule builder with no chips, so after Apply you can't see which filters are active. |
| Date (before-4) | Preset rail (Today … Last Year, incl. Last 1/2/5 hours), 2-month calendar, hour selects, timezone (UTC-04:00), Apply/Cancel | The structure is sound (it matches the library's "Range with presets"). The hour granularity matters for media buyers. Keep it. |
| Columns (before-5) | Full-height drawer: grouped checkboxes (Tracker, Traffic Source), search, Columns Order with Default/Template radio, template select ("Facebook Media"), drag order, Apply / Save As New / Cancel / Reset / Delete Template | It does a lot, but the destructive red "Delete Template" carries the same weight as Apply. Templates are the fourth kind of "saved thing". |
| Actions (before-6) | Compare periods (toggle), Show $0 Spend (toggle) | Compare periods is hidden in a "…" menu, but it is the main thing a buyer needs to answer "why did ROI drop". |

---

## 2. Findings from real products

### F1. Ad platforms put AI recommendations next to the data, with a score, and the user applies them. **Proven**
- Google Ads shows the optimization score and recommendations on a Recommendations page in five groups (All, Bidding & Budgets, Ads & assets, Keywords & Targeting, Repairs). Each recommendation shows its score uplift and offers "View recommendation", "Apply", "Apply all" (per type), dismiss "X" and "Dismiss all". Google calls the score "an estimate of how well your Google Ads account is set to perform". Source: https://support.google.com/google-ads/answer/9061547
- Meta's Marketing API gives each recommendation an `opportunity_score_lift`, a `lift_estimate` and an expiry ("Stale or old recommendations cannot be applied and will fail during apply"). Recommendations are applied either through the API or through a deep-link `url` into Ads Manager. "If it was not successfully applied, your ad objects will remain unchanged." Some types fail, for example `SCALE_GOOD_CAMPAIGN` budgets can't be applied when Advantage Campaign Budget is on. Source: https://developers.facebook.com/documentation/ads-commerce/marketing-api/overview/performance-recommendations
- **Use for Adunbox:** a co-pilot suggestion is an object with a target (campaign/ad set ids), an expected effect, an expiry or "data as of", and Apply / Dismiss. It must handle "could not apply" without changing anything.

### F2. The scores are measures of compliance, not performance, and practitioners distrust auto-apply. **Secondary**
- Jon Loomer (opened, Apr 2024, updated Mar 2025): Meta's Opportunity Score is account-wide and "not specific to a single campaign, ad set, or ad". "A high score doesn't mean that your campaign is performing optimally". There is no log of which recommendations were adopted. https://www.jonloomer.com/opportunity-score/
- Agency and blog consensus (search results, not opened in full; the Search Engine Land article returned 403): Google Ads auto-apply is risky for spend, so either avoid it or limit it to types you would approve ~90% of the time. https://searchengineland.com/google-ads-recommendations-auto-apply-465909 (403, title only), https://webeminence.com/google-ads-recommendations/
- **Use for Adunbox:** don't show a gamified "score". Rank suggestions by money at stake (spend × ROI delta). Keep an **applied/dismissed log**, which practitioners say Meta lacks.

### F3. Assistants that act in a merchant's store must get explicit confirmation, and the change happens on a pre-loaded screen. **Proven**
- Shopify Sidekick developer docs: "merchants stay in control of what gets updated". "Sidekick doesn't make changes to the merchant's store from a launched prompt on its own". Extensions must not "bypass the merchant's confirmation". Data extensions are read-only, and actions take the merchant to the right page to confirm. https://shopify.dev/docs/apps/build/sidekick
- **Use for Adunbox:** read freely, write only through a confirm card that shows before → after values (budget $500 → $350, status Active → Paused) and the exact entities affected.

### F4. Ops assistants use admin-set guardrails: Ask (needs approval) vs Deny (recommend only), then "Verify". **Proven**
- Datadog Bits Remediation: guardrails per action and scope with levels **Ask** ("Requires user approval before Bits executes actions", with chosen approvers) and **Deny** ("Bits can recommend an action but cannot take it"). One-click "Run" is in Preview. After acting, "Verify Resolution" checks the outcome. https://docs.datadoghq.com/bits_ai/bits_remediation/?lang_pref=en
- **Use for Adunbox:** spend-changing actions (pause, budget, bid) default to Ask. Agencies can set a role-based policy, for example only Team Leads approve budget increases over X. After Apply, the co-pilot shows a "Verify" state: the change went through at Meta and the row updated.

### F5. Analytics agents that edit saved content without confirmation are the counter-example. **Proven**
- Amplitude Global Agent understands "the content of any page you're viewing… chart, dashboard, or experiment". It can build charts and edit dashboards, and "changes apply immediately to the saved content", which the doc tells users to review afterwards. New charts save to personal space by default. https://amplitude.com/docs/amplitude-ai/global-agent-overview
- **Use for Adunbox:** copy the context-awareness (it knows the current level, filters, date range and selected rows). Don't copy write-without-confirm. That is acceptable for a personal chart, not for ad spend or a shared saved view.

### F6. Show the generated query or logic, so numbers can be checked. **Proven**
- Stripe Sigma's built-in assistant writes ANSI SQL from a prompt. Each prompt has "View SQL". There are **Generate** (replace) vs **Edit** (modify) modes, and it answers only about the Stripe schema. https://docs.stripe.com/stripe-data/write-queries
- **Use for Adunbox:** every co-pilot answer that filters or computes shows "How I got this" as the applied filter chips, date range and formula (e.g. ROI = (Revenue − Spend) / Spend), and one click applies it to the table as a view. The co-pilot stays scoped to Adunbox data.

### F7. Agents should show their state and activity, and the human stays accountable. **Proven**
- Linear's Agent Interaction SDK: "the user remains the primary assignee". Agents "share a rich status indicating whether they're actively working" and "expose detailed activity like their reasoning steps". https://linear.app/changelog/2025-07-30-agent-interaction-guidelines-and-sdk
- Form library `ai-tool-call` (Agent step list; Expanded output + failure): failures stay in the list with a red reason "so people trust the result".
- **Use for Adunbox:** a "working" state lists steps (Read 29 buyers · Compared vs previous 7 days · Found 3 anomalies), and failed fetches stay visible.

### F8. Meta's own ad assistant is not documented to change live budgets. **Secondary, unresolved**
- Several blogs (Feb–Mar 2026) say the Manus-based agent in Ads Manager analyses and recommends but "does not create ad sets, adjust bids, or modify live budgets". Other low-quality sites claim autonomous "agent swarms". I found no official Meta source either way. https://www.digitalapplied.com/blog/meta-ai-ads-manus-ads-manager-chat-targeting-2026 (search result, not opened), https://www.pulse.bot/media/news/meta-rolls-out-ai-business-assistant-to-all-advertisers-agencies-6866dbcb-bf59-41de-8540-bdb88ac1725c/ (search result)
- **Implication (assumption):** an Adunbox co-pilot that can pause or re-budget with confirmation would go further than what Meta documents, which is an advantage only if the confirm and undo model is solid.

### F9. Side panels must not take over the user's working space. **Secondary**
- A Figma community post objects that the AI agent panel takes the left sidebar, where navigation lives, and asks for a separate panel. https://forum.figma.com/share-your-feedback-26/the-current-ai-agent-panel-54803 (search result)
- **Use for Adunbox:** the co-pilot docks on the **right** and pushes the table narrower; it does not overlay it. Adunbox's left rail is navigation and the table needs its first column pinned. When the panel is open, the table must still show Name + Spend + Revenue + ROI + Profit without scrolling (an assumption to check at 1440px).

### F10. Wide tables: pinned identity column, grouped column chooser, saved views with personal vs shared scope. **Proven / Secondary**
- AG Grid: column groups in a tool panel, pinned columns (a pinned subset splits a group), and group state that can be saved and restored. https://www.ag-grid.com/react-data-grid/column-groups/ , https://www.ag-grid.com/archive/36.1.0/react-data-grid/tool-panel-columns/ (search results). **Proven (official docs, via search summary)**
- Airtable views save filters, sorts, grouping and field visibility, with **Collaborative / Personal / Locked** permission types. Users complain that view lists get cluttered in shared bases. https://zapier.com/blog/airtable-views/ (search result). **Secondary**
- GitHub Primer data table: cut columns, use column-width options, scroll horizontally on narrow viewports, paginate (from 20 rows). https://primer.style/product/components/data-table/guidelines (search result). **Proven (design-system guideline)**
- **Use for Adunbox:** combine starred reports, filter presets and column templates into **one Views model** (view = level + filters + date preset + column set + sort, with Personal/Shared/Locked scope), shown as one tab strip with full names and an overflow menu. Pin the Name column and the totals row. Group columns as Traffic source (Spend, Impr., Clicks, CPC) · Tracker (Visits, Conversions, Revenue, EPC, CR, LP CTR) · Outcome (Profit, ROI) with group headers.

### F11. Form's own system already has the right parts. **Proven (internal)**
- Iris `common-region` pin (study, `src/iris/studies.tsx` ~l.263): "Put bulk actions in a bar tied to the selection, and show it only when something is selected… reserve its space or overlay it." Use it for selected rows → Pause / Ask co-pilot / Compare.
- Iris `alignment`: "Numbers right-aligned, text left-aligned" (taxonomy `table`). `status-colour`: colour alone fails for 1 in 12 men, so ROI loss needs a sign or icon, not just red. `progressive-disclosure`: filters and details on request. `one-primary`: one filled button per view.
- Library `date-picker-web-3` "Range with presets (Stripe/Vercel)" includes a **Compare toggle + day count footer**, which brings Compare periods out of the "…" menu and into the date picker. `chip-web-1` filter chips with a live result count. `ai-suggestions-web-3` follow-ups under an answer. `ai-tool-call-web-1/2` step list with failures. `drawer-web-1` right detail panel 320–480px.
- Note: library entries have `notes` with product references (Airbnb, Linear, Stripe/Vercel) but no structured "Seen-in" field.
- Trend talks: the only talk (`tt-liquid-glass`) concludes "the numbers and red/green are the signature; glass stays at controls only". The same applies here: no glass or gradient chrome on a dense ops table.

---

## 3. Proven vs assumed

**Proven (sources opened):** recommendation = target + lift + expiry + apply/dismiss (Google, Meta API). Confirm-before-write (Shopify). Ask/Deny guardrails + verify (Datadog). Show generated logic + Generate/Edit modes (Stripe). Agent status and visible activity, human accountable (Linear). Context-aware panel that reads the current view (Amplitude). Amplitude edits without confirm (counter-example).

**Secondary:** scores ≠ performance, and auto-apply distrust (Loomer, agency blogs). Meta's agent doesn't touch live budgets (blogs only). Side panels shouldn't take the nav space (one forum post). Airtable view scopes and clutter.

**Assumptions (need the owner or data):**
- A1. Adunbox users are media buyers and team leads who check this report several times a day (the hour-level presets "Last 1/2/5 Hours" and the "Mid Day" preset suggest this). No user research on file.
- A2. Adunbox can write to Meta (pause, budget) through its own backend. The Spend Alert and Rule Engine suggest yes, but this is unconfirmed for the co-pilot.
- A3. The EPC $7,350 and CR 3,000 values are tracking or attribution errors, not real. A co-pilot "anomaly" card depends on the backend being able to tell these apart.
- A4. Money should use one grouping (US 1,234,567 with $). Mixing lakh grouping with $ is likely unintended. Confirm with the owner.
- A5. A right-docked panel of ~380px still leaves enough table at 1440px wide. To be measured in the mockup.

---

## 4. Patterns to follow

1. **Right-docked co-pilot that pushes the table**, collapsible to a 40px rail with a badge count. It knows level, filters, date, selected rows (Amplitude context, Figma complaint).
2. **Insight-first, chat-second:** opening the panel shows 3–5 ranked findings for the current view (anomaly, biggest loser, scaling candidate) ranked by $ at stake. The composer sits below (Google/Meta recommendations, Robinhood pattern from the MC project).
3. **Every answer shows its logic and can land in the table:** "Apply as filter" / "Save as view", with chips and the date shown (Stripe View SQL).
4. **Write actions use a confirm card:** entity list, before → after values, estimated daily spend impact, "Applies to Meta now", Confirm / Edit / Cancel. Then a **Verify** state, plus an **Undo** for N minutes where the platform allows (Shopify, Datadog).
5. **Guardrail policy by role** (Ask for budget/bid/pause; Deny for some roles) in settings. The co-pilot says "Needs approval from Team Lead" instead of hiding the action (Datadog).
6. **Activity log** of applied/dismissed suggestions per entity, reachable from the row history icon that already exists (fills the gap Loomer names).
7. **One Views model** (Airtable) with full names, Personal/Shared/Locked, and a "modified" dot plus Save/Save as new when the user changes a view.
8. **Pinned name column + sticky totals + grouped column headers**, numbers right-aligned in tabular figures. Status uses sign + colour (+ / − and an icon), not colour alone.
9. **Filter chips row** under the toolbar showing active filters, with live counts (library chip-web-1).
10. **Compare periods inside the date picker** (library date-picker-web-3). When on, cells show a Δ% under the value.
11. **Selection bar** for bulk actions, including "Ask co-pilot about 3 selected" (Iris common-region).

## 5. Patterns to avoid

- **Chat-first assistant that only talks.** An empty "How can I help?" panel with no findings, or answers that can't become a filter, view or action.
- **AI that changes spend, budgets, bids or status without a confirm step**, or auto-apply by default (Google auto-apply backlash, Shopify rule).
- **Silent edits to shared saved views** (the Amplitude counter-example). The co-pilot proposes view changes, and the user saves them.
- **A gamified "Opportunity score" ring.** It measures compliance, not profit (Loomer).
- **An overlay modal or floating chat bubble covering the table**, or a co-pilot in the left rail where nav is.
- **Sparkle and gradient AI chrome.** Brand lives in the numbers (trend talk). One accent for the primary action.
- **Truncated pill names** ("Paus…") and four separate "saved" concepts.
- **Red/green as the only status signal.**

---

## 6. Screen inventory for the redesign

**Report (main)**
- R1. Default: Media Buyers level, Views strip, toolbar (search, filters, date, compare, columns, export), filter chips, table with pinned name, grouped columns, sticky totals, pagination; co-pilot **collapsed to rail** with a badge (e.g. 3 findings).
- R2. Report + co-pilot **open** (docked right, table narrowed): the same data at 1440px, scaled to 40 rows (continuous-screen test).
- R3. Drill-down: Team › Media Buyer › Campaigns with a breadcrumb, the co-pilot context updated.
- R4. Rows selected → selection bar (Pause, Duplicate, Compare, Ask co-pilot).
- R5. Compare periods on: Δ% in cells, date picker with compare range.
- R6. Filters: builder popover → applied chips with count; empty result state.
- R7. Columns: grouped chooser + order + template = saved in a view; "modified view" with Save / Save as new.
- R8. Views: manage menu (rename, Personal/Shared/Locked, set default).
- R9. Loading/refreshing (skeleton rows, "data as of 10:42 · UTC-04:00"), sync error, and zero-data level (Show $0 spend).

**Co-pilot**
- C1. Open, idle: ranked findings for the current view (anomaly: EPC $7,350 on Aditya Rawat, likely tracking; loss: Management −99.8% on $6.5k; scale: Vishesh Bhasin 19.6% ROI on low spend) + 3 context starters + composer.
- C2. Thinking/working: step list (read, compare, check tracking), with failures shown.
- C3. Answer: a short text plus a mini table or chart, "How I got this" chips, actions Apply as filter / Save as view / follow-ups.
- C4. Proposed action (confirm card): Pause 4 ad sets / cut budget, before → after, spend impact, Confirm / Edit / Cancel.
- C5. Needs approval (role guardrail): "Sent to Team Lead", pending state.
- C6. Applied + Verify: success with per-entity results, partial failure ("2 of 4 paused, 2 failed: Advantage campaign budget on"), Undo.
- C7. Row-scoped: opened from a row's history or "Ask" icon → the entity timeline (changes, co-pilot actions, alerts).
- C8. Error/limits: no data for range, permission denied, out-of-scope question ("I can only answer about Adunbox data").
- C9. Collapsed rail with an unread findings badge; keyboard shortcut to toggle.

---

## Sources opened
- https://support.google.com/google-ads/answer/9061547
- https://developers.facebook.com/documentation/ads-commerce/marketing-api/overview/performance-recommendations
- https://www.jonloomer.com/opportunity-score/
- https://shopify.dev/docs/apps/build/sidekick
- https://docs.datadoghq.com/bits_ai/bits_remediation/?lang_pref=en
- https://amplitude.com/docs/amplitude-ai/global-agent-overview
- https://linear.app/changelog/2025-07-30-agent-interaction-guidelines-and-sdk
- https://docs.stripe.com/stripe-data/write-queries (via search summary)
- Search-only (not opened): AG Grid column docs, Airtable views (Zapier), Primer data table, Meta Manus coverage, Figma forum, Search Engine Land (403)
- Internal: src/iris/taxonomy.ts, src/iris/studies.tsx, data/library.json, data/trend-talks.json
