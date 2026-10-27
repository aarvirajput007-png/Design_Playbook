/**
 * Code templates for the navigation-bar, overlay and imagery batch (renderers in nav2.tsx).
 * Each generator returns idiomatic React + Tailwind, SwiftUI and Jetpack Compose (Material 3)
 * built from the variation's spec.
 */
import type { ComponentSpec } from '../types';
import { bool, list, num, str } from './util';

type Lang = 'react' | 'swiftui' | 'compose';
type Gen = (s: ComponentSpec) => Record<Lang, string>;

const q = (s: string) => JSON.stringify(s);
const pipes = (s: ComponentSpec, k: string) => (str(s, k) ? str(s, k).split('|').map((x) => x.trim()) : []);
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
const kebab = (n: string) => n.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

/** Lucide name -> closest SF Symbol / Material icon. */
const SF: Record<string, string> = {
  House: 'house', Search: 'magnifyingglass', Library: 'square.stack', Radio: 'dot.radiowaves.left.and.right', CirclePlay: 'play.circle', User: 'person', Bell: 'bell', MessageCircle: 'message', Compass: 'safari', Heart: 'heart', Ticket: 'ticket', Phone: 'phone', Users: 'person.2', Settings: 'gear', Wallet: 'wallet.pass', ChartPie: 'chart.pie', CreditCard: 'creditcard', Plane: 'airplane', Map: 'map', Bookmark: 'bookmark', Calendar: 'calendar', Inbox: 'tray', ShoppingBag: 'bag', Folder: 'folder', Clock: 'clock', Star: 'star', ListFilter: 'line.3.horizontal.decrease.circle', SquarePen: 'square.and.pencil', ChevronLeft: 'chevron.backward', ChevronRight: 'chevron.forward', Share: 'square.and.arrow.up', BookOpen: 'book', Copy: 'square.on.square', Plus: 'plus', Ellipsis: 'ellipsis', Trash2: 'trash', Info: 'info.circle', Sparkles: 'sparkles', Mic: 'mic', Archive: 'archivebox', Flag: 'flag', Reply: 'arrowshape.turn.up.left', Download: 'arrow.down.circle', Glasses: 'eyeglasses', Book: 'book', Link: 'link', Bold: 'bold', Italic: 'italic', Underline: 'underline', Sun: 'sun.max', Contrast: 'circle.lefthalf.filled', WandSparkles: 'wand.and.stars', SlidersHorizontal: 'slider.horizontal.3', Crop: 'crop.rotate', Aperture: 'camera.aperture', CircleHalf: 'circle.righthalf.filled', Camera: 'camera', Lock: 'lock', UserPlus: 'person.badge.plus',
};
const MI: Record<string, string> = {
  House: 'Home', Search: 'Search', User: 'Person', Bell: 'Notifications', MessageCircle: 'ChatBubble', Compass: 'Explore', Heart: 'Favorite', Ticket: 'ConfirmationNumber', Mail: 'Mail', MessageSquare: 'Chat', Users: 'Groups', Video: 'Videocam', Library: 'LibraryMusic', Settings: 'Settings', Plus: 'Add', SquareCheck: 'CheckBox', Brush: 'Brush', Mic: 'Mic', Image: 'Image', Layers: 'Layers', Navigation: 'Navigation', Bookmark: 'Bookmark', Share2: 'Share', EllipsisVertical: 'MoreVert', ArrowLeft: 'ArrowBack', Menu: 'Menu', Inbox: 'Inbox', Send: 'Send', Star: 'Star', Trash2: 'Delete', Tag: 'Label', Pencil: 'Edit', Link: 'Link', Download: 'Download', FolderInput: 'DriveFileMove', Copy: 'ContentCopy', Info: 'Info', UserPlus: 'PersonAdd', Bold: 'FormatBold', Italic: 'FormatItalic', Underline: 'FormatUnderlined', ListChecks: 'Checklist', Crop: 'Crop', SlidersHorizontal: 'Tune', Sparkles: 'AutoAwesome', Undo2: 'Undo', Redo2: 'Redo', Wallet: 'AccountBalanceWallet', Plane: 'Flight', Map: 'Map', Calendar: 'CalendarMonth', CircleHelp: 'Help', FileText: 'Description', Printer: 'Print', Archive: 'Archive', Clock: 'Schedule', ShoppingBag: 'ShoppingBag', Play: 'PlayArrow', LayoutGrid: 'GridView', Folder: 'Folder', Flag: 'Flag', CirclePlay: 'PlayCircle', Radio: 'Radio', Phone: 'Call', Camera: 'PhotoCamera', Zap: 'FlashOn',
};
const sf = (n: string) => SF[n] ?? 'circle';
const mi = (n: string) => `Icons.Outlined.${MI[n] ?? 'Circle'}`;

/* ------------------------------------------------------------------ */

const tabBar: Gen = (s) => {
  const items = list(s, 'items'), icons = list(s, 'icons'), sel = num(s, 'selected', 0);
  const accent = str(s, 'accent', '#007aff'), badgeAt = num(s, 'badgeAt', -1), badge = str(s, 'badgeText');
  const style = str(s, 'style');
  const tabs = items.map((l, i) => ({ label: l, icon: kebab(icons[i] ?? 'circle') }));
  return {
    react: `import { ${[...new Set(icons)].join(', ')} } from 'lucide-react';

const tabs = [
${items.map((l, i) => `  { label: ${q(l)}, href: '/${l.toLowerCase().replace(/\s+/g, '-')}', icon: ${icons[i] ?? 'Circle'}${i === badgeAt ? `, badge: ${q(badge || '•')}` : ''} },`).join('\n')}
];

export function BottomTabBar({ current = ${q(tabs[sel]?.label ?? '')} }) {
  return (
    <nav aria-label="Primary" className="${style === 'web-pill' ? 'fixed bottom-5 left-1/2 -translate-x-1/2 flex gap-1 rounded-full bg-[#101828] p-2 shadow-xl' : 'fixed inset-x-0 bottom-0 flex h-[60px] border-t border-[#eaecf0] bg-white pb-[env(safe-area-inset-bottom)]'}">
      {tabs.map(({ label, href, icon: Icon, badge }) => {
        const active = label === current;
        return (
          <a key={label} href={href} aria-current={active ? 'page' : undefined}
             className={\`relative flex flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-medium \${active ? 'text-[${accent}] font-semibold' : 'text-[#667085]'}\`}>
            <Icon size={22} strokeWidth={active ? 2.3 : 1.8} aria-hidden />
            {label}
            {badge && <span className="absolute top-1.5 ml-5 min-w-[17px] rounded-full bg-[#f04438] px-1 text-[10.5px] font-bold text-white">{badge}</span>}
          </a>
        );
      })}
    </nav>
  );
}`,
    swiftui: `// ${style === 'glass' ? 'iOS 26: TabView adopts the floating Liquid Glass capsule automatically; role: .search gets its own circle.' : 'Standard 49pt translucent tab bar. SF Symbols switch to .fill when selected.'}
struct RootView: View {
    @State private var selection = ${sel}

    var body: some View {
        TabView(selection: $selection) {
${items.map((l, i) => `            Tab(${q(l)}, systemImage: ${q(sf(icons[i]))}, value: ${i}) {
                ${l.replace(/[^A-Za-z]/g, '')}View()
            }${i === badgeAt ? `\n            .badge(${badge && !isNaN(+badge) ? badge : q(badge || '')})` : ''}`).join('\n')}${style === 'glass' && bool(s, 'search') ? `
            Tab(value: ${items.length}, role: .search) {
                SearchView()
            }` : ''}
        }
        .tint(${swiftColor(accent)})${style === 'glass' ? '\n        .tabBarMinimizeBehavior(.onScrollDown)' : ''}
    }
}`,
    compose: `@Composable
fun AppNavigationBar(selected: Int, onSelect: (Int) -> Unit) {
    val items = listOf(${items.map((l, i) => `\n        Triple(${q(l)}, ${mi(icons[i]).replace('Outlined', 'Filled')}, ${mi(icons[i])})`).join(',')}
    )
    NavigationBar(containerColor = MaterialTheme.colorScheme.surfaceContainer) { // 80.dp
        items.forEachIndexed { index, (label, filled, outlined) ->
            NavigationBarItem(
                selected = selected == index,
                onClick = { onSelect(index) },
                icon = {
                    BadgedBox(badge = { ${badgeAt >= 0 ? `if (index == ${badgeAt}) Badge${badge ? ` { Text(${q(badge)}) }` : '()'}` : ''} }) {
                        Icon(if (selected == index) filled else outlined, contentDescription = null)
                    }
                },
                label = { Text(label) },
                alwaysShowLabel = ${str(s, 'labels', 'all') === 'all'},
            )
        }
    }
}`,
  };
};

