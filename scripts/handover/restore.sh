#!/usr/bin/env bash
# Restores the local-only folders git does not carry (see scripts/handover/README.md).
# Usage, from the project root after cloning:  bash scripts/handover/restore.sh ~/Downloads/playbook-local.zip
set -euo pipefail
ZIP="${1:?pass the path to playbook-local.zip}"
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
TMP="$(mktemp -d)"
unzip -q "$ZIP" -d "$TMP"

# 1. project folders: copied into place, existing files are never overwritten
rsync -a --ignore-existing "$TMP/project/" "$ROOT/"

# 2. Claude memory: Claude Code keys a project by its path with every non-alphanumeric character as "-"
SLUG="$(printf '%s' "$ROOT" | sed 's/[^A-Za-z0-9]/-/g')"
MEM="$HOME/.claude/projects/$SLUG/memory"
mkdir -p "$MEM"
rsync -a --ignore-existing "$TMP/claude-memory/" "$MEM/"

rm -rf "$TMP"
[ -f "$ROOT/.env" ] || printf 'OPENAI_API_KEY=\nGEMINI_API_KEY=\n' > "$ROOT/.env"
echo "Restored local folders into $ROOT"
echo "Restored Claude memory into $MEM"
echo "Next: add your keys to .env, then npm install && npm run dev"
