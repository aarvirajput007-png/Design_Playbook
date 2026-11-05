/**
 * Studio continuity gate: the same page must not dance between its states.
 * Renders a final design's screens in the running app (Vite on :5181) and fails when an element shared
 * by two states of the same page changes size, weight or place (beyond the design's `allowShift`).
 *
 *   node scripts/studio/continuity.mjs <design module> <export name> <kit id>
 *   node scripts/studio/continuity.mjs /src/studio/designs/mcAiWebsite.v3.tsx MC_AI_DESIGN_V3 moneycontrol
 *
 * Needs Playwright: set PLAYWRIGHT to its module path if it isn't resolvable from here, and
 * CHROME to a Chromium binary if Playwright's own isn't installed. Exit code 1 = shifts found.
 */
const [mod, name, kitId] = process.argv.slice(2);
if (!mod || !name) {
  console.error('usage: node scripts/studio/continuity.mjs <design module> <export name> [kit id]');
  process.exit(2);
}
const { chromium } = await import(process.env.PLAYWRIGHT ?? 'playwright');
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const pg = await b.newPage({ viewport: { width: 1400, height: 900 } });
pg.on('pageerror', (e) => console.log('PAGEERROR', e.message));
await pg.goto(process.env.APP ?? 'http://localhost:5181/#/studio');
await pg.waitForTimeout(2000);
const r = await pg.evaluate(
  async ([mod, name, kitId]) => {
    const F = await import('/src/studio/fidelity.tsx');
    const D = (await import(mod))[name];
    const K = await import('/src/styles/kits.ts');
    const kit = (K.KITS ?? []).find((k) => k.id === kitId) ?? K.KITS?.[0];
    return F.continuityCheck(D.screens, kit, D.allowShift ?? []);
  },
  [mod, name, kitId],
);
console.log('same-page pairs:\n  ' + (r.pairs.map((p) => p.join('  ↔  ')).join('\n  ') || 'none'));
console.log(r.shifts.length ? `FAIL ${r.shifts.length} shifts` : 'PASS no shifts');
for (const s of r.shifts) console.log(`  ${s.a.slice(0, 32)} ↔ ${s.b.slice(0, 32)} | "${s.text}" ${s.change}`);
await b.close();
process.exit(r.shifts.length ? 1 : 0);