const toolbar: Gen = (s) => {
  const kind = str(s, 'kind');
  const groups = pipes(s, 'groups').map((g) => g.split(',').map((x) => x.trim()).filter((x) => /^[A-Z]/.test(x) && !x.includes(':')));
  const icons = list(s, 'icons');
  const actions = list(s, 'actions').map((a) => a.split(':'));
  const react =
    kind === 'bulk'
      ? `{selected.length > 0 && (
  <div role="toolbar" aria-label="Bulk actions"
       className="fixed bottom-6 left-1/2 flex h-12 -translate-x-1/2 items-center gap-1 rounded-xl bg-[#101828] pl-4 pr-1.5 text-white shadow-2xl">
    <span className="text-sm font-semibold" aria-live="polite">{selected.length} selected</span>
    <span className="mx-2 h-5 w-px bg-white/20" />
${actions.map(([ic, l], i) => `    <button className="flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-[13.5px] font-medium ${i === actions.length - 1 && bool(s, 'dangerLast') ? 'text-[#fda29b]' : ''} hover:bg-white/10"><${ic} size={16} aria-hidden />${l}</button>`).join('\n')}
    <button aria-label="Clear selection" onClick={clear} className="grid size-9 place-items-center text-[#98a2b3]"><X size={18} /></button>
  </div>
)}`
      : `<div role="toolbar" aria-label="Formatting" aria-controls="editor"
     className="${kind === 'bubble' ? 'absolute z-10 flex h-10 items-center gap-0.5 rounded-[10px] border border-[#eaecf0] bg-white px-1 shadow-lg' : 'flex h-10 items-center gap-0.5 rounded-full bg-[#edf2fa] px-2.5'}">
${groups.map((g, gi) => `${gi ? '  <span role="separator" className="mx-1.5 h-5 w-px bg-[#c7c7c7]" />\n' : ''}${g.map((ic) => `  <button aria-label=${q(ic.replace(/\d+$/, ''))} aria-pressed={is${ic}} className="grid size-[30px] place-items-center rounded-md hover:bg-black/5 aria-pressed:bg-[#d3e3fd]"><${ic} size={18} /></button>`).join('\n')}`).join('\n')}
</div>`;
  const swiftui =
    kind === 'ios-photo'
      ? `NavigationStack {
    PhotoCanvas(image: image, adjustment: adjustment)
        .toolbar {
            ToolbarItem(placement: .cancellationAction) { Button("Cancel") { dismiss() } }
            ToolbarItem(placement: .principal) { Text("ADJUST").font(.footnote.weight(.semibold)).foregroundStyle(.secondary) }
            ToolbarItem(placement: .confirmationAction) { Button("Done") { save() }.tint(.yellow) }
            ToolbarItemGroup(placement: .bottomBar) {
${list(s, 'tabs').map((t) => `                Button { mode = .${t.toLowerCase()} } label: { Image(systemName: ${q(sf(t))}) }`).join('\n                Spacer()\n')}
            }
        }
        .toolbarBackground(.black, for: .navigationBar, .bottomBar)
        .preferredColorScheme(.dark)
}`
      : str(s, 'centerTitle')
        ? `NavigationStack {
    MailboxList()
        .navigationTitle("Inbox")
        .toolbar {
            ToolbarItem(placement: .bottomBar) {
                Button { showFilters.toggle() } label: { Image(systemName: ${q(sf(icons[0] ?? 'ListFilter'))}) }
            }
            ToolbarItem(placement: .status) {
                VStack(spacing: 0) {
                    Text(${q(str(s, 'centerTitle'))}).font(.caption2)
                    Text(${q(str(s, 'centerSub'))}).font(.caption2).foregroundStyle(.secondary)
                }
            }
            ToolbarItem(placement: .bottomBar) {
                Button { compose() } label: { Image(systemName: ${q(sf(icons[1] ?? 'SquarePen'))}) }
            }
        }
}`
        : `// 44pt bottom toolbar, items evenly spaced
.toolbar {
    ToolbarItemGroup(placement: .bottomBar) {
${icons.map((ic) => `        Button { } label: { Image(systemName: ${q(sf(ic))}) }`).join('\n        Spacer()\n')}
    }
}`;
  const compose =
    kind === 'm3-floating'
      ? `@OptIn(ExperimentalMaterial3ExpressiveApi::class)
@Composable
fun MapToolbar(modifier: Modifier = Modifier) {
    HorizontalFloatingToolbar(
        expanded = true,
        modifier = modifier.padding(bottom = 16.dp),
        colors = ${bool(s, 'vibrant') ? 'FloatingToolbarDefaults.vibrantFloatingToolbarColors()' : 'FloatingToolbarDefaults.standardFloatingToolbarColors()'},${str(s, 'fab') ? `
        floatingActionButton = {
            FloatingToolbarDefaults.${bool(s, 'vibrant') ? 'Vibrant' : 'Standard'}FloatingActionButton(onClick = { }) {
                Icon(${mi(str(s, 'fab'))}, contentDescription = null)
            }
        },` : ''}
    ) {
${icons.map((ic, i) => `        ${i === num(s, 'selected', -1) ? 'FilledTonalIconToggleButton(checked = true, onCheckedChange = { })' : 'IconButton(onClick = { })'} { Icon(${mi(ic)}, contentDescription = ${q(ic)}) }`).join('\n')}
    }
}`
      : `BottomAppBar(
    actions = {
${(icons.length ? icons : ['SquareCheck', 'Brush', 'Mic', 'Image']).map((ic) => `        IconButton(onClick = { }) { Icon(${mi(ic)}, contentDescription = ${q(ic)}) }`).join('\n')}
    },
    floatingActionButton = {
        FloatingActionButton(
            onClick = { },
            containerColor = BottomAppBarDefaults.bottomAppBarFabColor,
            elevation = FloatingActionButtonDefaults.bottomAppBarFabElevation(),
        ) { Icon(${mi(str(s, 'fab', 'Plus'))}, contentDescription = "New note") }
    },
) // 80.dp, surfaceContainer`;
  return { react, swiftui, compose };
};

