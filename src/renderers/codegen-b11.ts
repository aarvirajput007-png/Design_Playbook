/**
 * Code generation for batch 11 — Tool sidebar. Two families:
 *  - rail + panel (web-ide, web-design, ios-pro, m3-rail-list): an activity rail that swaps a side panel.
 *  - chat history (web-chat, ios-glass, ios-drawer, m3-rail-expanded, m3-drawer): New chat + date-grouped recents.
 * Each returns React + Tailwind, SwiftUI and Jetpack Compose (Material 3), filled from the variation spec.
 */
import type { ComponentSpec } from '../types';
import { num, str } from './util';

type Lang = 'react' | 'swiftui' | 'compose';
type Gen = (s: ComponentSpec) => Record<Lang, string>;

const q = (s: string) => JSON.stringify(s);
const pipes = (s: ComponentSpec, k: string) => {
  const raw = str(s, k);
  return raw ? raw.split('|').map((x) => x.trim()) : [];
};
const recs = (s: ComponentSpec, k: string) => pipes(s, k).map((x) => x.split('::').map((y) => y.trim()));
const g = (a: string[], i: number, d = '') => a[i] ?? d;
const or = <T>(a: T[], d: T[]) => (a.length ? a : d);
function kColor(hex: string): string {
  const h = hex.replace('#', '');
  return /^[0-9a-f]{6}$/i.test(h) ? `Color(0xFF${h.toUpperCase()})` : 'MaterialTheme.colorScheme.primary';
}
function swiftColor(hex: string): string {
  const h = hex.replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(h)) return '.accentColor';
  const [r, gg, b] = [0, 2, 4].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(3));
  return `Color(red: ${r}, green: ${gg}, blue: ${b})`;
}
/** Lucide name → SF Symbol / Material icon (best effort, with safe fallbacks). */
const SF: Record<string, string> = { Files: 'doc.on.doc', Search: 'magnifyingglass', GitBranch: 'arrow.triangle.branch', Play: 'play', Blocks: 'square.grid.2x2', Sparkles: 'sparkles', Shapes: 'square.on.circle', Wrench: 'wrench', Braces: 'curlybraces', MessageSquare: 'bubble.left', Compass: 'safari', BookOpen: 'book', Bot: 'cpu', Settings: 'gearshape', NotebookText: 'note.text', Pin: 'pin', Users: 'person.2', Code: 'chevron.left.forwardslash.chevron.right', Lightbulb: 'lightbulb', ListChecks: 'checklist', Tag: 'tag', FolderKanban: 'folder', SquarePen: 'square.and.pencil', Image: 'photo' };
const MI: Record<string, string> = { Files: 'Description', Search: 'Search', GitBranch: 'AccountTree', Play: 'PlayArrow', Blocks: 'Extension', Sparkles: 'AutoAwesome', Shapes: 'Category', Wrench: 'Build', Braces: 'DataObject', MessageSquare: 'ChatBubbleOutline', Compass: 'Explore', BookOpen: 'MenuBook', Bot: 'SmartToy', Settings: 'Settings', SquarePen: 'EditNote', Image: 'Image', FolderKanban: 'Folder', Shapes2: 'Category' };
const sf = (n: string) => SF[n] ?? 'circle';
const mi = (n: string) => MI[n] ?? 'Circle';

