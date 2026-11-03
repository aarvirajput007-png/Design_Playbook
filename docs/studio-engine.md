# Studio engine — how Claude Code runs the six specialists

Studio (the first tab in Form) stores each project as `data/projects/<id>.json` (shape:
`src/studio/types.ts`). The app never generates specialist work itself. When the owner asks for
work, from a request queued in the app (`project.requests`) or in chat, Claude Code does it here
and writes the result into the project file. Studio re-reads the file when the window regains
focus.

## Rules that apply to every run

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

## Stage requests

| Request kind | Who | Writes |
|---|---|---|
| `draft_brief` | Maya | `brief.*` from `request`, plus `questions` for every material unknown |
| `questions` | Maya, with the others | more `questions`, each with `askedBy` and `why`; never answers them |
| `define` | Kai | `define.findings` (evidence with sources, assumptions labelled), `journey`, `screens` |
| `directions` | Arjun and Elena | exactly two `directions`, genuinely different, each with pros, cons, components and wireframe screens with states |
| `design_map` | Jules | `design.components`, a reuse / adapt / new verdict and reason per component |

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
