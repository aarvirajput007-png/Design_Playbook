import { chromium } from 'playwright';
import fs from 'node:fs';
const b = await chromium.launch({ executablePath: process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-mac-arm64/chrome-headless-shell' });
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, permissions: ['clipboard-read','clipboard-write'] });
const p = await ctx.newPage();
await p.addInitScript(() => { for (const m of ['scrollTo','scroll','scrollBy','scrollIntoView']) { const o = Element.prototype[m]; Element.prototype[m] = function (...a) { o.apply(this, a); return Promise.resolve(); }; } });
const out = [];
await p.goto('http://localhost:5181/#/library'); await p.waitForTimeout(2000);
const n = await p.locator('article').count();
console.log('tiles:', n);
for (let k = 0; k < n; k += 1) {
  const t = p.locator('article').nth(k);
  await t.scrollIntoViewIfNeeded(); await p.waitForTimeout(60);
  const name = (await t.locator('h3, [class*=font-medium]').first().textContent().catch(() => null))?.trim() ?? 'tile ' + k;
  await t.locator('.tile-canvas').hover().catch(() => {});
  const btn = t.getByRole('button', { name: 'Copy for Figma' });
  if (!(await btn.count())) { out.push({ k, name, err: 'no button' }); continue; }
  try {
    await btn.click({ timeout: 3000 });
    await p.waitForTimeout(k === 0 ? 2000 : 250);
    const txt = await p.evaluate(() => navigator.clipboard.readText());
    const mm = txt.match(/<!--PLAYBOOK_FIGMA:([A-Za-z0-9+/=]+)-->/);
    if (!mm) { out.push({ k, name, err: 'no payload' }); continue; }
    out.push({ k, name, payload: JSON.parse(Buffer.from(mm[1], 'base64').toString('utf8')) });
  } catch (e) { out.push({ k, name, err: String(e).slice(0, 120) }); }
}
fs.writeFileSync('scripts/paste-qa/sweep-payloads.json', JSON.stringify(out));
console.log('ok', out.filter(o => o.payload).length, 'err', out.filter(o => o.err).length);
await b.close();
