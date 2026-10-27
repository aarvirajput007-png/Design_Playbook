/**
 * Code templates for batch 09 (feedback & system states; renderers in b09.tsx). Each generator returns
 * idiomatic React + Tailwind, SwiftUI and Jetpack Compose (Material 3) built from the spec.
 */
import type { ComponentSpec } from '../types';
import { num, str } from './util';

type Lang = 'react' | 'swiftui' | 'compose';
type Gen = (s: ComponentSpec) => Record<Lang, string>;

const q = (s: string) => JSON.stringify(s);
const pipes = (s: ComponentSpec, k: string) => (str(s, k) ? str(s, k).split('|').map((x) => x.trim()) : []);
const parts = (s: string) => s.split('::').map((x) => x.trim());
const recs = (s: ComponentSpec, k: string) => pipes(s, k).map(parts);
const at = (r: string[], i: number) => r[i] ?? '';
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
const accent = (s: ComponentSpec, f: string) => str(s, 'accent') || f;
const ind = (lines: string[], n: number) => lines.map((l) => ' '.repeat(n) + l).join('\n');
const isGlass = (s: ComponentSpec) => /glass|stack|summary|live|launch|capsule/.test(str(s, 'kind'));

/* ------------------------------------------------------------------ */
/* 1. Notification centre                                              */
/* ------------------------------------------------------------------ */
const notificationCenter: Gen = (s) => {
  const items = recs(s, 'items');
  const tabs = recs(s, 'tabs');
  const a = accent(s, '#3b5bdb');
  const data = items.map((i) => `{ group: ${q(at(i, 0))}, who: ${q(at(i, 1))}, verb: ${q(at(i, 2))}, target: ${q(at(i, 3))}, snippet: ${q(at(i, 4))}, time: ${q(at(i, 5))}, unread: ${at(i, 6) === 'u'}, mention: ${at(i, 8) === 'AtSign'} }`);
  const sw = items.map((i) => `.init(group: ${q(at(i, 0))}, who: ${q(at(i, 1))}, text: ${q(`${at(i, 2)} ${at(i, 3)}`.trim())}, snippet: ${q(at(i, 4))}, time: ${q(at(i, 5))}, unread: ${at(i, 6) === 'u'}, mention: ${at(i, 8) === 'AtSign'})`);
  const kt = items.map((i) => `Notif(${q(at(i, 0))}, ${q(at(i, 1))}, ${q(`${at(i, 2)} ${at(i, 3)}`.trim())}, ${q(at(i, 4))}, ${q(at(i, 5))}, unread = ${at(i, 6) === 'u'}, mention = ${at(i, 8) === 'AtSign'})`);
  return {
    react: `import { useMemo, useState } from 'react';
import { CheckCheck, Settings } from 'lucide-react';

type Notif = { group: string; who: string; verb: string; target: string; snippet: string; time: string; unread: boolean; mention: boolean };

const INITIAL: Notif[] = [
${ind(data.map((d) => d + ','), 2)}
];

export function NotificationCenter() {
  const [items, setItems] = useState(INITIAL);
  const [tab, setTab] = useState<'all' | 'mentions'>('all');
  const shown = tab === 'all' ? items : items.filter((n) => n.mention);
  const groups = useMemo(() => [...new Set(shown.map((n) => n.group))], [shown]);
  const unread = items.filter((n) => n.unread).length;

  return (
    <section aria-label="Notifications" className="w-[388px] overflow-hidden rounded-2xl border border-[#eaecf0] bg-white shadow-xl">
      <header className="flex items-center justify-between px-4 pb-1 pt-3.5">
        <h2 className="text-base font-semibold text-[#101828]">Notifications</h2>
        <div className="flex items-center gap-2.5">
          <button type="button" disabled={!unread} onClick={() => setItems(items.map((n) => ({ ...n, unread: false })))}
            className="flex items-center gap-1 text-[13px] font-medium text-[${a}] disabled:opacity-40">
            <CheckCheck size={15} aria-hidden /> Mark all as read
          </button>
          <button type="button" aria-label="Notification settings" className="text-[#667085]"><Settings size={16} /></button>
        </div>
      </header>
      <div role="tablist" className="flex gap-4 border-b border-[#eaecf0] px-4">
        {(${JSON.stringify(tabs.map((t) => t[0]))} as string[]).map((label, i) => {
          const id = i === 0 ? 'all' : 'mentions';
          return (
            <button key={label} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
              className={'h-10 border-b-2 text-[13.5px] font-medium ' + (tab === id ? 'border-[#101828] text-[#101828]' : 'border-transparent text-[#667085]')}>
              {label}
            </button>
          );
        })}
      </div>
      <div role="tabpanel">
        {groups.map((g) => (
          <div key={g}>
            <h3 className="px-4 pb-1 pt-3 text-[11.5px] font-semibold uppercase tracking-wide text-[#98a2b3]">{g}</h3>
            <ul>
              {shown.filter((n) => n.group === g).map((n, i) => (
                <li key={i} className={'flex gap-3 px-4 py-2.5 ' + (n.unread ? 'bg-[#f8faff]' : '')}>
                  <span aria-hidden className="grid size-[34px] shrink-0 place-items-center rounded-full bg-[#eef2ff] text-xs font-semibold text-[${a}]">
                    {n.who.split(' ').map((w) => w[0]).join('')}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13.5px] text-[#101828]"><b className="font-semibold">{n.who}</b> {n.verb} <b className="font-semibold">{n.target}</b></p>
                    {n.snippet && <p className="mt-0.5 truncate border-l-2 border-[#eaecf0] pl-2 text-[13px] text-[#667085]">{n.snippet}</p>}
                    <p className="mt-1 text-xs text-[#98a2b3]">{n.time}</p>
                  </div>
                  {n.unread && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-[${a}]"><span className="sr-only">Unread</span></span>}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}`,
    swiftui: `import SwiftUI

struct Notif: Identifiable {
    let id = UUID()
    let group: String, who: String, text: String, snippet: String, time: String
    var unread: Bool
    let mention: Bool
}

struct ActivityView: View {
    enum Filter: String, CaseIterable { case all = "All", mentions = "Mentions" }
    @State private var filter: Filter = .all
    @State private var items: [Notif] = [
${ind(sw.map((x) => x + ','), 8)}
    ]

    private var shown: [Notif] { filter == .all ? items : items.filter(\\.mention) }
    private var groups: [String] { shown.map(\\.group).reduce(into: []) { if !$0.contains($1) { $0.append($1) } } }

    var body: some View {
        NavigationStack {
            List {
                Picker("Filter", selection: $filter) {
                    ForEach(Filter.allCases, id: \\.self) { Text($0.rawValue) }
                }
                .pickerStyle(.segmented)
                .listRowBackground(Color.clear)

                ForEach(groups, id: \\.self) { group in
                    Section(group) {
                        ForEach(shown.filter { $0.group == group }) { n in
                            HStack(alignment: .top, spacing: 12) {
                                Circle().fill(n.unread ? ${swiftColor(accent(s, '#007aff'))} : .clear).frame(width: 8, height: 8).padding(.top, 14)
                                    .accessibilityHidden(true)
                                VStack(alignment: .leading, spacing: 2) {
                                    HStack {
                                        (Text(n.who).bold() + Text(" ") + Text(n.text))
                                        Spacer()
                                        Text(n.time).font(.footnote).foregroundStyle(.secondary)
                                    }
                                    if !n.snippet.isEmpty { Text(n.snippet).foregroundStyle(.secondary).lineLimit(1) }
                                }
                            }
                            .accessibilityElement(children: .combine)
                            .accessibilityValue(n.unread ? "Unread" : "")
                        }
                    }
                }
            }
            .navigationTitle("Activity")
            .toolbar {
                Button("Mark All Read") { for i in items.indices { items[i].unread = false } }
                    .disabled(!items.contains(where: \\.unread))
            }
        }
    }
}`,
    compose: `data class Notif(val group: String, val who: String, val text: String, val snippet: String, val time: String, val unread: Boolean, val mention: Boolean)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun NotificationsScreen(onBack: () -> Unit) {
    var items by remember { mutableStateOf(listOf(
${ind(kt.map((x) => x + ','), 8)}
    )) }
    var tab by remember { mutableIntStateOf(0) }
    val shown = if (tab == 0) items else items.filter { it.mention }

    Scaffold(topBar = {
        TopAppBar(
            title = { Text("Notifications") },
            navigationIcon = { IconButton(onClick = onBack) { Icon(Icons.AutoMirrored.Filled.ArrowBack, "Back") } },
            actions = {
                IconButton(onClick = { items = items.map { it.copy(unread = false) } }) { Icon(Icons.Filled.DoneAll, "Mark all as read") }
            },
        )
    }) { padding ->
        Column(Modifier.padding(padding)) {
            PrimaryTabRow(selectedTabIndex = tab) {
                listOf(${tabs.map((t) => q(t[0])).join(', ')}).forEachIndexed { i, label ->
                    Tab(selected = tab == i, onClick = { tab = i }, text = { Text(label) })
                }
            }
            LazyColumn {
                shown.groupBy { it.group }.forEach { (group, rows) ->
                    item { Text(group, style = MaterialTheme.typography.titleSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.padding(16.dp, 16.dp, 16.dp, 6.dp)) }
                    items(rows) { n ->
                        ListItem(
                            headlineContent = { Text(buildAnnotatedString { withStyle(SpanStyle(fontWeight = FontWeight.SemiBold)) { append(n.who) }; append(" " + n.text) }) },
                            supportingContent = { Text(if (n.snippet.isEmpty()) n.time else n.snippet + " · " + n.time, maxLines = 1, overflow = TextOverflow.Ellipsis) },
                            leadingContent = { Box(Modifier.size(40.dp).clip(CircleShape).background(MaterialTheme.colorScheme.secondaryContainer), Alignment.Center) { Text(n.who.take(1)) } },
                            trailingContent = { if (n.unread) Box(Modifier.size(10.dp).clip(CircleShape).background(${kColor(accent(s, '#6750a4'))})) },
                            colors = ListItemDefaults.colors(containerColor = if (n.unread) MaterialTheme.colorScheme.primary.copy(alpha = 0.06f) else Color.Transparent),
                        )
                    }
                }
            }
        }
    }
}`,
  };
};

