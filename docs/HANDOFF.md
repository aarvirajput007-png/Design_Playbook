# Where things stand (handoff, 06 Nov 2026)

Work moved from the old laptop to Kapil's personal laptop. Everything below is in git; screenshots in the old session's scratchpad are not (the runners regenerate them).

## Setup on a new machine
1. `git pull`, `npm install`.
2. Unzip `Form-local-only.zip` inside the project folder: `.env` keys, `public/studio/` (client screenshots, incl. Adunbox before-1..7), `data/assets/`, `data/form-handoff/`, `data/figma-pastes/`.
3. Unzip `Form-claude-memory.zip` into `~/.claude/projects/<cloned path with / replaced by ->/memory/`. It holds the working rules (team does the work, never repeat a lesson, design bar, board priorities…).
4. Studio gate runners need Playwright + a Chromium: set `PLAYWRIGHT` and `CHROME` env vars (see scripts/studio/*.mjs usage).

## How Studio works now (docs/studio-engine.md → "The design loop")
Reference wall (Kai) → the edit (Noor cuts; budgets) → three designers draw 3–5 key screens in parallel → Arthur's visual verdict beside the wall, under 7 goes back → owner picks on the Board → only then the full set, documents, gates, prototype.
- Craft library measured from real products: `data/craft/` (library.json, recipes.md, checks.md with 24 thresholds).
- Lessons L1–L8: `data/studio-lessons.json` (L7 calm before complete / calm is not flat; L8 the design system is the floor, not the ceiling).
- Every owner catch: `data/studio-interventions.json` — the measure is this list trending to zero.

## Adunbox Reporting · Co-pilot (`adunbox-reporting-copilot`)
- Board file "Adunbox Reporting · Studio": style frame, round 2 A/B/C, round 1 A/B/C, v1.
- Scores (Arthur): v1 4.5 · R1 A 5.5 B 6 C 6 · R2 A 6 B 6.5 C 6.5. Owner: "better and improved, still needs to increase the bar".
- Arthur's pick: B as base + C's work-state checklist and Today log.
- **Waiting on the owner:** approve Noor's style frame (`adunboxStyleFrame.tsx`, first Board page) and decide: ink vs brand-blue primary · neutral vs warm shell · Inter vs JetBrains Mono for figures. Then round 3 on the kit.

## Thompson Motor · after-service app + landing (`thompson-motor-aftersales`)
- Brief, research, wall (16 shipped screens), Noor's cut: `data/projects/thompson-motor-aftersales/`.
- Design system v0.1 (kilometre-stone brand, graphite/paper/milestone yellow, Anek for Latin + Indic): `src/studio/designs/thompson/`, style frame `thompsonStyleFrame.tsx`.
- Round 1: `thompson.dir-a/b/c.tsx` (app 360×800 ×5 + landing 1440) on Board file "Thompson Motor · After-service app + landing page · Studio". Self-rated A 7, B 6.5–7, C 6–6.5.
- **Next:** re-run Arthur's visual verdict on round 1 (it was stopped at handoff). Known issue: all three share the dark-road + milestone idea — Arthur should say if they're one direction and what a truly different one would be. Owner to accept: yellow, non-blue brand; SOS top-right. Native-speaker pass for Hindi/Tamil/Telugu.
- Small exporter difference seen: B home's language button loses its circle outline on the Board.

## Board
Figma parity: all 89 Codex audit points addressed; pan/zoom performance pass done (camera outside React state). Export now keeps scaled previews proportional and `<br>` breaks.