const topNav: Gen = (s) => {
  const kind = str(s, 'kind');
  const title = str(s, 'title', 'Title');
  const links = list(s, 'links');
  const actions = list(s, 'actions');
  const accent = str(s, 'accent', '#3b5bdb');
  const react =
    kind === 'web-mobile'
      ? `<header className="sticky top-0 z-40 flex h-14 items-center border-b border-[#eaecf0] bg-white px-2">
  <button aria-label="Open menu" aria-expanded={open} aria-controls="nav-drawer" className="grid size-11 place-items-center"><Menu size={22} /></button>
  <a href="/" className="flex-1 text-center text-lg font-extrabold tracking-[3px]">${str(s, 'brand', 'FERNWAY')}</a>
  <button aria-label="Search" className="grid size-11 place-items-center"><Search size={21} /></button>
  <a href="/bag" aria-label="Bag, ${str(s, 'cart', '2')} items" className="relative grid size-11 place-items-center">
    <ShoppingBag size={21} />
    <span className="absolute right-1.5 top-2 grid size-4 place-items-center rounded-full bg-[${accent}] text-[10px] font-bold text-white">${str(s, 'cart', '2')}</span>
  </a>
</header>`
      : `<header className="flex h-[${kind === 'web-marketing' ? 64 : 60}px] items-center gap-5 ${kind === 'web-marketing' ? '' : 'border-b border-[#eaecf0] '}px-5">
  <a href="/" className="flex items-center gap-2 font-bold"><Logo className="size-6" />${str(s, 'brand', 'Atlas')}</a>
  <nav aria-label="Main">
    <ul className="flex gap-${kind === 'web-marketing' ? 5 : 1}">
${links.map((l, i) => `      <li><a href="#" ${i === num(s, 'active', 0) && kind === 'web-app' ? 'aria-current="page" ' : ''}className="relative px-2.5 text-sm font-medium text-[#667085] aria-[current=page]:font-semibold aria-[current=page]:text-[#101828] aria-[current=page]:after:absolute aria-[current=page]:after:inset-x-2.5 aria-[current=page]:after:-bottom-[21px] aria-[current=page]:after:h-0.5 aria-[current=page]:after:bg-[${accent}]">${l.replace('▾', '').trim()}</a></li>`).join('\n')}
    </ul>
  </nav>
  <div className="ml-auto flex items-center gap-4">
${kind === 'web-marketing' ? `    <a href="/login" className="text-sm font-medium">Sign in</a>
    <a href="/signup" className="h-9 rounded-full bg-[${accent}] px-3.5 text-sm font-semibold leading-9 text-white">${str(s, 'cta', 'Start free trial')}</a>` : `    <button className="flex h-[34px] w-[150px] items-center gap-1.5 rounded-lg border border-[#d0d5dd] px-2.5 text-[13.5px] text-[#98a2b3]">
      <Search size={15} /> Search <kbd className="ml-auto rounded border px-1 text-[11px]">⌘K</kbd>
    </button>
    <button aria-label="Notifications (new)"><Bell size={20} /></button>
    <img src={user.avatar} alt="Account" className="size-8 rounded-full" />`}
  </div>
</header>`;
  const swiftui =
    kind === 'ios-large'
      ? `NavigationStack {
    List(conversations) { ConversationRow($0) }
        .listStyle(.plain)
        .navigationTitle(${q(title)})          // 34pt large title, collapses to 17pt inline on scroll
        .navigationBarTitleDisplayMode(.large)
        .searchable(text: $query, prompt: ${q(str(s, 'placeholder', 'Search'))})
        .toolbar {
            ToolbarItem(placement: .topBarLeading) { EditButton() }
${actions.map((a) => `            ToolbarItem(placement: .topBarTrailing) { Button { } label: { Image(systemName: ${q(sf(a))}) } }`).join('\n')}
        }
}`
      : kind === 'ios-glass'
        ? `// iOS 26: toolbar buttons render as Liquid Glass circles/capsules over scrolling content
ScrollView { ListingDetail(listing) }
    .ignoresSafeArea(edges: .top)
    .navigationTitle(${q(title)})
    .navigationBarTitleDisplayMode(.inline)
    .toolbar {
        ToolbarItemGroup(placement: .topBarTrailing) {
${actions.map((a) => `            Button { } label: { Image(systemName: ${q(sf(a))}) }`).join('\n')}
        }
    }
    .safeAreaInset(edge: .bottom) { ReserveBar(price: listing.price) }`
        : `NavigationStack {
    Form { NotificationSettings() }
        .navigationTitle(${q(title)})
        .navigationBarTitleDisplayMode(.inline)   // 44pt bar, 17pt semibold title
        .toolbar {${str(s, 'right') ? `
            ToolbarItem(placement: .topBarTrailing) { Button(${q(str(s, 'right'))}) { } }` : ''}
        }
}
// The back button ("< ${str(s, 'back', 'Settings')}") comes from the previous screen's title.`;
  const appBar = kind === 'm3-center' ? 'CenterAlignedTopAppBar' : kind === 'm3-large' ? (str(s, 'size', 'large') === 'large' ? 'LargeTopAppBar' : 'MediumTopAppBar') : 'TopAppBar';
  const compose = `@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun TripTopBar(onBack: () -> Unit) {
    val scrollBehavior = TopAppBarDefaults.${appBar === 'TopAppBar' || appBar === 'CenterAlignedTopAppBar' ? 'pinnedScrollBehavior' : 'exitUntilCollapsedScrollBehavior'}()
    Scaffold(
        modifier = Modifier.nestedScroll(scrollBehavior.nestedScrollConnection),
        topBar = {
            ${appBar}(
                title = { Text(${q(title)}${appBar === 'TopAppBar' ? ', maxLines = 1, overflow = TextOverflow.Ellipsis' : ''}) },
                navigationIcon = {
                    IconButton(onClick = onBack) { Icon(${mi(str(s, 'navIcon', 'ArrowLeft'))}, contentDescription = "Back") }
                },
                actions = {
${kind === 'm3-center' && bool(s, 'avatar') ? '                    IconButton(onClick = { }) { AsyncImage(user.avatar, "Account", Modifier.size(32.dp).clip(CircleShape)) }' : actions.map((a) => `                    IconButton(onClick = { }) { Icon(${mi(a)}, contentDescription = ${q(a)}) }`).join('\n')}
                },
                scrollBehavior = scrollBehavior,
            )
        },
    ) { padding -> ItineraryList(Modifier.padding(padding)) }
}`;
  return { react, swiftui, compose };
};

