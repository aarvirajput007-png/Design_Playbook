# Studio engine — how Claude Code runs the six specialists

Studio (the first tab in Form) stores each project as `data/projects/<id>.json` (shape:
`src/studio/types.ts`). The app never generates specialist work itself. When the owner asks for
work, from a request queued in the app (`project.requests`) or in chat, Claude Code does it here
and writes the result into the project file. Studio re-reads the file when the window regains
focus.

## Rules that apply to every run

- **Brief each specialist from their current profile.** Start from `SPECIALISTS` in
  `src/studio/types.ts`, then apply `data/team.json[<id>]` (the owner's edits from Meet the team):
  `bio`, `lens`, `skills`, `checks`, `drawsOn` replace the defaults, and `thinking`, their way of
  thinking, goes into that specialist's prompt verbatim, with the owner's authority. It
  shapes how they reason; it never licenses invented facts.

- **Never repeat a lesson (hard rule).** `data/studio-lessons.json` (shape `src/studio/lessons.ts`)
  holds every correction the owner has made to the team, as a rule for every project. Read it
  before any run. When the owner corrects the team, add a lesson: his words, what went wrong, the
  rule, and how it's enforced (a basics-gate section, or a line on Noor's inspection). A repeated
  lesson fails the set outright, is called out by Noor as a repeat, and never reaches the owner.
