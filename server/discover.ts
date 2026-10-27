import { XMLParser } from 'fast-xml-parser';
import { createHash } from 'node:crypto';
import type { DiscoverEntry, DiscoverResponse, Feed } from '../src/types.ts';
import { readJson, writeJson } from './store.ts';

const CACHE_FILE = 'discover-cache.json';
const CACHE_MS = 6 * 60 * 60 * 1000;
const PER_FEED = 15;

const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '@_', textNodeName: '#text' });

const TAG_RULES: [string, RegExp][] = [
  ['AI', /\b(ai|llm|gpt|machine learning|generative|agent|copilot)\b/i],
  ['Accessibility', /\b(accessib|a11y|wcag|screen reader|inclusive)/i],
  ['Typography', /\b(typograph|font|typeface|lettering)/i],
  ['Color', /\b(colou?r|palette|contrast|gradient)/i],
  ['Motion', /\b(motion|animation|animate|transition|micro-?interaction)/i],
  ['Design systems', /\b(design system|tokens?|component librar)/i],
  ['Figma', /\bfigma\b/i],
  ['iOS', /\b(ios|iphone|ipad|swiftui|apple|visionos|liquid glass)\b/i],
  ['Android', /\b(android|material (design|3|you)|m3|jetpack|wear os)\b/i],
  ['Web', /\b(css|html|web|browser|javascript|frontend)\b/i],
  ['Research', /\b(research|usability|user test|interview|survey|heuristic)/i],
  ['UX writing', /\b(ux writing|microcopy|content design)/i],
  ['Career', /\b(career|portfolio|hiring|job|interview tips)/i],
];

function text(v: unknown): string {
  if (v == null) return '';
  if (typeof v === 'string' || typeof v === 'number') return String(v);
  if (Array.isArray(v)) return text(v[0]);
  if (typeof v === 'object') {
    const o = v as Record<string, unknown>;
    return text(o['#text'] ?? o['@_href'] ?? '');
  }
  return '';
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#8217;|&rsquo;/g, '’')
    .replace(/&#8216;|&lsquo;/g, '‘')
    .replace(/&#8220;|&ldquo;/g, '“')
    .replace(/&#8221;|&rdquo;/g, '”')
    .replace(/&#8230;|&hellip;/g, '…')
    .replace(/&#\d+;/g, '')
    .replace(/&[a-z]+;/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function firstImage(...htmls: string[]): string | undefined {
  for (const h of htmls) {
    const m = h.match(/<img[^>]+src=["']([^"']+)["']/i);
    if (m) return m[1];
  }
  return undefined;
}

function mediaUrl(item: Record<string, unknown>): string | undefined {
  for (const key of ['media:content', 'media:thumbnail', 'enclosure']) {
    const raw = item[key];
    const node = (Array.isArray(raw) ? raw[0] : raw) as Record<string, unknown> | undefined;
    const url = node?.['@_url'];
    if (typeof url === 'string' && (key !== 'enclosure' || String(node?.['@_type'] ?? '').startsWith('image'))) return url;
  }
  return undefined;
}

export function tagFor(textBlob: string): string[] {
  return TAG_RULES.filter(([, re]) => re.test(textBlob)).map(([t]) => t);
}

export function entryId(link: string): string {
  return createHash('sha1').update(link).digest('hex').slice(0, 12);
}

function asArray<T>(v: T | T[] | undefined): T[] {
  return v == null ? [] : Array.isArray(v) ? v : [v];
}

function parseFeed(xml: string, feed: Feed): DiscoverEntry[] {
  const doc = parser.parse(xml);
  const rssItems = asArray(doc?.rss?.channel?.item) as Record<string, unknown>[];
  const atomItems = asArray(doc?.feed?.entry) as Record<string, unknown>[];

  const rss = rssItems.map((it) => {
    const html = text(it['content:encoded']) || text(it.description);
    return {
      title: stripHtml(text(it.title)),
      link: text(it.link) || text(it.guid),
      date: text(it.pubDate) || text(it['dc:date']),
      html,
      image: mediaUrl(it) ?? firstImage(html),
    };
  });

  const atom = atomItems.map((it) => {
    const links = asArray(it.link as Record<string, unknown> | Record<string, unknown>[]);
    const alt = links.find((l) => !l['@_rel'] || l['@_rel'] === 'alternate') ?? links[0];
    const html = text(it.content) || text(it.summary);
    return {
      title: stripHtml(text(it.title)),
      link: typeof alt === 'object' ? String(alt?.['@_href'] ?? '') : text(alt),
      date: text(it.published) || text(it.updated),
      html,
      image: mediaUrl(it) ?? firstImage(html),
    };
  });

  return [...rss, ...atom]
    .filter((e) => e.title && e.link)
    .slice(0, PER_FEED)
    .map((e) => {
      const summary = stripHtml(e.html).slice(0, 260);
      const parsed = e.date ? new Date(e.date) : undefined;
      return {
        id: entryId(e.link),
        title: e.title,
        link: e.link,
        source: feed.name,
        date: parsed && !Number.isNaN(parsed.getTime()) ? parsed.toISOString() : undefined,
        summary,
        image: e.image,
        tags: tagFor(`${e.title} ${summary}`),
      };
    });
}

async function fetchFeed(feed: Feed): Promise<DiscoverEntry[]> {
  const res = await fetch(feed.url, {
    headers: { 'user-agent': 'DesignPlaybook/0.1 (+local)', accept: 'application/rss+xml, application/atom+xml, text/xml, */*' },
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return parseFeed(await res.text(), feed);
}

let memory: DiscoverResponse | null = null;

export async function getDiscover(force = false): Promise<DiscoverResponse> {
  if (!memory) memory = await readJson<DiscoverResponse | null>(CACHE_FILE, null);
  const fresh = memory && Date.now() - new Date(memory.fetchedAt).getTime() < CACHE_MS;
  if (memory && fresh && !force) return memory;

  const feeds = await readJson<Feed[]>('feeds.json', []);
  const results = await Promise.allSettled(feeds.map(fetchFeed));
  const entries: DiscoverEntry[] = [];
  const errors: DiscoverResponse['errors'] = [];
  results.forEach((r, i) => {
    if (r.status === 'fulfilled') entries.push(...r.value);
    else errors.push({ source: feeds[i].name, message: String(r.reason?.message ?? r.reason) });
  });

  // Every feed failing (e.g. offline) should not wipe a previously good cache.
  if (entries.length === 0 && memory) return { ...memory, errors };

  entries.sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));
  memory = { entries, fetchedAt: new Date().toISOString(), errors };
  await writeJson(CACHE_FILE, memory);
  return memory;
}
