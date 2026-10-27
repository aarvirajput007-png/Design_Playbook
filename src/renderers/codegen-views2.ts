/**
 * Code templates for view elements batch 2 (see views2.tsx). Each generator reads the same flat
 * spec as its renderer and returns React + Tailwind, SwiftUI and Jetpack Compose (Material 3).
 */
import type { ComponentSpec } from '../types';
import { bool, list, num, str } from './util';

type Lang = 'react' | 'swiftui' | 'compose';
type Gen = (s: ComponentSpec) => Record<Lang, string>;

const q = (s: string) => JSON.stringify(s);
const pipes = (s: ComponentSpec, k: string) => {
  const raw = str(s, k);
  return raw ? raw.split('|').map((x) => x.trim()) : [];
};
function swiftColor(hex: string): string {
  const h = hex.replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(h)) return '.accentColor';
  const [r, g, b] = [0, 2, 4].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(3));
  return `Color(red: ${r}, green: ${g}, blue: ${b})`;
}
function kColor(hex: string): string {
  const h = hex.replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(h)) return 'MaterialTheme.colorScheme.primary';
  return `Color(0xFF${h.toUpperCase()})`;
}
/** lucide PascalCase -> kebab, for import-free JSX comments and SF/Material guesses. */
const SF: Record<string, string> = {
  Bell: 'bell', MessageCircle: 'message', ShoppingBag: 'bag', ShoppingCart: 'cart', Phone: 'phone', Settings: 'gearshape', CircleDashed: 'circle.dashed', Search: 'magnifyingglass',
  Inbox: 'tray', Star: 'star', Flag: 'flag', FileText: 'doc', Send: 'paperplane', Archive: 'archivebox', House: 'house', Sparkles: 'sparkles', Radio: 'dot.radiowaves.left.and.right',
  Clock: 'clock', MicVocal: 'music.mic', Album: 'square.stack', Music: 'music.note', ListMusic: 'music.note.list', FolderOpen: 'folder', Cloud: 'icloud', Smartphone: 'ipad', Mail: 'envelope',
  Utensils: 'fork.knife', Coffee: 'cup.and.saucer', Landmark: 'building.columns', Store: 'storefront', Headphones: 'airpodspro', Keyboard: 'keyboard', Watch: 'applewatch', Speaker: 'homepod.mini',
  Wifi: 'wifi', Bluetooth: 'bluetooth', Signal: 'antenna.radiowaves.left.and.right', Link: 'personalhotspot', Reply: 'arrowshape.turn.up.left', Forward: 'arrowshape.turn.up.right', Copy: 'doc.on.doc', Pin: 'pin', MailOpen: 'envelope.badge', Trash2: 'trash',
};
const MI: Record<string, string> = {
  Bell: 'Notifications', MessageCircle: 'ChatBubbleOutline', Phone: 'Call', CircleDashed: 'Update', Settings: 'Settings', Search: 'Search', ShoppingCart: 'ShoppingCart', Inbox: 'Inbox', Star: 'StarOutline',
  Clock: 'Schedule', Send: 'Send', Tag: 'Label', Image: 'Photo', Album: 'PhotoAlbum', Users: 'People', Archive: 'Archive', Trash2: 'Delete', HardDrive: 'Storage', Video: 'Videocam', Pencil: 'Edit',
  Wifi: 'Wifi', BatteryFull: 'BatteryFull', Calendar: 'CalendarToday', Navigation: 'Directions', Footprints: 'DirectionsRun', Headphones: 'Headphones', Coffee: 'Coffee', Package: 'Inventory2',
  Speaker: 'Speaker', Camera: 'Videocam', Thermometer: 'Thermostat', Lightbulb: 'Lightbulb', MapPin: 'Place', Waves: 'Pool', Bluetooth: 'Bluetooth',
};
const sf = (n: string) => SF[n] ?? 'circle';
const mi = (n: string) => `Icons.Outlined.${MI[n] ?? 'Circle'}`;