/* ---------------- rail + panel ---------------- */
function railPanel(s: ComponentSpec): Record<Lang, string> {
  const kind = str(s, 'kind', 'web-ide');
  const accent = str(s, 'accent', kind.startsWith('ios') ? '#007aff' : kind.startsWith('m3') ? '#6750a4' : '#4f8cff');
  const railRecs = or(
    kind === 'ios-pro' ? recs(s, 'rows').filter((r) => !g(r, 0).startsWith('#')) : kind === 'm3-rail-list' ? recs(s, 'items') : recs(s, 'rail'),
    [['Files', 'Files'], ['Search', 'Search']],
  );
  const rail = railRecs.map((r) => ({ label: g(r, 0), icon: g(r, 1, 'Circle'), badge: g(r, 2) }));
  const active = str(s, 'active', rail[0].label);
  const panelItems =
    kind === 'web-ide'
      ? recs(s, 'tree').map((r) => ({ depth: +g(r, 0, '0'), label: g(r, 2), folder: g(r, 1).startsWith('dir') }))
      : kind === 'web-design'
        ? recs(s, 'layers').map((r) => ({ depth: +g(r, 0, '0'), label: g(r, 2), folder: ['frame', 'section', 'group'].includes(g(r, 1)) }))
        : kind === 'm3-rail-list'
          ? recs(s, 'list').map((r) => ({ depth: 0, label: g(r, 0), folder: false }))
          : rail.map((r) => ({ depth: 0, label: r.label, folder: false }));
  const items = or(panelItems, [{ depth: 0, label: 'README.md', folder: false }]);
  const title = kind === 'web-design' ? 'Layers' : kind === 'web-ide' ? 'Explorer' : str(s, 'title', str(s, 'listTitle', 'Library'));
  const railW = kind === 'web-design' ? 64 : kind === 'm3-rail-list' ? 80 : 48;
  const labelled = kind === 'web-design' || kind === 'm3-rail-list';

  const react = `import { useState } from 'react';
import { ${[...new Set(rail.map((r) => r.icon))].join(', ')} } from 'lucide-react';

const RAIL = ${JSON.stringify(rail, null, 2)} as const;
const ITEMS = ${JSON.stringify(items, null, 2)};

export function ToolSidebar() {
  const [active, setActive] = useState(${q(active)});
  const [selected, setSelected] = useState(ITEMS[0]?.label);
  const icons = { ${[...new Set(rail.map((r) => r.icon))].join(', ')} };
  return (
    <div className="flex h-full text-[13px]">
      <nav aria-label="Tools" className="flex w-[${railW}px] shrink-0 flex-col items-center gap-1 border-r border-black/10 py-2">
        {RAIL.map((r) => {
          const I = icons[r.icon as keyof typeof icons];
          const on = r.label === active;
          return (
            <button key={r.label} aria-label={r.label} aria-pressed={on} onClick={() => setActive(r.label)}
              className={\`relative flex ${labelled ? 'flex-col gap-1 py-1' : 'h-11'} w-full items-center justify-center \${on ? 'text-[${accent}]' : 'text-neutral-500 hover:text-neutral-900'}\`}>
              <span className={\`flex h-7 w-10 items-center justify-center rounded-lg \${on ? 'bg-[${accent}]/15' : ''}\`}><I size={18} strokeWidth={1.5} /></span>
              ${labelled ? '<span className="text-[11px] font-medium">{r.label}</span>' : ''}
              {r.badge && <span className="absolute right-1.5 bottom-1.5 min-w-4 rounded-full bg-[${accent}] px-1 text-[10px] font-bold text-white">{r.badge}</span>}
            </button>
          );
        })}
      </nav>
      <aside aria-label=${q(title)} className="flex w-60 shrink-0 flex-col border-r border-black/10 bg-[#fbfbfa]">
        <h2 className="flex h-9 items-center px-4 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">${title}</h2>
        <ul role="tree" className="flex flex-col px-1">
          {ITEMS.map((it) => (
            <li key={it.label} role="treeitem" aria-selected={selected === it.label} onClick={() => setSelected(it.label)}
              style={{ paddingLeft: 8 + it.depth * 12 }}
              className={\`flex h-7 cursor-default items-center gap-1.5 truncate rounded-md pr-2 font-medium tracking-[-0.005em] \${selected === it.label ? 'border border-black/10 bg-white shadow-sm' : 'hover:bg-black/[0.04]'}\`}>
              <span className="truncate">{it.label}</span>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}`;

  const swiftui = `import SwiftUI

struct ToolSidebar: View {
    struct Entry: Identifiable, Hashable { let id = UUID(); let title: String; let symbol: String; let badge: Int? }
    let entries: [Entry] = [
${rail.map((r) => `        Entry(title: ${q(r.label)}, symbol: ${q(sf(r.icon))}, badge: ${/^\d+$/.test(r.badge) ? r.badge : 'nil'}),`).join('\n')}
    ]
    @State private var selection: Entry.ID?
    @State private var expanded = true

    var body: some View {
        NavigationSplitView {
            List(selection: $selection) {
                Section(${q(title)}, isExpanded: $expanded) {
                    ForEach(entries) { e in
                        Label(e.title, systemImage: e.symbol)
                            .badge(e.badge ?? 0)
                            .tag(e.id)
                    }
                }
            }
            .listStyle(.sidebar)
            .navigationTitle(${q(str(s, 'title', title))})
            .navigationSplitViewColumnWidth(min: 260, ideal: 300, max: 360)
            .toolbar {
                ToolbarItem(placement: .bottomBar) { Button { } label: { Image(systemName: "folder.badge.plus") }.accessibilityLabel("New folder") }
                ToolbarItem(placement: .bottomBar) { Button { } label: { Image(systemName: "square.and.pencil") }.accessibilityLabel("New note") }
            }
        } detail: {
            Text(entries.first { $0.id == selection }?.title ?? "Select an item")
        }
        .tint(${swiftColor(accent)})
    }
}`;

  const compose = `import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp

private data class RailDest(val label: String, val icon: ImageVector, val badge: String?)

@Composable
fun ToolSidebar() {
    val dests = listOf(
${rail.map((r) => `        RailDest(${q(r.label)}, Icons.Outlined.${mi(r.icon)}, ${r.badge ? q(r.badge) : 'null'}),`).join('\n')}
    )
    val items = listOf(${items.slice(0, 8).map((i) => q(i.label)).join(', ')})
    var active by remember { mutableStateOf(${q(active)}) }
    var selected by remember { mutableStateOf(items.first()) }
    Row(Modifier.fillMaxSize()) {
        NavigationRail(
            header = {
                FloatingActionButton(onClick = { }, containerColor = MaterialTheme.colorScheme.primaryContainer) {
                    Icon(Icons.Outlined.EditNote, contentDescription = ${q(str(s, 'fab', 'New'))})
                }
            },
        ) {
            dests.forEach { d ->
                NavigationRailItem(
                    selected = d.label == active,
                    onClick = { active = d.label },
                    icon = { BadgedBox(badge = { d.badge?.let { Badge { Text(it) } } }) { Icon(d.icon, contentDescription = null) } },
                    label = { Text(d.label) },
                    colors = NavigationRailItemDefaults.colors(indicatorColor = MaterialTheme.colorScheme.secondaryContainer),
                )
            }
        }
        Surface(color = MaterialTheme.colorScheme.surfaceContainer, shape = MaterialTheme.shapes.extraLarge, modifier = Modifier.width(${kind === 'm3-rail-list' ? 300 : 240}.dp).fillMaxHeight()) {
            PanelList(${q(title)}, items, selected, accent = ${kColor(accent)}) { selected = it }
        }
    }
}

@Composable
private fun PanelList(title: String, entries: List<String>, selected: String, accent: Color, onSelect: (String) -> Unit) {
    LazyColumn(contentPadding = PaddingValues(8.dp)) {
        item { Text(title, style = MaterialTheme.typography.titleSmall, modifier = Modifier.padding(16.dp, 12.dp)) }
        items(entries.size) { i ->
            val label = entries[i]
            ListItem(
                headlineContent = { Text(label, maxLines = 1, overflow = TextOverflow.Ellipsis) },
                colors = ListItemDefaults.colors(containerColor = if (label == selected) MaterialTheme.colorScheme.secondaryContainer else Color.Transparent),
                modifier = Modifier.clip(MaterialTheme.shapes.large).clickable { onSelect(label) },
                leadingContent = { Icon(Icons.Outlined.Circle, contentDescription = null, tint = accent) },
            )
        }
    }
}`;
  return { react, swiftui, compose };
}