const actionSheet: Gen = (s) => {
  const options = pipes(s, 'options');
  const icons = list(s, 'icons');
  const d = num(s, 'destructive', -1);
  const title = str(s, 'title'), message = str(s, 'message');
  const kind = str(s, 'kind');
  return {
    react: `<div className="fixed inset-0 z-50 bg-black/40" onClick={onClose} />
<div role="dialog" aria-modal="true" aria-labelledby="sheet-title"
     className="fixed inset-x-0 bottom-0 z-50 rounded-t-[18px] bg-white px-3 pb-[max(16px,env(safe-area-inset-bottom))] pt-2 animate-in slide-in-from-bottom">
  <div className="mx-auto mb-2.5 h-1 w-9 rounded-full bg-[#d0d5dd]" aria-hidden />
  ${title ? `<h2 id="sheet-title" className="px-3 text-base font-semibold">${title}</h2>` : '<h2 id="sheet-title" className="sr-only">Actions</h2>'}
  ${message ? `<p className="px-3 text-[13.5px] text-[#667085]">${message}</p>` : ''}
  <ul role="menu" className="py-1.5">
${options.map((o, i) => `    <li role="none"><button role="menuitem" className="flex h-[50px] w-full items-center gap-3.5 rounded-[10px] px-3 text-[15.5px] font-medium ${i === d ? 'text-[#d92d20]' : 'text-[#101828]'} hover:bg-[#f9fafb]">${icons[i] ? `<${icons[i]} size={20} aria-hidden />` : ''}${o}</button></li>`).join('\n')}
  </ul>
  <button onClick={onClose} className="h-12 w-full rounded-xl bg-[#f2f4f7] text-[15.5px] font-semibold">${str(s, 'cancel', 'Cancel')}</button>
</div>`,
    swiftui:
      kind === 'ios-share'
        ? `ShareLink(item: listing.url, subject: Text(${q(title || 'Alfama Rooftop Loft')}), message: Text("Found our place for Lisbon")) {
    Label("Share", systemImage: "square.and.arrow.up")
}
// The system share sheet supplies AirDrop/people suggestions, the app row and the action list;
// add your own actions with a Share Extension or UIActivity subclass.`
        : `.confirmationDialog(${q(title || 'Options')}, isPresented: $showActions, titleVisibility: ${title ? '.visible' : '.hidden'}) {
${options.map((o, i) => `    Button(${q(o)}${i === d ? ', role: .destructive' : ''}) { }`).join('\n')}
    Button(${q(str(s, 'cancel', 'Cancel'))}, role: .cancel) { }
}${message ? ` message: {
    Text(${q(message)})
}` : ''}`,
    compose: `@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ItemActionsSheet(onDismiss: () -> Unit) {
    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true),
        containerColor = MaterialTheme.colorScheme.surfaceContainerLow, // 28.dp top corners + drag handle
    ) {
${title ? `        ListItem(
            headlineContent = { Text(${q(title)}) },
            supportingContent = { Text(${q(message)}) },
            leadingContent = { Icon(Icons.Outlined.Description, null) },
        )
        HorizontalDivider()
` : ''}${options.map((o, i) => `        ListItem(
            headlineContent = { Text(${q(o)}${i === d ? ', color = MaterialTheme.colorScheme.error' : ''}) },
            leadingContent = { Icon(${mi(icons[i] ?? '')}, null${i === d ? ', tint = MaterialTheme.colorScheme.error' : ''}) },
            modifier = Modifier.clickable { onDismiss() },
        )`).join('\n')}
        Spacer(Modifier.navigationBarsPadding())
    }
}`,
  };
};

const coachMarks: Gen = (s) => {
  const title = str(s, 'title'), body = str(s, 'body'), step = num(s, 'step', 1), total = num(s, 'total', 3), next = str(s, 'next', 'Next');
  const icon = str(s, 'icon', 'Sparkles');
  return {
    react: `// Spotlight: a transparent box whose huge spread shadow dims everything else
<div aria-hidden className="pointer-events-none fixed z-40 rounded-[11px] shadow-[0_0_0_3px_white,0_0_0_9999px_rgba(10,12,20,0.6)]"
     style={{ top: rect.top - 4, left: rect.left - 4, width: rect.width + 8, height: rect.height + 8 }} />
<div role="dialog" aria-modal="true" aria-labelledby="tour-title" aria-describedby="tour-body"
     className="fixed z-50 w-[280px] rounded-xl bg-white p-4 shadow-2xl" style={{ top: rect.bottom + 14, left: rect.right - 280 }}>
  <p className="text-xs font-semibold text-[#3b5bdb]">Step ${step} of ${total}</p>
  <h2 id="tour-title" className="mt-1 text-[15px] font-semibold">${title}</h2>
  <p id="tour-body" className="mt-1.5 text-[13.5px] leading-relaxed text-[#475467]">${body}</p>
  <div className="mt-3 flex items-center justify-between">
    <span className="text-xs text-[#667085]">${step}/${total}</span>
    <div className="flex gap-2">
      <button onClick={skip} className="px-1.5 text-[13.5px] font-semibold text-[#667085]">Skip</button>
      <button onClick={next} autoFocus className="h-8 rounded-lg bg-[#3b5bdb] px-3.5 text-[13.5px] font-semibold text-white">${next}</button>
    </div>
  </div>
</div>`,
    swiftui: `import TipKit

struct ${title.replace(/[^A-Za-z]/g, '').slice(0, 24) || 'Feature'}Tip: Tip {
    var title: Text { Text(${q(title)}) }
    var message: Text? { Text(${q(body)}) }
    var image: Image? { Image(systemName: ${q(sf(icon))}) }${str(s, 'action') ? `
    var actions: [Action] { [Action(id: "primary", title: ${q(str(s, 'action'))})] }` : ''}
}

// App start: try? Tips.configure([.displayFrequency(.daily)])
${str(s, 'kind') === 'tip-popover' ? `Button { addTrip() } label: { Image(systemName: "plus") }
    .popoverTip(${title.replace(/[^A-Za-z]/g, '').slice(0, 24) || 'Feature'}Tip(), arrowEdge: .top)` : `TipView(${title.replace(/[^A-Za-z]/g, '').slice(0, 24) || 'Feature'}Tip(), arrowEdge: nil)
    .tipBackground(Color(.secondarySystemBackground))`}`,
    compose: `@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun InviteHint() {
    val state = rememberTooltipState(isPersistent = true)
    LaunchedEffect(Unit) { state.show() }
    TooltipBox(
        positionProvider = TooltipDefaults.rememberRichTooltipPositionProvider(),
        tooltip = {
            RichTooltip(
                title = { Text(${q(title)}) },
                action = {
                    Row {
                        TextButton(onClick = { /* open help */ }) { Text(${q(str(s, 'action', 'Learn more'))}) }
                        TextButton(onClick = { state.dismiss() }) { Text(${q(next)}) }
                    }
                },
            ) { Text(${q(body)}) }
        },
        state = state,
    ) {
        IconButton(onClick = { }) { Icon(${mi(str(s, 'anchorIcon', 'UserPlus'))}, contentDescription = "Invite") }
    }
}`,
  };
};

