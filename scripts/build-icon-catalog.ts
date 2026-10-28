/**
 * Builds data/icons.json from the full Lucide set.
 *
 *   npm run icons                       # fetches tags for the installed lucide version from unpkg
 *   LUCIDE_TAGS=./tags.json npm run icons
 *
 * Every icon gets search tags and a `group` (sorted by name first, then tags). Icons already in
 * data/icons.json that carry SF Symbol / Material names are kept as the curated "essential" set.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { icons } from 'lucide-react';
import type { IconEntry } from '../src/types';

const OUT = new URL('../data/icons.json', import.meta.url);

/** Priority order matters: the first group whose keywords hit wins (e.g. calendar-check is Time, not Status). */
const GROUPS: [string, string[]][] = [
  ['Weather', ['weather', 'sun', 'rain', 'snow', 'wind', 'thermometer', 'umbrella', 'tornado', 'haze', 'cloudy', 'lightning', 'rainbow', 'sunrise', 'sunset', 'snowflake']],
  ['Time', ['calendar', 'clock', 'timer', 'alarm', 'hourglass', 'history', 'time', 'date']],
  ['Devices', ['smartphone', 'tablet', 'laptop', 'monitor', 'computer', 'keyboard', 'mouse', 'printer', 'cpu', 'battery', 'plug', 'usb', 'wifi', 'bluetooth', 'signal', 'server', 'router', 'cable', 'watch', 'cast', 'hard', 'drive', 'device', 'memory', 'nfc', 'radar', 'satellite']],
  ['Media', ['play', 'pause', 'music', 'video', 'film', 'camera', 'image', 'images', 'photo', 'volume', 'speaker', 'audio', 'mic', 'podcast', 'tv', 'radio', 'disc', 'headphones', 'skip', 'rewind', 'forward', 'repeat', 'shuffle', 'clapperboard', 'cassette', 'record', 'gallery', 'captions', 'subtitles', 'aperture', 'projector']],
  ['Communication', ['message', 'messages', 'mail', 'mails', 'chat', 'phone', 'send', 'inbox', 'contact', 'voicemail', 'at', 'speech', 'comment', 'reply', 'megaphone', 'rss']],
  ['Charts & data', ['chart', 'graph', 'analytics', 'statistics', 'table', 'database', 'sigma', 'trending', 'gauge', 'presentation', 'kanban', 'pie', 'sheet', 'spreadsheet']],
  ['Files', ['file', 'files', 'folder', 'folders', 'archive', 'clipboard', 'paperclip', 'save', 'download', 'upload', 'document', 'notebook', 'book', 'books', 'library', 'sticky', 'scroll', 'newspaper']],
  ['Commerce', ['shopping', 'cart', 'bag', 'store', 'wallet', 'credit', 'dollar', 'euro', 'pound', 'rupee', 'yen', 'currency', 'coins', 'banknote', 'receipt', 'ticket', 'percent', 'tag', 'tags', 'gift', 'package', 'truck', 'piggy', 'bank', 'money', 'barcode', 'shop', 'basket', 'handbag']],
  ['Security', ['lock', 'unlock', 'key', 'shield', 'fingerprint', 'password', 'security', 'vault', 'scan']],
  ['People', ['user', 'users', 'person', 'people', 'baby', 'hand', 'hands', 'accessibility', 'contact', 'face', 'smile', 'frown', 'heart', 'thumbs', 'handshake', 'venus', 'mars']],
  ['Maps & travel', ['map', 'pin', 'navigation', 'compass', 'globe', 'earth', 'route', 'car', 'bus', 'bike', 'plane', 'train', 'tram', 'ship', 'sailboat', 'fuel', 'parking', 'building', 'hotel', 'tent', 'mountain', 'location', 'locate', 'travel', 'luggage', 'anchor', 'signpost', 'milestone', 'castle', 'church', 'school', 'house', 'home', 'factory', 'warehouse']],
  ['Food & drink', ['food', 'drink', 'coffee', 'cup', 'wine', 'beer', 'pizza', 'apple', 'cherry', 'cake', 'cookie', 'utensils', 'chef', 'ice', 'egg', 'sandwich', 'soup', 'carrot', 'croissant', 'salad', 'milk', 'beef', 'fish', 'grape', 'citrus', 'banana', 'candy', 'popcorn', 'dessert', 'martini', 'glass', 'bottle']],
  ['Nature & animals', ['leaf', 'tree', 'trees', 'flower', 'plant', 'sprout', 'animal', 'bird', 'cat', 'dog', 'rabbit', 'squirrel', 'turtle', 'paw', 'bone', 'feather', 'shell', 'snail', 'rat', 'worm', 'rose', 'clover', 'shrub', 'mountain', 'waves', 'nature', 'bee', 'panda']],
  ['Health & science', ['health', 'medical', 'pill', 'pills', 'syringe', 'stethoscope', 'hospital', 'activity', 'dna', 'microscope', 'flask', 'atom', 'test', 'brain', 'ambulance', 'cross', 'bandage', 'heartbeat', 'pulse', 'virus', 'science', 'radiation', 'biohazard', 'telescope', 'orbit']],
  ['Development', ['code', 'terminal', 'git', 'braces', 'brackets', 'binary', 'regex', 'variable', 'function', 'webhook', 'api', 'component', 'blocks', 'workflow', 'container', 'bot', 'bug', 'cloud', 'network', 'square-code', 'file-code']],
  ['Text & editing', ['text', 'letter', 'font', 'heading', 'bold', 'italic', 'underline', 'strikethrough', 'subscript', 'superscript', 'list', 'pilcrow', 'quote', 'pen', 'pencil', 'eraser', 'highlighter', 'type', 'spell', 'wrap', 'indent', 'outdent', 'baseline', 'case', 'signature', 'brush', 'paintbrush', 'palette', 'pipette', 'scissors', 'wand', 'edit', 'copy', 'paste', 'undo', 'redo']],
  ['Arrows & navigation', ['arrow', 'arrows', 'chevron', 'chevrons', 'move', 'corner', 'menu', 'panel', 'sidebar', 'refresh', 'rotate', 'redo', 'undo', 'external', 'log', 'expand', 'shrink', 'maximize', 'minimize', 'fullscreen', 'navigation', 'iteration', 'repeat']],
  ['Status & alerts', ['check', 'x', 'alert', 'warning', 'info', 'help', 'question', 'badge', 'ban', 'loader', 'bell', 'notification', 'octagon', 'error', 'success', 'flag', 'star', 'bookmark', 'eye', 'circle-dot', 'shield-check']],
  ['Gaming & fun', ['game', 'gamepad', 'dice', 'puzzle', 'trophy', 'medal', 'award', 'crown', 'party', 'ghost', 'sword', 'swords', 'joystick', 'sparkles', 'sparkle', 'rocket', 'skull', 'wand', 'drama', 'ferris', 'tickets', 'balloon']],
  ['Tools & settings', ['settings', 'cog', 'wrench', 'hammer', 'tool', 'slider', 'sliders', 'toggle', 'filter', 'funnel', 'power', 'construction', 'drill', 'ruler', 'axe', 'shovel', 'magnet', 'search', 'zoom', 'trash', 'link', 'unlink', 'share', 'plus', 'minus', 'more', 'ellipsis', 'grip', 'pin', 'paperclip']],
  ['Shapes & layout', ['square', 'squares', 'circle', 'circles', 'triangle', 'hexagon', 'pentagon', 'diamond', 'shape', 'shapes', 'layout', 'grid', 'columns', 'rows', 'frame', 'layers', 'align', 'crop', 'spline', 'vector', 'box', 'boxes', 'cylinder', 'cone', 'torus', 'group', 'ungroup', 'component', 'dot']],
];