/* ---------------------------------------------------------------- badge */
const badge: Gen = (s) => {
  const style = str(s, 'style', 'status');
  const color = str(s, 'badgeColor', '#f04438');
  const max = num(s, 'max', 99);
  const icons = list(s, 'icons'), counts = list(s, 'counts');
  const items = list(s, 'items').length ? list(s, 'items') : list(s, 'tabs');
  let react: string;
  if (style === 'status') {
    const names = pipes(s, 'names'), amounts = pipes(s, 'amounts'), sts = list(s, 'statuses');
    react = `const TONE = {
  paid: 'bg-emerald-50 text-emerald-700 ring-emerald-200 [--dot:theme(colors.emerald.500)]',
  pending: 'bg-amber-50 text-amber-700 ring-amber-200 [--dot:theme(colors.amber.500)]',
  failed: 'bg-red-50 text-red-700 ring-red-200 [--dot:theme(colors.red.500)]',
  draft: 'bg-gray-100 text-gray-700 ring-gray-300 [--dot:theme(colors.gray.400)]',
} as const;

function StatusBadge({ status }: { status: keyof typeof TONE }) {
  return (
    <span className={\`inline-flex h-[${num(s, 'height', 22)}px] items-center gap-1.5 rounded-full px-2 text-xs font-medium ${bool(s, 'bordered') ? 'ring-1 ring-inset ' : ''}\${TONE[status]}\`}>
      ${bool(s, 'dot', true) ? '<span aria-hidden className="size-1.5 rounded-full bg-[var(--dot)]" />\n      ' : ''}{status[0].toUpperCase() + status.slice(1)}
    </span>
  );
}

const invoices = ${JSON.stringify(pipes(s, 'ids').map((id, i) => ({ id, customer: names[i], amount: amounts[i], status: sts[i] })), null, 2)};

<ul className="divide-y divide-gray-200 rounded-xl border border-gray-200 bg-white">
  {invoices.map((inv) => (
    <li key={inv.id} className="flex items-center gap-3 px-4 py-3">
      <div className="flex-1"><p className="text-sm font-medium text-gray-900">{inv.customer}</p><p className="text-xs text-gray-500">{inv.id}</p></div>
      <span className="text-sm font-medium tabular-nums">{inv.amount}</span>
      <StatusBadge status={inv.status} />
    </li>
  ))}
</ul>`;
  } else if (style === 'inline') {
    react = `<a href="#" className="flex h-10 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium text-gray-900 hover:bg-gray-100">
  <Sparkles className="size-4 text-gray-500" aria-hidden />
  <span className="flex-1">${pipes(s, 'items')[pipes(s, 'tags').findIndex((t) => t && Number.isNaN(+t))] ?? 'AI summaries'}</span>
  <span className="rounded-md px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ring-1 ring-inset" style={{ color: '${str(s, 'accent', '#7a5af8')}', background: '${str(s, 'accent', '#7a5af8')}1a' }}>New</span>
</a>`;
  } else {
    react = `function CountBadge({ count, max = ${max} }: { count: number | 'dot'; max?: number }) {
  if (count === 'dot') return <span className="absolute right-2.5 top-2.5 size-2 rounded-full ring-2 ring-white" style={{ background: '${color}' }} />;
  if (!count) return null;
  return (
    <span className="absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full px-1 text-[11px] font-semibold text-white ring-2 ring-white tabular-nums" style={{ background: '${color}' }}>
      {count > max ? \`\${max}+\` : count}
    </span>
  );
}

${(icons.length ? icons : ['Bell']).map((ic, i) => `<button className="relative grid size-10 place-items-center rounded-lg text-gray-700 hover:bg-gray-100" aria-label="${ic}${counts[i] && counts[i] !== '0' ? `, ${counts[i] === 'dot' ? 'new activity' : `${counts[i]} unread`}` : ''}">
  <${ic} className="size-5" aria-hidden />
  <CountBadge count={${counts[i] === 'dot' ? "'dot'" : +(counts[i] ?? 0) || 0}} />
</button>`).join('\n')}`;
  }
  const swiftui =
    style === 'tabbar'
      ? `TabView {
${items.map((t, i) => `    ${t.replace(/\W/g, '')}View()
        .tabItem { Label(${q(t)}, systemImage: ${q(sf(icons[i]))}) }${counts[i] && counts[i] !== '0' && counts[i] !== 'dot' ? `\n        .badge(${counts[i]})` : counts[i] === 'dot' ? `\n        .badge("")` : ''}`).join('\n')}
}`
      : style === 'settings'
        ? `List {
${pipes(s, 'rows').map((r, i) => {
  const t = pipes(s, 'tags')[i];
  return `    NavigationLink { DetailView() } label: {
        Label(${q(r)}, systemImage: "${sf(list(s, 'icons')[i] ?? '')}")
    }${t ? (Number.isNaN(+t) ? `\n    .badge(Text(${q(t.toUpperCase())}).foregroundStyle(.white))` : `\n    .badge(${t})`) : ''}`;
}).join('\n')}
}
.listStyle(.insetGrouped)`
        : style === 'appicons'
          ? `// Home Screen badge count is set on the app, not drawn in a view
try await UNUserNotificationCenter.current().setBadgeCount(${list(s, 'counts')[0] ?? 0})`
          : `HStack(spacing: 12) {
    StatusBadge("Paid", color: .green)
    StatusBadge("Pending", color: .orange)
}

struct StatusBadge: View {
    let text: String; let color: Color
    init(_ text: String, color: Color) { self.text = text; self.color = color }
    var body: some View {
        Label { Text(text) } icon: { Circle().fill(color).frame(width: 6, height: 6) }
            .font(.caption.weight(.medium))
            .padding(.horizontal, 8).padding(.vertical, 3)
            .foregroundStyle(color)
            .background(color.opacity(0.12), in: Capsule())
    }
}`;
  const compose =
    style === 'm3list'
      ? `ListItem(
    headlineContent = { Text("Ana Ribeiro", fontWeight = FontWeight.Bold) },
    supportingContent = { Text("Boarding now — gate 14") },
    leadingContent = { Avatar("AR") },
    trailingContent = {
        Column(horizontalAlignment = Alignment.End) {
            Text("9:24 am", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.primary)
            Badge(containerColor = ${kColor(color)}) { Text("${list(s, 'counts')[0] ?? 2}") }
        }
    },
)`
      : style === 'm3top'
        ? `TopAppBar(
    title = { Text(${q(str(s, 'title', 'Inbox'))}) },
    actions = {
${icons.map((ic, i) => {
  const c = counts[i];
  const b = !c || c === '0' ? null : c === 'dot' ? 'Badge()' : `Badge { Text(${+c > max ? q(`${max}+`) : q(c)}) }`;
  return `        IconButton(onClick = { }) {${b ? `\n            BadgedBox(badge = { ${b} }) { Icon(${mi(ic)}, contentDescription = ${q(ic)}) }\n        }` : ` Icon(${mi(ic)}, contentDescription = ${q(ic)}) }`}`;
}).join('\n')}
    },
)`
        : `NavigationBar {
${items.map((t, i) => {
  const c = counts[i];
  const b = !c || c === '0' ? null : c === 'dot' ? 'Badge()' : `Badge { Text(${q(+c > max ? `${max}+` : c)}) }`;
  return `    NavigationBarItem(
        selected = selected == ${i},
        onClick = { selected = ${i} },
        icon = {${b ? ` BadgedBox(badge = { ${b} }) { Icon(${mi(icons[i])}, null) } ` : ` Icon(${mi(icons[i])}, null) `}},
        label = { Text(${q(t)}) },
    )`;
}).join('\n')}
}`;
  return { react, swiftui, compose };
};

/* ------------------------------------------------------------- carousel */
const carousel: Gen = (s) => {
  const style = str(s, 'style', 'hero');
  const titles = pipes(s, 'titles');
  const h = num(s, 'height', 240), r = num(s, 'radius', 16);
  const cardW = num(s, 'cardWidth', num(s, 'itemWidth', 168));
  const react =
    style === 'hero' || style === 'thumbs'
      ? `const slides = ${JSON.stringify(titles.length ? titles : ['Slide'], null, 2)};
const [index, setIndex] = useState(${num(s, 'active', 0)});

<section aria-roledescription="carousel" aria-label="Featured trips" className="relative overflow-hidden rounded-[${r}px]" style={{ height: ${h} }}>
  {slides.map((title, i) => (
    <div key={title} role="group" aria-roledescription="slide" aria-label={\`\${i + 1} of \${slides.length}\`} hidden={i !== index} className="absolute inset-0">
      <img src={images[i]} alt="" className="size-full object-cover" />
      <div className="absolute inset-x-6 bottom-10 text-white"><h3 className="text-2xl font-bold">{title}</h3></div>
    </div>
  ))}
  <button aria-label="Previous slide" onClick={() => setIndex((index - 1 + slides.length) % slides.length)} className="absolute left-3 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow"><ChevronLeft className="size-4" /></button>
  <button aria-label="Next slide" onClick={() => setIndex((index + 1) % slides.length)} className="absolute right-3 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow"><ChevronRight className="size-4" /></button>
  <div className="absolute inset-x-0 bottom-4 flex justify-center gap-1.5">
    {slides.map((_, i) => (
      <button key={i} aria-label={\`Go to slide \${i + 1}\`} aria-current={i === index} onClick={() => setIndex(i)} className={\`h-[7px] rounded-full transition-all \${i === index ? 'w-5 bg-white' : 'w-[7px] bg-white/50'}\`} />
    ))}
  </div>
</section>`
      : `<section aria-label=${q(str(s, 'title', 'Trending'))}>
  <ul className="flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth pb-2 [scrollbar-width:none]">
    {items.map((item) => (
      <li key={item.id} className="w-[${cardW}px] shrink-0 snap-start">
        <img src={item.image} alt={item.name} className="aspect-square w-full rounded-[${r}px] object-cover" />
        <p className="mt-2 text-sm font-medium text-gray-900">{item.name}</p>
        <p className="text-sm text-gray-500">{item.price}</p>
      </li>
    ))}
  </ul>
</section>`;
  const swiftui =
    style === 'paged'
      ? `TabView(selection: $page) {
    ForEach(photos.indices, id: \\.self) { i in
        Image(photos[i]).resizable().scaledToFill().tag(i)
    }
}
.tabViewStyle(.page(indexDisplayMode: .always))
.frame(height: ${h})
.clipShape(RoundedRectangle(cornerRadius: ${r}, style: .continuous))`
      : `ScrollView(.horizontal) {
    LazyHStack(spacing: ${style === 'today' ? 12 : 10}) {
        ForEach(items) { item in
            ${style === 'today' ? `TodayCard(item: item)
                .containerRelativeFrame(.horizontal) { w, _ in w - 56 }
                .frame(height: ${h})
                .clipShape(RoundedRectangle(cornerRadius: 20, style: .continuous))` : `VStack(alignment: .leading, spacing: 2) {
                Image(item.artwork).resizable().aspectRatio(1, contentMode: .fill)
                    .frame(width: ${cardW}, height: ${cardW})
                    .clipShape(RoundedRectangle(cornerRadius: 8, style: .continuous))
                Text(item.title).font(.footnote)
                Text(item.artist).font(.footnote).foregroundStyle(.secondary)
            }`}
        }
    }
    .scrollTargetLayout()
}
.contentMargins(.horizontal, 20, for: .scrollContent)
.scrollTargetBehavior(.viewAligned)
.scrollIndicators(.hidden)`;
  const compose =
    style === 'uncontained'
      ? `HorizontalUncontainedCarousel(
    state = rememberCarouselState { items.size },
    itemWidth = ${cardW}.dp,
    itemSpacing = 8.dp,
    contentPadding = PaddingValues(horizontal = 16.dp),
    modifier = Modifier.height(${h}.dp),
) { i ->
    Image(painterResource(items[i].image), contentDescription = items[i].title, contentScale = ContentScale.Crop,
        modifier = Modifier.fillMaxSize().maskClip(RoundedCornerShape(${r}.dp)))
}`
      : `HorizontalMultiBrowseCarousel(
    state = rememberCarouselState { items.size },
    preferredItemWidth = ${style === 'm3hero' ? 280 : 186}.dp,
    minSmallItemWidth = ${num(s, 'small', 40)}.dp,
    itemSpacing = 8.dp,
    contentPadding = PaddingValues(horizontal = 16.dp),
    modifier = Modifier.height(${h}.dp),
) { i ->
    Box(Modifier.maskClip(RoundedCornerShape(${r}.dp))) {
        Image(painterResource(items[i].image), contentDescription = items[i].title, contentScale = ContentScale.Crop, modifier = Modifier.fillMaxSize())
        Text(items[i].title, color = Color.White, style = MaterialTheme.typography.titleMedium,
            modifier = Modifier.align(Alignment.BottomStart).padding(16.dp))
    }
}`;
  return { react, swiftui, compose };
};

/* ----------------------------------------------------------------- chip */
const chip: Gen = (s) => {
  const style = str(s, 'style', 'filters');
  const items = pipes(s, 'items');
  const icons = list(s, 'icons');
  const sel = list(s, 'selected').map(Number);
  const accent = str(s, 'accent', '#222222');
  const h = num(s, 'height', 36);
  const react =
    style === 'input'
      ? `<div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-gray-200 px-3.5 py-2.5">
  <label htmlFor="to" className="text-sm text-gray-500">To</label>
  {recipients.map((r) => (
    <span key={r.email} className={\`inline-flex h-7 items-center gap-1.5 rounded-full pl-0.5 pr-1.5 text-[13.5px] \${r.valid ? 'bg-gray-100 text-gray-900' : 'bg-red-50 text-red-700 ring-1 ring-red-300'}\`}>
      <Avatar name={r.name} className="size-[22px]" />
      {r.email}
      <button aria-label={\`Remove \${r.email}\`} onClick={() => remove(r.email)}><X className="size-3.5" /></button>
    </span>
  ))}
  <input id="to" className="min-w-24 flex-1 bg-transparent text-sm outline-none" aria-describedby="to-error" />
</div>`
      : `const filters = ${JSON.stringify(items.map((t, i) => ({ label: t, icon: icons[i] ?? null })), null, 2)};
const [selected, setSelected] = useState<string[]>(${JSON.stringify(sel.map((i) => items[i]).filter(Boolean))});

<div role="group" aria-label="Filters" className="flex flex-wrap gap-2">
  {filters.map(({ label }) => {
    const on = selected.includes(label);
    return (
      <button
        key={label}
        aria-pressed={on}
        onClick={() => setSelected(on ? selected.filter((x) => x !== label) : [...selected, label])}
        className={\`inline-flex h-[${h}px] items-center gap-2 rounded-full px-3.5 text-sm font-medium \${on ? 'bg-gray-50 ring-2 ring-[${accent}]' : 'ring-1 ring-gray-300 hover:ring-gray-900'}\`}
      >
        {label}
      </button>
    );
  })}
</div>`;
  const swiftui =
    style === 'tokens'
      ? `struct MailToken: Identifiable { let id = UUID(); let title: String; let symbol: String }

.searchable(text: $query, tokens: $tokens, suggestedTokens: $suggested, prompt: "Search") { token in
    Label(token.title, systemImage: token.symbol)
}
// tokens: ${items.map(q).join(', ')}`
      : `ScrollView(.horizontal) {
    HStack(spacing: 8) {
${items.map((t, i) => `        Button { toggle(${q(t)}) } label: {
            Label(${q(t)}, systemImage: ${q(sf(icons[i] ?? ''))})
                .font(.subheadline${style === 'capsules' ? '' : '.weight(.medium)'})
                .padding(.horizontal, 12).frame(height: ${style === 'capsules' ? 34 : 28})
        }
        .buttonStyle(.plain)
        .foregroundStyle(${sel.includes(i) && style === 'capsules' ? '.white' : swiftColor(list(s, 'colors')[i] ?? accent)})
        .background(${sel.includes(i) && style === 'capsules' ? swiftColor(accent) : `${swiftColor(list(s, 'colors')[i] ?? accent)}.opacity(0.14)`}, in: Capsule())`).join('\n')}
    }
}
.scrollIndicators(.hidden)`;
  const compose =
    style === 'm3input'
      ? `FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
${items.map((t) => `    InputChip(
        selected = false,
        onClick = { },
        label = { Text(${q(t)}) },
        avatar = { Avatar(${q(t)}, Modifier.size(InputChipDefaults.AvatarSize)) },
        trailingIcon = { Icon(Icons.Default.Close, contentDescription = "Remove ${t}", Modifier.size(InputChipDefaults.IconSize)) },
    )`).join('\n')}
}`
      : style === 'm3assist'
        ? `FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
${items.map((t, i) => `    AssistChip(onClick = { }, label = { Text(${q(t)}) }, leadingIcon = { Icon(${mi(icons[i])}, null, Modifier.size(AssistChipDefaults.IconSize)) })`).join('\n')}
}
Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
${pipes(s, 'suggestions').map((t) => `    SuggestionChip(onClick = { send(${q(t)}) }, label = { Text(${q(t)}) })`).join('\n')}
}`
        : `var selected by remember { mutableStateOf(setOf(${sel.map((i) => q(items[i] ?? '')).join(', ')})) }

Row(Modifier.horizontalScroll(rememberScrollState()).padding(horizontal = 16.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
${items.map((t) => `    FilterChip(
        selected = ${q(t)} in selected,
        onClick = { selected = selected.toggle(${q(t)}) },
        label = { Text(${q(t)}) },
        leadingIcon = if (${q(t)} in selected) {{ Icon(Icons.Filled.Done, null, Modifier.size(FilterChipDefaults.IconSize)) }} else null,
    )`).join('\n')}
}`;
  return { react, swiftui, compose };
};

/* -------------------------------------------------------------- divider */
const divider: Gen = (s) => {
  const style = str(s, 'style', 'list');
  const inset = num(s, 'inset', 16), t = num(s, 'thickness', 1);
  const color = str(s, 'color', '#eaecf0');
  const react =
    style === 'or'
      ? `<div className="flex items-center gap-3" role="separator" aria-label="or">
  <span className="h-px flex-1 bg-[${color}]" />
  <span className="text-[13px] text-gray-500">${str(s, 'label', 'or')}</span>
  <span className="h-px flex-1 bg-[${color}]" />
</div>`
      : style === 'label'
        ? `<div role="separator" aria-label="${str(s, 'label', 'New')} messages" className="flex items-center gap-2 px-4 py-1.5">
  <span className="h-px flex-1" style={{ background: '${str(s, 'accent', '#e01e5a')}' }} />
  <span className="text-xs font-bold" style={{ color: '${str(s, 'accent', '#e01e5a')}' }}>${str(s, 'label', 'New')}</span>
</div>`
        : `<ul className="rounded-xl border border-gray-200 bg-white">
  {members.map((m, i) => (
    <li key={m.id}>
      <div className="flex items-center gap-3 px-4 py-2.5">…</div>
      {i < members.length - 1 && (
        <hr className={\`border-0 h-px bg-[${color}] \${m.lastInGroup ? '' : 'ml-[${inset}px]'}\`} />
      )}
    </li>
  ))}
</ul>`;
  const swiftui =
    style === 'iosMenu'
      ? `Menu {
    Section {
        Button("Reply", systemImage: "arrowshape.turn.up.left") { }
        Button("Forward", systemImage: "arrowshape.turn.up.right") { }
    }
    Section {
        Button("Copy", systemImage: "doc.on.doc") { }
        Button("Pin", systemImage: "pin") { }
        Button("Mark as Unread", systemImage: "envelope.badge") { }
    }
    Button("Delete", systemImage: "trash", role: .destructive) { }
} label: { Image(systemName: "ellipsis.circle") }`
      : `List {
    ForEach(rows) { row in
        Label(row.title, systemImage: row.symbol)
            .alignmentGuide(.listRowSeparatorLeading) { d in d[.leading] + ${Math.max(0, inset - 16)} } // ${inset}pt from the edge
    }
}
.listStyle(${style === 'iosPlain' ? '.plain' : '.insetGrouped'})
// Standalone: Divider().frame(height: ${t}) — or Rectangle().fill(.separator).frame(height: ${t})`;
  const compose =
    style === 'm3card'
      ? `HorizontalDivider(
    modifier = Modifier.padding(horizontal = ${inset}.dp), // middle inset
    thickness = ${t}.dp,
    color = MaterialTheme.colorScheme.outlineVariant,
)`
      : `LazyColumn {
    itemsIndexed(rows) { i, row ->
        ListItem(headlineContent = { Text(row.title) }, supportingContent = { Text(row.subtitle) })
        if (i < rows.lastIndex) HorizontalDivider(
            ${str(s, 'mode', 'full') === 'inset' || style !== 'm3list' ? `modifier = Modifier.padding(start = ${inset}.dp),\n            ` : ''}thickness = ${t}.dp,
            color = MaterialTheme.colorScheme.outlineVariant,
        )
    }
}`;
  return { react, swiftui, compose };
};

/* -------------------------------------------------------------- gallery */
const gallery: Gen = (s) => {
  const style = str(s, 'style', 'masonry');
  const cols = num(s, 'columns', 3), gap = num(s, 'gap', 8), r = num(s, 'radius', 12);
  const react =
    style === 'airbnb'
      ? `<div className="relative grid h-[${num(s, 'height', 240)}px] grid-cols-[2fr_1fr_1fr] grid-rows-2 gap-[${gap}px] overflow-hidden rounded-[${r}px]">
  {photos.slice(0, 5).map((p, i) => (
    <button key={p.id} onClick={() => openPhoto(i)} className={i === 0 ? 'row-span-2' : ''}>
      <img src={p.src} alt={p.alt} className="size-full object-cover hover:brightness-90" />
    </button>
  ))}
  <button className="absolute bottom-3 right-3 flex h-8 items-center gap-1.5 rounded-lg border border-gray-900 bg-white px-3 text-[13px] font-semibold">
    <Grid3x3 className="size-3.5" /> ${str(s, 'action', 'Show all photos')}
  </button>
</div>`
      : `<ul className="${style === 'masonry' ? `columns-${cols} gap-[${gap}px] [&>li]:mb-[${gap}px]` : `grid grid-cols-${cols} gap-[${gap}px]`}">
  {photos.map((p) => (
    <li key={p.id} className="group relative break-inside-avoid overflow-hidden rounded-[${r}px]">
      <img src={p.src} alt={p.alt} loading="lazy" className="w-full ${style === 'masonry' ? '' : 'aspect-[4/3] '}object-cover" />
      <div className="absolute inset-0 flex flex-col justify-between bg-gradient-to-b from-black/35 via-transparent to-black/50 p-2 opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100">
        <div className="flex justify-end gap-1.5">
          <button aria-label="Like" className="grid size-8 place-items-center rounded-lg bg-white"><Heart className="size-4" /></button>
          <button aria-label="Save" className="grid size-8 place-items-center rounded-lg bg-white"><Plus className="size-4" /></button>
        </div>
        <span className="text-xs font-medium text-white">{p.author}</span>
      </div>
    </li>
  ))}
</ul>`;
  const swiftui =
    style === 'iosAlbums'
      ? `LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: ${gap}), count: ${cols}), spacing: ${gap + 6}) {
    ForEach(albums) { album in
        VStack(alignment: .leading, spacing: 2) {
            album.cover.resizable().aspectRatio(1, contentMode: .fill)
                .clipShape(RoundedRectangle(cornerRadius: ${r}, style: .continuous))
            Text(album.title)
            Text("\\(album.count)").foregroundStyle(.secondary)
        }
    }
}`
      : `LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: ${gap}), count: ${cols}), spacing: ${gap}) {
    ForEach(photos) { photo in
        Color.clear.aspectRatio(1, contentMode: .fit)
            .overlay { photo.image.resizable().scaledToFill() }
            .clipped()
            .overlay(alignment: .bottomTrailing) {
                if selection.contains(photo.id) {
                    Image(systemName: "checkmark.circle.fill")
                        .symbolRenderingMode(.palette).foregroundStyle(.white, ${swiftColor(str(s, 'accent', '#007aff'))})
                        .font(.title3).padding(4)
                }
            }
            .onTapGesture { selection.formSymmetricDifference([photo.id]) }
    }
}`;
  const compose =
    style === 'picker'
      ? `val pick = rememberLauncherForActivityResult(ActivityResultContracts.PickMultipleVisualMedia(maxItems = 10)) { uris -> onPicked(uris) }
Button(onClick = { pick.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)) }) { Text("Add photos") }`
      : `LazyVerticalGrid(
    columns = GridCells.Fixed(${cols}),
    horizontalArrangement = Arrangement.spacedBy(${gap}.dp),
    verticalArrangement = Arrangement.spacedBy(${gap}.dp),
) {
${style === 'gphotos' ? `    groups.forEach { group ->
        item(span = { GridItemSpan(maxLineSpan) }) {
            Text(group.date, style = MaterialTheme.typography.titleSmall, modifier = Modifier.padding(16.dp, 14.dp, 16.dp, 10.dp))
        }
        items(group.photos, key = { it.id }) { photo ->
            AsyncImage(photo.uri, contentDescription = null, contentScale = ContentScale.Crop, modifier = Modifier.aspectRatio(1f))
        }
    }` : `    items(albums, key = { it.id }) { album ->
        Column {
            AsyncImage(album.cover, null, contentScale = ContentScale.Crop, modifier = Modifier.aspectRatio(1f).clip(RoundedCornerShape(${r}.dp)))
            Text(album.title, style = MaterialTheme.typography.titleSmall)
            Text(album.count, style = MaterialTheme.typography.bodySmall)
        }
    }`}
}`;
  return { react, swiftui, compose };
};

/* -------------------------------------------------------------- loading */
const loading: Gen = (s) => {
  const style = str(s, 'style', 'button');
  const label = str(s, 'label', 'Loading…');
  const accent = str(s, 'accent', '#3b5bdb');
  const size = num(s, 'size', 20), stroke = num(s, 'stroke', 2.5);
  const react =
    style === 'button'
      ? `<button type="submit" disabled={pending} aria-busy={pending} className="flex h-11 w-full items-center justify-center gap-2.5 rounded-[10px] text-[15px] font-semibold text-white disabled:opacity-85" style={{ background: '${accent}' }}>
  {pending && <Spinner className="size-[18px] text-white" />}
  {pending ? ${q(label)} : 'Pay ${str(s, 'amount', '$192.00')}'}
</button>
<p role="status" className="flex items-center justify-center gap-2 text-[13.5px] text-gray-500">
  <Spinner className="size-4" style={{ color: '${accent}' }} /> ${str(s, 'message', 'Verifying with your bank…')}
</p>

function Spinner(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={\`animate-spin \${props.className ?? ''}\`} style={props.style}>
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.25" strokeWidth="${stroke}" />
      <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="${stroke}" strokeLinecap="round" />
    </svg>
  );
}`
      : `<div role="status" aria-live="polite" className="grid min-h-[${num(s, 'height', 300)}px] place-items-center text-center">
  <div className="flex flex-col items-center gap-4">
    <svg className="animate-spin" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="10" stroke="${accent}" strokeOpacity="0.15" strokeWidth="2" />
      <path d="M22 12a10 10 0 0 0-10-10" stroke="${accent}" strokeWidth="2" strokeLinecap="round" />
    </svg>
    <p className="text-[17px] font-semibold text-gray-900">${label}</p>
    <p className="max-w-xs text-sm text-gray-500">${str(s, 'message')}</p>
  </div>
</div>`;
  const swiftui =
    style === 'iosPull'
      ? `List(messages) { MessageRow(message: $0) }
    .listStyle(.plain)
    .refreshable { await mailbox.fetch() }
    .navigationTitle(${q(str(s, 'title', 'Inbox'))})`
      : style === 'iosInline'
        ? `HStack(spacing: 8) {
    ProgressView()
    Text(${q(label)}).foregroundStyle(.secondary)
}`
        : `VStack(spacing: 12) {
    ProgressView()
        .controlSize(.large)
    Text(${q(label)})
        .font(.subheadline)
        .foregroundStyle(.secondary)
}
.frame(maxWidth: .infinity, maxHeight: .infinity)`;
  const compose =
    style === 'm3linear'
      ? `// Indeterminate, under the top app bar
LinearProgressIndicator(
    modifier = Modifier.fillMaxWidth(),
    color = ${kColor(accent)},
    trackColor = ${kColor(str(s, 'track', '#e8def8'))},
)
// Determinate download
LinearProgressIndicator(
    progress = { ${num(s, 'value', 0.62)}f },
    modifier = Modifier.fillMaxWidth().height(${num(s, 'thickness', 4)}.dp),
    gapSize = 4.dp,
    drawStopIndicator = { drawStopIndicator(this, stopSize = ${num(s, 'thickness', 4)}.dp, color = ${kColor(accent)}, strokeCap = StrokeCap.Round) },
)`
      : style === 'm3expressive'
        ? `@OptIn(ExperimentalMaterial3ExpressiveApi::class)
${bool(s, 'contained', true) ? 'ContainedLoadingIndicator' : 'LoadingIndicator'}(
    modifier = Modifier.size(${size}.dp),
    indicatorColor = ${kColor(str(s, 'indicator', '#6750a4'))},${bool(s, 'contained', true) ? `\n    containerColor = ${kColor(str(s, 'container', '#eaddff'))},` : ''}
)`
        : `Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(20.dp)) {
    CircularProgressIndicator(
        modifier = Modifier.size(${size}.dp),
        color = ${kColor(accent)},
        strokeWidth = ${stroke}.dp,
        ${bool(s, 'track') ? 'trackColor = MaterialTheme.colorScheme.secondaryContainer,' : 'trackColor = Color.Transparent,'}
        strokeCap = StrokeCap.Round,
    )
    Text(${q(label)}, style = MaterialTheme.typography.bodyLarge)
}`;
  return { react, swiftui, compose };
};

/* -------------------------------------------------------------- map pin */
const mapPin: Gen = (s) => {
  const style = str(s, 'style', 'price');
  const labels = pipes(s, 'labels');
  const sel = num(s, 'selected', 0);
  const accent = str(s, 'accent', '#ea4335');
  const react =
    style === 'price'
      ? `// react-map-gl (Mapbox/MapLibre)
{listings.map((l) => {
  const on = l.id === selectedId;
  return (
    <Marker key={l.id} longitude={l.lng} latitude={l.lat} anchor="center" style={{ zIndex: on ? 2 : 1 }}>
      <button
        onClick={() => setSelectedId(l.id)}
        aria-pressed={on}
        className={\`h-7 rounded-full px-2.5 text-[13.5px] font-bold shadow-[0_0_0_1px_rgba(0,0,0,.08),0_2px_4px_rgba(0,0,0,.18)] transition-transform \${on ? 'scale-110 bg-[#222] text-white' : l.viewed ? 'bg-[#ebebeb] text-[#222]' : 'bg-white text-[#222]'}\`}
      >
        {l.price} {/* e.g. ${labels[sel] ?? '€214'} */}
      </button>
    </Marker>
  );
})}`
      : `// @vis.gl/react-google-maps
<Map defaultCenter={{ lat: 38.7139, lng: -9.1394 }} defaultZoom={15} mapId="DEMO_MAP_ID">
  {places.map((p, i) => (
    <AdvancedMarker key={p.id} position={p.position} title={p.name} onClick={() => setSelected(i)}>
      <Pin background="${style === 'numbered' ? str(s, 'accent', '#00704a') : accent}" borderColor="#b31412" glyphColor="#fff"${style === 'numbered' ? ' glyph={String(i + 1)}' : ''} scale={i === selected ? 1.3 : 1} />
    </AdvancedMarker>
  ))}
</Map>`;
  const swiftui =
    style === 'iosUser'
      ? `Map(position: $position) {
    UserAnnotation()
}
.mapControls {
    MapUserLocationButton()
    MapCompass()
}`
      : style === 'iosFindMy'
        ? `Map {
    ForEach(friends) { friend in
        Annotation(friend.name, coordinate: friend.coordinate, anchor: .bottom) {
            friend.avatar.resizable().frame(width: 40, height: 40).clipShape(Circle())
                .padding(3).background(.white, in: Circle()).shadow(radius: 4)
        }
    }
}`
        : `Map(selection: $selection) {
${(labels.length ? labels : ['Place']).slice(0, 4).map((l, i) => `    Marker(${q(l.split('·')[0])}, systemImage: ${q(sf(list(s, 'glyphs')[i] ?? 'Utensils'))}, coordinate: places[${i}])
        .tint(${swiftColor(list(s, 'colors')[i] ?? accent)})
        .tag(${i})`).join('\n')}
}
.mapStyle(.standard(pointsOfInterest: .excludingAll))`;
  const compose =
    style === 'cluster'
      ? `// maps-compose-utils
GoogleMap(cameraPositionState = cameraState) {
    Clustering(
        items = chargers,
        onClusterClick = { cameraState.move(CameraUpdateFactory.zoomIn()); true },
        clusterContent = { cluster ->
            Surface(shape = CircleShape, color = ${kColor(str(s, 'clusterColor', '#1a73e8'))}, border = BorderStroke(2.dp, Color.White),
                modifier = Modifier.size(if (cluster.size >= 100) 52.dp else if (cluster.size >= 20) 44.dp else 36.dp)) {
                Box(contentAlignment = Alignment.Center) { Text("\${cluster.size}", color = Color.White, fontWeight = FontWeight.SemiBold) }
            }
        },
    )
}`
      : style === 'route'
        ? `GoogleMap(cameraPositionState = cameraState) {
    Polyline(points = route, color = ${kColor(str(s, 'routeColor', '#1a73e8'))}, width = 18f, jointType = JointType.ROUND)
    Circle(center = route.first(), radius = 12.0, fillColor = Color.White, strokeColor = Color(0xFF1557B0), strokeWidth = 6f)
    Marker(state = rememberMarkerState(position = route.last()), title = "Destination")
}`
        : `GoogleMap(cameraPositionState = cameraState) {
    places.forEachIndexed { i, place ->
        Marker(
            state = rememberMarkerState(position = place.latLng),
            title = place.name, // ${labels[0] ?? ''}
            icon = if (i == selected) BitmapDescriptorFactory.defaultMarker(BitmapDescriptorFactory.HUE_RED) else null,
            onClick = { selected = i; scope.launch { sheetState.expand() }; true },
        )
    }
}`;
  return { react, swiftui, compose };
};

/* ------------------------------------------------------------- side nav */
const sideNav: Gen = (s) => {
  const style = str(s, 'style', 'linear');
  const items = pipes(s, 'items');
  const icons = pipes(s, 'icons');
  const counts = pipes(s, 'counts');
  const sel = num(s, 'selected', 1);
  const accent = str(s, 'accent', '#5e6ad2');
  const entries = items.map((t, i) => ({ t: t.replace(/^#/, ''), h: t.startsWith('#'), icon: icons[i] ?? '', count: counts[i] ?? '', i }));
  const react = `<nav aria-label="Main" className="flex ${style === 'rail' ? 'w-[60px] flex-col items-center bg-gray-900 py-3' : `w-[${num(s, 'width', 260)}px] flex-col bg-[${str(s, 'bg', '#f7f7f8')}] p-2`} gap-px">
${entries.map((e) =>
  e.h
    ? `  <h3 className="px-2 pb-1 pt-3.5 text-xs font-medium text-gray-500">${e.t}</h3>`
    : style === 'rail'
      ? `  <a href="#" aria-label="${e.t}"${e.i === sel ? ' aria-current="page"' : ''} title="${e.t}" className="grid size-10 place-items-center rounded-[10px] ${e.i === sel ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-white'}">${e.icon && !e.icon.startsWith('dot:') ? `<${e.icon} className="size-[19px]" />` : ''}</a>`
      : `  <a href="#"${e.i === sel ? ' aria-current="page"' : ''} className="flex h-[30px] items-center gap-2.5 rounded-md px-2 text-[13.5px] font-medium ${e.i === sel ? 'bg-black/[.06] text-gray-900' : 'text-gray-700 hover:bg-black/[.04]'}">
    ${e.icon.startsWith('dot:') ? `<span className="mx-1 size-2 rounded-full" style={{ background: '${e.icon.slice(4)}' }} />` : e.icon ? `<${e.icon} className="size-4 text-gray-500" aria-hidden />` : ''}
    <span className="flex-1 truncate">${e.t}</span>${e.count ? `\n    <span className="text-xs tabular-nums text-gray-500">${e.count}</span>` : ''}
  </a>`,
).join('\n')}
</nav>`;
  const swiftui = `NavigationSplitView {
    List(selection: $selection) {
${(() => {
  const out: string[] = [];
  let open = false;
  entries.forEach((e) => {
    if (e.h) {
      if (open) out.push('        }');
      out.push(`        Section(${q(e.t)}) {`);
      open = true;
    } else {
      const pad = open ? '            ' : '        ';
      out.push(`${pad}Label(${q(e.t)}, systemImage: ${q(e.icon.startsWith('dot:') ? 'circle.fill' : sf(e.icon))})${e.count ? `\n${pad}    .badge(${e.count})` : ''}\n${pad}    .tag(Destination.${e.t.replace(/[^A-Za-z]/g, '').replace(/^./, (c) => c.toLowerCase())})`);
    }
  });
  if (open) out.push('        }');
  return out.join('\n');
})()}
    }
    .listStyle(.sidebar)
    .navigationTitle(${q(str(s, 'title', 'Mailboxes'))})
} detail: {
    DetailView(selection: selection)
}
.tint(${swiftColor(str(s, 'accent', '#007aff'))})`;
  const navItems = entries.filter((e) => !e.h);
  const compose =
    style === 'm3rail'
      ? `NavigationRail(
    header = {
        IconButton(onClick = { }) { Icon(Icons.Default.Menu, "Menu") }
        FloatingActionButton(onClick = { }, elevation = FloatingActionButtonDefaults.loweredElevation()) { Icon(${mi(str(s, 'fabIcon', 'Pencil'))}, "Compose") }
    },
) {
${navItems.map((e) => `    NavigationRailItem(
        selected = selected == ${e.i},
        onClick = { selected = ${e.i} },
        icon = { ${e.count ? `BadgedBox(badge = { Badge { Text(${q(e.count)}) } }) { Icon(${mi(e.icon)}, null) }` : `Icon(${mi(e.icon)}, null)`} },
        label = { Text(${q(e.t)}) },
    )`).join('\n')}
}`
      : `ModalNavigationDrawer(
    drawerState = drawerState,
    drawerContent = {
        ModalDrawerSheet(Modifier.width(${num(s, 'drawerWidth', 300)}.dp)) {
            Text(${q(str(s, 'title', 'Mail'))}, Modifier.padding(16.dp), style = MaterialTheme.typography.titleSmall)
${entries.map((e) =>
  e.h
    ? `            HorizontalDivider(Modifier.padding(horizontal = 28.dp))
            Text(${q(e.t)}, Modifier.padding(16.dp), style = MaterialTheme.typography.titleSmall)`
    : `            NavigationDrawerItem(
                label = { Text(${q(e.t)}) },
                icon = { Icon(${mi(e.icon)}, null) },${e.count ? `\n                badge = { Text(${q(e.count)}) },` : ''}
                selected = selected == ${e.i},
                onClick = { selected = ${e.i}; scope.launch { drawerState.close() } },
                modifier = Modifier.padding(NavigationDrawerItemDefaults.ItemPadding),
            )`,
).join('\n')}
        }
    },
) { Content() }`;
  return { react: style === 'linear' || style === 'stripe' || style === 'rail' ? react.replace(/\n{2,}/g, '\n') : react, swiftui, compose };
};

/* ------------------------------------------------------------- skeleton */
const skeleton: Gen = (s) => {
  const rows = num(s, 'rows', 3), base = str(s, 'base', '#eaecf0'), r = num(s, 'radius', 6);
  const shimmer = bool(s, 'shimmer', true);
  return {
    react: `function Bone({ className = '' }: { className?: string }) {
  return <span className={\`block rounded-[${r}px] bg-[${base}] ${shimmer ? 'relative overflow-hidden after:absolute after:inset-0 after:-translate-x-full after:animate-[shimmer_1.5s_infinite] after:bg-gradient-to-r after:from-transparent after:via-white/70 after:to-transparent motion-reduce:after:hidden ' : 'animate-pulse '}\${className}\`} />;
}
// tailwind: @keyframes shimmer { to { transform: translateX(100%) } }

<ul aria-busy="true" aria-label="Loading ${str(s, 'title', 'activity').toLowerCase()}" className="divide-y divide-gray-200 rounded-xl border border-gray-200 bg-white">
  {Array.from({ length: ${rows} }, (_, i) => (
    <li key={i} className="flex items-center gap-3 px-4 py-3.5">
      <Bone className="size-10 rounded-full" />
      <div className="flex flex-1 flex-col gap-2">
        <Bone className="h-3 w-3/5" />
        <Bone className="h-2.5 w-2/5" />
      </div>
      <Bone className="size-14 rounded-lg" />
    </li>
  ))}
</ul>`,
    swiftui: `List(isLoading ? Message.placeholders(${rows}) : messages) { message in
    MessageRow(message: message)
}
.redacted(reason: isLoading ? .placeholder : [])${shimmer ? '\n.shimmering(active: isLoading) // e.g. SwiftUI-Shimmer package' : ''}
.disabled(isLoading)`,
    compose: `@Composable
fun Bone(modifier: Modifier) = Box(modifier.clip(RoundedCornerShape(${r}.dp)).background(${kColor(base)})${shimmer ? '.shimmer()' : ''})

LazyColumn(Modifier.semantics { contentDescription = "Loading" }) {
    items(${rows}) {
        Row(Modifier.fillMaxWidth().height(72.dp).padding(start = 16.dp, end = 24.dp), verticalAlignment = Alignment.CenterVertically) {
            Bone(Modifier.size(40.dp).clip(CircleShape))
            Spacer(Modifier.width(16.dp))
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Bone(Modifier.fillMaxWidth(0.6f).height(14.dp))
                Bone(Modifier.fillMaxWidth(0.8f).height(12.dp))
            }
        }
    }
}`,
  };
};

/* ----------------------------------------------------------- status dot */
const statusDot: Gen = (s) => {
  const style = str(s, 'style', 'presence');
  const dot = num(s, 'dotSize', 10);
  const rows = pipes(s, 'rows');
  const states = list(s, 'states');
  const react =
    style === 'service' || style === 'deploys'
      ? `const STATUS = {
  operational: { label: 'Operational', dot: 'bg-emerald-500' },
  ready: { label: 'Ready', dot: 'bg-emerald-500' },
  degraded: { label: 'Degraded performance', dot: 'bg-amber-500 ring-4 ring-amber-500/20' },
  building: { label: 'Building', dot: 'bg-amber-500 ring-4 ring-amber-500/25 animate-pulse' },
  outage: { label: 'Major outage', dot: 'bg-red-500 ring-4 ring-red-500/20' },
  error: { label: 'Error', dot: 'bg-red-500' },
  queued: { label: 'Queued', dot: 'bg-gray-400' },
} as const;

<ul className="divide-y divide-gray-200 rounded-xl border border-gray-200 bg-white">
${rows.map((r, i) => `  <li className="flex items-center gap-2.5 px-4 py-3 text-sm">
    <span aria-hidden className={\`size-[${dot}px] rounded-full \${STATUS.${states[i] ?? 'operational'}.dot}\`} />
    <span className="flex-1 font-medium text-gray-900">${r.split('·')[0]}</span>
    <span className="text-gray-600">{STATUS.${states[i] ?? 'operational'}.label}</span>
  </li>`).join('\n')}
</ul>`
      : `function Presence({ status }: { status: 'online' | 'away' | 'busy' | 'offline' }) {
  const cls = {
    online: 'bg-[#2bac76]',
    away: 'bg-white ring-[1.5px] ring-inset ring-[#2bac76]',
    busy: 'bg-[#e01e5a]',
    offline: 'bg-white ring-[1.5px] ring-inset ring-gray-400',
  }[status];
  return <span role="img" aria-label={status} className={\`absolute -bottom-0.5 -right-0.5 size-[${dot}px] rounded-full outline outline-2 outline-white \${cls}\`} />;
}

<div className="relative">
  <img src={user.avatar} alt="" className="size-9 rounded-lg" />
  <Presence status="${states[0] ?? 'online'}" />
</div>`;
  const swiftui =
    style === 'iosRecording'
      ? `HStack(spacing: 8) {
    Circle()
        .fill(${swiftColor(str(s, 'color', '#ff3b30'))})
        .frame(width: ${dot}, height: ${dot})
        .phaseAnimator([1.0, 0.35]) { $0.opacity($1) } animation: { _ in .easeInOut(duration: 0.8) }
    Text(${q(str(s, 'label', 'REC'))}).font(.subheadline.weight(.semibold)).foregroundStyle(${swiftColor(str(s, 'color', '#ff3b30'))})
}
.accessibilityElement(children: .combine)
.accessibilityLabel("Recording")`
      : style === 'iosDevices'
        ? `LabeledContent {
    HStack(spacing: 6) {
        Circle().fill(device.isConnected ? .green : Color(.systemGray3)).frame(width: ${dot}, height: ${dot})
        Text(device.isConnected ? "Connected" : "Not Connected")
    }
} label: {
    Label(device.name, systemImage: device.symbol)
}`
        : `avatar
    .frame(width: 56, height: 56)
    .clipShape(Circle())
    .overlay(alignment: .bottomTrailing) {
        if person.isActive {
            Circle()
                .fill(.green)
                .frame(width: ${dot}, height: ${dot})
                .overlay(Circle().stroke(Color(.systemBackground), lineWidth: 3))
                .accessibilityLabel("Active now")
        }
    }`;
  const compose =
    style === 'm3chat'
      ? `Box {
    Avatar(user, Modifier.size(40.dp))
    Box(
        Modifier.align(Alignment.BottomEnd).size(${dot}.dp)
            .border(2.dp, MaterialTheme.colorScheme.surface, CircleShape)
            .background(if (user.online) Color(0xFF188038) else MaterialTheme.colorScheme.outline, CircleShape)
            .semantics { contentDescription = if (user.online) "Online" else "Offline" }
    )
}`
      : `ListItem(
    headlineContent = { Text(${q(rows[0]?.split('·')[0] ?? 'Item')}) },
    supportingContent = {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            Box(Modifier.size(${dot}.dp).background(${kColor(list(s, 'colors')[0] ?? '#188038')}, CircleShape))
            Text(${q(pipes(s, 'labels')[0] ?? 'Online')}, color = ${kColor(list(s, 'colors')[0] ?? '#188038')}, fontWeight = FontWeight.Medium)
        }
    },
    leadingContent = { Icon(${mi(list(s, 'icons')[0] ?? 'Package')}, null) },
)`;
  return { react, swiftui, compose };
};

export const CODEGEN_VIEWS2: Record<string, (s: ComponentSpec) => Record<'react' | 'swiftui' | 'compose', string>> = {
  badge,
  carousel,
  chip,
  divider,
  gallery,
  loading,
  'map-pin': mapPin,
  'side-nav': sideNav,
  skeleton,
  'status-dot': statusDot,
};