const drawer: Gen = (s) => {
  const items = pipes(s, 'items'), icons = list(s, 'icons'), counts = pipes(s, 'counts'), active = num(s, 'active', 0);
  const title = str(s, 'title');
  const w = num(s, 'drawerWidth', 340);
  const kind = str(s, 'kind');
  return {
    react: `<div className="fixed inset-0 z-40 bg-black/40" onClick={onClose} aria-hidden />
<aside role="dialog" aria-modal="true" aria-labelledby="drawer-title"
       className="fixed inset-y-0 ${kind === 'web-left-mobile' ? 'left-0' : 'right-0'} z-50 flex w-[${w}px] max-w-full flex-col bg-white shadow-2xl animate-in ${kind === 'web-left-mobile' ? 'slide-in-from-left' : 'slide-in-from-right'}">
  <header className="flex h-[60px] items-center gap-2.5 border-b border-[#eaecf0] px-5">
    <h2 id="drawer-title" className="flex-1 text-base font-semibold">${title || 'Menu'}</h2>
    <button onClick={onClose} aria-label="Close" className="text-[#98a2b3]"><X size={20} /></button>
  </header>
  <div className="flex-1 overflow-y-auto p-5">{children}</div>
  <footer className="flex gap-2.5 border-t border-[#eaecf0] px-5 py-3.5">
    <button className="h-10 flex-1 rounded-lg bg-[#3b5bdb] text-sm font-semibold text-white">${str(s, 'primary', 'Save')}</button>
  </footer>
</aside>
{/* Trap focus inside while open and return it to the trigger on close. */}`,
    swiftui:
      kind === 'ios-sidebar'
        ? `NavigationSplitView {
    List(selection: $selection) {
${items.map((it, i) => `        Label(${q(it)}, systemImage: ${q(sf(icons[i] ?? 'Folder'))}).tag(${i})`).join('\n')}
        Section(${q(pipes(s, 'sections')[0] ?? 'Locations')}) { /* … */ }
    }
    .navigationTitle(${q(title)})
} detail: {
    FileGrid(for: selection)
}`
        : `.sheet(isPresented: $showSheet) {
    NavigationStack {
        ${kind === 'ios-sheet-medium' ? 'PlaceCard(place)' : 'EventForm(event: $draft)'}
            .navigationTitle(${q(title)})
            .navigationBarTitleDisplayMode(.inline)${kind === 'ios-sheet-medium' ? '' : `
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Cancel") { showSheet = false } }
                ToolbarItem(placement: .confirmationAction) { Button("Add") { save() }.disabled(draft.title.isEmpty) }
            }`}
    }
    .presentationDetents(${kind === 'ios-sheet-medium' ? '[.height(320), .medium, .large]' : '[.large]'})
    .presentationDragIndicator(.visible)${kind === 'ios-sheet-medium' ? '\n    .presentationBackgroundInteraction(.enabled(upThrough: .medium))' : '\n    .interactiveDismissDisabled(draft.hasChanges)'}
}`,
    compose:
      kind === 'm3-side-sheet' || kind === 'm3-bottom-nav'
        ? `@OptIn(ExperimentalMaterial3Api::class)
${kind === 'm3-bottom-nav' ? `ModalBottomSheet(onDismissRequest = onDismiss) {
${items.map((it, i) => `    NavigationDrawerItem(
        label = { Text(${q(it)}) },
        icon = { Icon(${mi(icons[i] ?? '')}, null) },
        selected = selected == ${i},
        onClick = { selected = ${i}; onDismiss() },
        modifier = Modifier.padding(NavigationDrawerItemDefaults.ItemPadding),
    )`).join('\n')}
}` : `// Modal side sheet: Material 3 has no dedicated API yet — a Dialog anchored to the end edge.
Dialog(onDismissRequest = onDismiss, properties = DialogProperties(usePlatformDefaultWidth = false)) {
    Box(Modifier.fillMaxSize(), contentAlignment = Alignment.CenterEnd) {
        Surface(
            modifier = Modifier.fillMaxHeight().width(${w}.dp),
            shape = RoundedCornerShape(topStart = 16.dp, bottomStart = 16.dp),
            color = MaterialTheme.colorScheme.surfaceContainerLow,
        ) { FilterSheetContent(onApply = onDismiss) }
    }
}`}`
        : `val drawerState = rememberDrawerState(DrawerValue.Open)
ModalNavigationDrawer(
    drawerState = drawerState,
    drawerContent = {
        ModalDrawerSheet(drawerShape = RoundedCornerShape(topEnd = 16.dp, bottomEnd = 16.dp)) { // max 360.dp
            Text(${q(title)}, Modifier.padding(16.dp), style = MaterialTheme.typography.titleSmall)
${items.map((it, i) => `            NavigationDrawerItem(
                label = { Text(${q(it)}) },
                icon = { Icon(${mi(icons[i] ?? '')}, null) },${counts[i] ? `\n                badge = { Text(${q(counts[i])}) },` : ''}
                selected = selected == ${i}${i === active ? ' /* active pill: secondaryContainer */' : ''},
                onClick = { selected = ${i} },
                modifier = Modifier.padding(NavigationDrawerItemDefaults.ItemPadding),
            )`).join('\n')}
        }
    },
) { MailScreen(onMenu = { scope.launch { drawerState.open() } }) }`,
  };
};