/* ------------------------------------------------------------------ */
/* 2. Callout                                                          */
/* ------------------------------------------------------------------ */
const callout: Gen = (s) => {
  const items = recs(s, 'items');
  const action = str(s, 'action');
  const data = items.map((i) => `{ tone: ${q(at(i, 0) || 'note')}, title: ${q(at(i, 1))}, body: ${q(at(i, 2))} }`);
  return {
    react: `import { Info, Lightbulb, OctagonAlert, Sparkles, TriangleAlert, CircleCheck } from 'lucide-react';

type Tone = 'tip' | 'note' | 'warning' | 'danger' | 'ai' | 'success';
const TONES: Record<Tone, { Icon: typeof Info; box: string; title: string }> = {
  tip: { Icon: Lightbulb, box: 'bg-[#12b76a]/[0.08] border-[#12b76a]/30', title: 'text-[#05603a]' },
  note: { Icon: Info, box: 'bg-[#2e90fa]/[0.08] border-[#2e90fa]/30', title: 'text-[#1849a9]' },
  warning: { Icon: TriangleAlert, box: 'bg-[#f79009]/[0.08] border-[#f79009]/30', title: 'text-[#93370d]' },
  danger: { Icon: OctagonAlert, box: 'bg-[#f04438]/[0.08] border-[#f04438]/30', title: 'text-[#912018]' },
  ai: { Icon: Sparkles, box: 'bg-[#7c3aed]/[0.08] border-[#7c3aed]/30', title: 'text-[#5b21b6]' },
  success: { Icon: CircleCheck, box: 'bg-[#12b76a]/[0.08] border-[#12b76a]/30', title: 'text-[#05603a]' },
};

export function Callout({ tone = 'note', title, children }: { tone?: Tone; title: string; children: React.ReactNode }) {
  const { Icon, box, title: titleColor } = TONES[tone];
  const urgent = tone === 'warning' || tone === 'danger';
  return (
    <aside role={urgent ? 'alert' : 'note'} className={'flex gap-3 rounded-[10px] border px-3.5 py-3 ' + box}>
      <Icon size={18} aria-hidden className={'mt-0.5 shrink-0 ' + titleColor} />
      <div className="min-w-0 text-sm leading-relaxed text-[#344054]">
        <p className={'font-semibold ' + titleColor}>{title}</p>
        <div className="mt-0.5">{children}</div>
      </div>
    </aside>
  );
}

export function Example() {
  const callouts: { tone: Tone; title: string; body: string }[] = [
${ind(data.map((d) => d + ','), 4)}
  ];
  return (
    <div className="flex max-w-[460px] flex-col gap-3">
      {callouts.map((c) => <Callout key={c.title} tone={c.tone} title={c.title}>{c.body}</Callout>)}
    </div>
  );
}`,
    swiftui: `import SwiftUI

enum CalloutTone { case tip, note, warning, danger, ai, success
    var symbol: String {
        switch self {
        case .tip: "lightbulb.fill"; case .note: "info.circle.fill"; case .warning: "exclamationmark.triangle.fill"
        case .danger: "xmark.octagon.fill"; case .ai: "sparkles"; case .success: "checkmark.circle.fill"
        }
    }
    var tint: Color {
        switch self {
        case .tip, .success: .green; case .note: .blue; case .warning: .orange; case .danger: .red; case .ai: .purple
        }
    }
}

struct Callout: View {
    let tone: CalloutTone
    let title: String
    let message: String
    var action: (label: String, run: () -> Void)? = nil

    var body: some View {
        HStack(alignment: .top, spacing: 12) {
            Image(systemName: tone.symbol)
                .font(.system(size: 17, weight: .semibold))
                .foregroundStyle(.white)
                .frame(width: 30, height: 30)
                .background(tone.tint, in: .rect(cornerRadius: 7))
            VStack(alignment: .leading, spacing: 2) {
                Text(title).font(.headline)
                Text(message).font(.subheadline).foregroundStyle(.secondary)
                if let action { Button(action.label, action: action.run).padding(.top, 6) }
            }
            Spacer(minLength: 0)
        }
        .padding(14)
        ${isGlass(s) ? '.glassEffect(.regular, in: .rect(cornerRadius: 24))' : '.background(Color(.secondarySystemGroupedBackground), in: .rect(cornerRadius: 12))'}
        .accessibilityElement(children: .combine)
    }
}

#Preview {
    VStack(spacing: 12) {
${ind(items.map((i, k) => `Callout(tone: .${at(i, 0) || 'note'}, title: ${q(at(i, 1))}, message: ${q(at(i, 2))}${k === 0 && action ? `, action: (${q(action)}, {})` : ''})`), 8)}
    }
    .padding()
    .background(Color(.systemGroupedBackground))
}`,
    compose: `enum class Tone { Tip, Note, Warning, Danger, Ai, Success }

@Composable
fun Callout(tone: Tone, title: String, body: String, action: String? = null, onAction: () -> Unit = {}) {
    val cs = MaterialTheme.colorScheme
    val (container, content, icon) = when (tone) {
        Tone.Tip -> Triple(cs.primaryContainer, cs.onPrimaryContainer, Icons.Outlined.Lightbulb)
        Tone.Note -> Triple(cs.surfaceContainerHigh, cs.onSurface, Icons.Outlined.Info)
        Tone.Warning -> Triple(Color(0xFFFFDCBE), Color(0xFF2C1600), Icons.Outlined.WarningAmber)
        Tone.Danger -> Triple(cs.errorContainer, cs.onErrorContainer, Icons.Outlined.Report)
        Tone.Ai -> Triple(cs.tertiaryContainer, cs.onTertiaryContainer, Icons.Outlined.AutoAwesome)
        Tone.Success -> Triple(Color(0xFFC4EED0), Color(0xFF00210B), Icons.Outlined.CheckCircle)
    }
    Surface(color = container, contentColor = content, shape = RoundedCornerShape(${str(s, 'kind') === 'm3-expressive' ? 32 : 16}.dp), modifier = Modifier.fillMaxWidth().semantics(mergeDescendants = true) {}) {
        Row(Modifier.padding(16.dp), horizontalArrangement = Arrangement.spacedBy(14.dp)) {
            Icon(icon, contentDescription = null, modifier = Modifier.size(24.dp))
            Column(Modifier.weight(1f)) {
                Text(title, style = MaterialTheme.typography.titleSmall)
                Text(body, style = MaterialTheme.typography.bodyMedium)
                if (action != null) TextButton(onClick = onAction, contentPadding = PaddingValues(0.dp)) { Text(action) }
            }
        }
    }
}

@Composable
fun CalloutsExample() {
    Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
${ind(items.map((i, k) => `Callout(Tone.${(at(i, 0) || 'note').replace(/^./, (c) => c.toUpperCase())}, ${q(at(i, 1))}, ${q(at(i, 2))}${k === 0 && action ? `, action = ${q(action)}` : ''})`), 8)}
    }
}`,
  };
};

/* ------------------------------------------------------------------ */
/* 3. Success state                                                    */
/* ------------------------------------------------------------------ */
const successState: Gen = (s) => {
  const title = str(s, 'title', 'Done');
  const body = str(s, 'body');
  const amount = str(s, 'amount');
  const rows = recs(s, 'rows');
  const primary = str(s, 'primary', 'Done');
  const secondary = str(s, 'secondary');
  const a = accent(s, '#101828');
  const confetti = str(s, 'kind').includes('confetti');
  return {
    react: `import { useEffect, useRef } from 'react';
import { Check } from 'lucide-react';

export function SuccessState({ onPrimary, onSecondary }: { onPrimary: () => void; onSecondary?: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []); // move focus so screen readers announce the result

  return (
    <section aria-labelledby="success-title" className="relative mx-auto flex w-[420px] flex-col items-center rounded-2xl border border-[#eaecf0] bg-white p-7 text-center">
${confetti ? '      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(circle,#f97316_2px,transparent_3px),radial-gradient(circle,#ec4899_2px,transparent_3px)] bg-[length:38px_42px,51px_47px] opacity-70 motion-safe:animate-pulse" />\n' : ''}      <span className="my-4 grid size-[60px] place-items-center rounded-full bg-[#12b76a] text-white shadow-[0_0_0_8px_rgba(18,183,106,0.16),0_0_0_18px_rgba(18,183,106,0.07)] motion-safe:animate-[pop_.4s_cubic-bezier(.34,1.56,.64,1)]">
        <Check size={30} strokeWidth={3} aria-hidden />
      </span>
${amount ? `      <p className="text-4xl font-bold tracking-tight tabular-nums">${amount}</p>\n` : ''}      <h2 id="success-title" ref={heading} tabIndex={-1} className="text-lg font-semibold text-[#101828] outline-none">${title}</h2>
${body ? `      <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#667085]">${body}</p>\n` : ''}${
      rows.length
        ? `      <dl className="mt-5 w-full rounded-xl bg-[#f9fafb] px-3.5 py-1 text-sm">
${rows.map(([l, v]) => `        <div className="flex justify-between border-t border-[#eaecf0] py-2.5 first:border-0"><dt className="text-[#667085]">${l}</dt><dd className="font-medium tabular-nums">${v}</dd></div>`).join('\n')}
      </dl>\n`
        : ''
    }      <div className="mt-5 flex w-full gap-2.5">
${secondary ? `        <button type="button" onClick={onSecondary} className="h-10 flex-1 rounded-[10px] border border-[#d0d5dd] text-sm font-medium">${secondary}</button>\n` : ''}        <button type="button" onClick={onPrimary} className="h-10 flex-1 rounded-[10px] bg-[${a}] text-sm font-medium text-white">${primary}</button>
      </div>
    </section>
  );
}`,
    swiftui: `import SwiftUI

struct SuccessView: View {
    @State private var appeared = false
    var onDone: () -> Void

    var body: some View {
        VStack(spacing: 16) {
            Image(systemName: "checkmark.circle.fill")
                .font(.system(size: 64))
                .foregroundStyle(.white, .green)
                .symbolEffect(.bounce, value: appeared)
                .scaleEffect(appeared ? 1 : 0.6)
            VStack(spacing: 4) {
                Text(${q(title)}).font(.title2.bold())
${amount ? `                Text(${q(amount)}).font(.system(size: 40, weight: .bold)).monospacedDigit()\n` : ''}${body ? `                Text(${q(body)}).foregroundStyle(.secondary).multilineTextAlignment(.center)\n` : ''}            }
${
      rows.length
        ? `            Form {
${rows.map(([l, v]) => `                LabeledContent(${q(l)}, value: ${q(v)})`).join('\n')}
            }
            .scrollDisabled(true)
            .frame(height: ${rows.length * 44 + 20})
            .scrollContentBackground(.hidden)\n`
        : ''
    }            Spacer()
            Button(${q(primary)}, action: onDone)
                .buttonStyle(.borderedProminent)
                .controlSize(.large)
                .frame(maxWidth: .infinity)
${secondary ? `            Button(${q(secondary)}) { }\n` : ''}        }
        .padding(24)
        ${isGlass(s) ? '.glassEffect(.regular, in: .rect(cornerRadius: 34))' : '.presentationDetents([.medium, .large])'}
        .sensoryFeedback(.success, trigger: appeared)
        .onAppear { withAnimation(.spring(duration: 0.45, bounce: 0.4)) { appeared = true } }
    }
}`,
    compose: `@Composable
