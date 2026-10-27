/**
 * Code templates for batch 08 (navigation & wayfinding; renderers in b08.tsx). Each generator
 * returns idiomatic React + Tailwind, SwiftUI and Jetpack Compose (Material 3) built from the spec.
 */
import type { ComponentSpec } from '../types';
import { num, str } from './util';

type Lang = 'react' | 'swiftui' | 'compose';
type Gen = (s: ComponentSpec) => Record<Lang, string>;

const q = (s: string) => JSON.stringify(s);
const pipes = (s: ComponentSpec, k: string) => (str(s, k) ? str(s, k).split('|').map((x) => x.trim()) : []);
const parts = (s: string) => s.split('::').map((x) => x.trim());
const kotlinStr = (s: string) => `"${s.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\$/g, '\\$')}"`;
function swiftColor(hex: string): string {
  const h = hex.replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(h)) return '.accentColor';
  const [r, g, b] = [0, 2, 4].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(3));
  return `Color(red: ${r}, green: ${g}, blue: ${b})`;
}
function kColor(hex: string): string {
  const h = hex.replace('#', '');
  return /^[0-9a-f]{6}$/i.test(h) ? `Color(0xFF${h.toUpperCase()})` : 'MaterialTheme.colorScheme.primary';
}
const accentOf = (s: ComponentSpec, fallback = '#3b5bdb') => str(s, 'accent') || fallback;
const arr = (xs: string[]) => `[${xs.map(q).join(', ')}]`;
const kList = (xs: string[]) => `listOf(${xs.map(kotlinStr).join(', ')})`;

/* ------------------------------------------------------------------ */

const breadcrumbs: Gen = (s) => {
  const items = pipes(s, 'items').map((x) => parts(x)[0]);
  const hidden = pipes(s, 'hidden');
  const title = str(s, 'title', items[items.length - 1] ?? 'Current');
  const back = str(s, 'back', items[items.length - 2] ?? 'Back');
  const accent = accentOf(s);
  return {
    react: `import { ChevronRight, Ellipsis } from 'lucide-react';
import { useState } from 'react';

const trail = ${arr(items.length ? items : ['Home', title])};
const hidden = ${arr(hidden)};

export function Breadcrumbs() {
  const [open, setOpen] = useState(false);
  const [first, ...rest] = trail;
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex items-center gap-1.5 text-sm">
        <li><a href="/" className="font-medium text-[#667085] hover:text-[#101828]">{first}</a></li>
        {hidden.length > 0 && (
          <li className="relative flex items-center gap-1.5">
            <ChevronRight size={14} aria-hidden className="text-[#98a2b3]" />
            <button aria-label="Show hidden pages" aria-expanded={open} onClick={() => setOpen(!open)} className="grid h-6 w-7 place-items-center rounded-md hover:bg-[#f2f4f7]">
              <Ellipsis size={16} />
            </button>
            {open && (
              <ul role="menu" className="absolute left-0 top-8 z-10 w-52 rounded-xl bg-white p-1 shadow-lg ring-1 ring-[#eaecf0]">
                {hidden.map((h) => <li key={h} role="menuitem"><a href="#" className="block rounded-md px-2 py-1.5 text-[13.5px] hover:bg-[#f2f4f7]">{h}</a></li>)}
              </ul>
            )}
          </li>
        )}
        {rest.map((label, i) => {
          const current = i === rest.length - 1;
          return (
            <li key={label} className="flex items-center gap-1.5">
              <ChevronRight size={14} aria-hidden className="text-[#98a2b3]" />
              {current ? (
                <span aria-current="page" className="rounded-md px-2 py-0.5 font-semibold text-[#101828]" style={{ background: '${accent}14' }}>{label}</span>
              ) : (
                <a href="#" className="max-w-[150px] truncate font-medium text-[#667085] hover:text-[#101828]">{label}</a>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}`,
    swiftui: `import SwiftUI

// iOS shows hierarchy through the navigation stack: the back button carries the
// parent title, and long-pressing it lists every ancestor.
struct ${title.replace(/[^A-Za-z]/g, '') || 'Detail'}View: View {
    var body: some View {
        List {
            // content
        }
        .navigationTitle(${q(title)})
        .navigationBarTitleDisplayMode(.large)
        .toolbarTitleMenu {
            ${(hidden.length ? hidden : items).map((h) => `Button(${q(h)}, systemImage: "folder") { }`).join('\n            ')}
        }
    }
}

struct BreadcrumbHost: View {
    @State private var path = NavigationPath()
    var body: some View {
        NavigationStack(path: $path) {
            Text(${q(back)})
                .navigationTitle(${q(back)})
                .navigationDestination(for: String.self) { _ in ${title.replace(/[^A-Za-z]/g, '') || 'Detail'}View() }
        }
        .tint(${swiftColor(accent)})
    }
}`,
    compose: `@Composable
fun PathChips(path: List<String> = ${kList(items)}, onNavigate: (Int) -> Unit) {
    val state = rememberLazyListState()
    LaunchedEffect(path) { state.scrollToItem(path.lastIndex) }
    LazyRow(
        state = state,
        contentPadding = PaddingValues(horizontal = 16.dp),
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier.semantics { contentDescription = "Folder path" },
    ) {
        itemsIndexed(path) { i, name ->
            if (i > 0) Icon(Icons.AutoMirrored.Filled.KeyboardArrowRight, null, tint = MaterialTheme.colorScheme.outline)
            val current = i == path.lastIndex
            FilterChip(
                selected = current,
                onClick = { if (!current) onNavigate(i) },
                label = { Text(name) },
                colors = FilterChipDefaults.filterChipColors(selectedContainerColor = MaterialTheme.colorScheme.secondaryContainer),
                border = null,
                modifier = if (current) Modifier.semantics { stateDescription = "Current folder" } else Modifier,
            )
        }
    }
}`,
  };
};