/* ---------------- chat history ---------------- */
function chatHistory(s: ComponentSpec): Record<Lang, string> {
  const kind = str(s, 'kind', 'web-chat');
  const accent = str(s, 'accent', kind.startsWith('ios') ? '#007aff' : kind.startsWith('m3') ? '#6750a4' : '#c4552d');
  const app = str(s, 'app', str(s, 'title', 'Chats'));
  // Normalise every chat kind to [group, title] pairs.
  const raw =
    kind === 'ios-glass'
      ? recs(s, 'chats').map((r) => ['Recent', g(r, 0)])
      : kind === 'm3-rail-expanded'
        ? pipes(s, 'recents').map((t) => ['Recent', t])
        : recs(s, 'recents').map((r) => [g(r, 0, 'Recent'), g(r, 1)]);
  const chats = or(raw, [['Today', 'Untitled chat']]);
  const groups: [string, string[]][] = [];
  chats.forEach(([grp, t]) => {
    const last = groups[groups.length - 1];
    if (last && last[0] === grp) last[1].push(t);
    else groups.push([grp, [t]]);
  });
  const active = str(s, 'activeChat', str(s, 'active', chats[0][1]));
  const user = str(s, 'user', 'Maya Chen');
  const plan = str(s, 'plan', 'Pro plan');
  const width = kind === 'm3-drawer' ? num(s, 'drawerWidth', 304) : kind === 'm3-rail-expanded' ? 248 : num(s, 'sidebarWidth', 264);
  const modal = kind === 'ios-drawer' || kind === 'm3-drawer';

  const react = `import { useState } from 'react';
import { ChevronsUpDown, PanelLeftClose, Search, SquarePen } from 'lucide-react';

const GROUPS = ${JSON.stringify(groups.map(([label, items]) => ({ label, items })), null, 2)};

export function ChatSidebar({ onNewChat }: { onNewChat?: () => void }) {
  const [active, setActive] = useState(${q(active)});
  return (
    <aside aria-label="Chat history" className="flex h-full w-[${width}px] shrink-0 flex-col border-r border-black/[0.08] bg-[#fbfbfa] text-[13px] tracking-[-0.005em] text-neutral-900">
      <header className="flex h-12 items-center gap-2 pl-3 pr-2">
        <span className="font-semibold">${app}</span>
        <button aria-label="Collapse sidebar" className="ml-auto grid size-7 place-items-center rounded-md text-neutral-500 hover:bg-black/5">
          <PanelLeftClose size={16} strokeWidth={1.5} />
        </button>
      </header>
      <div className="flex flex-col gap-0.5 px-2 pb-2">
        <button onClick={onNewChat} className="flex h-8 items-center gap-2 rounded-lg border border-black/[0.08] bg-white px-2 font-medium shadow-sm">
          <SquarePen size={16} strokeWidth={1.5} className="text-[${accent}]" /> New chat
          <kbd className="ml-auto rounded border border-black/10 px-1.5 text-[11px] text-neutral-500">⌘K</kbd>
        </button>
        <button className="flex h-7 items-center gap-2 rounded-md px-2 font-medium text-neutral-600 hover:bg-black/[0.04]">
          <Search size={16} strokeWidth={1.5} /> Search
        </button>
      </div>
      <nav className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-2">
        {GROUPS.map((grp) => (
          <section key={grp.label} aria-labelledby={\`g-\${grp.label}\`}>
            <h3 id={\`g-\${grp.label}\`} className="flex h-7 items-center px-2 text-xs font-medium text-neutral-500">{grp.label}</h3>
            <ul className="flex flex-col gap-px">
              {grp.items.map((t) => (
                <li key={t}>
                  <a href="#" aria-current={t === active ? 'page' : false} onClick={() => setActive(t)}
                    className={\`flex h-7 items-center truncate rounded-md border px-2 font-medium \${t === active ? 'border-black/[0.08] bg-white shadow-sm' : 'border-transparent text-neutral-600 hover:bg-black/[0.04]'}\`}>
                    <span className="truncate">{t}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </nav>
      <footer className="flex h-14 items-center gap-2 border-t border-black/[0.08] px-3">
        <span className="grid size-7 place-items-center rounded-full bg-stone-600 text-[11px] font-semibold text-white">${user.split(' ').map((p) => p[0]).join('')}</span>
        <span className="flex min-w-0 flex-1 flex-col"><span className="truncate font-medium">${user}</span><span className="text-[11px] text-neutral-500">${plan}</span></span>
        <ChevronsUpDown size={14} className="text-neutral-400" aria-hidden />
      </footer>
    </aside>
  );
}`;

  const swiftui = `import SwiftUI

struct ChatSidebar: View {
    struct Chat: Identifiable, Hashable { let id = UUID(); let title: String; let group: String }
    let chats: [Chat] = [
${chats.map(([grp, t]) => `        Chat(title: ${q(t)}, group: ${q(grp)}),`).join('\n')}
    ]
    @State private var selection: Chat.ID?
    @State private var query = ""
    private var groups: [String] { chats.reduce(into: [String]()) { if !$0.contains($1.group) { $0.append($1.group) } } }

    var body: some View {
        NavigationSplitView {
            List(selection: $selection) {
                ForEach(groups, id: \\.self) { group in
                    Section(group) {
                        ForEach(chats.filter { $0.group == group && (query.isEmpty || $0.title.localizedCaseInsensitiveContains(query)) }) { chat in
                            Text(chat.title).lineLimit(1).tag(chat.id)
                        }
                    }
                }
            }
            .listStyle(.sidebar)
            .searchable(text: $query, placement: .sidebar)
            .navigationTitle(${q(kind === 'ios-glass' ? str(s, 'title', 'Chats') : app)})
            .toolbar {
                ToolbarItem(placement: .primaryAction) {
                    Button { } label: { Label("New Chat", systemImage: "square.and.pencil") }
                        .labelStyle(.titleAndIcon)${kind === 'ios-glass' ? '\n                        .buttonStyle(.glass) // iOS 26 Liquid Glass capsule' : ''}
                }
                ToolbarItem(placement: .bottomBar) {
                    Label(${q(user)}, systemImage: "person.crop.circle")
                }
            }
        } detail: {
            Text(chats.first { $0.id == selection }?.title ?? ${q(active)})
        }
        .tint(${swiftColor(accent)})
    }
}`;

  const compose = `import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.EditNote
import androidx.compose.material.icons.outlined.Search
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.launch

private val GROUPS: List<Pair<String, List<String>>> = listOf(
${groups.map(([grp, items]) => `    ${q(grp)} to listOf(${items.map(q).join(', ')}),`).join('\n')}
)

@Composable
fun ChatHistorySheet(active: String, onSelect: (String) -> Unit, onNewChat: () -> Unit) {
    LazyColumn(Modifier.width(${width}.dp).padding(horizontal = 12.dp)) {
        item {
            ExtendedFloatingActionButton(
                onClick = onNewChat,
                icon = { Icon(Icons.Outlined.EditNote, contentDescription = null) },
                text = { Text("New chat") },
                containerColor = MaterialTheme.colorScheme.primaryContainer,
                modifier = Modifier.padding(vertical = 12.dp),
            )
        }
        GROUPS.forEach { (group, chats) ->
            item { Text(group, style = MaterialTheme.typography.titleSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.padding(16.dp, 14.dp)) }
            chats.forEach { title ->
                item {
                    NavigationDrawerItem(
                        label = { Text(title, maxLines = 1, overflow = TextOverflow.Ellipsis) },
                        selected = title == active,
                        onClick = { onSelect(title) },
                        modifier = Modifier.height(56.dp),
                    )
                }
            }
        }
    }
}

@Composable
fun ChatHistory(content: @Composable (openHistory: () -> Unit) -> Unit) {
    var active by remember { mutableStateOf(${q(active)}) }
${
  modal
    ? `    val drawerState = rememberDrawerState(DrawerValue.Closed)
    val scope = rememberCoroutineScope()
    ModalNavigationDrawer(
        drawerState = drawerState,
        drawerContent = {
            ModalDrawerSheet(drawerContainerColor = MaterialTheme.colorScheme.surfaceContainerLow) {
                ChatHistorySheet(active, onSelect = { active = it; scope.launch { drawerState.close() } }, onNewChat = { })
            }
        },
    ) { content { scope.launch { drawerState.open() } } }`
    : `    // Expanded navigation rail: persistent beside content on medium/expanded widths.
    Row(Modifier.fillMaxSize()) {
        Surface(color = MaterialTheme.colorScheme.surface) {
            ChatHistorySheet(active, onSelect = { active = it }, onNewChat = { })
        }
        Box(Modifier.weight(1f)) { content { } }
    }`
}
}`;
  return { react, swiftui, compose };
}

const toolSidebar: Gen = (s) => {
  const kind = str(s, 'kind', 'web-ide');
  return ['web-ide', 'web-design', 'ios-pro', 'm3-rail-list'].includes(kind) ? railPanel(s) : chatHistory(s);
};

export const CODEGEN_B11: Record<string, Gen> = {
  'tool-sidebar': toolSidebar,
};