const pascal = (kebab: string) => kebab.split('-').map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join('');
const words = (s: string) => s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

function groupFor(kebab: string, tags: string[]): string {
  const nameTokens = new Set(kebab.split('-'));
  for (const [g, kws] of GROUPS) if (kws.some((k) => nameTokens.has(k) || (k.includes('-') && kebab.includes(k)))) return g;
  const tagTokens = new Set(tags.flatMap(words));
  for (const [g, kws] of GROUPS) if (kws.some((k) => tagTokens.has(k))) return g;
  return 'Other';
}

async function loadTags(version: string): Promise<Record<string, string[]>> {
  if (process.env.LUCIDE_TAGS) return JSON.parse(await readFile(process.env.LUCIDE_TAGS, 'utf8'));
  const res = await fetch(`https://unpkg.com/lucide-static@${version}/tags.json`);
  if (!res.ok) throw new Error(`tags.json: HTTP ${res.status}`);
  return res.json();
}

/* Designer vocabulary Lucide's own tags miss: what people actually type when hunting a glyph. */
const SYNONYMS: Record<string, string[]> = {
  Square: ['checkbox', 'unchecked'],
  SquareCheck: ['checkbox', 'checked', 'checkbox checked'],
  SquareCheckBig: ['checkbox', 'checked'],
  ListChecks: ['checklist', 'checkbox'],
  CopyCheck: ['checkbox'],
  Circle: ['radio', 'radio button', 'unselected'],
  CircleDot: ['radio', 'radio button', 'selected'],
  CircleCheck: ['radio', 'success', 'done'],
  ChevronDown: ['dropdown', 'caret', 'expand', 'select'],
  ChevronUp: ['caret', 'collapse'],
  ChevronRight: ['caret', 'disclosure'],
  ChevronLeft: ['caret'],
  ChevronsUpDown: ['dropdown', 'select', 'sort'],
  EllipsisVertical: ['kebab', 'kebab menu'],
  Ellipsis: ['meatball', 'meatball menu'],
  LoaderCircle: ['spinner', 'activity indicator'],
  Loader: ['activity indicator'],
  User: ['avatar', 'profile'],
  UserRound: ['avatar', 'profile'],
  CircleUser: ['avatar', 'profile picture', 'account'],
  CircleUserRound: ['avatar', 'profile picture', 'account'],
  Search: ['magnifier', 'magnifying glass'],
  X: ['close', 'dismiss', 'cancel'],
  Settings: ['gear', 'cog', 'preferences'],
  Settings2: ['preferences', 'sliders'],
  SlidersHorizontal: ['filter', 'adjust', 'preferences'],
  Funnel: ['filters'],
  Bell: ['notification', 'notifications'],
  TriangleAlert: ['warning', 'error', 'caution'],
  CircleAlert: ['error', 'warning'],
  Star: ['favorite', 'favourite', 'rating', 'bookmark'],
  Heart: ['like', 'favorite', 'favourite'],
  Send: ['submit', 'paper plane'],
  Plus: ['add', 'create', 'new'],
  Minus: ['remove', 'subtract'],
  Eye: ['show', 'visible', 'password'],
  EyeOff: ['hide', 'hidden', 'password'],
  Lock: ['secure', 'password', 'private'],
  House: ['home'],
  Trash2: ['delete', 'bin', 'remove'],
  Pencil: ['edit', 'rename'],
  GripVertical: ['drag', 'drag handle', 'reorder'],
  ArrowUpDown: ['sort'],
  ArrowLeft: ['back'],
  ArrowRight: ['next', 'forward', 'continue'],
  Undo2: ['undo', 'revert'],
  Redo2: ['redo', 'repeat'],
  ExternalLink: ['external', 'open in new tab'],
  SquareArrowOutUpRight: ['external', 'open in new tab'],
  Image: ['photo', 'picture'],
  Calendar: ['date', 'schedule'],
  Clock: ['time', 'history'],
  Paperclip: ['attachment', 'attach'],
  Share: ['export'],
  Share2: ['export'],
  Sparkles: ['ai', 'magic', 'generate'],
};