const pagination: Gen = (s) => {
  const page = num(s, 'page', 1);
  const pages = num(s, 'pages', 10);
  const perPage = num(s, 'perPage', 20);
  const label = str(s, 'label', 'Load more');
  const range = str(s, 'range');
  const accent = accentOf(s);
  return {
    react: `import { ArrowLeft, ArrowRight } from 'lucide-react';

/** 1 … 5 6 7 … 13 — 0 marks an ellipsis. */
function pageSeq(cur: number, total: number): number[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const lo = Math.max(2, cur - 1);
  const hi = Math.min(total - 1, cur + 1);
  return [1, ...(lo > 2 ? [0] : []), ...Array.from({ length: hi - lo + 1 }, (_, i) => lo + i), ...(hi < total - 1 ? [0] : []), total];
}

export function Pagination({ page = ${page}, pages = ${pages}, onPage }: { page?: number; pages?: number; onPage: (p: number) => void }) {
  return (
    <div className="space-y-3">
      ${range ? `<p className="text-[13.5px] text-[#667085]" aria-live="polite">${range}</p>` : ''}
      <nav aria-label="Pagination" className="flex items-center justify-between gap-2 border-t border-[#eaecf0] pt-3">
        <button disabled={page === 1} onClick={() => onPage(page - 1)} className="flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-[#344054] ring-1 ring-[#d0d5dd] disabled:opacity-40">
          <ArrowLeft size={16} aria-hidden /> Previous
        </button>
        <ul className="flex items-center gap-0.5">
          {pageSeq(page, pages).map((n, i) =>
            n === 0 ? <li key={'e' + i} aria-hidden className="w-9 text-center text-[#667085]">…</li> : (
              <li key={n}>
                <button aria-label={\`Page \${n}\`} aria-current={n === page ? 'page' : false} onClick={() => onPage(n)}
                  className={\`h-9 min-w-9 rounded-lg text-sm \${n === page ? 'bg-[${accent}]/10 font-semibold text-[${accent}]' : 'font-medium text-[#667085] hover:bg-[#f9fafb]'}\`}>{n}</button>
              </li>
            ),
          )}
        </ul>
        <button disabled={page === pages} onClick={() => onPage(page + 1)} className="flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-[#344054] ring-1 ring-[#d0d5dd] disabled:opacity-40">
          Next <ArrowRight size={16} aria-hidden />
        </button>
      </nav>
    </div>
  );
}

/** Table footer variant: rows per page + range. */
export function TableFooter({ from, to, total, perPage = ${perPage}, onPerPage }: { from: number; to: number; total: number; perPage?: number; onPerPage: (n: number) => void }) {
  return (
    <div className="flex h-13 items-center justify-between px-4 text-[13px] text-[#667085]">
      <label className="flex items-center gap-2">Rows per page
        <select value={perPage} onChange={(e) => onPerPage(+e.target.value)} className="h-8 rounded-md px-2 text-[#101828] ring-1 ring-[#d0d5dd]">
          {[10, 20, 50, 100].map((n) => <option key={n}>{n}</option>)}
        </select>
      </label>
      <span className="tabular-nums text-[#101828]">{from}–{to} of {total}</span>
    </div>
  );
}

export function LoadMore({ shown, total, onLoad }: { shown: number; total: number; onLoad: () => void }) {
  return (
    <div className="flex flex-col items-center gap-2.5">
      <p className="text-[13px] text-[#525252]">Showing {shown} of {total}</p>
      <progress value={shown} max={total} className="h-[3px] w-40 accent-[${accent}]" />
      <button onClick={onLoad} className="h-[42px] rounded-full bg-[#0a0a0a] px-5 text-sm font-semibold text-white">${label}</button>
    </div>
  );
}`,
    swiftui: `import SwiftUI

struct PagedList: View {
    @State private var items: [String] = []
    @State private var isLoading = false
    @State private var page = ${page}
    let pageCount = ${pages}

    var body: some View {
        List {
            ForEach(items, id: \\.self) { item in
                Text(item)
                    .onAppear { if item == items.dropLast(5).last { loadMore() } }
            }
            if page < pageCount {
                HStack(spacing: 10) {
                    ProgressView()
                    Text(${q(label)}).foregroundStyle(.secondary)
                }
                .frame(maxWidth: .infinity)
                .listRowSeparator(.hidden)
                .onAppear(perform: loadMore)
            }
        }
        .tint(${swiftColor(accent)})
    }

    private func loadMore() {
        guard !isLoading, page < pageCount else { return }
        isLoading = true
        Task {
            // let next = try await api.fetch(page: page + 1)
            page += 1
            isLoading = false
        }
    }
}`,
    compose: `@Composable
fun Pager(page: Int = ${page}, pages: Int = ${pages}, onPage: (Int) -> Unit) {
    fun seq(): List<Int> {
        if (pages <= 7) return (1..pages).toList()
        val lo = maxOf(2, page - 1); val hi = minOf(pages - 1, page + 1)
        return buildList { add(1); if (lo > 2) add(0); addAll(lo..hi); if (hi < pages - 1) add(0); add(pages) }
    }
    Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth().semantics { contentDescription = "Pagination" }) {
        FilledTonalIconButton(onClick = { onPage(page - 1) }, enabled = page > 1, shape = RoundedCornerShape(16.dp)) {
            Icon(Icons.AutoMirrored.Filled.KeyboardArrowLeft, "Previous page")
        }
        Row(Modifier.weight(1f), horizontalArrangement = Arrangement.Center) {
            seq().forEach { n ->
                if (n == 0) Text("…", Modifier.padding(horizontal = 6.dp))
                else {
                    val current = n == page
                    val shape by animateDpAsState(if (current) 20.dp else 12.dp, label = "shape")
                    Surface(
                        onClick = { onPage(n) },
                        shape = RoundedCornerShape(shape),
                        color = if (current) ${kColor(accent)} else Color.Transparent,
                        contentColor = if (current) Color.White else MaterialTheme.colorScheme.onSurface,
                        modifier = Modifier.height(40.dp).widthIn(min = if (current) 52.dp else 36.dp)
                            .semantics { if (current) stateDescription = "Current page" },
                    ) { Box(contentAlignment = Alignment.Center) { Text("$n", fontWeight = if (current) FontWeight.Bold else FontWeight.Medium) } }
                }
            }
        }
        FilledTonalIconButton(onClick = { onPage(page + 1) }, enabled = page < pages) {
            Icon(Icons.AutoMirrored.Filled.KeyboardArrowRight, "Next page")
        }
    }
}`,
  };
};