fun SuccessScreen(onPrimary: () -> Unit, onSecondary: () -> Unit = {}) {
    val scale = remember { Animatable(0.6f) }
    LaunchedEffect(Unit) { scale.animateTo(1f, spring(dampingRatio = Spring.DampingRatioMediumBouncy)) }

    Column(
        Modifier.fillMaxSize().padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Spacer(Modifier.height(56.dp))
        Box(
            Modifier.size(120.dp).graphicsLayer { scaleX = scale.value; scaleY = scale.value }
                .clip(MaterialShapes.Cookie9Sided.toShape())
                .background(Color(0xFFC4EED0)),
            contentAlignment = Alignment.Center,
        ) { Icon(Icons.Filled.Check, contentDescription = null, tint = Color(0xFF0A3818), modifier = Modifier.size(54.dp)) }
        Spacer(Modifier.height(28.dp))
        Text(${q(title)}, style = MaterialTheme.typography.headlineLarge, textAlign = TextAlign.Center, modifier = Modifier.semantics { liveRegion = LiveRegionMode.Polite })
${amount ? `        Text(${q(amount)}, style = MaterialTheme.typography.headlineSmall)\n` : ''}${body ? `        Text(${q(body)}, style = MaterialTheme.typography.bodyLarge, color = MaterialTheme.colorScheme.onSurfaceVariant, textAlign = TextAlign.Center, modifier = Modifier.padding(top = 10.dp))\n` : ''}${
      rows.length
        ? `        Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainer), shape = RoundedCornerShape(20.dp), modifier = Modifier.padding(top = 18.dp)) {
${rows.map(([l, v]) => `            ListItem(headlineContent = { Text(${q(v)}) }, overlineContent = { Text(${q(l)}) }, colors = ListItemDefaults.colors(containerColor = Color.Transparent))`).join('\n')}
        }\n`
        : ''
    }        Spacer(Modifier.weight(1f))
        Button(onClick = onPrimary, modifier = Modifier.fillMaxWidth().height(56.dp), colors = ButtonDefaults.buttonColors(containerColor = ${kColor(accent(s, '#6750a4'))})) { Text(${q(primary)}) }
${secondary ? `        OutlinedButton(onClick = onSecondary, modifier = Modifier.fillMaxWidth().height(56.dp).padding(top = 8.dp)) { Text(${q(secondary)}) }\n` : ''}    }
}`,
  };
};

/* ------------------------------------------------------------------ */
/* 4. Error page                                                       */
/* ------------------------------------------------------------------ */
const errorPage: Gen = (s) => {
  const kind = str(s, 'kind');
  const type = kind.slice(-3);
  const code = str(s, 'code', type);
  const title = str(s, 'title');
  const body = str(s, 'body');
  const primary = str(s, 'primary', 'Go home');
  const secondary = str(s, 'secondary');
  const errorId = str(s, 'errorId');
  const links = recs(s, 'links');
  const a = accent(s, '#101828');
  const sym = type === '404' ? 'mappin.slash' : type === '500' ? 'exclamationmark.icloud' : 'lock.fill';
  const mat = type === '404' ? 'Icons.Outlined.TravelExplore' : type === '500' ? 'Icons.Outlined.CloudOff' : 'Icons.Outlined.Lock';
  return {
    react: `import { Copy } from 'lucide-react';

export function ErrorPage({ onPrimary, onSecondary }: { onPrimary: () => void; onSecondary?: () => void }) {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-6 text-center">
      <p className="${type === '404' ? 'bg-gradient-to-br from-[#101828] to-[' + a + '] bg-clip-text text-8xl font-extrabold tracking-tighter text-transparent' : 'rounded-full bg-[#f2f4f7] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#344054]'}">${code}</p>
      <h1 className="mt-3 text-2xl font-semibold tracking-tight text-[#101828]">${title}</h1>
${body ? `      <p className="mt-2 text-[15px] leading-relaxed text-[#667085]">${body}</p>\n` : ''}${
      links.length
        ? `      <nav aria-label="Helpful links" className="mt-5 w-full divide-y divide-[#eaecf0] text-left">
${links.map((l) => `        <a href="#" className="flex items-center justify-between py-3 text-sm font-medium hover:text-[${a}]">${at(l, 1)} <span aria-hidden>→</span></a>`).join('\n')}
      </nav>\n`
        : ''
    }      <div className="mt-6 flex gap-2.5">
${secondary ? `        <button type="button" onClick={onSecondary} className="h-10 rounded-[10px] border border-[#d0d5dd] px-4 text-sm font-medium">${secondary}</button>\n` : ''}        <button type="button" onClick={onPrimary} className="h-10 rounded-[10px] bg-[${a}] px-4 text-sm font-medium text-white">${primary}</button>
      </div>
${
      errorId
        ? `      <button type="button" onClick={() => navigator.clipboard.writeText(${q(errorId)})} className="mt-4 flex items-center gap-1.5 font-mono text-xs text-[#667085]" aria-label="Copy error ID">
        ${errorId} <Copy size={13} aria-hidden />
      </button>\n`
        : ''
    }    </main>
  );
}`,
    swiftui: `import SwiftUI

struct ErrorPageView: View {
    var onPrimary: () -> Void
    var onSecondary: () -> Void = {}

    var body: some View {
        ContentUnavailableView {
            Label(${q(title)}, systemImage: ${q(sym)})
        } description: {
            Text(${q(body)})${type !== '404' ? `\n            Text(${q(errorId ? `${code} · ${errorId}` : `Error ${code}`)}).font(.footnote.monospaced()).foregroundStyle(.tertiary)` : ''}
        } actions: {
            Button(${q(primary)}, action: onPrimary)
                .buttonStyle(${type === '404' ? '.borderless' : '.borderedProminent'})
                .buttonBorderShape(.capsule)${type === '500' ? '\n                .glassEffect()' : ''}
${secondary ? `            Button(${q(secondary)}, action: onSecondary)\n` : ''}        }
    }
}`,
    compose: `@Composable
fun ErrorPage(onPrimary: () -> Unit, onSecondary: () -> Unit = {}) {
    Column(Modifier.fillMaxSize().padding(24.dp)) {
        Box(
            Modifier.size(160.dp).align(Alignment.CenterHorizontally)
                .clip(RoundedCornerShape(${type === '500' ? 20 : type === '403' ? 36 : 48}.dp))
                .background(MaterialTheme.colorScheme.${type === '500' ? 'errorContainer' : 'primaryContainer'}),
            contentAlignment = Alignment.Center,
        ) { Icon(${mat}, contentDescription = null, modifier = Modifier.size(72.dp), tint = MaterialTheme.colorScheme.${type === '500' ? 'error' : 'primary'}) }
        Text("Error ${code}", style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.primary, modifier = Modifier.padding(top = 28.dp))
        Text(${q(title)}, style = MaterialTheme.typography.headlineLarge, modifier = Modifier.padding(top = 6.dp))
        Text(${q(body)}, style = MaterialTheme.typography.bodyLarge, color = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.padding(top = 10.dp))
${errorId ? `        SelectionContainer { Text(${q(errorId)}, style = MaterialTheme.typography.bodySmall.copy(fontFamily = FontFamily.Monospace), color = MaterialTheme.colorScheme.outline) }\n` : ''}${
      links.length
        ? `        FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.padding(top = 16.dp)) {
${links.map((l) => `            AssistChip(onClick = {}, label = { Text(${q(at(l, 1))}) })`).join('\n')}
        }\n`
        : ''
    }        Spacer(Modifier.weight(1f))
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
${secondary ? `            OutlinedButton(onClick = onSecondary, modifier = Modifier.weight(1f).height(56.dp)) { Text(${q(secondary)}) }\n` : ''}            Button(onClick = onPrimary, modifier = Modifier.weight(1f).height(56.dp)) { Text(${q(primary)}) }
        }
    }
}`,
  };
};

/* ------------------------------------------------------------------ */
/* 5. Offline state                                                    */
/* ------------------------------------------------------------------ */
const offlineState: Gen = (s) => {
  const title = str(s, 'title', 'You’re offline');
  const body = str(s, 'body');
  const primary = str(s, 'primary', 'Retry');
  const secondary = str(s, 'secondary');
  const total = num(s, 'total', 15);
  const kind = str(s, 'kind');
  return {
    react: `import { useEffect, useState, useSyncExternalStore } from 'react';
import { WifiOff } from 'lucide-react';

function useOnline() {
  return useSyncExternalStore(
    (cb) => { window.addEventListener('online', cb); window.addEventListener('offline', cb); return () => { window.removeEventListener('online', cb); window.removeEventListener('offline', cb); }; },
    () => navigator.onLine,
    () => true,
  );
}

/** Shows while offline and retries automatically every ${total}s. */
export function OfflineBanner({ onRetry }: { onRetry: () => void }) {
  const online = useOnline();
  const [left, setLeft] = useState(${total});
  useEffect(() => {
    if (online) return;
    const id = setInterval(() => setLeft((s) => { if (s <= 1) { onRetry(); return ${total}; } return s - 1; }), 1000);
    return () => clearInterval(id);
  }, [online, onRetry]);
  if (online) return null;

  return (
    <div role="status" aria-live="polite" className="${kind === 'web-toast' ? 'fixed bottom-4 left-4 flex items-center gap-3 rounded-xl bg-[#101828] px-3.5 py-3 text-white shadow-2xl' : 'flex items-center gap-2.5 border-b border-[#fedf89] bg-[#fffaeb] px-4 py-2.5 text-[13.5px] text-[#93370d]'}">
      <WifiOff size={17} aria-hidden />
      <p className="min-w-0 flex-1"><b className="font-semibold">${title}.</b> ${body} <span className="opacity-70">Retrying in {left}s.</span></p>
      <button type="button" onClick={() => { setLeft(${total}); onRetry(); }} className="whitespace-nowrap font-semibold underline">${primary}</button>
    </div>
  );
}`,
    swiftui: `import SwiftUI
