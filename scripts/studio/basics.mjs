/**
 * Studio basics gate: everything a final design must pass before Noor scores it or the owner sees it.
 * Craft + lint on every screen, continuity between states of a page, spacing on the 4px grid, the same
 * component at the same size everywhere, one type scale. Exit code 1 = the set goes back to Jules.
 *
 *   node scripts/studio/basics.mjs /src/studio/designs/mcAiWebsite.v3.tsx MC_AI_DESIGN_V3 moneycontrol
 *
 * Needs the app on :5181 and Playwright (PLAYWRIGHT = module path, CHROME = Chromium binary if needed).
 */
const [mod, name, kitId] = process.argv.slice(2);
if (!mod || !name) {
  console.error('usage: node scripts/studio/basics.mjs <design module> <export name> [kit id]');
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
    return F.basicsCheck(D, kit);
  },
  [mod, name, kitId],
);
for (const s of r.sections) {
  console.log(`${s.pass ? 'PASS' : 'FAIL'}  ${s.name}${s.pass ? '' : ` — ${s.findings.length}`}`);
  for (const f of s.findings.slice(0, 25)) console.log(`        ${f}`);
  for (const f of s.waived ?? []) console.log(`        ${f}`);
  if (s.findings.length > 25) console.log(`        … ${s.findings.length - 25} more`);
}
console.log(r.pass ? '\nBASICS PASS' : '\nBASICS FAIL — back to the designer');
await b.close();
process.exit(r.pass ? 0 : 1);