const commandMenu: Gen = (s) => {
  const rows = pipes(s, 'items').map(parts);
  const groups = [...new Set(rows.map((r) => r[0] || 'Results'))];
  const placeholder = str(s, 'placeholder', 'Type a command or search…');
  const accent = accentOf(s, '#5e6ad2');
  const js = rows.map(([g, l, ic, k]) => `  { group: ${q(g || 'Results')}, label: ${q(l ?? '')}, icon: ${q(ic && ic !== 'empty' && ic !== 'done' ? ic : 'Circle')}, keys: ${q(k ?? '')} },`).join('\n');
  return {
    react: `import { useEffect, useMemo, useState } from 'react';
import { icons, Search } from 'lucide-react';

type Command = { group: string; label: string; icon: keyof typeof icons; keys: string };
const COMMANDS: Command[] = [
${js}
];

export function CommandMenu() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const results = useMemo(() => COMMANDS.filter((c) => c.label.toLowerCase().includes(query.toLowerCase())), [query]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); setOpen((o) => !o); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  if (!open) return null;

  const groups = ${arr(groups)};
  return (
    <div className="fixed inset-0 z-50 grid place-items-start bg-black/20 pt-[12vh]" onClick={() => setOpen(false)}>
      <div role="dialog" aria-label="Command menu" onClick={(e) => e.stopPropagation()} className="mx-auto w-full max-w-[560px] overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-[#eaecf0]">
        <div className="flex h-[52px] items-center gap-2.5 border-b border-[#eaecf0] px-4">
          <Search size={18} className="text-[#667085]" aria-hidden />
          <input
            autoFocus role="combobox" aria-expanded aria-controls="cmd-list" aria-activedescendant={\`cmd-\${active}\`}
            value={query} onChange={(e) => { setQuery(e.target.value); setActive(0); }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
              if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
              if (e.key === 'Escape') setOpen(false);
            }}
            placeholder=${q(placeholder)} className="flex-1 bg-transparent text-[15.5px] outline-none placeholder:text-[#98a2b3]"
          />
        </div>
        <ul id="cmd-list" role="listbox" className="max-h-80 overflow-y-auto p-1.5">
          {groups.map((g) => {
            const inGroup = results.filter((c) => c.group === g);
            if (!inGroup.length) return null;
            return (
              <li key={g} role="presentation">
                <p className="px-2.5 pb-1 pt-2 text-xs font-medium text-[#667085]">{g}</p>
                <ul role="group" aria-label={g}>
                  {inGroup.map((c) => {
                    const i = results.indexOf(c);
                    const Ico = icons[c.icon] ?? icons.Circle;
                    return (
                      <li key={c.label} id={\`cmd-\${i}\`} role="option" aria-selected={i === active} onMouseMove={() => setActive(i)}
                        className={\`flex h-10 items-center gap-2.5 rounded-lg px-2.5 text-sm \${i === active ? 'bg-[#f2f4f7] text-[#101828]' : 'text-[#344054]'}\`}>
                        <Ico size={16} aria-hidden className={i === active ? 'text-[${accent}]' : 'text-[#667085]'} />
                        <span className="flex-1 truncate">{c.label}</span>
                        {c.keys && <span className="flex gap-1">{c.keys.split(' ').map((k) => <kbd key={k} className="grid h-5 min-w-5 place-items-center rounded bg-[#f2f4f7] px-1 text-[11.5px] text-[#667085]">{k}</kbd>)}</span>}
                      </li>
                    );
                  })}
                </ul>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}`,
    swiftui: `import SwiftUI

struct CommandItem: Identifiable { let id = UUID(); let group: String; let title: String; let symbol: String }

struct CommandMenu: View {
    @State private var query = ""
    @Environment(\\.dismiss) private var dismiss
    let items: [CommandItem] = [
${rows.map(([g, l]) => `        CommandItem(group: ${q(g || 'Results')}, title: ${q(l ?? '')}, symbol: "command"),`).join('\n')}
    ]
    var filtered: [CommandItem] { query.isEmpty ? items : items.filter { $0.title.localizedCaseInsensitiveContains(query) } }

    var body: some View {
        NavigationStack {
            List {
                ForEach(${arr(groups)}, id: \\.self) { group in
                    let rows = filtered.filter { $0.group == group }
                    if !rows.isEmpty {
                        Section(group) {
                            ForEach(rows) { item in
                                Button { dismiss() } label: { Label(item.title, systemImage: item.symbol) }
                            }
                        }
                    }
                }
            }
            .searchable(text: $query, placement: .navigationBarDrawer(displayMode: .always), prompt: ${q(placeholder)})
            .navigationTitle("Quick actions")
            .navigationBarTitleDisplayMode(.inline)
        }
        .tint(${swiftColor(accent)})
        .presentationDetents([.medium, .large])
    }
}

// iPad: register hardware shortcuts so holding ⌘ lists them.
// Button("New expense") { }.keyboardShortcut("n", modifiers: .command)`,
    compose: `data class Command(val group: String, val label: String)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CommandSearch(onRun: (Command) -> Unit) {
    var query by rememberSaveable { mutableStateOf("") }
    var expanded by rememberSaveable { mutableStateOf(true) }
    val commands = remember {
        listOf(
${rows.map(([g, l]) => `            Command(${kotlinStr(g || 'Results')}, ${kotlinStr(l ?? '')}),`).join('\n')}
        )
    }
    val results = commands.filter { it.label.contains(query, ignoreCase = true) }
    SearchBar(
        inputField = {
            SearchBarDefaults.InputField(
                query = query, onQueryChange = { query = it }, onSearch = { results.firstOrNull()?.let(onRun) },
                expanded = expanded, onExpandedChange = { expanded = it },
                placeholder = { Text(${kotlinStr(placeholder)}) },
                leadingIcon = { Icon(Icons.Default.Search, null) },
            )
        },
        expanded = expanded,
        onExpandedChange = { expanded = it },
    ) {
        LazyColumn {
            results.groupBy { it.group }.forEach { (group, cmds) ->
                item { Text(group, style = MaterialTheme.typography.titleSmall, color = ${kColor(accent)}, modifier = Modifier.padding(16.dp, 12.dp, 16.dp, 4.dp)) }
                items(cmds) { c ->
                    ListItem(headlineContent = { Text(c.label) }, modifier = Modifier.clickable { onRun(c) })
                }
            }
        }
    }
}`,
  };
};