import Network

@Observable final class Connectivity {
    var isOnline = true
    private let monitor = NWPathMonitor()
    init() {
        monitor.pathUpdateHandler = { path in Task { @MainActor in self.isOnline = path.status == .satisfied } }
        monitor.start(queue: .global(qos: .utility))
    }
}

struct OfflineAwareView<Content: View>: View {
    @State private var net = Connectivity()
    var retry: () -> Void
    @ViewBuilder var content: Content

    var body: some View {
        content
            .overlay(alignment: .top) {
                if !net.isOnline {
${
      kind === 'ios-no-internet'
        ? `                    ContentUnavailableView {
                        Label(${q(title)}, systemImage: "wifi.slash")
                    } description: { Text(${q(body)}) } actions: {
                        Button(${q(primary)}, action: retry)
                    }
                    .background(.background)`
        : `                    HStack(spacing: 8) {
                        Image(systemName: "wifi.slash")
                        Text(${q(title)}).bold()
                        Text(${q(body)}).foregroundStyle(.secondary).lineLimit(1)
                        Button(${q(primary)}, action: retry).buttonStyle(.bordered).buttonBorderShape(.capsule)
                    }
                    .font(.subheadline)
                    .padding(.horizontal, 14).padding(.vertical, 8)
                    .glassEffect(.regular, in: .capsule)
                    .transition(.move(edge: .top).combined(with: .opacity))`
    }
                }
            }
            .animation(.snappy, value: net.isOnline)
    }
}`,
    compose: `@Composable
fun rememberIsOnline(): State<Boolean> {
    val context = LocalContext.current
    val cm = remember { context.getSystemService(ConnectivityManager::class.java) }
    val state = remember { mutableStateOf(cm.activeNetwork != null) }
    DisposableEffect(cm) {
        val cb = object : ConnectivityManager.NetworkCallback() {
            override fun onAvailable(network: Network) { state.value = true }
            override fun onLost(network: Network) { state.value = false }
        }
        cm.registerDefaultNetworkCallback(cb)
        onDispose { cm.unregisterNetworkCallback(cb) }
    }
    return state
}

@Composable
fun OfflineAware(onRetry: () -> Unit, content: @Composable () -> Unit) {
    val online by rememberIsOnline()
    val snackbar = remember { SnackbarHostState() }
${
      kind === 'm3-snackbar'
        ? `    LaunchedEffect(online) {
        if (!online && snackbar.showSnackbar(${q(title)}, actionLabel = ${q(primary)}, duration = SnackbarDuration.Indefinite) == SnackbarResult.ActionPerformed) onRetry()
        if (online) snackbar.currentSnackbarData?.dismiss()
    }
    Scaffold(snackbarHost = { SnackbarHost(snackbar) }) { p -> Box(Modifier.padding(p)) { content() } }`
        : `    Column {
        AnimatedVisibility(!online) {
            Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainerHigh), shape = RoundedCornerShape(20.dp), modifier = Modifier.padding(12.dp)) {
                Row(Modifier.padding(16.dp), horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                    Icon(Icons.Outlined.WifiOff, contentDescription = null)
                    Column(Modifier.weight(1f)) {
                        Text(${q(title)}, style = MaterialTheme.typography.titleMedium)
                        Text(${q(body)}, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
                Row(Modifier.align(Alignment.End).padding(end = 8.dp)) {
${secondary ? `                    TextButton(onClick = {}) { Text(${q(secondary)}) }\n` : ''}                    TextButton(onClick = onRetry) { Text(${q(primary)}) }
                }
            }
        }
        content()
    }`
    }
}`,
  };
};

/* ------------------------------------------------------------------ */
/* 6. Undo bar                                                         */
/* ------------------------------------------------------------------ */
const undoBar: Gen = (s) => {
  const message = str(s, 'message', 'Message archived');
  const action = str(s, 'action', 'Undo');
  const total = num(s, 'total', 8);
  const detail = str(s, 'detail');
  const kind = str(s, 'kind');
  return {
    react: `import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

/** Commits after ${total}s unless undone. The timer pauses while hovered or focused (WCAG 2.2.1). */
export function UndoBar({ onUndo, onCommit, onClose }: { onUndo: () => void; onCommit: () => void; onClose: () => void }) {
  const [left, setLeft] = useState(${total});
  const paused = useRef(false);
  useEffect(() => {
    const id = setInterval(() => { if (!paused.current) setLeft((s) => s - 1); }, 1000);
    const key = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key === 'z') { e.preventDefault(); onUndo(); } };
    window.addEventListener('keydown', key);
    return () => { clearInterval(id); window.removeEventListener('keydown', key); };
  }, [onUndo]);
  useEffect(() => { if (left <= 0) onCommit(); }, [left, onCommit]);

  const r = 9, c = 2 * Math.PI * r;
  return (
    <div role="status" aria-live="polite"
      onMouseEnter={() => (paused.current = true)} onMouseLeave={() => (paused.current = false)}
      onFocus={() => (paused.current = true)} onBlur={() => (paused.current = false)}
      className="${kind === 'web-glass' ? 'fixed bottom-6 left-1/2 flex h-12 -translate-x-1/2 items-center gap-2.5 rounded-full border border-white/70 bg-white/60 pl-3.5 pr-1.5 shadow-lg backdrop-blur-xl backdrop-saturate-150' : 'fixed bottom-4 left-4 flex h-12 items-center gap-3 rounded-[10px] bg-[#1f2937] pl-3.5 pr-2 text-white shadow-xl'}">
      <span className="text-sm">${message}${detail ? ` <span className="opacity-60">· ${detail}</span>` : ''}</span>
      <button type="button" onClick={onUndo} className="${kind === 'web-glass' ? 'h-9 rounded-full bg-[#101828] px-3 text-[13.5px] font-semibold text-white' : 'px-1 text-sm font-semibold text-[#a4bcfd]'}">${action}</button>
      <svg width="22" height="22" viewBox="0 0 22 22" className="-rotate-90" aria-label={left + ' seconds left'}>
        <circle cx="11" cy="11" r={r} fill="none" stroke="currentColor" strokeOpacity=".2" strokeWidth="2.5" />
        <circle cx="11" cy="11" r={r} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - left / ${total})} className="transition-[stroke-dashoffset] duration-1000 ease-linear" />
      </svg>
      ${kind === 'web-glass' ? '' : '<button type="button" aria-label="Dismiss" onClick={onClose} className="grid size-7 place-items-center text-[#98a2b3]"><X size={16} /></button>'}
    </div>
  );
}`,
    swiftui:
      kind === 'ios-shake'
        ? `import SwiftUI

/// Shake-to-undo is free when edits go through UndoManager: UIKit shows the "${message}" alert.
struct PackingListEditor: View {
    @Environment(\\.undoManager) private var undoManager
    @State private var text = ""

    var body: some View {
        TextEditor(text: Binding(
            get: { text },
            set: { newValue in
                let old = text
                undoManager?.registerUndo(withTarget: UndoBox.shared) { _ in text = old }
                undoManager?.setActionName("Typing")
                text = newValue
            }
        ))
        .toolbar {
            Button(${q(action)}, systemImage: "arrow.uturn.backward") { undoManager?.undo() }
                .disabled(!(undoManager?.canUndo ?? false))
        }
    }
}

final class UndoBox { static let shared = UndoBox() }`
        : `import SwiftUI

struct UndoCapsule: View {
    let message: String
    var onUndo: () -> Void
    var onCommit: () -> Void
    @State private var deadline = Date.now.addingTimeInterval(${total})

    var body: some View {
        TimelineView(.periodic(from: .now, by: 1)) { ctx in
            let left = max(0, deadline.timeIntervalSince(ctx.date))
            HStack(spacing: 12) {
                ZStack {
                    Circle().stroke(.white.opacity(0.22), lineWidth: 2.5)
                    Circle().trim(from: 0, to: left / ${total}).stroke(.white, style: .init(lineWidth: 2.5, lineCap: .round)).rotationEffect(.degrees(-90))
                    Text("\\(Int(left.rounded(.up)))").font(.caption2.bold()).monospacedDigit()
                }
                .frame(width: 28, height: 28)
                .accessibilityHidden(true)
                Text(message).font(.subheadline.weight(.semibold))
                Spacer()
                Button(${q(action)}, action: onUndo)
                    .buttonStyle(.glassProminent)
                    .buttonBorderShape(.capsule)
            }
            .padding(.leading, 14).padding(.trailing, 8).frame(minHeight: 56)
            .glassEffect(.regular.tint(.black.opacity(0.4)), in: .capsule)
            .foregroundStyle(.white)
            .padding(.horizontal, 12)
            .onChange(of: left == 0) { _, done in if done { onCommit() } }
        }
        .accessibilityElement(children: .combine)
        .accessibilityAction(named: ${q(action)}, onUndo)
    }
}

// Usage: .overlay(alignment: .bottom) { UndoCapsule(message: ${q(message)}, onUndo: restore, onCommit: archive) }`,
    compose:
      kind === 'm3-expressive'
        ? `@Composable
fun UndoToolbar(onUndo: () -> Unit, onCommit: () -> Unit) {
    var left by remember { mutableIntStateOf(${total}) }
    LaunchedEffect(Unit) { while (left > 0) { delay(1000); left-- }; onCommit() }
    Surface(shape = CircleShape, color = MaterialTheme.colorScheme.inverseSurface, contentColor = MaterialTheme.colorScheme.inverseOnSurface, shadowElevation = 6.dp,
        modifier = Modifier.padding(16.dp).fillMaxWidth().height(64.dp).semantics { liveRegion = LiveRegionMode.Polite }) {
        Row(Modifier.padding(start = 12.dp, end = 8.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            Box(contentAlignment = Alignment.Center) {
                CircularProgressIndicator(progress = { left / ${total}f }, modifier = Modifier.size(40.dp), strokeWidth = 4.dp, color = MaterialTheme.colorScheme.inversePrimary)
                Text("$left", style = MaterialTheme.typography.labelLarge)
            }
            Column(Modifier.weight(1f)) {
                Text(${q(message)}, style = MaterialTheme.typography.titleMedium)
${detail ? `                Text(${q(detail)}, style = MaterialTheme.typography.bodySmall, maxLines = 1)\n` : ''}            }
            Button(onClick = onUndo, colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.inversePrimary, contentColor = MaterialTheme.colorScheme.onPrimaryContainer), modifier = Modifier.height(48.dp)) {
                Icon(Icons.AutoMirrored.Filled.Undo, contentDescription = null); Spacer(Modifier.width(6.dp)); Text(${q(action)})
            }
        }
    }
}`
        : `@Composable
fun ArchiveWithUndo(snackbar: SnackbarHostState, onArchive: () -> Unit, onUndo: () -> Unit) {
    val scope = rememberCoroutineScope()
    IconButton(onClick = {
        onArchive()
        scope.launch {
            val result = snackbar.showSnackbar(
                message = ${q(detail && kind === 'm3-batch' ? `${message} · ${detail}` : message)},
                actionLabel = ${q(action)},
                withDismissAction = ${kind === 'm3-batch'},
                duration = SnackbarDuration.Short,
            )
            if (result == SnackbarResult.ActionPerformed) onUndo()
        }
    }) { Icon(Icons.Outlined.Archive, contentDescription = "Archive") }
}

// Host it in the Scaffold so the FAB moves up:  Scaffold(snackbarHost = { SnackbarHost(snackbar) }) { … }`,
  };
};

