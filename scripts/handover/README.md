# Moving the project to another machine

Git carries the code and project data. A few folders stay out of git on purpose
(client screenshots, the 64 MB Form bundle, Board history), and Claude's memory lives
outside the repo. Those travel in `playbook-local.zip`.

1. `git clone https://github.com/aarvirajput007-png/Design_Playbook.git && cd Design_Playbook`
2. `bash scripts/handover/restore.sh /path/to/playbook-local.zip`
3. Put your OpenAI and Gemini keys in `.env` (never committed).
4. `npm install && npm run dev`

What the zip holds: data/form-handoff, data/figma-pastes, data/board-snapshots,
data/boards backups and test boards, data/assets, public/studio, small local caches,
and the Claude memory folder.