const megaMenu: Gen = (s) => {
  const rows = pipes(s, 'items').map(parts);
  const nav = pipes(s, 'nav');
  const open = num(s, 'open', 0);
  const brand = str(s, 'brand', 'Northwind');
  const accent = accentOf(s);
  const featTitle = str(s, 'featTitle');
  const cta = str(s, 'cta', 'Start free');
  const groups = [...new Set(rows.map((r) => r[0]))];
  return {
    react: `import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ArrowRight } from 'lucide-react';

const COLUMNS = {
${groups.map((g) => `  ${q(g)}: [\n${rows.filter((r) => r[0] === g).map(([, t, d]) => `    { title: ${q(t ?? '')}, desc: ${q(d ?? '')}, href: '#' },`).join('\n')}\n  ],`).join('\n')}
};

export function MegaMenu() {
  const [open, setOpen] = useState<string | null>(${nav[open] ? q(nav[open]) : 'null'});
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', close); };
  }, []);

  return (
    <header ref={ref} className="relative border-b border-[#eaecf0] bg-white">
      <div className="flex h-14 items-center justify-between px-4">
        <a href="/" className="font-bold tracking-tight">${brand}</a>
        <nav aria-label="Main" className="flex gap-1">
          ${arr(nav)}.map((n, i) => i < 2 ? (
            <button key={n} aria-expanded={open === n} aria-controls="mega" onClick={() => setOpen(open === n ? null : n)}
              className="flex h-8 items-center gap-1 rounded-md px-2 text-[13px] font-medium text-[#667085] aria-expanded:bg-[#f2f4f7] aria-expanded:text-[#101828]">
              {n}<ChevronDown size={13} aria-hidden />
            </button>
          ) : <a key={n} href="#" className="flex h-8 items-center px-2 text-[13px] font-medium text-[#667085]">{n}</a>)}
        </nav>
        <a href="/signup" className="rounded-lg bg-[#101828] px-3 py-1.5 text-[13px] font-semibold text-white">${cta}</a>
      </div>
      {open && (
        <div id="mega" className="absolute inset-x-2 top-full z-20 mt-2 grid grid-cols-[1fr_1fr_160px] gap-2 rounded-2xl bg-white p-3 shadow-xl ring-1 ring-[#eaecf0]">
          {Object.entries(COLUMNS).slice(0, 2).map(([heading, links]) => (
            <div key={heading}>
              <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#667085]">{heading}</p>
              <ul>
                {links.map((l) => (
                  <li key={l.title}><a href={l.href} className="block rounded-lg p-2 hover:bg-[#f9fafb]">
                    <span className="block text-[13.5px] font-semibold text-[#101828]">{l.title}</span>
                    <span className="block text-xs text-[#667085]">{l.desc}</span>
                  </a></li>
                ))}
              </ul>
            </div>
          ))}
          <a href="#" className="flex flex-col gap-1.5 rounded-xl bg-[#f9fafb] p-3 ring-1 ring-inset ring-[#eaecf0]">
            <span className="text-[13px] font-semibold text-[#101828]">${featTitle}</span>
            <span className="mt-auto flex items-center gap-1 text-xs font-semibold text-[${accent}]">Learn more <ArrowRight size={12} aria-hidden /></span>
          </a>
        </div>
      )}
    </header>
  );
}`,
    swiftui: `import SwiftUI

struct SiteMenu: View {
    @State private var expanded: String? = ${nav[open] ? q(nav[open]) : 'nil'}
    let sections: [(String, [String])] = [
${nav.slice(0, 2).map((n, i) => `        (${q(n)}, ${i === open ? arr(rows.map((r) => r[1] ?? '')) : '[]'}),`).join('\n')}
    ]

    var body: some View {
        NavigationStack {
            List {
                ForEach(sections, id: \\.0) { title, links in
                    DisclosureGroup(isExpanded: Binding(get: { expanded == title }, set: { expanded = $0 ? title : nil })) {
                        ForEach(links, id: \\.self) { link in NavigationLink(link) { Text(link) } }
                    } label: {
                        Text(title).font(.title2.weight(.semibold))
                    }
                }
${nav.slice(2).map((n) => `                NavigationLink(${q(n)}) { Text(${q(n)}) }.font(.title2.weight(.semibold))`).join('\n')}
            }
            .listStyle(.plain)
            .navigationTitle(${q(brand)})
            .safeAreaInset(edge: .bottom) {
                Button(${q(cta)}) { }
                    .buttonStyle(.borderedProminent)
                    .controlSize(.large)
                    .frame(maxWidth: .infinity)
                    .padding()
            }
        }
        .tint(${swiftColor(accent)})
    }
}`,
    compose: `@Composable
fun SiteMenu(onNavigate: (String) -> Unit) {
    var expanded by rememberSaveable { mutableStateOf(${nav[open] ? kotlinStr(nav[open]) : 'null'}) }
    val links = ${kList(rows.map((r) => r[1] ?? ''))}
    Box(Modifier.fillMaxSize()) {
        LazyColumn(contentPadding = PaddingValues(16.dp)) {
            items(${kList(nav)}) { section ->
                val isOpen = expanded == section
                ListItem(
                    headlineContent = { Text(section, style = MaterialTheme.typography.titleLarge) },
                    trailingContent = { Icon(if (isOpen) Icons.Default.KeyboardArrowUp else Icons.Default.KeyboardArrowDown, null) },
                    modifier = Modifier.clickable { expanded = if (isOpen) null else section }
                        .semantics { stateDescription = if (isOpen) "Expanded" else "Collapsed" },
                )
                AnimatedVisibility(isOpen) {
                    Column {
                        links.forEach { link ->
                            ListItem(headlineContent = { Text(link) }, modifier = Modifier.clickable { onNavigate(link) })
                        }
                    }
                }
                HorizontalDivider()
            }
        }
        Button(
            onClick = { onNavigate("signup") },
            colors = ButtonDefaults.buttonColors(containerColor = ${kColor(accent)}),
            modifier = Modifier.align(Alignment.BottomCenter).fillMaxWidth().padding(16.dp).height(56.dp),
        ) { Text(${kotlinStr(cta)}) }
    }
}`,
  };
};

const backToTop: Gen = (s) => {
  const label = str(s, 'label', 'Back to top');
  const accent = accentOf(s);
  return {
    react: `import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

export function BackToTop() {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? window.scrollY / max : 0);
      setVisible(window.scrollY > window.innerHeight * 1.5);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const r = 21, c = 2 * Math.PI * r;
  const pct = Math.round(progress * 100);
  return (
    <button
      aria-label={\`${label}, \${pct}% read\`}
      onClick={() => {
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
        document.querySelector<HTMLElement>('h1')?.focus();
      }}
      className={\`fixed bottom-6 right-6 grid size-[46px] place-items-center rounded-full bg-white text-[#101828] shadow-lg ring-1 ring-[#eaecf0] transition \${visible ? 'opacity-100' : 'pointer-events-none translate-y-2 opacity-0'}\`}
    >
      <svg viewBox="0 0 46 46" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="23" cy="23" r={r} fill="none" stroke="#f2f4f7" strokeWidth="3" />
        <circle cx="23" cy="23" r={r} fill="none" stroke="${accent}" strokeWidth="3" strokeLinecap="round" strokeDasharray={\`\${c * progress} \${c}\`} />
      </svg>
      <ArrowUp size={18} strokeWidth={2.4} aria-hidden />
    </button>
  );
}`,
    swiftui: `import SwiftUI

// iOS already scrolls to top when the status bar is tapped (scrollsToTop).
// For long readers, add a glass button that appears on upward scroll.
struct ArticleView: View {
    @State private var showTop = false
    var body: some View {
        ScrollViewReader { proxy in
            ScrollView {
                VStack(alignment: .leading, spacing: 16) { /* article */ }
                    .id("top")
            }
            .onScrollGeometryChange(for: Bool.self) { $0.contentOffset.y > 600 } action: { _, v in
                withAnimation(.snappy) { showTop = v }
            }
            .overlay(alignment: .bottomTrailing) {
                if showTop {
                    Button { withAnimation { proxy.scrollTo("top", anchor: .top) } } label: {
                        Image(systemName: "arrow.up").font(.title3.weight(.semibold)).frame(width: 50, height: 50)
                    }
                    .buttonStyle(.glass)
                    .buttonBorderShape(.circle)
                    .accessibilityLabel(${q(label)})
                    .padding(20)
                    .transition(.scale.combined(with: .opacity))
                }
            }
        }
        .tint(${swiftColor(accent)})
    }
}`,
    compose: `@Composable
fun FeedWithBackToTop(content: LazyListScope.() -> Unit) {
    val state = rememberLazyListState()
    val scope = rememberCoroutineScope()
    val show by remember { derivedStateOf { state.firstVisibleItemIndex > 4 } }
    Box(Modifier.fillMaxSize()) {
        LazyColumn(state = state, content = content)
        AnimatedVisibility(show, Modifier.align(Alignment.BottomCenter).padding(bottom = 16.dp), enter = scaleIn() + fadeIn(), exit = scaleOut() + fadeOut()) {
            ExtendedFloatingActionButton(
                onClick = { scope.launch { state.animateScrollToItem(0) } },
                icon = { Icon(Icons.Default.ArrowUpward, null) },
                text = { Text(${kotlinStr(label)}) },
                containerColor = MaterialTheme.colorScheme.primaryContainer,
                shape = CircleShape,
            )
        }
    }
}`,
  };
};