/* ------------------------------------------------------------------ */
/* 7. Upload progress                                                  */
/* ------------------------------------------------------------------ */
const uploadProgress: Gen = (s) => {
  const files = recs(s, 'files');
  const title = str(s, 'title', 'Uploads');
  const eta = str(s, 'eta');
  const folder = str(s, 'folder', 'My Drive');
  const a = accent(s, '#1a73e8');
  const kind = str(s, 'kind');
  const data = files.map((f) => `{ name: ${q(at(f, 0))}, size: ${q(at(f, 1))}, progress: ${Number(at(f, 2)) || 0}, state: ${q(at(f, 3) || 'uploading')} as State }`);
  return {
    react: `import { useState } from 'react';
import { ChevronDown, CircleCheck, CircleAlert, Pause, Play, X, FileText } from 'lucide-react';

type State = 'uploading' | 'paused' | 'done' | 'error' | 'queued';
type Upload = { name: string; size: string; progress: number; state: State };

export function UploadPanel({ onCancelAll, onClose }: { onCancelAll: () => void; onClose: () => void }) {
  const [open, setOpen] = useState(true);
  const [files, setFiles] = useState<Upload[]>([
${ind(data.map((d) => d + ','), 4)}
  ]);
  const toggle = (i: number) => setFiles((fs) => fs.map((f, k) => (k === i ? { ...f, state: f.state === 'paused' ? 'uploading' : 'paused' } : f)));
  const done = files.filter((f) => f.state === 'done').length;

  return (
    <section aria-label="Uploads" className="fixed bottom-4 right-4 w-[340px] overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-black/5">
      <header className="flex items-center gap-2 bg-[#f2f4f7] px-3.5 py-3">
        <h2 className="flex-1 text-[14.5px] font-semibold">{done === files.length ? done + ' uploads complete' : ${q(title)}}</h2>
        <button aria-label={open ? 'Collapse' : 'Expand'} aria-expanded={open} onClick={() => setOpen(!open)}><ChevronDown size={18} className={open ? '' : 'rotate-180'} /></button>
        <button aria-label="Close" onClick={onClose}><X size={18} /></button>
      </header>
      {open && (
        <>
${eta ? `          <div className="flex justify-between border-b border-[#eaecf0] px-3.5 py-2 text-[12.5px] text-[#667085]">
            <span>${eta}</span><button onClick={onCancelAll} className="font-semibold text-[${a}]">Cancel all</button>
          </div>\n` : ''}          <ul>
            {files.map((f, i) => (
              <li key={f.name} className="flex items-center gap-2.5 px-3.5 py-2.5">
                <FileText size={20} aria-hidden className="text-[#667085]" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-medium">{f.name}</p>
                  <p className="text-xs text-[#667085]">{f.state === 'done' ? f.size : f.state === 'error' ? 'Upload failed' : f.progress + '% of ' + f.size}</p>
                  {(f.state === 'uploading' || f.state === 'paused') && (
                    <div role="progressbar" aria-label={f.name} aria-valuenow={f.progress} aria-valuemin={0} aria-valuemax={100} className="mt-1.5 h-1 rounded-full bg-[#eaecf0]">
                      <div className={'h-full rounded-full ' + (f.state === 'paused' ? 'bg-[#98a2b3]' : 'bg-[${a}]')} style={{ width: f.progress + '%' }} />
                    </div>
                  )}
                </div>
                {(f.state === 'uploading' || f.state === 'paused') && (
                  <button aria-label={(f.state === 'paused' ? 'Resume ' : 'Pause ') + f.name} onClick={() => toggle(i)} className="grid size-7 place-items-center rounded-full hover:bg-[#f2f4f7]">
                    {f.state === 'paused' ? <Play size={15} /> : <Pause size={15} />}
                  </button>
                )}
                {f.state === 'done' && <CircleCheck size={20} className="text-[#12b76a]" aria-label="Uploaded" />}
                {f.state === 'error' && <CircleAlert size={20} className="text-[#f04438]" aria-label="Failed" />}
              </li>
            ))}
          </ul>
          {done === files.length && <p className="border-t border-[#eaecf0] px-3.5 py-2.5 text-[13px] text-[#667085]">Saved to <b className="text-[#101828]">${folder}</b></p>}
        </>
      )}
    </section>
  );
}`,
    swiftui:
      kind === 'ios-live'
        ? `import ActivityKit
import WidgetKit
import SwiftUI

struct UploadAttributes: ActivityAttributes {
    struct ContentState: Codable, Hashable { var progress: Double; var current: String; var done: Int }
    let total: Int
}

struct UploadLiveActivity: Widget {
    var body: some WidgetConfiguration {
        ActivityConfiguration(for: UploadAttributes.self) { ctx in
            VStack(alignment: .leading, spacing: 10) {
                HStack {
                    Image(systemName: "icloud.and.arrow.up.fill").font(.title2).foregroundStyle(.tint)
                    VStack(alignment: .leading) {
                        Text(${q(title)}).font(.headline)
                        Text("\\(ctx.state.current) · ${eta}").font(.footnote).foregroundStyle(.secondary)
                    }
                    Spacer()
                    Text(ctx.state.progress, format: .percent.precision(.fractionLength(0))).font(.title.bold()).monospacedDigit()
                }
                ProgressView(value: ctx.state.progress)
                Text("\\(ctx.state.done) of \\(ctx.attributes.total) done").font(.footnote).foregroundStyle(.secondary)
            }
            .padding()
        } dynamicIsland: { ctx in
            DynamicIsland {
                DynamicIslandExpandedRegion(.bottom) { ProgressView(value: ctx.state.progress) }
            } compactLeading: {
                Image(systemName: "icloud.and.arrow.up")
            } compactTrailing: {
                ProgressView(value: ctx.state.progress).progressViewStyle(.circular)
            } minimal: {
                ProgressView(value: ctx.state.progress).progressViewStyle(.circular)
            }
        }
    }
}`
        : `import SwiftUI

struct Upload: Identifiable { let id = UUID(); let name: String; let size: String; var progress: Double; var state: State
    enum State { case uploading, paused, done, error, queued }
}

struct UploadsSheet: View {
    @State var uploads: [Upload] = [
${ind(files.map((f) => `.init(name: ${q(at(f, 0))}, size: ${q(at(f, 1))}, progress: ${((Number(at(f, 2)) || 0) / 100).toFixed(2)}, state: .${at(f, 3) || 'uploading'}),`), 8)}
    ]
    @Environment(\\.dismiss) private var dismiss

    var body: some View {
        NavigationStack {
            List($uploads) { $u in
                HStack(spacing: 12) {
                    Image(systemName: "doc.fill").foregroundStyle(.tint).frame(width: 36, height: 36).background(.tint.opacity(0.12), in: .rect(cornerRadius: 8))
                    VStack(alignment: .leading) {
                        Text(u.name).lineLimit(1)
                        Text(u.state == .done ? u.size : "\\(Int(u.progress * 100))% of \\(u.size)").font(.footnote).foregroundStyle(u.state == .error ? .red : .secondary)
                    }
                    Spacer()
                    switch u.state {
                    case .done: Image(systemName: "checkmark.circle.fill").foregroundStyle(.green)
                    case .error: Image(systemName: "exclamationmark.circle.fill").foregroundStyle(.red)
                    case .queued: Image(systemName: "clock").foregroundStyle(.tertiary)
                    case .uploading, .paused:
                        Button { u.state = u.state == .paused ? .uploading : .paused } label: {
                            Gauge(value: u.progress) { Image(systemName: u.state == .paused ? "play.fill" : "stop.fill") }
                                .gaugeStyle(.accessoryCircularCapacity).scaleEffect(0.5).frame(width: 28, height: 28)
                        }
                        .accessibilityLabel(u.state == .paused ? "Resume" : "Pause")
                    }
                }
            }
            .navigationTitle(${q(kind === 'ios-done' ? 'Uploads' : title)})
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Pause All") { for i in uploads.indices where uploads[i].state == .uploading { uploads[i].state = .paused } } }
                ToolbarItem(placement: .confirmationAction) { Button("Done") { dismiss() } }
            }
        }
        .presentationDetents([.medium, .large])
    }
}`,
    compose:
      kind === 'm3-notification'
        ? `fun showUploadProgress(context: Context, fileName: String, progress: Int) {
    val manager = NotificationManagerCompat.from(context)
    val pause = PendingIntent.getBroadcast(context, 0, Intent("PAUSE_UPLOAD"), PendingIntent.FLAG_IMMUTABLE)
    val cancel = PendingIntent.getBroadcast(context, 1, Intent("CANCEL_UPLOAD"), PendingIntent.FLAG_IMMUTABLE)
    val n = NotificationCompat.Builder(context, "uploads")
        .setSmallIcon(R.drawable.ic_cloud_upload)
        .setContentTitle("Uploading $fileName")
        .setContentText("$progress% · ${eta}")
        .setProgress(100, progress, false)
        .setOngoing(true)
        .setOnlyAlertOnce(true)
        .setGroup("uploads")
        .addAction(0, "Pause", pause)
        .addAction(0, "Cancel", cancel)
        .build()
    if (ActivityCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED) manager.notify(42, n)
}`
        : `enum class UploadState { Uploading, Paused, Done, Error, Queued }
data class Upload(val name: String, val size: String, val progress: Float, val state: UploadState)

@Composable
fun UploadsList(uploads: List<Upload>, onToggle: (Upload) -> Unit) {
    val overall = uploads.map { if (it.state == UploadState.Done) 1f else it.progress }.average().toFloat()
    Column(Modifier.padding(horizontal = 16.dp), verticalArrangement = Arrangement.spacedBy(${kind === 'm3-expressive' ? 3 : 8}.dp)) {
${
      kind === 'm3-expressive'
        ? `        Text(${q(title)}, style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.primary)
        Text("\${(overall * 100).roundToInt()}%", style = MaterialTheme.typography.displayLarge)
        LinearWavyProgressIndicator(progress = { overall }, modifier = Modifier.fillMaxWidth().padding(vertical = 12.dp))`
        : `        Text(${q(`${title} · ${eta}`)}, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)`
    }
        uploads.forEach { u ->
            OutlinedCard(shape = RoundedCornerShape(16.dp)) {
                ListItem(
                    headlineContent = { Text(u.name, maxLines = 1, overflow = TextOverflow.Ellipsis) },
                    supportingContent = {
                        Column {
                            Text(when (u.state) { UploadState.Done -> u.size; UploadState.Error -> "Upload failed"; else -> "\${(u.progress * 100).roundToInt()}% of \${u.size}" })
                            if (u.state == UploadState.Uploading || u.state == UploadState.Paused)
                                LinearProgressIndicator(progress = { u.progress }, modifier = Modifier.fillMaxWidth().padding(top = 6.dp))
                        }
                    },
                    leadingContent = { Icon(if (u.state == UploadState.Done) Icons.Filled.Check else Icons.Outlined.Description, contentDescription = null) },
                    trailingContent = {
                        IconButton(onClick = { onToggle(u) }) {
                            Icon(if (u.state == UploadState.Paused) Icons.Filled.PlayArrow else Icons.Filled.Pause, contentDescription = if (u.state == UploadState.Paused) "Resume" else "Pause")
                        }
                    },
                )
            }
        }
    }
}

// Sample: ${files.map((f) => at(f, 0)).join(', ')}`,
  };
};