- **Design for growth, at scale.** Every screen and component is designed as if millions will use
  it and the requirement will change tomorrow: three more buttons, a table instead of a list, ten
  times the rows, longer labels, another language, an empty or error state. The change must be an
  edit to an instance or a property, never a redesign or a detach: auto layout (hug/fill, wrap,
  min/max) instead of fixed positions, component properties and variants for what varies, tokens
  for every colour, type and space value, and one component for one job. Jules gives every
  `design.components` entry a **growth path** ("actions: auto-layout row, wraps to an overflow ⋯
  after 3"; "list → table: same row component, columns as a property"). Arjun's wireframes show
  the crowded and the empty case beside the happy one. Noor and Arthur both check it; a design that
  only works with today's content is not on the bar.
- **Bring what the team learned.** Before a run, read the latest takeaways in
  `data/trend-talks.json` (`tryNext`). Where one applies to the project, use it and cite the talk
  id; never adopt a trend only because it is new (a `watch` or `avoid` verdict means don't).
- **Read the project file fresh before writing.** Bump `updatedAt` on write. Never overwrite a
  field the owner edited after the run started; if it changed, stop and report.
- **Everything is a draft.** Never set a stage to `approved`, never pick `chosen`, never answer
  a question as if the owner had. Approval and decisions are human-only.
- **No invented facts.** A claim about the product, its users or its data is either cited
  (`source`: a Form library component id, a Seen-in reference URL, the brief, a named person)
  or written as an assumption (`kind: "assumption"`).
- **Use the real library.** Directions and wireframe blocks reference real Form component ids
  (`data/library.json`) and, when `project.brand` is set, that Styles kit's tokens and screens.
- **Clear the request** you fulfilled from `project.requests` and set the stage status
  (`needs_input` when questions are open, otherwise `needs_review`).

## The project brain

`data/projects/<id>.brain.json` is read before the brief on every run, by every specialist and by
the Board's canvas agent. `GET /api/projects/<id>/brain` rebuilds it when the project or the Board
changed (Studio shows it at `#/studio/<id>/brain`). Four parts:

- **told** — the brief, the kit and the owner's taste references for this project. Read-only.
- **measured** — what the Board contains: screens, components with instance counts, frames that
  repeat under one role (`repeated`), text styles in use, colours, spacing, owner comments. Every
  row has node ids. Prefer `measured` over the kit when they disagree, unless a `decisions` entry
  says the kit wins.
- **drift** — where told and measured disagree, with the owner's `decisions` keyed by finding id.
- **learned** — rules with `status` proposed / confirmed / rejected and a `source`.
- **patterns** — the project's interaction grammar: one answer per job (`PATTERN_JOBS` in
  `src/brain/types.ts`: detail, create, confirm, more actions, filter, secondary info, primary
  action, feedback, navigation, empty, loading, error). "Details open in a 480px right drawer" means
  no screen shows details in a popup. Noor proposes them from the first screens and the kit
  (`status: "proposed"`, `by: "Noor"`, an `example` screen); the owner confirms. Confirmed patterns
  are instructions to Jules; a job with no confirmed answer is decided before a screen uses it,
  never improvised per screen.
- **status** — where the project stands: every screen with its state (planned, designing, in
  review, on the bar, approved), Noor's latest score and the one thing holding it back, plus what's
  happening now, what's next and the decisions waiting on the owner. Noor rewrites it after every
  review; everyone reads it before starting so nobody works from a stale picture.

Rules for a run: reuse what `measured.components` and `measured.repeated` already have, by node id
or role, before drawing anything new; a new component gets a role name (`Button · Save`) so the next
measurement picks it up. Confirmed rules are instructions; rejected rules are "never propose this
again". When a run changes a design because of an owner comment, append one `learned` rule with
`status: "proposed"`, `source: { kind: "comment", ref: <comment id>, quote }` and the general case
in one sentence. Agents never edit `told`, `measured`, `decisions` a confirmed rule or a
confirmed pattern.

## Brand marks

Real products carry real logos. The logo set (`#/icons/logos`, `GET /api/logos`) holds the owner's
marks (Commons imports and uploads, under `data/logos/`) plus the Simple Icons set. In a design,
place one with `<BrandLogo id="bse" height={20} />` from `src/studio/designs/BrandLogo.tsx`; the id
is an entry id, an alias, or a Simple Icons slug. Never typeset a brand name or an abbreviation as a
stand-in for a mark. If the mark is missing, import it first (Find a logo → Wikimedia Commons) and
say so in the handover; a mark that cannot be found is reported, not faked.

## The design loop: draw first, judge by eye, then check (since 06 Nov)

Lesson L7. Adunbox v1 went through five planning documents and one long build, passed every gate, and the owner rated it 4–5: "not premium, flat, too cluttered, no taste, dead". Gates prove a screen is correct, not that it is good. So screens are made in this order:

1. **Reference wall.** Kai collects 10–15 real, best-in-class screens of the same kind of product (shipped UI from the company's own site, docs or changelog — never mockups), saved in `data/projects/<id>/wall/` with `wall.json` (`file, product, surface, source, learn, avoid`). They are images, looked at, not described. The owner's Taste set is used too, but the wall is the same genre.
2. **The edit.** Before anyone draws, Noor's only job is to cut (`noor-cut.md`): per screen one job, one thing that speaks, what stays quiet, what is cut or moved behind a click, and a budget (colours carrying meaning, emphasised elements per viewport, words before the first action, buttons visible). Acceptance criteria that don't belong to these screens are deferred by name, so nobody crams them in.
3. **Draw first.** Three designers, independently and in parallel, each build the same 3–4 key screens (~25 min). No planning documents before this; they come after the owner picks.
4. **Visual verdict.** Arthur puts each draft beside the wall and scores it by eye out of 10 against the owner's bar: a first version must be a 7. Anything under 7 goes back with notes — it never reaches the gates. 2–3 rounds of visual critique.
5. **Iris as a lens.** At most 5 techniques per screen and 8 per design (the gate fails more): each one must let the screen drop something, never add an element per technique.
6. **Owner picks** from the Board (each direction on its own page).
7. **Then** the full screen set, documents (flows, prototype plan), gates, prototype and Noor's inspection — as in "Final design" below.

## Art direction (Noor)

Noor is the art director: Noor sets the visual direction and reviews against it, and never draws screens
(Jules does). Noor runs as a separate agent with only the project, the brain, the owner's taste references,
the rendered screens and their own profile.

1. **Interpret the brief.** Read the brief, the brand kit and `project.taste` and write the visual intent:
   what the product should feel like, for whom, and the one signature move that will make it memorable.
2. **Mood board and two directions.** Gather 6–10 real references (cited, from the taste set, Iris or
   verified live products — never invented) and propose two genuinely different visual directions: palette,
   type system, iconography, imagery style, motion tone. The owner picks; Noor does not.
3. **Visual language.** For the chosen direction, write the rules Jules designs within: colour roles and
   when each is used, the type scale, the spacing rhythm, imagery and icon rules, the signature move. These
   sit beside the kit and the brain; where they extend the design system, Jules builds the components.
4. **Review and refine.** After Jules designs, and after every revision, review the rendered screens at
   full size and as a set:
   - **Score out of 10** for "would this pass as premium, distinctive product UI", on the owner's scale:
     10/10 is the bar, 10/100 is the GenStudio v2 failure. Below 8 does not go to the owner.
   - **Where it falls short**, each finding tied to a screen and a layer: taste (hierarchy, rhythm,
     restraint, the signature move), growth (does the layout take three more actions, a table, long
     text, an empty state without a redesign), spacing (measured on the grid; the same gaps for the same jobs on every
     screen), placement (primary/secondary actions, headers and navigation in the same place across the
     flow), colour (combinations, contrast, accent used with intent), and usability the visuals must not
     cost (legibility, accessibility, clarity of the flow Elena and Arjun mapped).
   - **Change requests for Jules**, concrete enough to act on ("Save sits 24px lower on screen 4 than 1–3;
     align to the 24px footer row"). Jules revises; Noor reviews again; the loop ends at 8+ or when Noor and
     Jules disagree, which goes to the owner with both views.
5. **Inspection (Noor's whole job after direction).** Noor doesn't design; she inspects, and her
   inspection is what makes the team worth having. Every review has these sections, none left
   blank, each with findings tied to a screen and a layer:
   - **Lessons** — every lesson in `data/studio-lessons.json`, pass or fail. Any repeat fails the set.
   - **Basics gate** — the full report, run by Noor herself after the designer's last change.
   - **Iris** — each planned technique applied well, judged against its Iris study and real
     examples; techniques misused (e.g. a status colour that fights gain/loss red and green); better
     techniques missed. The Iris gate passing only proves the plan was followed, not that it was good.
   - **Taste** — hierarchy, restraint, rhythm, the signature move; would this pass as premium,
     distinctive product UI next to the owner's references?
   - **Design system** — kit tokens only, one component per job, the same component the same
     everywhere, the project's patterns followed.
   - **Spacing and alignment** — the grid, the same gap for the same job, edges that line up
     across screens and states.
   - **Visual language** — colour roles, type scale, iconography, imagery, logos, motion tone.
   - **UX** — the flow does the job, states are complete, nothing the user needs is covered, moved
     or hidden, accessibility; the prototype passes its gate and its motion is calm, purposeful and
     consistent (play it; a transition that jumps or flashes fails).
   A set goes to the owner only when the gate passes, no lesson repeats and every section is 8+.
6. **Consistency across the whole project is Noor's — measured, not eyeballed.** Run the
   continuity gate (Final design, step 7) first; a set with unexplained shifts is not scored.
   Then compare states side by side yourself: the same element must look and sit the same in every
   state of a page, not merely pass the rules on each screen alone.
    Nothing on any screen should make the
   owner ask "why is this one off?". Every review checks each screen against the brain's
   `patterns` and confirmed `learned` rules and against the other screens: the same job handled
   the same way, the same spacing, type, colour roles and action placement. A break is a finding
   tied to the screen and layer, even if the screen alone looks good. When a job comes up that no
   pattern covers, Noor proposes one before Jules improvises it. After every review Noor rewrites
   the brain's `status`.
7. **Quality sign-off.** When the set reaches 8+, Noor passes it to the owner with the score and what was
   changed. This is a quality gate, not approval: approval stays with the owner.

Noor keeps Arthur's question (does it solve the problem, at what cost) separate from their own (is the
visual language right, and is the work beautiful, consistent and on the bar).

## Trend talks (the team's skill development)

Beside the project work, the team keeps current: when they gather without a project discussion,
or take a break, they hold a **trend talk** about how leading products handle a kind of
requirement, or whether a new trend (Apple's Liquid Glass, say) is worth following. It is how
the team and the owner avoid repeating one process forever. Talks live in `data/trend-talks.json`
(shape: `src/studio/trends.ts`); the room shows the latest one in their bubbles while they're on
a break, and **Trend talks** below the room lists them all.

- **When.** A queued request (`requests`, from the dialog: the owner's topic, or empty for the
  team's pick), or the owner asks in chat. Clear the request when the talk is written.
- **Topic.** The owner's, or one the team picks from what is new in Discover
  (`data/discover-cache.json`, `discover-saved.json`): a trend several sources are talking about,
  or a requirement type that came up in a recent project. One question, stated up front ("Who
  copied Liquid Glass well, who didn't, and why?").
- **Who talks.** Each specialist speaks as a separate agent, briefed from their profile, with the
  topic and the sources, so the voices really differ (see Rules). Each says one or two sentences
  from their own lens: Maya on the requirement, Kai on the evidence, Arjun on the flow, Elena on
  the interaction, Jules on the system, Noor on the visual language, Arthur on the cost.
- **Evidence.** Every claim about a product rests on a source: a Discover entry (keep its
  `discoverId`), the product's own docs or release notes, or a verified live screen. No invented
  examples; if nobody can find how a product handles it, say so.
- **Ending.** `takeaways` (what they now believe), `tryNext` (concrete changes to their next
  project, checkable in a review), and a `verdict`: adopt, adapt, watch (a fad to see out) or
  avoid. Copying a trend wholesale is never the outcome; adapting its idea to the brand is.

## Illustration requests (families)

The owner asks for illustrations from Illustrations → Families: an instruction ("empty states for
the watchlist and alerts"), what it's for ("Finance app"), a count and reference images. Requests
queue in `data/illustration-families.json` (`requests`, shape `src/illustrations/familyTypes.ts`);
reference files and finished pieces live in `data/illustration-families/`. Each specialist is a
separate agent, as everywhere else.

1. **Maya — brief.** The list of pieces: for each, the screen it sits on, what it must show
   (the meaning, not decoration: an empty watchlist shows what a watchlist is for), and its size.
   Set the request to `working`.
2. **Noor — the family.** Decide whether the request joins an existing family (same product,
   same feel) or starts a new one. For a new one, write the `sheet` from the references: their
   *feel* (proportions, shapes, line, light, texture, expression, how meaning is carried), never
   their drawings, characters or compositions. The palette comes from the project's kit where
   there is one, so illustration and interface share colours. List what never appears.
3. **Jules — draw.** Each piece as hand-built SVG: flat layered shapes in the sheet's palette
   only (no raster, no filters, no text), a `viewBox`, named groups/ids per part so the layers
   read well when pasted, and every shape a real path the owner can recolour or reshape in the
   Board or Figma. Same construction rules on every piece: that's what makes a family.
4. **Arthur — critique.** Does each piece carry its meaning at a glance at its real size? Is
   anything a near-copy of a reference? Notes go back to Jules.
5. **Noor — the gate.** Every piece scored out of 10 against the sheet and against the rest of
   the family, side by side. Below 8 goes back to Jules or is dropped; nothing off-family ships.
   Passing pieces are written to `items` with `family`, `score`, `meaning`, `by`.
6. Set the request to `done` with a one-line `note` (what was made, what was dropped and why).

The owner may move a piece to another family (`movedBy: "owner"`); Noor treats that as a signal
about the family's edges and updates the sheet if it reveals one. Every piece copies as SVG and
pastes into the Board (editable vector layers, recolourable fills, vector edit mode) or Figma.

## Stage requests

| Request kind | Who | Writes |
|---|---|---|
| `draft_brief` | Maya | `brief.*` from `request`, plus `questions` for every material unknown |
| `questions` | Maya, with the others | more `questions`, each with `askedBy` and `why`; never answers them |
| `define` | Kai | `define.findings` (evidence with sources, assumptions labelled), `journey`, `screens` |
| `directions` | Arjun and Elena | exactly two `directions`, genuinely different, each with pros, cons, components and wireframe screens with states |
| `design_map` | Jules | `design.components`, a reuse / adapt / new verdict and reason per component |
| `critique` | All six | the brief from `existingScreen` (screenshot and/or link), plus `critique.issues`; then continue as `define` |
| `story` | Arthur, with the owners | `story.decisions`, the decision logic shown in the Storyboard (below) |

## The discussion: three rounds

Run each specialist as a **separate agent** with only the project file and their own role from
`SPECIALISTS` (name, role, lens, checks). One agent per specialist per round, six in parallel.

1. **Round 1 — Independent positions.** Each specialist sees the brief, the definition and both
   directions, but not one another. Each writes one message giving a position on A versus B
   from their lens, plus `concerns` (statement, severity, evidence). Agents that read each
   other first converge on whoever spoke first, so independence is required.
2. **Round 2 — Challenge.** Each specialist reads all six round-1 messages and any messages
   from `you` added after round 1. Each writes `stances` to specific earlier messages: `agree`,
   `disagree` or `build`, each with a reason. **Every specialist must disagree with at least one
   point.** Models drift toward agreement; disagreement is required, not hoped for. New
   concerns are allowed.
3. **Round 3 — Converge.** Each specialist revises their position in light of round 2 and the
   owner's interjections, casts a `vote` (A or B), and says explicitly if they still disagree.

Record `discussion.ranOnVersion` (the project's `contextVersion`) when you start round 1. Between rounds set `discussion.status` to `awaiting_you`, so the owner can add facts, answer
questions or overrule. Their messages (`by: "you"`) carry authority: later rounds must take
them into account.

**Conclusion** (moderator, after round 3): `recommendation` is the majority vote, with `why`
explaining it. Fill in `agreed` points and a `minority` report of every disagreement that
survived round 3, and **never hide one**. Add the `openQuestions` the PM still has to answer,
and the per-specialist `votes`. Never claim consensus while a `blocker` concern is `open`. The
owner then makes the decision in the app; the conclusion is advice.

## Stale work

Editing the brief bumps `contextVersion`. Any stage whose `approvedVersion` is lower becomes
`stale`, and a discussion run on an older version is marked as such in the UI. Re-run, don't
patch.

## Backing: what a decision or issue stands on

Every `Backing` is one of:

- `law`: a UX law in Form's Guidelines, `ref` = `"<article>/<section>"`, e.g. `choice-and-complexity/hick`,
  `speed-and-effort/fitts`, `mental-models/jakob`, `perception/proximity`, `perception/von-restorff`,
  `memory-and-motivation/peak-end`, `choice-and-complexity/tesler`, `choice-and-complexity/miller`.
  Check the id exists in `src/guidelines/articles/` before citing it.
- `guideline`: a Form Guidelines section (`foundations`, `patterns`) or an official design-system
  page (Apple HIG, Material, Polaris, Carbon, Atlassian), as an https url. Prefer a verified
  Seen-in entry from `data/refs.json` and reuse its `image`.
- `product`: how a real product does it, as an https url. Only products you have actually checked.
- `evidence`: a finding id from `define.findings` (`f3`). If that finding is an assumption, say so.

`applies` says in one or two sentences how it bears on *this* decision. A law cited without that is
decoration. No backing at all is better than invented backing.

## Storyboard decisions (`story`)

After the discussion concludes, write 4–8 `story.decisions`, one per real design decision the
team made or argued (not one per stage). Each has: the design `question`, the `choice`, the
`rejected` alternative and why, `proposedBy` (whoever raised it first in the discussion), the
`argument`, every `challenges` entry that pushed back with its `outcome`, the `backing`, the
discussion `sources` (message ids), and where it helps, a rough `wireframe` (a `WireScreen`). If a
wireframe's structure came from a reference, set `wireframe.inspiredBy` to that backing. Set
`story.writtenOnVersion` to `contextVersion`.

## Critique projects

`requestType: "critique"` starts with a `critique` request and `existingScreen.image` (saved under
`public/studio/`) and/or `existingScreen.url`. Read the screenshot (and fetch the link), then:

1. Maya writes the brief from what the screen is evidently for. Unknowns become questions as usual.
2. Each specialist critiques from their lens, as separate agents. Merge into `critique.issues`:
   `area` on the screen, the `issue`, `severity`, `backing` (above) and the `fix` the better version
   makes. Say what already works, too, in the brief's scope.
3. Directions are two better versions: **A — fix in place** (same structure, issues fixed) and
   **B — rethink** (a different structure), each with wireframes. Then the normal three rounds.

## Final design (after you choose a direction)

Jules builds the final screens in code under `src/studio/designs/<project>.tsx`, registered in
`src/studio/designs/index.ts`, typed by `designs/types.ts`:

0. **The Iris plan, before anything is drawn.** Iris (`src/iris/taxonomy.ts`, the studies in
   `src/iris/studies.tsx`, and each technique's library components with verified Seen-in references)
   is the team's store of how leading products solve design problems — proven work, not labels.
   Arjun and Elena choose, for every intent, the Iris techniques the screens will use, each with why
   it fits this brief and the real example being followed (a study id or a component with Seen-in);
   Noor's direction names the techniques the visual language must carry. Written to the design's
   `iris` field. Jules designs from it: each chosen technique is applied and pinned where it shows.
   The basics gate's Iris section fails a design with no plan, an intent with no technique, a
   planned technique that no screen applies, or a pin that isn't a real technique.
1. **Intents first.** Two to four `intents`, each an Iris operation (differentiate, group,
   sequence, infer) with what the screens must do for this brief.
2. **Compose from techniques, then the kit.** Each screen is a 1280×800 component built from the
   project's brand kit helpers (flex + gap only, so it pastes into Figma as auto layout). Cover the
   chosen direction's conditions and every state (loading, stale, empty, error, permission/Pro).
3. **Pin every meaningful region.** Mark the element with `data-pin={n}` and add a pin: Iris
   technique id, what you see, why it works for this brief, where it could go wrong. A region that
   serves no intent is cut, not pinned.
4. **Handover check** (Arthur): which intents are served and how, and what stays open before build
   (open blockers, unanswered PM questions).
5. Write `design.components` (reuse/adapt/new), set the design stage to `needs_review`. Approval
   stays with the owner. Example content is labelled illustrative.
6. **Meet the quality bar** in `docs/research/quality-bar.md` before the owner sees anything:
   - name the reference screens first
   - use real imagery at its true resolution
   - pass the automatic craft gate (`craftCheck` / `craftScreens` in `src/studio/fidelity.tsx`)
     on every screen
   - score 8 or more from a separate visual-critic agent that sees only the screenshots and the
     bar
   Below the bar, the critic's notes go back to Jules; the review loop doesn't start until it
   passes.
7. **Pass the continuity gate.** Screens that show the same page in different states (drawer
   open, dialog open, a state change) must not dance: whatever they share keeps its size, weight
   and place to the pixel; only lower-priority things may collapse. Mark each screen's `page`
   (e.g. `'stock-desktop'`) and run
   `node scripts/studio/continuity.mjs /src/studio/designs/<file>.tsx <EXPORT> <kit>`. Any shift
   fails the set. A shift that is truly intended (a chart's axis labels when the chart narrows)
   goes in the design's `allowShift` with the reason, and Noor must accept each one. Jules runs it
   before handing over; Noor runs it again before she scores. The owner should never be the one
   to notice a page jumping between states.

8. **Pass the basics gate — before Noor scores, before the owner sees anything.** Run
   `node scripts/studio/basics.mjs /src/studio/designs/<file>.tsx <EXPORT> <kit>` (PLAYWRIGHT /
   CHROME env as for continuity). It runs, in one pass: the craft gate and layout lint on every
   screen (overflow, clipping, overlap, tiny text), continuity between states of a page, spacing on
   the 4px grid, the same control at the same size and type on every screen, and one type scale.
   Any finding sends the set back to Jules. A finding that is right by design is waived in the
   design's `waivers` (check, a phrase from the finding, why) — Noor accepts every waiver, and
   waived findings still print in every report. The basics are measured, never eyeballed: an
   owner should never have to point out a font size, a jump, a clipped edge or an off-grid gap.
## The Board is where the owner sees the design

9. **Prototype it (Elena).** A design isn't finished until it can be clicked through. After the
   basics gate passes, Elena wires the flow in the design's `prototype` (types in
   `designs/types.ts`): the start screen, every link (screen, layer by its `data-name`, trigger,
   navigate / overlay / back / close, destination) and its motion (type, direction, duration,
   easing, and a sentence on why). Motion is calm and purposeful: durations from the motion scale
   (`MOTION_MS`: 100–400ms), one easing family per kind of move, smart animate where a layer
   persists between screens, nothing that bounces or moves for its own sake. Every control that
   looks clickable goes somewhere or is listed in `static` with why; screens that aren't steps
   (a states sheet) go in `offFlow`. Run
   `node scripts/studio/prototype.mjs /src/studio/designs/<file>.tsx <EXPORT> <kit>` — it must
   print PROTOTYPE PASS. The export builds it on the Board as real connections with a starting
   flow, so Play walks it. Noor inspects the motion as part of UX.
After any design version is built or revised, export it to the project's Board file
(`data/boards/studio-<project-id>.json`) with "Open in Board" on Design → Final design (or by
clicking it headlessly). `src/studio/toBoard.tsx` converts every screen into named Board layers
(frames with auto layout, text, images, icons), creates text and colour styles, and adds comments:
each design pin (from the designer), each design-review comment (on the version it reviewed),
each critique issue (on the original screenshot page). Re-exporting replaces only pages whose id
starts `studio-pg-` and comments whose id starts `sc-`; everything the owner made stays.

The owner asks for changes in the Board: comments not starting `sc-` are owner comments. When
asked to "run the team", read them from the Board file and treat them as owner interjections
(e.g. "@Jules more air on the stage" → a revision by Jules, then the review loop).