const wizardFooter: Gen = (s) => {
  const step = num(s, 'step', 2);
  const steps = num(s, 'steps', 4);
  const primary = str(s, 'primary', 'Continue');
  const back = str(s, 'back', 'Back');
  const skip = str(s, 'skip');
  const accent = accentOf(s);
  return {
    react: `import { ArrowLeft, ArrowRight, Save } from 'lucide-react';

export function WizardFooter({ step = ${step}, steps = ${steps}, onBack, onNext, onSaveDraft, saving }: {
  step?: number; steps?: number; onBack: () => void; onNext: () => void; onSaveDraft?: () => void; saving?: boolean;
}) {
  return (
    <footer className="sticky bottom-0 border-t border-[#eaecf0] bg-white">
      <div role="progressbar" aria-label="Progress" aria-valuemin={1} aria-valuemax={steps} aria-valuenow={step} aria-valuetext={\`Step \${step} of \${steps}\`} className="flex h-[3px]">
        {Array.from({ length: steps }, (_, i) => <span key={i} className={\`flex-1 \${i < step ? 'bg-[${accent}]' : 'bg-[#f2f4f7]'}\`} />)}
      </div>
      <div className="flex h-16 items-center justify-between gap-3 px-4">
        <div className="flex items-center gap-2">
          <button onClick={onBack} disabled={step === 1} className="flex h-10 items-center gap-1.5 rounded-lg px-3.5 text-sm font-semibold text-[#344054] ring-1 ring-[#d0d5dd] disabled:opacity-40">
            <ArrowLeft size={16} aria-hidden /> ${back}
          </button>
          {onSaveDraft && (
            <button onClick={onSaveDraft} className="flex h-10 items-center gap-1.5 px-2 text-sm font-semibold text-[#344054]">
              <Save size={15} aria-hidden /> {saving ? 'Saving…' : 'Save draft'}
            </button>
          )}
        </div>
        <span className="text-[13px] text-[#667085]" aria-hidden>Step {step} of {steps}</span>
        <div className="flex items-center gap-2">
          ${skip ? `<button onClick={onNext} className="px-2 text-sm font-semibold text-[#667085]">${skip}</button>` : ''}
          <button onClick={onNext} className="flex h-10 items-center gap-1.5 rounded-lg bg-[${accent}] px-4 text-sm font-semibold text-white">
            {step === steps ? 'Finish' : ${q(primary)}} <ArrowRight size={16} aria-hidden />
          </button>
        </div>
      </div>
    </footer>
  );
}`,
    swiftui: `import SwiftUI

struct WizardStep<Content: View>: View {
    let step: Int, steps: Int
    var onBack: () -> Void, onNext: () -> Void
    @ViewBuilder var content: Content

    var body: some View {
        ScrollView { content.padding() }
            .safeAreaInset(edge: .bottom) {
                HStack(spacing: 10) {
                    Button(action: onBack) { Image(systemName: "chevron.left").frame(width: 52, height: 52) }
                        .buttonStyle(.glass)
                        .buttonBorderShape(.circle)
                        .accessibilityLabel(${q(back)})
                    Button(action: onNext) { Text(${q(primary)}).frame(maxWidth: .infinity, minHeight: 52) }
                        .buttonStyle(.glassProminent)
                }
                .padding(.horizontal, 20)
            }
            .toolbar {
                ToolbarItem(placement: .principal) {
                    ProgressView(value: Double(step), total: Double(steps))
                        .frame(width: 160)
                        .accessibilityValue("Step \\(step) of \\(steps)")
                }
${skip ? `                ToolbarItem(placement: .topBarTrailing) { Button(${q(skip)}, action: onNext) }\n` : ''}            }
            .tint(${swiftColor(accent)})
    }
}`,
    compose: `@Composable
fun WizardFooter(step: Int = ${step}, steps: Int = ${steps}, onBack: () -> Unit, onNext: () -> Unit) {
    Surface(color = MaterialTheme.colorScheme.surfaceContainer) {
        Row(
            Modifier.fillMaxWidth().height(80.dp).padding(horizontal = 16.dp).navigationBarsPadding(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
        ) {
            TextButton(onClick = onBack, enabled = step > 1) { Text(${kotlinStr(back)}) }
            Text("$step of $steps", style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier.semantics { contentDescription = "Step $step of $steps" })
            Button(onClick = onNext, colors = ButtonDefaults.buttonColors(containerColor = ${kColor(accent)})) {
                Text(if (step == steps) "Finish" else ${kotlinStr(primary)})
            }
        }
    }
    BackHandler(enabled = step > 1, onBack = onBack)
}`,
  };
};