const fullscreen: Gen = (s) => {
  const kind = str(s, 'kind');
  const title = str(s, 'title');
  const fields = pipes(s, 'fields').map((f) => f.split('=').map((x) => x.trim()));
  const rows = pipes(s, 'rows').map((r) => r.split('=').map((x) => x.trim()));
  return {
    react:
      kind === 'lightbox'
        ? `<div role="dialog" aria-modal="true" aria-label="Photo viewer" className="fixed inset-0 z-50 flex flex-col bg-[#0a0a0a] text-white"
     onKeyDown={(e) => { if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') next(); if (e.key === 'ArrowLeft') prev(); }}>
  <header className="flex h-[52px] items-center justify-between pl-[18px] pr-2.5">
    <span aria-live="polite" className="text-sm tabular-nums text-white/80">{index + 1} / {photos.length}</span>
    <button onClick={close} aria-label="Close" autoFocus className="grid size-10 place-items-center"><X size={22} /></button>
  </header>
  <figure className="relative flex flex-1 items-center justify-center">
    <img src={photo.src} alt={photo.alt} className="max-h-full max-w-full object-contain" />
    <button onClick={prev} aria-label="Previous photo" className="absolute left-3.5 grid size-10 place-items-center rounded-full bg-white/10"><ChevronLeft /></button>
    <button onClick={next} aria-label="Next photo" className="absolute right-3.5 grid size-10 place-items-center rounded-full bg-white/10"><ChevronRight /></button>
  </figure>
  <figcaption className="px-[18px] pb-3.5 pt-3 text-sm">${str(s, 'caption')}<span className="block text-xs text-white/60">${str(s, 'credit')}</span></figcaption>
</div>`
        : kind === 'search'
          ? `<div role="dialog" aria-modal="true" aria-label="Search" className="fixed inset-0 z-50 flex flex-col bg-white">
  <form role="search" className="flex h-16 items-center gap-1 border-b px-1.5">
    <button type="button" onClick={close} aria-label="Back" className="grid size-11 place-items-center"><ArrowLeft size={22} /></button>
    <input type="search" autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Where to?"
           role="combobox" aria-expanded aria-controls="results" className="h-11 flex-1 rounded-xl bg-[#f2f4f7] px-3 text-base outline-2 outline-[#3b5bdb]" />
  </form>
  <ul id="results" role="listbox" className="flex-1 overflow-y-auto py-3.5">{/* recent + suggestions */}</ul>
</div>`
          : `<div role="dialog" aria-modal="true" aria-labelledby="done-title" className="fixed inset-0 z-50 flex flex-col bg-white">
  <div className="flex flex-1 flex-col items-center px-6 pt-20 text-center">
    <div className="grid size-[88px] place-items-center rounded-full bg-[#12b76a] text-white ring-[12px] ring-[#12b76a]/15"><Check size={44} strokeWidth={3} /></div>
    <h1 id="done-title" className="mt-7 text-[26px] font-bold">${title}</h1>
    <p className="mt-2 text-[15.5px] text-[#475467]">${str(s, 'body')}</p>
    <dl className="mt-4 w-full divide-y rounded-xl border bg-[#f9fafb] px-4">
${rows.map(([l, v]) => `      <div className="flex h-11 items-center justify-between text-[14.5px]"><dt className="text-[#667085]">${l}</dt><dd className="font-medium">${v}</dd></div>`).join('\n')}
    </dl>
  </div>
  <div className="flex flex-col gap-2 px-6 pb-7">
    <button autoFocus onClick={close} className="h-[50px] rounded-xl bg-[#101828] font-semibold text-white">${str(s, 'primary', 'Done')}</button>
  </div>
</div>`,
    swiftui:
      kind === 'ios-scan'
        ? `.fullScreenCover(isPresented: $scanning) {
    DataScannerView(recognizedDataTypes: [.barcode(symbologies: [.qr])], onScan: handle) // VisionKit
        .ignoresSafeArea()
        .overlay { ViewfinderFrame(size: 250, cornerRadius: 28) }
        .overlay(alignment: .top) {
            HStack {
                Button { scanning = false } label: { Image(systemName: "xmark") }.buttonStyle(.glass)
                Spacer()
                Text(${q(title)}).font(.headline)
                Spacer()
                Toggle(isOn: $torch) { Image(systemName: "flashlight.on.fill") }.toggleStyle(.button)
            }
            .padding()
        }
        .overlay(alignment: .bottom) { Text(${q(str(s, 'hint'))}).padding(12).glassEffect() }
}`
        : `.fullScreenCover(isPresented: $showConfirmation) {
    VStack(spacing: 10) {
        Spacer()
        Image(systemName: "checkmark.circle.fill")
            .font(.system(size: 64))
            .foregroundStyle(.tint)
            .symbolEffect(.bounce, value: showConfirmation)
        Text(${q(str(s, 'amount', ''))}).font(.system(size: 46, weight: .bold))
        Text(${q(title)}).font(.title.bold())
        Text(${q(str(s, 'body'))}).foregroundStyle(.secondary).multilineTextAlignment(.center)
        Spacer()
        Button(${q(str(s, 'primary', 'Done'))}) { showConfirmation = false }
            .buttonStyle(.borderedProminent).controlSize(.large)
            .frame(maxWidth: .infinity)
    }
    .padding(24)
    .sensoryFeedback(.success, trigger: showConfirmation)
}`,
    compose:
      kind === 'm3-dialog'
        ? `@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun NewEventDialog(onDismiss: () -> Unit, onSave: () -> Unit) {
    Dialog(onDismissRequest = onDismiss, properties = DialogProperties(usePlatformDefaultWidth = false)) {
        Scaffold(
            topBar = {
                TopAppBar(
                    title = { Text(${q(title)}) },
                    navigationIcon = { IconButton(onClick = onDismiss) { Icon(Icons.Outlined.Close, "Close") } },
                    actions = { TextButton(onClick = onSave) { Text(${q(str(s, 'primary', 'Save'))}) } },
                )
            },
        ) { padding ->
            Column(Modifier.padding(padding).padding(16.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
${fields.map(([l, v]) => `                OutlinedTextField(value = ${q(v ?? '')}, onValueChange = { }, label = { Text(${q(l)}) }, modifier = Modifier.fillMaxWidth())`).join('\n')}
            }
        }
    }
}`
        : kind === 'm3-scanner'
          ? `// ML Kit Document Scanner provides the full-screen capture UI (edge detection, auto-capture, crop)
val scanner = GmsDocumentScanning.getClient(
    GmsDocumentScannerOptions.Builder()
        .setScannerMode(GmsDocumentScannerOptions.SCANNER_MODE_FULL)
        .setGalleryImportAllowed(true)
        .setResultFormats(GmsDocumentScannerOptions.RESULT_FORMAT_JPEG)
        .build()
)
scanner.getStartScanIntent(activity).addOnSuccessListener { sender ->
    launcher.launch(IntentSenderRequest.Builder(sender).build())
}`
          : `@Composable
fun BookingConfirmed(onDone: () -> Unit) {
    Column(Modifier.fillMaxSize().padding(24.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Spacer(Modifier.height(48.dp))
        Surface(shape = RoundedCornerShape(36.dp), color = MaterialTheme.colorScheme.primaryContainer, modifier = Modifier.size(112.dp)) {
            Icon(Icons.Filled.Check, null, Modifier.padding(30.dp))
        }
        Text(${q(title)}, style = MaterialTheme.typography.headlineMedium, modifier = Modifier.padding(top = 24.dp))
        Text(${q(str(s, 'body'))}, style = MaterialTheme.typography.bodyLarge, textAlign = TextAlign.Center)
        Card(colors = CardDefaults.cardColors(MaterialTheme.colorScheme.surfaceContainer), modifier = Modifier.padding(top = 16.dp)) {
${rows.map(([l, v]) => `            ListItem(headlineContent = { Text(${q(l)}) }, trailingContent = { Text(${q(v ?? '')}) })`).join('\n')}
        }
        Spacer(Modifier.weight(1f))
        Button(onClick = onDone, modifier = Modifier.fillMaxWidth().height(56.dp)) { Text(${q(str(s, 'primary', 'Done'))}) }
    }
}`,
  };
};

