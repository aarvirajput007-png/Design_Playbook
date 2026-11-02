/**
 * Verifies every "Seen in" candidate in a real browser and screenshots the live page.
 *
 *   PLAYWRIGHT_DIR=<folder containing node_modules/playwright> npx tsx scripts/refs/capture.ts [componentId…]
 *
 * A candidate is kept only when the page loads (<400), is not a not-found page, and its title or
 * main heading matches the pattern's keyword. Kept references go to data/refs.json with a
 * screenshot in public/refs/; references people added by hand (source "user") are never touched.
 */
import { createRequire } from 'node:module';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ATLASSIAN, CANDIDATES, CARBON, HIG, M3, POLARIS, PRIMER, type Platform } from './candidates.ts';
import type { PatternRef } from '../../src/types.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const IMG_DIR = path.join(ROOT, 'public/refs');
const DATA = path.join(ROOT, 'data/refs.json');
const CHROME = process.env.HOME + '/Library/Caches/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const { chromium } = createRequire(path.join(process.env.PLAYWRIGHT_DIR ?? ROOT, 'x.js'))('playwright');

interface Job {
  component: string;
  brand: string;
  platform: Platform;
  url: string;
  label: string;
  match: RegExp;
  source: 'guideline' | 'product';
}

const only = process.argv.slice(2);
const jobs: Job[] = [];
for (const [component, c] of Object.entries(CANDIDATES)) {
  if (only.length && !only.includes(component)) continue;
  const m = new RegExp(c.match ?? '.', 'i');
  if (c.hig) jobs.push({ component, brand: 'Apple', platform: 'ios', url: HIG(c.hig), label: 'Human Interface Guidelines', match: m, source: 'guideline' });
  if (c.m3) jobs.push({ component, brand: 'Google', platform: 'android', url: M3(c.m3), label: 'Material 3', match: m, source: 'guideline' });
  if (c.polaris) jobs.push({ component, brand: 'Shopify', platform: 'web', url: POLARIS(c.polaris), label: 'Polaris', match: m, source: 'guideline' });
  // design-system pages are titled with the component's own name: check for the slug's first word
  // titled with the component's own name; the pattern keyword also counts ("Text field" for textfield)
  const named = (slug: string) => new RegExp(`${slug.split('-')[0]}${c.match ? `|${c.match}` : ''}`, 'i');
  if (c.primer) jobs.push({ component, brand: 'GitHub', platform: 'web', url: PRIMER(c.primer), label: 'Primer', match: named(c.primer), source: 'guideline' });
  if (c.carbon) jobs.push({ component, brand: 'IBM', platform: 'web', url: CARBON(c.carbon), label: 'Carbon', match: named(c.carbon), source: 'guideline' });
  if (c.atlassian) jobs.push({ component, brand: 'Atlassian', platform: 'web', url: ATLASSIAN(c.atlassian), label: 'Atlassian Design System', match: named(c.atlassian), source: 'guideline' });
  for (const [brand, platform, url, title, match] of c.extra ?? []) jobs.push({ component, brand, platform, url, label: title, match: new RegExp(match, 'i'), source: 'product' });
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const today = new Date().toISOString().slice(0, 10);

await mkdir(IMG_DIR, { recursive: true });
const existing: Record<string, PatternRef[]> = JSON.parse(await readFile(DATA, 'utf8').catch(() => '{}'));
const kept: Record<string, PatternRef[]> = {};
/** network failures prove nothing about the page: those jobs keep their last verified result */
const unreachable = new Set<string>();
const rejected: string[] = [];

const browser = await chromium.launch({ executablePath: CHROME });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 }, deviceScaleFactor: 1, locale: 'en-US' });

async function run(job: Job) {
  const page = await ctx.newPage();
  try {
    const res = await page.goto(job.url, { waitUntil: 'domcontentloaded', timeout: 35000 });
    await page.waitForTimeout(3500);
    if (!res || res.status() >= 400) throw new Error(`HTTP ${res?.status() ?? 'none'}`);
    const { title, heading } = await page.evaluate(() => ({
      title: document.title,
      heading: (document.querySelector('main h1, h1')?.textContent ?? '').trim(),
    }));
    const text = `${title} ${heading}`;
    if (/not found|404|page doesn.t exist|no longer available/i.test(text)) throw new Error('not-found page');
    if (!job.match.test(text)) throw new Error(`heading "${heading || title}" does not name the pattern`);
    // clear cookie banners before the shot
    for (const name of [/^accept( all)?$/i, /^agree$/i, /^got it$/i, /^ok$/i]) {
      const b = page.getByRole('button', { name }).first();
      if (await b.isVisible().catch(() => false)) await b.click().catch(() => {});
    }
    await page.waitForTimeout(400);
    const file = `${job.component}--${slug(job.brand)}-${job.platform}.jpg`;
    // prefer the page's first large illustration of the pattern; fall back to the viewport
    const hero = await page.evaluateHandle(() => {
      const els = [...document.querySelectorAll('main img, main picture, main video, main figure, article img, article figure, img')] as HTMLElement[];
      return els.find((e) => {
        const r = e.getBoundingClientRect();
        return r.width >= 420 && r.height >= 220 && r.top < 2400;
      }) ?? null;
    });
    const el = hero.asElement();
    if (el) {
      await el.scrollIntoViewIfNeeded().catch(() => {});
      await el.screenshot({ path: path.join(IMG_DIR, file), type: 'jpeg', quality: 72 });
    } else {
      await page.screenshot({ path: path.join(IMG_DIR, file), type: 'jpeg', quality: 72 });
    }
    (kept[job.component] ??= []).push({
      brand: job.brand,
      platform: job.platform,
      title: job.source === 'guideline' ? `${job.label} · ${heading || title}` : job.label,
      url: job.url,
      image: `/refs/${file}`,
      source: job.source,
      checked: today,
    });
    console.log('kept    ', job.component.padEnd(18), job.brand.padEnd(8), heading || title);
  } catch (e) {
    if (/ERR_INTERNET|ERR_NAME|ERR_CONNECTION|ERR_NETWORK|ERR_TIMED_OUT|Timeout \d+ms/.test((e as Error).message)) {
      unreachable.add(job.url);
      console.log('offline ', job.component.padEnd(18), job.brand.padEnd(8), 'kept last verified result');
      return;
    }
    rejected.push(`${job.component} ${job.brand} ${job.url} — ${(e as Error).message}`);
    console.log('rejected', job.component.padEnd(18), job.brand.padEnd(8), (e as Error).message);
  } finally {
    await page.close();
  }
}

for (let i = 0; i < jobs.length; i += 4) await Promise.all(jobs.slice(i, i + 4).map(run));
await browser.close();

// merge: re-verified entries replace their component's automatic refs; hand-added refs stay
const out: Record<string, PatternRef[]> = { ...existing };
for (const component of new Set(jobs.map((j) => j.component))) {
  const user = (existing[component] ?? []).filter((r) => r.source === 'user');
  const carried = (existing[component] ?? []).filter((r) => r.source !== 'user' && unreachable.has(r.url));
  const auto = [...(kept[component] ?? []), ...carried];
  if (user.length || auto.length) out[component] = [...auto, ...user];
  else delete out[component];
}
await writeFile(DATA, JSON.stringify(out, null, 1));
console.log(`\n${jobs.length - rejected.length - unreachable.size} kept, ${rejected.length} rejected, ${unreachable.size} unreachable (unchanged) across ${new Set(jobs.map((j) => j.component)).size} components`);
if (rejected.length) await writeFile(path.join(ROOT, 'scripts/refs/rejected.txt'), rejected.join('\n') + '\n');