/* ------------------------------------------------------------------ */
/* 8. Receipt                                                          */
/* ------------------------------------------------------------------ */
const receipt: Gen = (s) => {
  const merchant = str(s, 'merchant');
  const items = recs(s, 'items');
  const totals = recs(s, 'totals');
  const total = str(s, 'total');
  const method = str(s, 'method');
  const txn = str(s, 'txn');
  const date = str(s, 'date');
  const status = str(s, 'status', 'Paid');
  const perforated = /receipt|paper/.test(str(s, 'kind')) && str(s, 'kind') !== 'm3-receipt';
  return {
    react: `import { Download, Share2 } from 'lucide-react';

const items = [
${ind(items.map((i) => `{ name: ${q(at(i, 0))}, qty: ${Number(at(i, 1)) || 1}, price: ${q(at(i, 2))} },`), 2)}
];
const totals = [
${ind(totals.map((t) => `{ label: ${q(at(t, 0))}, value: ${q(at(t, 1))} },`), 2)}
];

export function Receipt() {
  const share = () => navigator.share?.({ title: ${q(`Receipt from ${merchant}`)}, text: ${q(`${merchant} · ${total} · ${txn}`)} });
  return (
    <article aria-label=${q(`Receipt from ${merchant}`)} className="w-[352px]">
      <div className="${perforated ? 'rounded-t-2xl' : 'rounded-2xl'} bg-white px-6 pb-3 pt-6 shadow-lg"${perforated ? ' style={{ maskImage: "radial-gradient(circle at 7px 100%, transparent 6px, #000 6.5px)", maskSize: "14px 100%", maskPosition: "bottom", maskRepeat: "repeat-x" }}' : ''}>
        <header className="text-center">
          <h2 className="text-base font-semibold">${merchant}</h2>
          <p className="mt-3 text-[34px] font-bold tracking-tight tabular-nums">${total}</p>
          <p className="mt-1 inline-block rounded-full bg-[#ecfdf3] px-2 py-0.5 text-xs font-semibold text-[#067647]">${status} · ${date}</p>
        </header>
        <table className="mt-4 w-full border-t border-dashed border-[#d0d5dd] text-sm">
          <caption className="sr-only">Items</caption>
          <tbody>
            {items.map((i) => (
              <tr key={i.name}><td className="w-6 py-1 text-[#667085] tabular-nums">{i.qty}×</td><td className="py-1">{i.name}</td><td className="py-1 text-right tabular-nums">{i.price}</td></tr>
            ))}
          </tbody>
          <tfoot className="border-t border-dashed border-[#d0d5dd]">
            {totals.map((t) => (
              <tr key={t.label} className="text-[13px] text-[#667085]"><td colSpan={2} className="pt-1">{t.label}</td><td className="text-right tabular-nums">{t.value}</td></tr>
            ))}
            <tr className="text-base font-bold"><th scope="row" colSpan={2} className="pt-2 text-left">Total</th><td className="pt-2 text-right tabular-nums">${total}</td></tr>
          </tfoot>
        </table>
        <dl className="mt-3 border-t border-dashed border-[#d0d5dd] pt-2 text-[12.5px] text-[#667085]">
          <div className="flex justify-between"><dt>${method}</dt><dd>Approved</dd></div>
          <div className="flex justify-between font-mono text-xs"><dt>TXN</dt><dd>${txn}</dd></div>
        </dl>
      </div>
      <div className="mt-4 flex gap-2">
        <button type="button" onClick={share} className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-[10px] border border-[#d0d5dd] bg-white text-sm font-medium"><Share2 size={16} aria-hidden />Share</button>
        <a href="/receipts/${txn}.pdf" download className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-[10px] bg-[#101828] text-sm font-medium text-white"><Download size={16} aria-hidden />Download PDF</a>
      </div>
    </article>
  );
}`,
    swiftui: `import SwiftUI

struct ReceiptView: View {
    struct Line: Identifiable { let id = UUID(); let name: String; let qty: Int; let price: String }
    let lines: [Line] = [
${ind(items.map((i) => `.init(name: ${q(at(i, 0))}, qty: ${Number(at(i, 1)) || 1}, price: ${q(at(i, 2))}),`), 8)}
    ]
    let pdfURL: URL

    var body: some View {
        List {
            Section {
                VStack(spacing: 4) {
                    Text(${q(merchant)}).foregroundStyle(.secondary)
                    Text(${q(total)}).font(.system(size: 44, weight: .bold)).monospacedDigit()
                    Text(${q(date)}).foregroundStyle(.secondary)
                }
                .frame(maxWidth: .infinity)
                .listRowBackground(Color.clear)
            }
            Section {
                LabeledContent("Status", value: ${q(status)})
                Text(${q(method)}).foregroundStyle(.secondary)
            }
            Section("Items") {
                ForEach(lines) { l in LabeledContent("\\(l.qty)× \\(l.name)", value: l.price) }
${totals.map((t) => `                LabeledContent(${q(at(t, 0))}, value: ${q(at(t, 1))}).foregroundStyle(.secondary)`).join('\n')}
                LabeledContent("Total", value: ${q(total)}).bold()
            }
            Section {
                ShareLink("Share Receipt", item: pdfURL)
                Button("Report an Issue", role: .destructive) { }
            } footer: {
                Text(${q(txn)}).font(.footnote.monospaced()).textSelection(.enabled)
            }
        }
        .listStyle(.insetGrouped)
    }
}`,
    compose: `data class Line(val name: String, val qty: Int, val price: String)

@Composable
fun ReceiptScreen(onShare: () -> Unit, onDownload: () -> Unit) {
    val lines = listOf(
${ind(items.map((i) => `Line(${q(at(i, 0))}, ${Number(at(i, 1)) || 1}, ${q(at(i, 2))}),`), 8)}
    )
    val clipboard = LocalClipboardManager.current
    Column(Modifier.verticalScroll(rememberScrollState()).padding(16.dp)) {
        Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally) {
            Text(${q(merchant)}, style = MaterialTheme.typography.titleMedium)
            Text(${q(total)}, style = MaterialTheme.typography.displayMedium)
            AssistChip(onClick = {}, label = { Text(${q(`${status} · ${date}`)}) }, leadingIcon = { Icon(Icons.Filled.Check, null) })
        }
        Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainer), shape = RoundedCornerShape(16.dp), modifier = Modifier.padding(top = 12.dp)) {
            Column(Modifier.padding(16.dp)) {
                lines.forEach { l -> Row { Text("\${l.qty}×  \${l.name}", Modifier.weight(1f)); Text(l.price) } }
                HorizontalDivider(Modifier.padding(vertical = 8.dp))
${totals.map((t) => `                Row { Text(${q(at(t, 0))}, Modifier.weight(1f), color = MaterialTheme.colorScheme.onSurfaceVariant); Text(${q(at(t, 1))}) }`).join('\n')}
                Row(Modifier.padding(top = 6.dp)) { Text("Total", Modifier.weight(1f), fontWeight = FontWeight.Bold); Text(${q(total)}, fontWeight = FontWeight.Bold) }
            }
        }
        ListItem(
            headlineContent = { Text(${q(method)}) },
            supportingContent = { Text(${q(txn)}, fontFamily = FontFamily.Monospace) },
            leadingContent = { Icon(Icons.Outlined.CreditCard, null) },
            trailingContent = { IconButton(onClick = { clipboard.setText(AnnotatedString(${q(txn)})) }) { Icon(Icons.Outlined.ContentCopy, "Copy transaction ID") } },
        )
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            OutlinedButton(onClick = onDownload, Modifier.weight(1f)) { Text("PDF") }
            FilledTonalButton(onClick = onShare, Modifier.weight(1f)) { Text("Share") }
        }
    }
}`,
  };
};