const tooltip: Gen = (s) => {
  const kind = str(s, 'kind');
  const text = str(s, 'text'), title = str(s, 'title');
  const keys = list(s, 'keys');
  const items = pipes(s, 'items');
  return {
    react:
      kind === 'web-rich'
        ? `<span className="relative inline-flex">
  <button aria-describedby="rev-tip" aria-label="About ${str(s, 'metric', 'this metric')}" className="peer text-[#3b5bdb]"><Info size={15} /></button>
  <div id="rev-tip" role="tooltip"
       className="invisible absolute left-0 top-7 z-20 w-[264px] rounded-[10px] border border-[#eaecf0] bg-white p-4 opacity-0 shadow-lg transition peer-hover:visible peer-hover:opacity-100 peer-focus-visible:visible peer-focus-visible:opacity-100">
    <p className="text-sm font-semibold">${title}</p>
    <p className="mt-1 text-[13.5px] leading-relaxed text-[#475467]">${text}</p>
    <a href="/docs/net-revenue" className="mt-1.5 inline-block text-[13.5px] font-semibold text-[#3b5bdb]">${str(s, 'link', 'Learn more')} ↗</a>
  </div>
</span>`
        : `<span className="group relative inline-flex">
  <button aria-describedby="tip-${text.toLowerCase().replace(/\W+/g, '-')}" aria-label=${q(text)} className="grid size-9 place-items-center rounded-md hover:bg-[#f2f4f7]">
    <${list(s, 'icons')[num(s, 'hover', 0)] ?? 'Bold'} size={18} />
  </button>
  <span id="tip-${text.toLowerCase().replace(/\W+/g, '-')}" role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded-md bg-[#101828] px-2.5 py-1.5 text-[12.5px] font-medium text-white opacity-0 transition-opacity delay-300 group-hover:opacity-100 group-focus-within:opacity-100">
    ${text}${keys.length ? ` ${keys.map((k) => `<kbd className="ml-1 rounded bg-white/15 px-1 text-[11.5px]">${k}</kbd>`).join('')}` : ''}
    <span className="absolute left-1/2 top-full -mt-1.5 size-3 -translate-x-1/2 rotate-45 bg-[#101828]" />
  </span>
</span>`,
    swiftui:
      kind === 'ios-edit'
        ? `// The edit menu appears automatically over selected text; customise its items:
TextField("Message", text: $message, axis: .vertical)
    .textSelectionAffinity(.downstream)
// UIKit: UITextViewDelegate.textView(_:editMenuForTextIn:suggestedActions:)
func textView(_ tv: UITextView, editMenuForTextIn range: NSRange, suggestedActions: [UIMenuElement]) -> UIMenu? {
    let directions = UIAction(title: "Get Directions", image: UIImage(systemName: "map")) { _ in openMaps(tv.text(in: range)) }
    return UIMenu(children: [directions] + suggestedActions) // ${items.join(' | ')}
}`
        : kind === 'ios-callout'
          ? `Map {
    Annotation(${q(title)}, coordinate: place.coordinate) {
        Image(systemName: "fork.knife.circle.fill").font(.title).foregroundStyle(.white, .orange)
    }
}
.mapItemDetailSelectionAccessory(.callout)   // iOS 18: title, ${q(text)} + info button`
          : `Button { addToReadingList() } label: { Image(systemName: "eyeglasses") }
    .help(${q(text)})   // pointer hover tooltip on iPadOS & macOS, VoiceOver hint everywhere`,
    compose:
      kind === 'm3-rich'
        ? `@OptIn(ExperimentalMaterial3Api::class)
TooltipBox(
    positionProvider = TooltipDefaults.rememberRichTooltipPositionProvider(),
    tooltip = {
        RichTooltip(
            title = { Text(${q(title)}) },
            action = { TextButton(onClick = { }) { Text(${q(str(s, 'action', 'Learn more'))}) } },
        ) { Text(${q(text)}) }
    },
    state = rememberTooltipState(isPersistent = true),
) {
    AssistChip(onClick = { }, label = { Text(${q(str(s, 'chip', 'Info'))}) }, trailingIcon = { Icon(Icons.Outlined.Info, null) })
}`
        : kind === 'm3-selection'
          ? `// The floating text-selection toolbar (${items.join(' · ')}) is provided by the platform.
// Add items with a custom TextToolbar or, on API 23+, ActionMode.Callback2 for Views.
BasicTextField(state = noteState, modifier = Modifier.fillMaxWidth())`
          : `@OptIn(ExperimentalMaterial3Api::class)
TooltipBox(
    positionProvider = TooltipDefaults.rememberPlainTooltipPositionProvider(),
    tooltip = { PlainTooltip { Text(${q(text)}) } }, // inverseSurface, 4.dp corners, bodySmall
    state = rememberTooltipState(),
) {
    IconButton(onClick = { }) { Icon(${mi(list(s, 'icons')[num(s, 'hover', 0)] ?? 'Info')}, contentDescription = ${q(text)}) }
}`,
  };
};