const { version } = JSON.parse(await readFile(new URL('../node_modules/lucide-react/package.json', import.meta.url), 'utf8'));
const tags = await loadTags(version);
for (const [name, extra] of Object.entries(SYNONYMS)) {
  const kebab = name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
  if (tags[kebab]) tags[kebab] = [...new Set([...tags[kebab], ...extra])];
}
const existing: IconEntry[] = JSON.parse(await readFile(OUT, 'utf8').catch(() => '[]'));
const curated = new Map(existing.filter((i) => i.sf || i.material).map((i) => [i.name, i]));

const out: IconEntry[] = [];
for (const [kebab, t] of Object.entries(tags)) {
  const name = pascal(kebab);
  if (!(name in icons)) continue; // tags.json can list names this lucide-react build does not ship
  const c = curated.get(name);
  out.push({
    name,
    slug: kebab,
    ...(c ? { sf: c.sf, material: c.material, essential: true } : {}),
    useCases: c?.useCases ?? [],
    tags: t,
    group: groupFor(kebab, t),
  });
}
// curated first in their hand-picked order, then the rest A–Z
const order = [...curated.keys()];
out.sort((a, b) => {
  const ia = order.indexOf(a.name), ib = order.indexOf(b.name);
  if (ia !== -1 || ib !== -1) return (ia === -1 ? 1e9 : ia) - (ib === -1 ? 1e9 : ib);
  return a.name.localeCompare(b.name);
});

await writeFile(OUT, JSON.stringify(out, null, 1) + '\n');
const counts = Object.entries(out.reduce<Record<string, number>>((m, i) => ((m[i.group!] = (m[i.group!] ?? 0) + 1), m), {})).sort((a, b) => b[1] - a[1]);
console.log(`${out.length} icons (${out.filter((i) => i.essential).length} essential, ${curated.size - out.filter((i) => i.essential).length} curated not found)`);
console.log(counts.map(([g, n]) => `${g} ${n}`).join(' · '));