const tableOfContents: Gen = (s) => {
  const items = pipes(s, 'items').map(parts);
  const heading = str(s, 'heading', 'On this page');
  const accent = accentOf(s);
  const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  return {
    react: `import { useEffect, useState } from 'react';

const HEADINGS = [
${items.map(([l, t]) => `  { id: ${q(slug(t ?? ''))}, label: ${q(t ?? '')}, level: ${+l || 1} },`).join('\n')}
];

export function TableOfContents() {
  const [active, setActive] = useState(HEADINGS[0]?.id);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '0px 0px -70% 0px' },
    );
    HEADINGS.forEach((h) => { const el = document.getElementById(h.id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);

  return (
    <nav aria-label=${q(heading)} className="sticky top-20 w-[200px] text-[13px]">
      <p className="mb-2 font-semibold text-[#101828]">${heading}</p>
      <ul className="border-l border-[#eaecf0]">
        {HEADINGS.map((h) => (
          <li key={h.id}>
            <a href={\`#\${h.id}\`} aria-current={active === h.id ? 'location' : false}
              className={\`-ml-px block border-l-2 py-1 \${h.level > 1 ? 'pl-[22px]' : 'pl-3'} \${active === h.id ? 'border-[${accent}] font-semibold text-[${accent}]' : 'border-transparent text-[#667085] hover:text-[#101828]'}\`}>
              {h.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}`,
    swiftui: `import SwiftUI

struct OutlineSection: Identifiable { let id: String; let title: String; let level: Int }

struct ArticleWithOutline: View {
    let sections: [OutlineSection] = [
${items.map(([l, t]) => `        OutlineSection(id: ${q(slug(t ?? ''))}, title: ${q(t ?? '')}, level: ${+l || 1}),`).join('\n')}
    ]
    @State private var current: String?

    var body: some View {
        ScrollViewReader { proxy in
            ScrollView {
                LazyVStack(alignment: .leading, spacing: 24) {
                    ForEach(sections) { s in
                        Text(s.title).font(s.level == 1 ? .title2.bold() : .headline).id(s.id)
                            .onScrollVisibilityChange(threshold: 0.5) { if $0 { current = s.id } }
                    }
                }
                .padding()
            }
            .safeAreaInset(edge: .top) {
                Menu {
                    ForEach(sections) { s in
                        Button { withAnimation { proxy.scrollTo(s.id, anchor: .top) } } label: {
                            if s.id == current { Label(s.title, systemImage: "checkmark") } else { Text(s.title) }
                        }
                    }
                } label: {
                    HStack {
                        Image(systemName: "list.bullet.indent")
                        Text(${q(heading)}).foregroundStyle(.secondary)
                        Text(sections.first { $0.id == current }?.title ?? "").bold()
                        Spacer()
                        Image(systemName: "chevron.down")
                    }
                    .padding(.horizontal).frame(height: 44)
                }
                .background(.bar)
            }
        }
        .tint(${swiftColor(accent)})
    }
}`,
    compose: `@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ContentsSheet(current: Int, onPick: (Int) -> Unit, onDismiss: () -> Unit) {
    val sections = listOf(
${items.map(([l, t]) => `        ${+l || 1} to ${kotlinStr(t ?? '')},`).join('\n')}
    )
    ModalBottomSheet(onDismissRequest = onDismiss) {
        Text(${kotlinStr(heading)}, style = MaterialTheme.typography.headlineSmall, modifier = Modifier.padding(horizontal = 24.dp, vertical = 8.dp))
        LazyColumn(contentPadding = PaddingValues(12.dp)) {
            itemsIndexed(sections) { i, (level, title) ->
                val selected = i == current
                NavigationDrawerItem(
                    label = { Text(title) },
                    selected = selected,
                    onClick = { onPick(i); onDismiss() },
                    colors = NavigationDrawerItemDefaults.colors(selectedContainerColor = MaterialTheme.colorScheme.secondaryContainer),
                    modifier = Modifier.padding(start = if (level > 1) 24.dp else 0.dp),
                )
            }
        }
    }
}`,
  };
};

const floatingDock: Gen = (s) => {
  const items = pipes(s, 'items').map(parts);
  const labels = items.map((i) => i[0] ?? '');
  const active = num(s, 'active', 0);
  const accent = accentOf(s);
  return {
    react: `import { useState } from 'react';
import { icons } from 'lucide-react';

const APPS = [
${items.map(([l, ic, c]) => `  { label: ${q(l ?? '')}, icon: ${q(ic ?? 'Circle')} as keyof typeof icons, color: ${q(c || accent)} },`).join('\n')}
];

/** macOS-style dock: tiles scale toward the pointer; magnification is off for reduced motion. */
export function Dock({ base = 44 }: { base?: number }) {
  const [hover, setHover] = useState<number | null>(null);
  const [active, setActive] = useState(${active});
  const size = (i: number) => (hover === null ? base : base * (1 + 0.55 * Math.max(0, 1 - Math.abs(i - hover) / 2.2)));
  return (
    <nav aria-label="Dock" onMouseLeave={() => setHover(null)}
      className="fixed bottom-3 left-1/2 flex -translate-x-1/2 items-end gap-1.5 rounded-[20px] border border-white/50 bg-white/40 p-1.5 shadow-xl backdrop-blur-xl backdrop-saturate-150">
      {APPS.map((app, i) => {
        const Ico = icons[app.icon] ?? icons.Circle;
        return (
          <button key={app.label} aria-label={app.label} aria-current={i === active ? 'page' : false}
            onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} onClick={() => setActive(i)}
            className="group relative flex flex-col items-center pb-1.5 motion-reduce:[&>span]:!size-11">
            <span className="grid place-items-center rounded-[22%] text-white shadow-md transition-[width,height] duration-150"
              style={{ width: size(i), height: size(i), background: app.color }}>
              <Ico size={size(i) / 2} aria-hidden />
            </span>
            <span className="pointer-events-none absolute -top-8 whitespace-nowrap rounded-md bg-white/70 px-2 py-0.5 text-xs opacity-0 backdrop-blur group-hover:opacity-100 group-focus-visible:opacity-100">{app.label}</span>
            {i === active && <span className="absolute bottom-0 size-1 rounded-full bg-[#1c1c1e]" />}
          </button>
        );
      })}
    </nav>
  );
}`,
    swiftui: `import SwiftUI

// iOS 26: a floating Liquid Glass tab bar that minimises on scroll, with a
// separate search tab. On iPadOS the same TabView floats at the top.
struct RootTabs: View {
    @State private var selection = ${active}
    var body: some View {
        TabView(selection: $selection) {
${labels.map((l, i) => `            Tab(${q(l)}, systemImage: "circle", value: ${i}) { NavigationStack { Text(${q(l)}) } }`).join('\n')}
            Tab(value: ${labels.length}, role: .search) { NavigationStack { Text("Search") } }
        }
        .tabViewStyle(.sidebarAdaptable)
        .tabBarMinimizeBehavior(.onScrollDown)
        .tabViewBottomAccessory {
            HStack { Text("Now playing").font(.subheadline.weight(.semibold)); Spacer(); Image(systemName: "pause.fill") }
                .padding(.horizontal)
        }
        .tint(${swiftColor(accent)})
    }
}`,
    compose: `@OptIn(ExperimentalMaterial3ExpressiveApi::class)
@Composable
fun FloatingDock(onFab: () -> Unit) {
    var selected by rememberSaveable { mutableIntStateOf(${active}) }
    val labels = ${kList(labels)}
    Box(Modifier.fillMaxSize()) {
        HorizontalFloatingToolbar(
            expanded = true,
            floatingActionButton = {
                FloatingToolbarDefaults.VibrantFloatingActionButton(onClick = onFab) { Icon(Icons.Default.Edit, ${kotlinStr(str(s, 'action', 'Create'))}) }
            },
            modifier = Modifier.align(Alignment.BottomCenter).padding(bottom = 24.dp),
        ) {
            labels.forEachIndexed { i, label ->
                FilledIconToggleButton(
                    checked = selected == i,
                    onCheckedChange = { selected = i },
                    shapes = IconButtonDefaults.toggleableShapes(),
                    colors = IconButtonDefaults.filledIconToggleButtonColors(checkedContainerColor = ${kColor(accent)}),
                ) { Icon(Icons.Default.Circle, contentDescription = label) }
            }
        }
    }
}`,
  };
};