const logo: Gen = (s) => {
  const brand = str(s, 'brand', 'Fernway');
  const c1 = str(s, 'color', '#0f9d58'), c2 = str(s, 'color2', '#0b6b3c');
  const kind = str(s, 'kind');
  const brands = pipes(s, 'brands').map((b) => b.split(':')[1] ?? b);
  return {
    react:
      kind === 'cloud'
        ? `<section aria-labelledby="customers" className="py-7 text-center">
  <h2 id="customers" className="text-sm font-medium text-[#667085]">${str(s, 'heading', 'Trusted by teams at')}</h2>
  <ul className="mt-6 grid grid-cols-2 items-center gap-x-5 gap-y-6 sm:grid-cols-4">
${brands.map((b) => `    <li><img src="/logos/${b.toLowerCase()}.svg" alt="${b}" className="mx-auto h-6 w-auto opacity-70 grayscale transition hover:opacity-100 hover:grayscale-0" /></li>`).join('\n')}
  </ul>
</section>`
        : `<a href="/" aria-label="${brand} home" className="inline-flex items-center gap-2.5">
  <svg viewBox="0 0 32 32" className="size-8" aria-hidden><use href="/brand.svg#mark" fill="${c1}" /></svg>
  <span className="text-2xl font-bold tracking-tight text-[#101828]">${brand}</span>
</a>
{/* Favicons: <link rel="icon" href="/favicon.svg" type="image/svg+xml"> + 32px PNG + 180px apple-touch-icon */}`,
    swiftui: `// App icons are assets, not views. Xcode 16+: one 1024×1024 image per appearance in
// Assets.xcassets/AppIcon (Any, Dark, Tinted). iOS 26: build a layered icon in Icon Composer
// so the system can render the Clear (Liquid Glass) look. The system applies the 22.37% squircle mask.
//
// In-app brand lockup:
HStack(spacing: 10) {
    Image("BrandMark").resizable().frame(width: 32, height: 32)
    Text(${q(brand)}).font(.system(size: 24, weight: .bold))
}
.accessibilityElement(children: .combine)
.accessibilityLabel(${q(brand)})`,
    compose: `<!-- res/mipmap-anydpi-v26/ic_launcher.xml: adaptive icon (108dp layers, 66dp safe zone) -->
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />  <!-- ${c1} → ${c2} -->
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
    <monochrome android:drawable="@drawable/ic_launcher_monochrome" />  <!-- themed icons, Android 13+ -->
</adaptive-icon>

<!-- Android 12+ splash: res/values/themes.xml -->
<style name="Theme.${brand.replace(/\W/g, '')}.Starting" parent="Theme.SplashScreen">
    <item name="windowSplashScreenBackground">${c2}</item>
    <item name="windowSplashScreenAnimatedIcon">@drawable/ic_launcher_foreground</item>
    <item name="postSplashScreenTheme">@style/Theme.${brand.replace(/\W/g, '')}</item>
</style>
// Activity.onCreate: installSplashScreen() before super.onCreate()`,
  };
};

const photo: Gen = (s) => {
  const kind = str(s, 'kind');
  const r = num(s, 'radius', 16);
  const title = str(s, 'title'), sub = str(s, 'subtitle');
  const labels = pipes(s, 'labels');
  const ratio = kind === 'travel' ? '4/5' : kind === 'ratios' ? '16/9' : kind === 'ios-memory' ? '4/5' : '16/9';
  return {
    react:
      kind === 'travel'
        ? `<a href="/trips/${title.toLowerCase().replace(/\W+/g, '-')}" className="group relative block aspect-[4/5] w-[300px] overflow-hidden rounded-[${r}px] shadow-xl">
  <img src={trip.image} alt="" loading="lazy" className="absolute inset-0 size-full object-cover transition duration-500 group-hover:scale-105" />
  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
  <div className="absolute inset-x-[18px] bottom-[18px] text-white">
    <h3 className="text-2xl font-bold leading-tight">${title}</h3>
    <p className="text-sm text-white/85">${sub}</p>
    <p className="mt-2.5 text-sm"><b className="text-lg">${str(s, 'price', '$1,240')}</b> / person</p>
  </div>
</a>`
        : `<figure>
  <img src={photo.src} alt={photo.alt} width={1600} height={900} loading="lazy"
       className="aspect-[${ratio}] w-full rounded-[${r}px] object-cover" />
  <figcaption className="mt-2.5 text-sm text-[#475467]"><b className="font-semibold text-[#101828]">${title}</b> ${sub}${str(s, 'credit') ? ` <span className="text-[#98a2b3]">Photo: ${str(s, 'credit')}</span>` : ''}</figcaption>
</figure>`,
    swiftui:
      kind === 'ios-grid'
        ? `LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 2), count: ${num(s, 'cols', 3)}), spacing: 2) {
    ForEach(assets) { asset in
        PhotoThumbnail(asset)
            .aspectRatio(1, contentMode: .fill)
            .clipped()
            .overlay(alignment: .bottomTrailing) {
                if selection.contains(asset.id) {
                    Image(systemName: "checkmark.circle.fill").symbolRenderingMode(.multicolor).padding(6)
                }
            }
    }
}`
        : `AsyncImage(url: photo.url) { image in
    image.resizable().scaledToFill()
} placeholder: { Color(.secondarySystemFill) }
.aspectRatio(${kind === 'ios-memory' ? '4/5' : '3/4'}, contentMode: .fit)
.clipShape(.rect(cornerRadius: ${r}, style: .continuous))
.overlay(alignment: .topLeading) {
    ${kind === 'ios-live' ? 'Label("LIVE", systemImage: "livephoto").font(.caption.weight(.semibold)).padding(.horizontal, 8).padding(.vertical, 3).background(.ultraThinMaterial, in: .rect(cornerRadius: 7)).padding(12)' : `VStack(alignment: .leading) { Text(${q(title)}).font(.title.weight(.heavy)); Text(${q(sub)}) }.foregroundStyle(.white).padding(18)`}
}
.accessibilityLabel(${q(title)})`,
    compose:
      kind === 'm3-hero' || kind === 'm3-multibrowse'
        ? `@OptIn(ExperimentalMaterial3Api::class)
${kind === 'm3-hero' ? 'HorizontalCenteredHeroCarousel' : 'HorizontalMultiBrowseCarousel'}(
    state = rememberCarouselState { photos.size },
    ${kind === 'm3-hero' ? `maxItemWidth = ${num(s, 'large', 270)}.dp` : `preferredItemWidth = ${num(s, 'large', 186)}.dp`},
    itemSpacing = 8.dp,
    modifier = Modifier.height(${num(s, 'itemHeight', 220)}.dp),
) { i ->
    Box(Modifier.maskClip(MaterialTheme.shapes.extraLarge)) { // 28.dp
        AsyncImage(photos[i].url, contentDescription = photos[i].label, contentScale = ContentScale.Crop, modifier = Modifier.fillMaxSize())
        Text(photos[i].label, color = Color.White, modifier = Modifier.align(Alignment.BottomStart).padding(16.dp)) // ${labels.filter(Boolean).join(', ')}
    }
}`
        : `Box(Modifier.clip(RoundedCornerShape(${r}.dp))) {
    AsyncImage(photo.url, contentDescription = ${q(title)}, contentScale = ContentScale.Crop, modifier = Modifier.fillMaxWidth().aspectRatio(${kind === 'm3-card' ? '0.85f' : '16f / 9f'}))
    Box(Modifier.matchParentSize().background(Brush.verticalGradient(0.45f to Color.Transparent, 1f to Color.Black.copy(alpha = 0.7f))))
    Column(Modifier.align(Alignment.BottomStart).padding(20.dp)) {
        Text(${q(title)}, style = MaterialTheme.typography.headlineSmall, color = Color.White)
        Text(${q(sub)}, style = MaterialTheme.typography.bodyMedium, color = Color.White.copy(alpha = 0.85f))
    }
}`,
  };
};

export const CODEGEN_NAV2: Record<string, (s: ComponentSpec) => Record<'react' | 'swiftui' | 'compose', string>> = {
  'tab-bar': tabBar,
  toolbar,
  'top-nav': topNav,
  'action-sheet': actionSheet,
  'coach-marks': coachMarks,
  drawer,
  'fullscreen-overlay': fullscreen,
  tooltip,
  logo,
  photo,
};
