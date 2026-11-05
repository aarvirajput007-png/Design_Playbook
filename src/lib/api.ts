import type { Project, TeamProfile } from '../studio/types';
import type { TrendTalks, TrendTalkRequest } from '../studio/trends';
import type { Lesson } from '../studio/lessons';
import type { IllusFamilies, IllusItem, IllusRequest } from '../illustrations/familyTypes';
import type { Brain } from '../brain/types';
import type { PatternLogic, PatternRef, Asset, AssetFolder, AssetLibrary, DiscoverEntry, DiscoverResponse, IconEntry, LibraryItem, LogoEntry, LogoLibrary, UxLaw } from '../types';

export interface LogoCandidate {
  title: string;
  name: string;
  thumb: string;
  mime: string;
  width: number;
  height: number;
  page: string;
  license: string;
  author: string;
}

async function json<T>(res: Response): Promise<T> {
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  return res.json() as Promise<T>;
}

const send = (method: string, body?: unknown): RequestInit => ({
  method,
  headers: { 'content-type': 'application/json' },
  body: body === undefined ? undefined : JSON.stringify(body),
});

export const api = {
  library: () => fetch('/api/library').then(json<LibraryItem[]>),
  saveItem: (item: LibraryItem) => fetch(`/api/library/${item.id}`, send('PUT', item)).then(json<LibraryItem>),
  icons: () => fetch('/api/icons').then(json<IconEntry[]>),
  logos: () => fetch('/api/logos').then(json<LogoLibrary>),
  /** Wikimedia Commons candidates for a brand name */
  searchLogos: (q: string) => fetch(`/api/logos/search?q=${encodeURIComponent(q)}`).then(json<LogoCandidate[]>),
  importLogo: (title: string, name?: string, aliases?: string[]) => fetch('/api/logos/import', send('POST', { title, name, aliases })).then(json<LogoEntry>),
  uploadLogo: (file: File) => fetch(`/api/logos/upload?name=${encodeURIComponent(file.name)}`, { method: 'POST', headers: { 'content-type': file.type || 'application/octet-stream' }, body: file }).then(json<LogoEntry>),
  updateLogo: (id: string, patch: { name?: string; aliases?: string[] }) => fetch(`/api/logos/${id}`, send('PATCH', patch)).then(json<LogoEntry>),
  deleteLogo: (id: string) => fetch(`/api/logos/${id}`, send('DELETE')).then(json<{ ok: boolean }>),
  uxLaws: () => fetch('/api/ux-laws').then(json<UxLaw[]>),
  discover: (refresh = false) => fetch(`/api/discover${refresh ? '?refresh=1' : ''}`).then(json<DiscoverResponse>),
  saved: () => fetch('/api/discover/saved').then(json<DiscoverEntry[]>),
  save: (e: Partial<DiscoverEntry>) => fetch('/api/discover/saved', send('POST', e)).then(json<DiscoverEntry>),
  logic: () => fetch('/api/logic').then(json<Record<string, PatternLogic>>),
  projects: () => fetch('/api/projects').then(json<Project[]>),
  project: (id: string) => fetch(`/api/projects/${id}`).then(json<Project>),
  /** base = the project's updatedAt when it was loaded; the server refuses to overwrite newer work */
  saveProject: (p: Project, base?: string) =>
    fetch(`/api/projects/${p.id}`, { ...send('PUT', p), headers: { 'content-type': 'application/json', ...(base ? { 'if-unmodified-since': base } : {}) } }).then(json<Project>),
  deleteProject: (id: string) => fetch(`/api/projects/${id}`, send('DELETE')).then(json<{ ok: boolean }>),
  /** the project brain; refresh forces a new measurement of the Board */
  brain: (id: string, refresh = false) => fetch(`/api/projects/${id}/brain${refresh ? '?refresh=1' : ''}`).then(json<Brain>),
  saveBrain: (id: string, patch: Partial<Pick<Brain, 'learned' | 'decisions' | 'patterns' | 'status'>>) => fetch(`/api/projects/${id}/brain`, send('PUT', patch)).then(json<Brain>),
  team: () => fetch('/api/team').then(json<Record<string, TeamProfile>>),
  lessons: () => fetch('/api/studio-lessons').then(json<Lesson[]>),
  trendTalks: () => fetch('/api/trend-talks').then(json<TrendTalks>),
  requestTrendTalk: (topic: string) => fetch('/api/trend-talks/requests', send('POST', { topic })).then(json<TrendTalkRequest>),
  illusFamilies: () => fetch('/api/illustration-families').then(json<IllusFamilies>),
  illusRef: (f: File) => fetch(`/api/illustration-families/refs?name=${encodeURIComponent(f.name)}`, { method: 'POST', body: f }).then(json<{ file: string }>),
  illusRequest: (r: { brief: string; for: string; count: number; refs: string[] }) => fetch('/api/illustration-families/requests', send('POST', r)).then(json<IllusRequest>),
  illusWithdraw: (id: string) => fetch(`/api/illustration-families/requests/${id}`, send('DELETE')).then(json<{ ok: boolean }>),
  illusMove: (id: string, patch: { family?: string; name?: string }) => fetch(`/api/illustration-families/items/${id}`, send('PATCH', patch)).then(json<IllusItem>),
  illusRemove: (id: string) => fetch(`/api/illustration-families/items/${id}`, send('DELETE')).then(json<{ ok: boolean }>),
  withdrawTrendTalk: (id: string) => fetch(`/api/trend-talks/requests/${id}`, send('DELETE')).then(json<{ ok: boolean }>),
  saveTeam: (id: string, profile: Omit<TeamProfile, 'updatedAt'>) => fetch(`/api/team/${id}`, send('PUT', profile)).then(json<TeamProfile>),
  resetTeam: (id: string) => fetch(`/api/team/${id}`, send('DELETE')).then(json<{ ok: boolean }>),
  refs: () => fetch('/api/refs').then(json<Record<string, PatternRef[]>>),
  addRef: (component: string, ref: Partial<PatternRef> & { image?: string }) => fetch(`/api/refs/${component}`, send('POST', ref)).then(json<PatternRef>),
  removeRef: (component: string, index: number) => fetch(`/api/refs/${component}/${index}`, send('DELETE')).then(json<{ ok: boolean }>),
  assets: () => fetch('/api/assets').then(json<AssetLibrary>),
  assetUrl: (a: Asset) => `/api/assets/file/${a.file}`,
  createFolder: (name: string) => fetch('/api/assets/folders', send('POST', { name })).then(json<AssetFolder>),
  renameFolder: (id: string, name: string) => fetch(`/api/assets/folders/${id}`, send('PATCH', { name })).then(json<AssetFolder>),
  deleteFolder: (id: string) => fetch(`/api/assets/folders/${id}`, send('DELETE')).then(json<{ ok: boolean }>),
  upload: (file: File, folderId: string | null) =>
    fetch(`/api/assets/upload?name=${encodeURIComponent(file.name)}${folderId ? `&folder=${folderId}` : ''}`, { method: 'POST', headers: { 'content-type': file.type }, body: file }).then(json<Asset>),
  updateAsset: (id: string, patch: { name?: string; folderId?: string | null }) => fetch(`/api/assets/${id}`, send('PATCH', patch)).then(json<Asset>),
  deleteAsset: (id: string) => fetch(`/api/assets/${id}`, send('DELETE')).then(json<{ ok: boolean }>),
  unsave: (id: string) => fetch(`/api/discover/saved/${id}`, send('DELETE')).then(json<{ ok: boolean }>),
};