const filterBar: Gen = (s) => {
  const chips = pipes(s, 'chips').map(parts);
  const labels = chips.map((c) => c[0] ?? '');
  const on = chips.filter((c) => c[2] === 'on').map((c) => c[0] ?? '');
  const sort = str(s, 'sort', 'Relevance');
  const sorts = pipes(s, 'sortOptions');
  const sortList = sorts.length ? sorts : [sort, 'Newest', 'Price: low to high'];
  const results = str(s, 'results');
  const accent = accentOf(s);
  return {
    react: `import { useState } from 'react';
import { ListFilter, ArrowUpDown, LayoutGrid, List, X } from 'lucide-react';

const FILTERS = ${arr(labels)};

export function FilterBar({ count }: { count: number }) {
  const [applied, setApplied] = useState<string[]>(${arr(on)});
  const [sort, setSort] = useState(${q(sort)});
  const [view, setView] = useState<'grid' | 'list'>('${str(s, 'view', 'grid')}');
  const toggle = (f: string) => setApplied((a) => (a.includes(f) ? a.filter((x) => x !== f) : [...a, f]));

  return (
    <div className="space-y-3">
      <div role="toolbar" aria-label="Filters" className="flex flex-wrap items-center gap-1.5">
        <button className="flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-semibold ring-1 ring-inset ring-[#d0d5dd]">
          <ListFilter size={15} aria-hidden /> Filters
          {applied.length > 0 && <span className="grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[${accent}] px-1 text-[11px] font-bold text-white">{applied.length}</span>}
        </button>
        {FILTERS.map((f) => {
          const isOn = applied.includes(f);
          return (
            <button key={f} aria-pressed={isOn} onClick={() => toggle(f)}
              className={\`flex h-8 items-center gap-1 rounded-lg px-2.5 text-[13px] font-medium ring-1 ring-inset \${isOn ? 'bg-[${accent}]/10 text-[${accent}] ring-[${accent}]/30' : 'text-[#344054] ring-[#d0d5dd]'}\`}>
              {f}{isOn && <X size={13} aria-label={\`Remove \${f}\`} />}
            </button>
          );
        })}
      </div>
      <div className="flex items-center justify-between border-t border-[#eaecf0] pt-2.5 text-[13px] text-[#667085]">
        <p aria-live="polite">{count} results{applied.length > 0 && <button onClick={() => setApplied([])} className="ml-3 font-semibold text-[${accent}]">Clear all</button>}</p>
        <div className="flex items-center gap-1.5">
          <label className="flex h-8 items-center gap-1.5 rounded-lg px-2.5 ring-1 ring-inset ring-[#d0d5dd]">
            <ArrowUpDown size={14} aria-hidden /><span className="sr-only">Sort by</span>
            <select value={sort} onChange={(e) => setSort(e.target.value)} className="bg-transparent text-[#344054] outline-none">
              {${arr(sortList)}.map((o) => <option key={o}>{o}</option>)}
            </select>
          </label>
          <div role="radiogroup" aria-label="View" className="flex gap-0.5 rounded-lg bg-[#f2f4f7] p-0.5">
            {(['grid', 'list'] as const).map((v) => (
              <button key={v} role="radio" aria-checked={view === v} aria-label={\`\${v} view\`} onClick={() => setView(v)}
                className={\`grid h-7 w-[30px] place-items-center rounded-md \${view === v ? 'bg-white text-[#101828] shadow-sm' : 'text-[#667085]'}\`}>
                {v === 'grid' ? <LayoutGrid size={15} /> : <List size={15} />}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}`,
    swiftui: `import SwiftUI

struct FilterBar: View {
    @State private var applied: Set<String> = [${on.map(q).join(', ')}]
    @State private var sort = ${q(sort)}
    let filters = ${arr(labels)}

    var body: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 8) {
                Button { } label: { Image(systemName: "line.3.horizontal.decrease") }
                    .buttonStyle(.bordered).buttonBorderShape(.capsule)
                    .badge(applied.count)
                    .accessibilityLabel("Filters, \\(applied.count) applied")
                Menu {
                    Picker("Sort by", selection: $sort) {
                        ForEach(${arr(sortList)}, id: \\.self) { Text($0) }
                    }
                } label: { Label(sort, systemImage: "chevron.down").labelStyle(.titleAndIcon) }
                    .buttonStyle(.bordered).buttonBorderShape(.capsule)
                ForEach(filters, id: \\.self) { f in
                    let isOn = applied.contains(f)
                    Button(f) { if isOn { applied.remove(f) } else { applied.insert(f) } }
                        .buttonStyle(.borderedProminent)
                        .tint(isOn ? ${swiftColor(accent)} : Color(.tertiarySystemFill))
                        .foregroundStyle(isOn ? .white : .primary)
                        .buttonBorderShape(.capsule)
                        .accessibilityAddTraits(isOn ? .isSelected : [])
                }
            }
            .padding(.horizontal)
        }
        ${results ? `Text(${q(results)}).font(.footnote).foregroundStyle(.secondary)` : ''}
    }
}`,
    compose: `@Composable
fun FilterBar(onClear: () -> Unit) {
    val filters = ${kList(labels)}
    var applied by rememberSaveable { mutableStateOf(setOf(${on.map(kotlinStr).join(', ')})) }
    LazyRow(contentPadding = PaddingValues(horizontal = 16.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        item {
            BadgedBox(badge = { if (applied.isNotEmpty()) Badge { Text("\${applied.size}") } }) {
                OutlinedIconButton(onClick = { }) { Icon(Icons.Default.Tune, "Filters, \${applied.size} applied") }
            }
        }
        items(filters) { f ->
            val selected = f in applied
            FilterChip(
                selected = selected,
                onClick = { applied = if (selected) applied - f else applied + f },
                label = { Text(f) },
                leadingIcon = if (selected) { { Icon(Icons.Default.Check, null, Modifier.size(FilterChipDefaults.IconSize)) } } else null,
            )
        }
        if (applied.isNotEmpty()) item { TextButton(onClick = { applied = emptySet(); onClear() }) { Text("Clear", color = ${kColor(accent)}) } }
    }
}`,
  };
};