/* ------------------------------------------------------------------ */
/* 9. Countdown                                                        */
/* ------------------------------------------------------------------ */
const countdown: Gen = (s) => {
  const kind = str(s, 'kind');
  const title = str(s, 'title');
  const sub = str(s, 'sub');
  const cta = str(s, 'cta', 'Verify');
  const otp = kind.includes('otp');
  const digits = num(s, 'digits', 6);
  const total = num(s, 'total', 60);
  const secs = num(s, 'days') * 86400 + num(s, 'hours') * 3600 + num(s, 'minutes') * 60 + num(s, 'seconds');
  if (otp) {
    return {
      react: `import { useEffect, useRef, useState } from 'react';

export function OtpForm({ onVerify, onResend }: { onVerify: (code: string) => void; onResend: () => void }) {
  const [code, setCode] = useState('');
  const [left, setLeft] = useState(${total});
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { if (left <= 0) return; const id = setTimeout(() => setLeft(left - 1), 1000); return () => clearTimeout(id); }, [left]);
  const mmss = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');

  return (
    <form onSubmit={(e) => { e.preventDefault(); onVerify(code); }} className="w-[344px]">
      <h1 className="text-[22px] font-semibold">${title}</h1>
      <p className="mt-1 text-sm text-[#667085]">${sub} <b className="font-medium text-[#101828]">${str(s, 'phone')}</b></p>
      <label className="relative mt-5 block" onClick={() => input.current?.focus()}>
        <span className="sr-only">${digits}-digit code</span>
        <input ref={input} value={code} onChange={(e) => setCode(e.target.value.replace(/\\D/g, '').slice(0, ${digits}))}
          inputMode="numeric" autoComplete="one-time-code" className="absolute inset-0 opacity-0" />
        <span aria-hidden className="flex justify-center gap-2">
          {Array.from({ length: ${digits} }, (_, i) => (
            <span key={i} className={'grid h-14 w-12 place-items-center rounded-[10px] border text-[26px] font-semibold tabular-nums ' + (i === code.length ? 'border-[#101828] ring-4 ring-black/10' : 'border-[#d0d5dd]')}>{code[i] ?? ''}</span>
          ))}
        </span>
      </label>
      <button disabled={code.length < ${digits}} className="mt-5 h-10 w-full rounded-[10px] bg-[#101828] text-sm font-medium text-white disabled:opacity-50">${cta}</button>
      <p className="mt-4 text-center text-[13.5px] text-[#667085]" aria-live="polite">
        {left > 0 ? <>Didn’t get it? Resend in <b className="tabular-nums text-[#101828]">{mmss}</b></> : <button type="button" onClick={() => { onResend(); setLeft(${total}); }} className="font-semibold text-[#101828] underline">Resend code</button>}
      </p>
    </form>
  );
}`,
      swiftui: `import SwiftUI

struct OTPView: View {
    @State private var code = ""
    @State private var resendAt = Date.now.addingTimeInterval(${total})
    @FocusState private var focused: Bool
    var onVerify: (String) -> Void
    var onResend: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 20) {
            VStack(alignment: .leading, spacing: 6) {
                Text(${q(title)}).font(.largeTitle.bold())
                Text(${q(`${sub} ${str(s, 'phone')}`)}).foregroundStyle(.secondary)
            }
            ZStack {
                TextField("", text: $code)
                    .keyboardType(.numberPad)
                    .textContentType(.oneTimeCode)
                    .focused($focused)
                    .opacity(0.02)
                    .onChange(of: code) { _, v in code = String(v.filter(\\.isNumber).prefix(${digits})); if code.count == ${digits} { onVerify(code) } }
                HStack(spacing: 8) {
                    ForEach(0..<${digits}, id: \\.self) { i in
                        let ch = i < code.count ? String(code[code.index(code.startIndex, offsetBy: i)]) : ""
                        Text(ch).font(.title.weight(.semibold)).monospacedDigit()
                            .frame(width: 46, height: 56)
                            .background(Color(.secondarySystemBackground), in: .rect(cornerRadius: 12))
                            .overlay { if i == code.count && focused { RoundedRectangle(cornerRadius: 12).stroke(.tint, lineWidth: 2) } }
                    }
                }
                .allowsHitTesting(false)
            }
            .onTapGesture { focused = true }
            .accessibilityLabel("${digits}-digit code")

            TimelineView(.periodic(from: .now, by: 1)) { ctx in
                let left = max(0, Int(resendAt.timeIntervalSince(ctx.date)))
                Button(left > 0 ? "Resend Code in \\(left / 60):\\(String(format: "%02d", left % 60))" : "Resend Code") {
                    onResend(); resendAt = .now.addingTimeInterval(${total})
                }
                .disabled(left > 0)
                .frame(maxWidth: .infinity)
            }
        }
        .padding(24)
        .onAppear { focused = true }
    }
}`,
      compose: `@Composable
fun OtpScreen(onVerify: (String) -> Unit, onResend: () -> Unit) {
    var code by remember { mutableStateOf("") }
    var left by remember { mutableIntStateOf(${total}) }
    LaunchedEffect(left) { if (left > 0) { delay(1000); left-- } }

    Column(Modifier.padding(24.dp)) {
        Text(${q(title)}, style = MaterialTheme.typography.headlineMedium)
        Text(${q(`${sub} ${str(s, 'phone')}`)}, style = MaterialTheme.typography.bodyLarge, color = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.padding(top = 8.dp))
        BasicTextField(
            value = code,
            onValueChange = { v -> code = v.filter(Char::isDigit).take(${digits}) },
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.NumberPassword),
            modifier = Modifier.padding(top = 28.dp).semantics { contentType = ContentType.SmsOtpCode },
            decorationBox = {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    repeat(${digits}) { i ->
                        val focused = i == code.length
                        Box(
                            Modifier.size(46.dp, 58.dp).border(if (focused) 2.dp else 1.dp, if (focused) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.outline, RoundedCornerShape(12.dp)),
                            contentAlignment = Alignment.Center,
                        ) { Text(code.getOrNull(i)?.toString() ?: "", style = MaterialTheme.typography.headlineSmall) }
                    }
                }
            },
        )
        Row(Modifier.fillMaxWidth().padding(top = 24.dp), verticalAlignment = Alignment.CenterVertically) {
            Text("Didn’t get a code?", Modifier.weight(1f), style = MaterialTheme.typography.bodyMedium)
            TextButton(enabled = left == 0, onClick = { onResend(); left = ${total} }) { Text(if (left > 0) "Resend in \${left}s" else "Resend") }
        }
        Spacer(Modifier.weight(1f))
        Button(onClick = { onVerify(code) }, enabled = code.length == ${digits}, modifier = Modifier.fillMaxWidth().height(56.dp)) { Text(${q(cta)}) }
    }
}`,
    };
  }
  return {
    react: `import { useEffect, useState } from 'react';

const ENDS_AT = Date.now() + ${secs} * 1000; // replace with your fixed end time, e.g. new Date('2026-11-29T23:59:00Z')

function useCountdown(end: number) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);
  const s = Math.max(0, Math.floor((end - now) / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}

export function Countdown() {
  const t = useCountdown(ENDS_AT);
  const units: [number, string][] = [[t.d, 'Days'], [t.h, 'Hours'], [t.m, 'Mins'], [t.s, 'Secs']];
  return (
    <section aria-labelledby="cd-title" className="rounded-2xl bg-gradient-to-r from-[#111827] via-[#312e81] to-[#9d174d] px-6 py-5 text-white">
      <p className="text-xs font-bold uppercase tracking-widest text-rose-300">${sub}</p>
      <h2 id="cd-title" className="mt-1 text-3xl font-extrabold tracking-tight">${title}</h2>
      {/* Announce only the minute, not every tick */}
      <p className="sr-only" aria-live="polite">{t.d} days {t.h} hours {t.m} minutes left</p>
      <ol aria-hidden className="mt-4 flex gap-2">
        {units.filter(([, l], i) => i > 0 || t.d > 0).map(([v, l]) => (
          <li key={l} className="flex flex-col items-center">
            <span className="min-w-16 rounded-xl border border-white/15 bg-white/10 px-2 py-1.5 text-center text-[40px] font-bold tabular-nums tracking-tight">{String(v).padStart(2, '0')}</span>
            <span className="mt-1 text-[11px] uppercase tracking-wider text-white/65">{l}</span>
          </li>
        ))}
      </ol>
      <a href="/sale" className="mt-4 inline-flex h-10 items-center rounded-[10px] bg-white px-4 text-sm font-semibold text-[#101828]">${str(s, 'cta', 'Shop now')}</a>
    </section>
  );
}`,
    swiftui: `import SwiftUI

struct LaunchCountdown: View {
    let end = Date.now.addingTimeInterval(${secs}) // use your fixed launch date

    var body: some View {
        TimelineView(.periodic(from: .now, by: 1)) { ctx in
            let left = max(0, Int(end.timeIntervalSince(ctx.date)))
            let parts: [(Int, String)] = [(left / 86400, "Days"), (left % 86400 / 3600, "Hours"), (left % 3600 / 60, "Mins"), (left % 60, "Secs")]
            VStack(alignment: .leading, spacing: 28) {
                VStack(alignment: .leading, spacing: 6) {
                    Label(${q(sub)}, systemImage: "sparkles").font(.footnote.weight(.semibold)).textCase(.uppercase).foregroundStyle(.secondary)
                    Text(${q(title)}).font(.system(size: 40, weight: .heavy)).tracking(-1)
                }
                HStack(spacing: 8) {
                    ForEach(parts.filter { $0.1 != "Days" || $0.0 > 0 }, id: \\.1) { value, label in
                        VStack(spacing: 6) {
                            Text(String(format: "%02d", value)).font(.system(size: 44, weight: .bold)).monospacedDigit()
                                .contentTransition(.numericText(countsDown: true))
                            Text(label).font(.footnote).foregroundStyle(.secondary)
                        }
                        .frame(maxWidth: .infinity).padding(.vertical, 16)
                        .glassEffect(.regular, in: .rect(cornerRadius: 22))
                    }
                }
                .animation(.snappy, value: left)
                .accessibilityElement(children: .ignore)
                .accessibilityLabel(Text(end, style: .relative))
${str(s, 'cta') ? `                Button(${q(str(s, 'cta'))}, systemImage: "bell") { }
                    .buttonStyle(.glassProminent).controlSize(.large).frame(maxWidth: .infinity)\n` : ''}            }
            .padding(20)
        }
    }
}`,
    compose: `@Composable
fun SaleCountdown(endMillis: Long = System.currentTimeMillis() + ${secs}_000L, onShop: () -> Unit) {
    var now by remember { mutableLongStateOf(System.currentTimeMillis()) }
    LaunchedEffect(Unit) { while (true) { delay(1000); now = System.currentTimeMillis() } }
    val left = ((endMillis - now) / 1000).coerceAtLeast(0)
    val units = listOf(left / 86400 to "Days", left % 86400 / 3600 to "Hours", left % 3600 / 60 to "Mins", left % 60 to "Secs")
        .filterIndexed { i, (v, _) -> i > 0 || v > 0 }

    Surface(shape = RoundedCornerShape(28.dp), color = MaterialTheme.colorScheme.${kind === 'm3-expressive' ? 'tertiaryContainer' : 'primary'}, modifier = Modifier.padding(16.dp)) {
        Column(Modifier.padding(20.dp)) {
            AssistChip(onClick = {}, label = { Text(${q(sub)}) }, leadingIcon = { Icon(Icons.Outlined.Timer, null) })
            Text(${q(title)}, style = MaterialTheme.typography.headlineSmall, modifier = Modifier.padding(top = 10.dp))
            Row(Modifier.padding(top = 16.dp).clearAndSetSemantics { contentDescription = "\${units.joinToString { "\${it.first} \${it.second}" }} left" }, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                units.forEach { (v, label) ->
                    Column(
                        Modifier.weight(1f).clip(RoundedCornerShape(16.dp)).background(MaterialTheme.colorScheme.primaryContainer).padding(vertical = 10.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                    ) {
                        AnimatedContent(v, transitionSpec = { slideInVertically { -it } togetherWith slideOutVertically { it } }, label = label) {
                            Text("%02d".format(it), style = MaterialTheme.typography.headlineLarge)
                        }
                        Text(label, style = MaterialTheme.typography.labelMedium)
                    }
                }
            }
            Button(onClick = onShop, modifier = Modifier.fillMaxWidth().padding(top = 16.dp).height(48.dp)) { Text(${q(str(s, 'cta', 'Shop now'))}) }
        }
    }
}`,
  };
};

