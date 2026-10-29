# Paste QA — automated Figma-paste fidelity sweep

Run after any change to src/lib/figma-tree.ts / figma-native.ts, with the dev
servers up (`npm run dev:api` + `npm run dev:web`):

```
node scripts/paste-qa/sweep.mjs   # clicks Copy for Figma on every gallery tile, saves sweep-payloads.json
node scripts/paste-qa/lint.mjs    # flags paste risks: overflow (children outgrow a row/column), abs-stack (absolute pile), exotic SVG
```

The lint is a triage list, not a verdict: charts are pixel-pinned stacks by
design, and a marquee track (ticker) legitimately overflows its clipping frame.
Investigate the big overflows first — they are what shifts on paste.

Note: sweep.mjs needs playwright — run `npm i -D playwright` once, or run the copies kept in the session scratchpad.