const accountSwitcher: Gen = (s) => {
  const accts = pipes(s, 'accounts').map(parts);
  const add = str(s, 'add', 'Add account');
  const signOut = str(s, 'signOut', 'Sign out');
  const accent = accentOf(s);
  const curIdx = Math.max(0, accts.findIndex((a) => a[3] === 'on'));
  return {
    react: `import { Check, Plus, LogOut, ChevronDown } from 'lucide-react';
import { useState } from 'react';

const ACCOUNTS = [
${accts.map(([n, d]) => `  { name: ${q(n ?? '')}, detail: ${q(d ?? '')} },`).join('\n')}
];

export function AccountSwitcher({ onSwitch, onAdd, onSignOut }: { onSwitch: (i: number) => void; onAdd: () => void; onSignOut: () => void }) {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState(${curIdx});
  const initials = (n: string) => n.split(' ').map((p) => p[0]).slice(0, 2).join('');
  return (
    <div className="relative">
      <button aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)} className="flex h-10 items-center gap-2 rounded-lg px-2 text-sm font-semibold hover:bg-[#f2f4f7]">
        <span className="grid size-6 place-items-center rounded-md bg-[${accent}] text-[10px] text-white" aria-hidden>{initials(ACCOUNTS[current].name)}</span>
        {ACCOUNTS[current].name}<ChevronDown size={15} aria-hidden className="text-[#667085]" />
      </button>
      {open && (
        <div role="menu" className="absolute left-0 top-12 z-20 w-72 rounded-xl bg-white p-1.5 shadow-xl ring-1 ring-[#eaecf0]">
          {ACCOUNTS.map((a, i) => (
            <button key={a.detail} role="menuitemradio" aria-checked={i === current} onClick={() => { setCurrent(i); onSwitch(i); setOpen(false); }}
              className="flex h-12 w-full items-center gap-2.5 rounded-lg px-2.5 text-left hover:bg-[#f9fafb]">
              <span className="grid size-7 place-items-center rounded-full bg-[#f2f4f7] text-[11px] font-semibold" aria-hidden>{initials(a.name)}</span>
              <span className="min-w-0 flex-1"><span className="block truncate text-[13.5px] font-medium">{a.name}</span><span className="block truncate text-xs text-[#667085]">{a.detail}</span></span>
              {i === current && <Check size={16} className="text-[${accent}]" aria-hidden />}
            </button>
          ))}
          <hr className="my-1.5 border-[#eaecf0]" />
          <button role="menuitem" onClick={onAdd} className="flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-[13.5px] hover:bg-[#f9fafb]"><Plus size={16} aria-hidden className="text-[#667085]" />${add}</button>
          <button role="menuitem" onClick={onSignOut} className="flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-[13.5px] hover:bg-[#f9fafb]"><LogOut size={16} aria-hidden className="text-[#667085]" />${signOut}</button>
        </div>
      )}
    </div>
  );
}`,
    swiftui: `import SwiftUI

struct Account: Identifiable, Hashable { let id = UUID(); let name: String; let detail: String }

struct AccountMenu: View {
    let accounts: [Account] = [
${accts.map(([n, d]) => `        Account(name: ${q(n ?? '')}, detail: ${q(d ?? '')}),`).join('\n')}
    ]
    @State private var current = ${curIdx}

    var body: some View {
        Menu {
            Picker("Account", selection: $current) {
                ForEach(accounts.indices, id: \\.self) { i in
                    Text(accounts[i].name + "\\n" + accounts[i].detail).tag(i)
                }
            }
            Divider()
            Button(${q(add)}, systemImage: "person.badge.plus") { }
            Button(${q(signOut)}, systemImage: "rectangle.portrait.and.arrow.right", role: .destructive) { }
        } label: {
            Text(String(accounts[current].name.prefix(1)))
                .font(.headline).foregroundStyle(.white)
                .frame(width: 36, height: 36)
                .background(${swiftColor(accent)}, in: .circle)
        }
        .accessibilityLabel("Switch account, current \\(accounts[current].name)")
    }
}`,
    compose: `@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AccountSheet(onDismiss: () -> Unit, onAdd: () -> Unit, onSignOut: () -> Unit) {
    val accounts = listOf(
${accts.map(([n, d]) => `        ${kotlinStr(n ?? '')} to ${kotlinStr(d ?? '')},`).join('\n')}
    )
    var current by rememberSaveable { mutableIntStateOf(${curIdx}) }
    ModalBottomSheet(onDismissRequest = onDismiss) {
        Column(Modifier.selectableGroup().padding(bottom = 16.dp)) {
            accounts.forEachIndexed { i, (name, detail) ->
                ListItem(
                    leadingContent = {
                        Box(Modifier.size(40.dp).clip(CircleShape).background(MaterialTheme.colorScheme.primaryContainer), contentAlignment = Alignment.Center) { Text(name.take(1)) }
                    },
                    headlineContent = { Text(name) },
                    supportingContent = { Text(detail) },
                    trailingContent = { RadioButton(selected = i == current, onClick = null, colors = RadioButtonDefaults.colors(selectedColor = ${kColor(accent)})) },
                    modifier = Modifier.selectable(selected = i == current, role = Role.RadioButton) { current = i },
                )
            }
            HorizontalDivider(Modifier.padding(vertical = 8.dp))
            ListItem(leadingContent = { Icon(Icons.Default.PersonAdd, null) }, headlineContent = { Text(${kotlinStr(add)}) }, modifier = Modifier.clickable(onClick = onAdd))
            ListItem(leadingContent = { Icon(Icons.AutoMirrored.Filled.Logout, null) }, headlineContent = { Text(${kotlinStr(signOut)}) }, modifier = Modifier.clickable(onClick = onSignOut))
        }
    }
}`,
  };
};

/* ------------------------------------------------------------------ */

export const CODEGEN_B08: Record<string, (s: ComponentSpec) => Record<Lang, string>> = {
  breadcrumbs,
  pagination,
  'command-menu': commandMenu,
  'mega-menu': megaMenu,
  'back-to-top': backToTop,
  'wizard-footer': wizardFooter,
  'table-of-contents': tableOfContents,
  'floating-dock': floatingDock,
  'filter-bar': filterBar,
  'account-switcher': accountSwitcher,
};