/* ------------------------------------------------------------------ */
/* 10. Status page                                                     */
/* ------------------------------------------------------------------ */
const statusPage: Gen = (s) => {
  const name = str(s, 'name', 'Relay');
  const headline = str(s, 'headline', 'All systems operational');
  const overall = str(s, 'overall', 'ok');
  const comps = recs(s, 'components');
  const updates = recs(s, 'updates');
  const updated = str(s, 'updated');
  const data = comps.map((c) => `{ name: ${q(at(c, 0))}, uptime: ${q(at(c, 1))}, state: ${q(at(c, 2) || 'ok')} as State, marks: ${q(at(c, 3))} }`);
  return {
    react: `type State = 'ok' | 'degraded' | 'outage' | 'maintenance';
const COLOR: Record<State, string> = { ok: '#12b76a', degraded: '#f79009', outage: '#f04438', maintenance: '#2e90fa' };
const LABEL: Record<State, string> = { ok: 'Operational', degraded: 'Degraded', outage: 'Outage', maintenance: 'Maintenance' };

/** marks: "23w,61d" = day 23 degraded, day 61 outage (0 = 90 days ago). */
function UptimeBars({ marks }: { marks: string }) {
  const bad = new Map(marks.split(',').filter(Boolean).map((m) => [Number(m.slice(0, -1)), m.slice(-1)] as const));
  return (
    <div className="flex h-[26px] gap-px" role="img" aria-label={bad.size ? bad.size + ' days with incidents in the last 90' : 'No incidents in the last 90 days'}>
      {Array.from({ length: 90 }, (_, i) => (
        <span key={i} title={'Day ' + (i + 1)} className="min-w-0 flex-1 rounded-sm" style={{ background: bad.get(i) === 'd' ? COLOR.outage : bad.get(i) === 'w' ? COLOR.degraded : COLOR.ok }} />
      ))}
    </div>
  );
}

const components = [
${ind(data.map((d) => d + ','), 2)}
];

export function StatusPage() {
  return (
    <main className="mx-auto max-w-[480px] p-5">
      <h1 className="text-base font-bold">${name} <span className="font-normal text-[#667085]">Status</span></h1>
      <div role="status" className="mt-4 flex items-center gap-3 rounded-xl px-4 py-3.5 text-white" style={{ background: COLOR[${q(overall)} as State] }}>
        <p className="font-semibold">${headline}</p>${updated ? `\n        <p className="ml-auto text-xs opacity-80">${updated}</p>` : ''}
      </div>
${
      updates.length
        ? `      <ol className="mt-3 space-y-3 rounded-xl border border-[#eaecf0] border-l-[3px] border-l-[#f79009] bg-white p-4 text-[13px]">
${updates.map((u) => `        <li><b className="font-semibold capitalize">${at(u, 0)}</b> <span className="text-[#667085]">· ${at(u, 1)}</span><p className="text-[#667085]">${at(u, 2)}</p></li>`).join('\n')}
      </ol>\n`
        : ''
    }      <ul className="mt-3 divide-y divide-[#eaecf0] rounded-xl border border-[#eaecf0] bg-white">
        {components.map((c) => (
          <li key={c.name} className="px-4 py-3">
            <div className="flex justify-between text-sm"><span className="font-medium">{c.name}</span><span style={{ color: COLOR[c.state] }}>{LABEL[c.state]}</span></div>
            <div className="mt-2"><UptimeBars marks={c.marks} /></div>
            <div className="mt-1 flex justify-between text-[11.5px] text-[#98a2b3]"><span>90 days ago</span><span>{c.uptime} uptime</span><span>Today</span></div>
          </li>
        ))}
      </ul>
    </main>
  );
}`,
    swiftui: `import SwiftUI

struct ServiceStatus: Identifiable {
    enum State { case ok, degraded, outage, maintenance
        var color: Color { switch self { case .ok: .green; case .degraded: .orange; case .outage: .red; case .maintenance: .blue } }
    }
    let id = UUID(); let name: String; let uptime: String; let state: State; let badDays: [Int: State]
}

struct UptimeBars: View {
    let badDays: [Int: ServiceStatus.State]
    var days = 90
    var body: some View {
        HStack(spacing: 1) {
            ForEach(0..<days, id: \\.self) { i in
                RoundedRectangle(cornerRadius: 1.5).fill((badDays[i + 90 - days] ?? .ok).color)
            }
        }
        .frame(height: 16)
        .accessibilityLabel("\\(badDays.count) days with incidents")
    }
}

struct StatusView: View {
    let services: [ServiceStatus] = [
${ind(comps.map((c) => `.init(name: ${q(at(c, 0))}, uptime: ${q(at(c, 1))}, state: .${at(c, 2) || 'ok'}, badDays: [${at(c, 3) ? at(c, 3).split(',').map((m) => `${m.slice(0, -1)}: .${m.slice(-1) === 'd' ? 'outage' : m.slice(-1) === 'm' ? 'maintenance' : 'degraded'}`).join(', ') : ':'}]),`), 8)}
    ]

    var body: some View {
        List {
            Section {
                Label {
                    VStack(alignment: .leading) { Text(${q(headline)}).font(.headline); Text(${q(updated)}).font(.footnote).foregroundStyle(.secondary) }
                } icon: {
                    Image(systemName: ${q(overall === 'ok' ? 'checkmark.circle.fill' : 'exclamationmark.triangle.fill')}).foregroundStyle(${overall === 'ok' ? '.green' : '.orange'}).font(.title)
                }
            }
${
      updates.length
        ? `            Section("Updates") {
${updates.map((u) => `                VStack(alignment: .leading) { Text("${at(u, 0).replace(/^./, (c) => c.toUpperCase())} · ${at(u, 1)}").bold(); Text(${q(at(u, 2))}).foregroundStyle(.secondary) }`).join('\n')}
            }\n`
        : ''
    }            Section("Services · 90 days") {
                ForEach(services) { s in
                    VStack(alignment: .leading, spacing: 6) {
                        HStack { Circle().fill(s.state.color).frame(width: 8); Text(s.name); Spacer(); Text(s.uptime).foregroundStyle(.secondary) }
                        UptimeBars(badDays: s.badDays)
                    }
                }
            }
        }
        .navigationTitle(${q(`${name} Status`)})
        .refreshable { /* reload */ }
    }
}`,
    compose: `enum class SvcState { Ok, Degraded, Outage, Maintenance }
data class Service(val name: String, val uptime: String, val state: SvcState, val marks: String)

@Composable
fun SvcState.color() = when (this) { SvcState.Ok -> Color(0xFF1B873F); SvcState.Degraded -> Color(0xFF8A5100); SvcState.Outage -> MaterialTheme.colorScheme.error; SvcState.Maintenance -> Color(0xFF1849A9) }

@Composable
fun UptimeBars(marks: String, modifier: Modifier = Modifier) {
    val bad = marks.split(',').filter { it.isNotBlank() }.associate { it.dropLast(1).toInt() to it.last() }
    val ok = SvcState.Ok.color(); val warn = SvcState.Degraded.color(); val down = SvcState.Outage.color()
    Canvas(modifier.fillMaxWidth().height(18.dp).semantics { contentDescription = "\${bad.size} days with incidents in 90" }) {
        val w = (size.width - 89f) / 90f
        repeat(90) { i ->
            drawRoundRect(when (bad[i]) { 'd' -> down; 'w' -> warn; else -> ok }, topLeft = Offset(i * (w + 1f), 0f), size = Size(w, size.height), cornerRadius = CornerRadius(2f))
        }
    }
}

@Composable
fun StatusScreen() {
    val services = listOf(
${ind(comps.map((c) => `Service(${q(at(c, 0))}, ${q(at(c, 1))}, SvcState.${(at(c, 2) || 'ok').replace(/^./, (x) => x.toUpperCase())}, ${q(at(c, 3))}),`), 8)}
    )
    LazyColumn(contentPadding = PaddingValues(16.dp), verticalArrangement = Arrangement.spacedBy(3.dp)) {
        item {
            Card(shape = RoundedCornerShape(32.dp), colors = CardDefaults.cardColors(containerColor = Color(0xFFC4EED0)), modifier = Modifier.padding(bottom = 16.dp)) {
                Column(Modifier.padding(20.dp)) {
                    Text(${q(headline)}, style = MaterialTheme.typography.headlineMedium)
                    Text(${q(updated)}, style = MaterialTheme.typography.bodyMedium)
                }
            }
        }
        items(services) { s ->
            Surface(color = MaterialTheme.colorScheme.surfaceContainer, shape = RoundedCornerShape(12.dp)) {
                Column(Modifier.padding(16.dp)) {
                    Row { Text(s.name, Modifier.weight(1f), style = MaterialTheme.typography.bodyLarge); Text(s.uptime, color = s.state.color()) }
                    UptimeBars(s.marks, Modifier.padding(top = 8.dp))
                }
            }
        }
    }
}`,
  };
};

export const CODEGEN_B09: Record<string, Gen> = {
  'notification-center': notificationCenter,
  callout,
  'success-state': successState,
  'error-page': errorPage,
  'offline-state': offlineState,
  'undo-bar': undoBar,
  'upload-progress': uploadProgress,
  receipt,
  countdown,
  'status-page': statusPage,
};
