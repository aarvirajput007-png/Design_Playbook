/**
 * Code generation for batch 12 — India news & markets patterns. Five generators:
 * ticker-ribbon (scrolling index strip), stock-row (watchlist/portfolio rows), breaking-strip
 * (rotating breaking ticker), live-blog (timestamped timeline) and language-picker (script-aware
 * grid). Each returns React + Tailwind, SwiftUI and Jetpack Compose (Material 3) from the spec.
 */
import type { ComponentSpec } from '../types';
import { str } from './util';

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

/* ---------------- 1 · ticker-ribbon ---------------- */
const tickerRibbon: Gen = (s) => {
  const kind = str(s, 'kind', 'web-strip');
  const raw = or(recs(s, kind.endsWith('tv') ? 'stocks' : 'items'), [['NIFTY 50', '26,142.65', '+109.70', '+0.42%', 'up']]);
  const items = raw.map((r) => ({ name: g(r, 0), value: g(r, 1), change: g(r, 2), pct: g(r, 3), dir: g(r, 4, 'up') }));
  const status = str(s, 'status', 'LIVE::14:22 IST').split('::');
  const closed = kind === 'web-closed';

  const react = `const INDICES = ${JSON.stringify(items, null, 2)} as const;

/** Market ticker ribbon — green up / red down, ▲/▼, IST market-status chip. */
export function TickerRibbon() {
  return (
    <div className="flex h-11 items-center overflow-hidden border-y border-gray-200 bg-white">
      <div className="flex h-full shrink-0 items-center gap-1.5 border-r border-gray-200 px-3">
        <span className="h-1.5 w-1.5 rounded-full ${closed ? 'bg-gray-400' : 'bg-emerald-600'}" aria-hidden />
        <span className="text-[11px] font-bold tracking-wide ${closed ? 'text-gray-500' : 'text-emerald-700'}">${g(status, 0, 'LIVE')}</span>
        <span className="text-[10px] tabular-nums text-gray-500">${g(status, 1)}</span>
      </div>
      {/* Pause on hover/focus; respects prefers-reduced-motion (WCAG 2.2.2). */}
      <ul aria-label="Market indices" className="flex min-w-0 flex-1 animate-[ticker_30s_linear_infinite] items-center gap-5 px-3.5 [animation-play-state:running] hover:[animation-play-state:paused] motion-reduce:animate-none">
        {INDICES.map((it) => (
          <li key={it.name} className="flex shrink-0 items-baseline gap-1.5 text-[13px] font-semibold">
            <span className="text-gray-600">{it.name}</span>
            <span className="tabular-nums text-gray-900">{it.value}</span>
            <span aria-hidden className={it.dir === 'down' ? 'text-red-600' : 'text-emerald-600'}>{it.dir === 'down' ? '▼' : '▲'}</span>
            <span className={\`tabular-nums \${it.dir === 'down' ? 'text-red-600' : 'text-emerald-600'}\`}>
              {it.pct}<span className="sr-only">{it.dir === 'down' ? ' down' : ' up'}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
/* tailwind.config: keyframes ticker { from { transform: translateX(0) } to { transform: translateX(-50%) } } */`;

  const swiftui = `struct IndexQuote: Identifiable {
    let id = UUID(); let name: String; let value: String; let pct: String; let up: Bool
}

struct TickerRibbon: View {
    let quotes: [IndexQuote] = [
${items.map((it) => `        .init(name: ${q(it.name)}, value: ${q(it.value)}, pct: ${q(it.pct)}, up: ${it.dir !== 'down'})`).join(',\n')}
    ]

    var body: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 18) {
                Label(${q(g(status, 0, 'LIVE'))}, systemImage: "circle.fill")
                    .font(.caption2.weight(.bold))
                    .foregroundStyle(${closed ? '.secondary' : '.green'})
                ForEach(quotes) { quote in
                    HStack(spacing: 5) {
                        Text(quote.name).font(.footnote.weight(.semibold)).foregroundStyle(.secondary)
                        Text(quote.value).font(.footnote.weight(.semibold)).monospacedDigit()
                        Image(systemName: quote.up ? "arrowtriangle.up.fill" : "arrowtriangle.down.fill")
                            .font(.system(size: 8))
                            .foregroundStyle(quote.up ? .green : .red)
                        Text(quote.pct).font(.footnote.weight(.semibold)).monospacedDigit()
                            .foregroundStyle(quote.up ? .green : .red)
                    }
                    .accessibilityElement(children: .combine)
                    .accessibilityLabel("\\(quote.name) \\(quote.value), \\(quote.up ? "up" : "down") \\(quote.pct)")
                }
            }
            .padding(.horizontal, 16)
        }
        .frame(height: 44)
        .background(.bar) // Liquid Glass material under nav bars
    }
}`;

  const compose = `data class IndexQuote(val name: String, val value: String, val pct: String, val up: Boolean)

private val quotes = listOf(
${items.map((it) => `    IndexQuote(${q(it.name)}, ${q(it.value)}, ${q(it.pct)}, ${it.dir !== 'down'})`).join(',\n')}
)

@Composable
fun TickerRibbon(modifier: Modifier = Modifier) {
    val up = Color(0xFF146C2E); val down = Color(0xFFB3261E)
    LazyRow(
        modifier = modifier.fillMaxWidth().height(44.dp),
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        contentPadding = PaddingValues(horizontal = 16.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        item {
            AssistChip(onClick = {}, label = { Text(${q(g(status, 0, 'LIVE'))}, style = MaterialTheme.typography.labelMedium) })
        }
        items(quotes) { quote ->
            val tint = if (quote.up) up else down
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(4.dp),
                modifier = Modifier
                    .clip(RoundedCornerShape(8.dp))
                    .border(1.dp, MaterialTheme.colorScheme.outlineVariant, RoundedCornerShape(8.dp))
                    .padding(horizontal = 12.dp, vertical = 6.dp)
                    .semantics { contentDescription = "\${quote.name} \${quote.value}, \${if (quote.up) "up" else "down"} \${quote.pct}" },
            ) {
                Text(quote.name, style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                Text(quote.value, style = MaterialTheme.typography.labelLarge)
                Text(if (quote.up) "▲" else "▼", color = tint, fontSize = 8.sp)
                Text(quote.pct, style = MaterialTheme.typography.labelMedium, color = tint)
            }
        }
    }
}`;

  return { react, swiftui, compose };
};

/* ---------------- 2 · stock-row ---------------- */
const stockRow: Gen = (s) => {
  const raw = or(recs(s, 'rows'), [['RELIANCE', 'NSE', 'Reliance Industries', '2,984.60', '+34.10', '+1.16%', 'up']]);
  const rows = raw.map((r) => ({ symbol: g(r, 0), exchange: g(r, 1), name: g(r, 2), price: g(r, 3), change: g(r, 4), pct: g(r, 5), up: g(r, 6, 'up') !== 'down' }));
  const closed = str(s, 'kind').includes('closed');

  const react = `const ROWS = ${JSON.stringify(rows, null, 2)} as const;
const MARKET_CLOSED = ${closed};

/** Watchlist rows — LTP + day change, green up / red down, lakh/crore-grouped values. */
export function Watchlist() {
  return (
    <ul className="divide-y divide-gray-100 rounded-xl border border-gray-200 bg-white">
      {ROWS.map((row) => (
        <li key={row.symbol}>
          <button type="button" className="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-gray-50">
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="flex items-center gap-1.5">
                <span className="text-[13.5px] font-semibold text-gray-900">{row.symbol}</span>
                <span className="rounded border border-gray-200 px-1 text-[9.5px] font-bold tracking-wider text-gray-400">{row.exchange}</span>
              </span>
              <span className="truncate text-[11.5px] text-gray-500">{row.name}</span>
            </span>
            <span className={\`flex w-24 flex-col items-end \${MARKET_CLOSED ? 'opacity-60' : ''}\`}>
              <span className="text-[13.5px] font-semibold tabular-nums text-gray-900">{row.price}</span>
              <span className={\`text-[11.5px] font-semibold tabular-nums \${MARKET_CLOSED ? 'text-gray-500' : row.up ? 'text-emerald-600' : 'text-red-600'}\`}>
                {row.change} ({row.pct})
              </span>
            </span>
          </button>
        </li>
      ))}
      {MARKET_CLOSED && (
        <li className="px-4 py-2 text-center text-[11px] text-gray-400">${str(s, 'asof', 'As of 3:30 PM IST · market closed')}</li>
      )}
    </ul>
  );
}`;

  const swiftui = `struct Holding: Identifiable {
    let id = UUID(); let symbol: String; let name: String; let price: String; let pct: String; let up: Bool
}

struct WatchlistView: View {
    let marketClosed = ${closed}
    let rows: [Holding] = [
${rows.map((r) => `        .init(symbol: ${q(r.symbol)}, name: ${q(r.name)}, price: ${q(r.price)}, pct: ${q(r.pct)}, up: ${r.up})`).join(',\n')}
    ]

    var body: some View {
        List(rows) { row in
            HStack(spacing: 10) {
                VStack(alignment: .leading, spacing: 2) {
                    Text(row.symbol).font(.body.weight(.semibold))
                    Text(row.name).font(.caption).foregroundStyle(.secondary).lineLimit(1)
                }
                Spacer()
                VStack(alignment: .trailing, spacing: 3) {
                    Text(row.price).font(.body.weight(.semibold)).monospacedDigit()
                    Text(row.pct)
                        .font(.caption.weight(.semibold)).monospacedDigit()
                        .foregroundStyle(.white)
                        .padding(.horizontal, 7).padding(.vertical, 2)
                        .background(marketClosed ? Color(.systemGray3) : row.up ? .green : .red, in: RoundedRectangle(cornerRadius: 6))
                }
            }
            .accessibilityElement(children: .combine)
            .accessibilityLabel("\\(row.symbol), \\(row.price), \\(row.up ? "up" : "down") \\(row.pct)")
        }
        .listStyle(.insetGrouped)
        .safeAreaInset(edge: .bottom) {
            if marketClosed {
                Label(${q(str(s, 'asof', 'As of 3:30 PM IST · market closed'))}, systemImage: "clock")
                    .font(.caption).foregroundStyle(.secondary)
            }
        }
    }
}`;

  const compose = `data class Holding(val symbol: String, val name: String, val price: String, val pct: String, val up: Boolean)

private val rows = listOf(
${rows.map((r) => `    Holding(${q(r.symbol)}, ${q(r.name)}, ${q(r.price)}, ${q(r.pct)}, ${r.up})`).join(',\n')}
)

@Composable
fun Watchlist(marketClosed: Boolean = ${closed}, modifier: Modifier = Modifier) {
    val up = Color(0xFF146C2E); val down = Color(0xFFB3261E)
    LazyColumn(modifier = modifier.fillMaxWidth()) {
        items(rows, key = { it.symbol }) { row ->
            ListItem(
                headlineContent = { Text(row.symbol, style = MaterialTheme.typography.titleSmall) },
                supportingContent = { Text(row.name, maxLines = 1, overflow = TextOverflow.Ellipsis) },
                trailingContent = {
                    Column(horizontalAlignment = Alignment.End) {
                        Text(row.price, style = MaterialTheme.typography.titleSmall)
                        val tint = if (marketClosed) MaterialTheme.colorScheme.onSurfaceVariant else if (row.up) up else down
                        Surface(shape = RoundedCornerShape(14.dp), color = tint.copy(alpha = 0.1f)) {
                            Text(
                                row.pct,
                                color = tint,
                                style = MaterialTheme.typography.labelMedium,
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp),
                            )
                        }
                    }
                },
            )
            HorizontalDivider(color = MaterialTheme.colorScheme.surfaceContainerHigh)
        }
        if (marketClosed) {
            item {
                Text(
                    ${q(str(s, 'asof', 'As of 3:30 PM IST · market closed'))},
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.fillMaxWidth().padding(12.dp),
                    textAlign = TextAlign.Center,
                )
            }
        }
    }
}`;

  return { react, swiftui, compose };
};

/* ---------------- 3 · breaking-strip ---------------- */
const breakingStrip: Gen = (s) => {
  const headline = str(s, 'headline', 'Cabinet clears new metro corridor for Pune; work to begin next year');
  const chips = recs(s, 'chips').map((r) => ({ label: g(r, 0), live: g(r, 1) !== 'ended', meta: g(r, 2) }));
  const hasChips = chips.length > 0;

  const react = hasChips
    ? `const EVENTS = ${JSON.stringify(chips, null, 2)} as const;

/** Live-event chip strip — red is reserved for live; ended events go neutral. */
export function LiveEventStrip() {
  return (
    <nav aria-label="Live events" className="flex items-center gap-2 overflow-x-auto border-y border-gray-200 bg-white px-4 py-2.5">
      <span className="shrink-0 text-[11px] font-bold tracking-widest text-gray-400">LIVE NOW</span>
      {EVENTS.map((ev) => (
        <a
          key={ev.label}
          href="#"
          className={\`flex h-[30px] shrink-0 items-center gap-1.5 rounded-full border px-3 text-[12.5px] font-semibold \${
            ev.live ? 'border-red-200 bg-red-50 text-red-800' : 'border-gray-200 bg-gray-50 text-gray-500'
          }\`}
        >
          {ev.live && <span aria-hidden className="h-[5px] w-[5px] animate-pulse rounded-full bg-red-600 motion-reduce:animate-none" />}
          <span>{ev.label}</span>
          {ev.meta && <span className="tabular-nums opacity-80">{ev.meta}</span>}
          {ev.live && <span className="sr-only">live</span>}
        </a>
      ))}
    </nav>
  );
}`
    : `import { useEffect, useState } from 'react';
import { Pause, Play } from 'lucide-react';

const HEADLINES = [
  ${q(headline)},
  'Monsoon live: IMD issues orange alert for Mumbai, schools shut in 3 districts',
  'Nifty ends above 26,100 as IT stocks rally; Sensex adds 412 points',
];

/** Breaking ticker — rotates every 6s, pausable (WCAG 2.2.2), announced politely. */
export function BreakingTicker() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % HEADLINES.length), 6000);
    return () => clearInterval(id);
  }, [paused]);
  return (
    <div className="flex h-11 items-center overflow-hidden bg-gradient-to-r from-[#e02a2f] to-[#b7181d] text-white">
      <span className="flex h-full shrink-0 items-center gap-1.5 bg-black/20 px-3 text-[11.5px] font-extrabold tracking-widest">
        <span aria-hidden className="h-[7px] w-[7px] rounded-full bg-white" />
        BREAKING
      </span>
      <a href="#" aria-live="polite" className="min-w-0 flex-1 truncate px-3.5 text-[13.5px] font-semibold">
        {HEADLINES[index]}
      </a>
      <span className="shrink-0 px-2 text-[11px] tabular-nums text-white/75">{index + 1}/{HEADLINES.length}</span>
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? 'Resume headline rotation' : 'Pause headline rotation'}
        className="flex h-full w-10 shrink-0 items-center justify-center hover:bg-black/15"
      >
        {paused ? <Play size={13} /> : <Pause size={13} />}
      </button>
    </div>
  );
}`;

  const swiftui = `struct BreakingTicker: View {
    let headlines = [
        ${q(headline)},
        "Monsoon live: IMD issues orange alert for Mumbai, schools shut in 3 districts",
    ]
    @State private var index = 0
    private let rotation = Timer.publish(every: 6, on: .main, in: .common).autoconnect()

    var body: some View {
        HStack(spacing: 0) {
            HStack(spacing: 5) {
                Circle().fill(.white).frame(width: 7, height: 7)
                Text("BREAKING").font(.caption2.weight(.heavy)).kerning(1.2)
            }
            .padding(.horizontal, 12).frame(maxHeight: .infinity)
            .background(.black.opacity(0.22))

            Text(headlines[index])
                .font(.footnote.weight(.semibold))
                .lineLimit(1)
                .padding(.horizontal, 14)
                .frame(maxWidth: .infinity, alignment: .leading)
                .transition(.push(from: .bottom))
                .id(index)

            Image(systemName: "chevron.right").font(.caption.weight(.bold)).padding(.trailing, 12)
        }
        .foregroundStyle(.white)
        .frame(height: 44)
        .background(LinearGradient(colors: [Color(red: 0.88, green: 0.16, blue: 0.18), Color(red: 0.72, green: 0.09, blue: 0.11)], startPoint: .leading, endPoint: .trailing))
        .onReceive(rotation) { _ in
            guard !UIAccessibility.isReduceMotionEnabled else { index = (index + 1) % headlines.count; return }
            withAnimation(.snappy) { index = (index + 1) % headlines.count }
        }
        .accessibilityElement(children: .combine)
        .accessibilityLabel("Breaking: \\(headlines[index])")
    }
}`;

  const compose = `@Composable
fun BreakingTicker(modifier: Modifier = Modifier) {
    val headlines = listOf(
        ${q(headline)},
        "Monsoon live: IMD issues orange alert for Mumbai, schools shut in 3 districts",
    )
    var index by remember { mutableIntStateOf(0) }
    LaunchedEffect(Unit) {
        while (true) { delay(6_000); index = (index + 1) % headlines.size }
    }
    Row(
        modifier = modifier
            .fillMaxWidth()
            .height(44.dp)
            .clip(RoundedCornerShape(12.dp))
            .background(Brush.horizontalGradient(listOf(Color(0xFFE02A2F), Color(0xFFB7181D)))),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Row(
            modifier = Modifier.fillMaxHeight().background(Color.Black.copy(alpha = 0.2f)).padding(horizontal = 10.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(5.dp),
        ) {
            Box(Modifier.size(6.dp).clip(CircleShape).background(Color.White))
            Text("BREAKING", color = Color.White, style = MaterialTheme.typography.labelSmall, letterSpacing = 1.2.sp)
        }
        Crossfade(targetState = index, label = "headline") { i ->
            Text(
                headlines[i],
                color = Color.White,
                style = MaterialTheme.typography.bodyMedium,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
                modifier = Modifier.weight(1f).padding(horizontal = 12.dp),
            )
        }
        Icon(Icons.AutoMirrored.Filled.KeyboardArrowRight, contentDescription = "Open story", tint = Color.White, modifier = Modifier.padding(end = 8.dp))
    }
}`;

  return { react, swiftui, compose };
};

/* ---------------- 4 · live-blog ---------------- */
const liveBlog: Gen = (s) => {
  const raw = or(recs(s, 'entries'), [['14:36', 'key', 'IMD upgrades Mumbai to an orange alert through Thursday']]);
  const entries = raw.map((r) => ({ time: g(r, 0), tag: g(r, 1), text: g(r, 2) }));
  const title = str(s, 'title', 'Live updates');
  const fresh = str(s, 'fresh', '3 new updates');

  const react = `import { useState } from 'react';

const ENTRIES = ${JSON.stringify(entries, null, 2)} as const;

/** Live blog timeline — HH:MM IST rail, pinned key events, polite auto-refresh. */
export function LiveBlog() {
  const [pendingCount, setPendingCount] = useState(3);
  return (
    <section aria-label=${q(title)} className="rounded-xl border border-gray-200 bg-white p-4">
      <header className="mb-3 flex items-center gap-2">
        <span className="flex items-center gap-1 rounded bg-[#e02a2f] px-2 py-0.5 text-[10px] font-extrabold tracking-widest text-white">
          <span aria-hidden className="h-1.5 w-1.5 animate-pulse rounded-full bg-white motion-reduce:animate-none" />
          LIVE
        </span>
        <h2 className="min-w-0 flex-1 truncate text-[15px] font-bold tracking-tight text-gray-900">${title}</h2>
        {pendingCount > 0 && (
          <button
            type="button"
            onClick={() => setPendingCount(0)}
            className="shrink-0 rounded-full bg-indigo-50 px-2.5 py-1 text-[11.5px] font-semibold text-indigo-700"
          >
            ↑ {pendingCount} new updates
          </button>
        )}
      </header>
      <ol className="relative" aria-live="polite">
        {ENTRIES.map((entry, i) => (
          <li key={entry.time + i} className="flex gap-2.5">
            <time className="w-11 shrink-0 pt-0.5 text-[11px] font-semibold tabular-nums text-gray-500">{entry.time}</time>
            <span className="flex w-2.5 shrink-0 flex-col items-center pt-1">
              <span className={\`h-2 w-2 rounded-full border-2 \${entry.tag === 'key' ? 'border-[#e02a2f] bg-[#e02a2f]' : 'border-gray-400 bg-white'}\`} />
              {i < ENTRIES.length - 1 && <span className="w-0.5 flex-1 rounded bg-gray-200" />}
            </span>
            {entry.tag === 'key' ? (
              <p className="mb-3.5 flex-1 rounded-lg border border-red-100 bg-red-50/60 px-3 py-2 text-[13.5px] font-semibold leading-relaxed text-gray-900">
                <span className="mb-0.5 block text-[10px] font-extrabold tracking-widest text-[#e02a2f]">KEY EVENT</span>
                {entry.text}
              </p>
            ) : (
              <p className="mb-3.5 flex-1 text-[13px] leading-relaxed text-gray-800">{entry.text}</p>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}`;

  const swiftui = `struct BlogEntry: Identifiable {
    let id = UUID(); let time: String; let isKey: Bool; let text: String
}

struct LiveBlogView: View {
    let entries: [BlogEntry] = [
${entries.map((e) => `        .init(time: ${q(e.time)}, isKey: ${e.tag === 'key'}, text: ${q(e.text)})`).join(',\n')}
    ]
    @State private var pending = 3

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                HStack(spacing: 8) {
                    Label("LIVE", systemImage: "dot.radiowaves.left.and.right")
                        .font(.caption2.weight(.heavy))
                        .padding(.horizontal, 8).padding(.vertical, 3)
                        .background(.red, in: Capsule())
                        .foregroundStyle(.white)
                    Text(${q(title)}).font(.headline).lineLimit(2)
                }
                ForEach(entries) { entry in
                    HStack(alignment: .top, spacing: 10) {
                        Text(entry.time).font(.caption.weight(.semibold)).monospacedDigit()
                            .foregroundStyle(entry.isKey ? .red : .secondary)
                            .frame(width: 44, alignment: .leading)
                        VStack(alignment: .leading, spacing: 4) {
                            if entry.isKey {
                                Label("Key event", systemImage: "pin.fill").font(.caption2.weight(.bold)).foregroundStyle(.red)
                            }
                            Text(entry.text).font(.subheadline).fixedSize(horizontal: false, vertical: true)
                        }
                        .padding(entry.isKey ? 10 : 0)
                        .background(entry.isKey ? Color.red.opacity(0.06) : .clear, in: RoundedRectangle(cornerRadius: 10))
                    }
                }
            }
            .padding(16)
        }
        .safeAreaInset(edge: .top) {
            if pending > 0 {
                Button("\\(pending) new updates") { pending = 0 }
                    .font(.caption.weight(.semibold))
                    .buttonStyle(.bordered)
                    .background(.ultraThinMaterial, in: Capsule()) // Liquid Glass refresh pill
            }
        }
    }
}`;

  const compose = `data class BlogEntry(val time: String, val isKey: Boolean, val text: String)

private val entries = listOf(
${entries.map((e) => `    BlogEntry(${q(e.time)}, ${e.tag === 'key'}, ${q(e.text)})`).join(',\n')}
)

@Composable
fun LiveBlog(modifier: Modifier = Modifier) {
    var pending by remember { mutableIntStateOf(3) }
    LazyColumn(modifier = modifier.fillMaxWidth(), contentPadding = PaddingValues(16.dp)) {
        item {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Surface(color = Color(0xFFE02A2F), shape = RoundedCornerShape(5.dp)) {
                    Text("LIVE", color = Color.White, style = MaterialTheme.typography.labelSmall, modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp))
                }
                Text(${q(title)}, style = MaterialTheme.typography.titleMedium, modifier = Modifier.weight(1f))
                if (pending > 0) {
                    AssistChip(onClick = { pending = 0 }, label = { Text(${q('↑ ' + fresh)}) })
                }
            }
            Spacer(Modifier.height(12.dp))
        }
        itemsIndexed(entries) { i, entry ->
            Row(modifier = Modifier.height(IntrinsicSize.Min)) {
                Text(
                    entry.time,
                    style = MaterialTheme.typography.labelSmall,
                    color = if (entry.isKey) Color(0xFFE02A2F) else MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.width(46.dp),
                )
                Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = Modifier.width(12.dp).fillMaxHeight()) {
                    Box(Modifier.size(8.dp).clip(CircleShape).background(if (entry.isKey) Color(0xFFE02A2F) else MaterialTheme.colorScheme.outline))
                    if (i < entries.lastIndex) Box(Modifier.width(2.dp).weight(1f).background(MaterialTheme.colorScheme.surfaceContainerHigh))
                }
                Spacer(Modifier.width(8.dp))
                if (entry.isKey) {
                    Surface(color = MaterialTheme.colorScheme.errorContainer, shape = RoundedCornerShape(10.dp), modifier = Modifier.padding(bottom = 14.dp)) {
                        Column(Modifier.padding(10.dp), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                            Text("KEY EVENT", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onErrorContainer)
                            Text(entry.text, style = MaterialTheme.typography.bodyMedium)
                        }
                    }
                } else {
                    Text(entry.text, style = MaterialTheme.typography.bodyMedium, modifier = Modifier.padding(bottom = 14.dp))
                }
            }
        }
    }
}`;

  return { react, swiftui, compose };
};

/* ---------------- 5 · language-picker ---------------- */
/** BCP 47 tags for the 12 app languages, keyed by Latin name. */
const LANG_TAG: Record<string, string> = { English: 'en', Hindi: 'hi', Bengali: 'bn', Marathi: 'mr', Gujarati: 'gu', Kannada: 'kn', Tamil: 'ta', Malayalam: 'ml', Telugu: 'te', Punjabi: 'pa', Assamese: 'as', Odia: 'or' };

const languagePicker: Gen = (s) => {
  const source = recs(s, 'langs').length ? recs(s, 'langs') : recs(s, 'chips');
  const raw = or(source, [['English', 'English', 'latin'], ['हिंदी', 'Hindi', 'deva']]);
  const langs = raw.map((r) => ({ native: g(r, 0), name: g(r, 1), tag: LANG_TAG[g(r, 1)] ?? 'en' }));
  const selected = str(s, 'selected', langs[0].name);

  const react = `import { useState } from 'react';

const LANGUAGES = ${JSON.stringify(langs, null, 2)} as const;

/** Script-aware language grid: native labels carry lang tags so screen readers and
 *  font fallback pick the right script — never a Latin font's tofu. */
export function LanguagePicker({ onDone }: { onDone: (lang: string) => void }) {
  const [selected, setSelected] = useState(${q(selected)});
  return (
    <div className="flex w-full max-w-md flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-[22px] font-bold tracking-tight text-gray-900">Choose your language</h1>
        <p lang="hi" className="text-sm leading-[1.6] text-gray-500">अपनी भाषा चुनें</p>
      </header>
      <div role="radiogroup" aria-label="App language" className="grid grid-cols-3 gap-2">
        {LANGUAGES.map((l) => {
          const on = l.name === selected;
          return (
            <button
              key={l.tag + l.name}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setSelected(l.name)}
              className={\`flex min-h-[62px] flex-col items-center justify-center gap-0.5 rounded-lg border p-2 \${
                on ? 'border-[#e02a2f] bg-red-50/50 ring-1 ring-[#e02a2f]' : 'border-gray-200 bg-white hover:border-gray-300'
              }\`}
            >
              <span lang={l.tag} className="text-base font-semibold leading-[1.6] text-gray-900">{l.native}</span>
              <span className="text-[10.5px] text-gray-500">{l.name}</span>
            </button>
          );
        })}
      </div>
      <p className="text-center text-[11.5px] text-gray-500">You can change this anytime in Settings</p>
      <button type="button" onClick={() => onDone(selected)} className="h-11 rounded-lg bg-[#e02a2f] text-[15px] font-semibold text-white hover:bg-[#c71f24]">
        Continue
      </button>
      <button type="button" onClick={() => onDone('English')} className="text-[13px] font-medium text-gray-500">Skip for now</button>
    </div>
  );
}`;

  const swiftui = `struct AppLanguage: Identifiable {
    let id: String; let native: String; let name: String
}

struct LanguagePicker: View {
    let languages: [AppLanguage] = [
${langs.map((l) => `        .init(id: ${q(l.tag)}, native: ${q(l.native)}, name: ${q(l.name)})`).join(',\n')}
    ]
    @State private var selected = ${q(selected)}
    private let columns = Array(repeating: GridItem(.flexible(), spacing: 8), count: 3)

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            Text("Choose your language").font(.title2.bold())
            LazyVGrid(columns: columns, spacing: 8) {
                ForEach(languages) { lang in
                    let on = lang.name == selected
                    Button { selected = lang.name } label: {
                        VStack(spacing: 2) {
                            Text(lang.native).font(.callout.weight(.semibold)) // SF falls back per script
                            Text(lang.name).font(.caption2).foregroundStyle(.secondary)
                        }
                        .frame(maxWidth: .infinity, minHeight: 62)
                        .background(on ? Color.accentColor.opacity(0.1) : Color(.systemBackground), in: RoundedRectangle(cornerRadius: 12))
                        .overlay(RoundedRectangle(cornerRadius: 12).stroke(on ? Color.accentColor : Color(.separator), lineWidth: on ? 1.5 : 1))
                    }
                    .buttonStyle(.plain)
                    .accessibilityAddTraits(on ? .isSelected : [])
                }
            }
            Text("You can change this anytime in Settings").font(.caption).foregroundStyle(.secondary).frame(maxWidth: .infinity)
            Button("Continue") {}
                .font(.body.weight(.semibold))
                .frame(maxWidth: .infinity, minHeight: 50)
                .background(.blue.opacity(0.88), in: Capsule())
                .foregroundStyle(.white)
            Button("Skip for now") {}.font(.footnote).frame(maxWidth: .infinity)
        }
        .padding(20)
        .background(Color(.systemGroupedBackground))
    }
}`;

  const compose = `data class AppLanguage(val tag: String, val native: String, val name: String)

private val languages = listOf(
${langs.map((l) => `    AppLanguage(${q(l.tag)}, ${q(l.native)}, ${q(l.name)})`).join(',\n')}
)

@Composable
fun LanguagePicker(onDone: (String) -> Unit, modifier: Modifier = Modifier) {
    var selected by remember { mutableStateOf(${q(selected)}) }
    Column(modifier = modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        Text("Choose your language", style = MaterialTheme.typography.headlineSmall)
        LazyVerticalGrid(columns = GridCells.Fixed(3), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            items(languages, key = { it.tag + it.name }) { lang ->
                val on = lang.name == selected
                // M3 Expressive: selected tile morphs 12dp → 24dp into secondary container
                val shape by animateDpAsState(if (on) 24.dp else 12.dp, label = "shape")
                Surface(
                    onClick = { selected = lang.name },
                    shape = RoundedCornerShape(shape),
                    color = if (on) MaterialTheme.colorScheme.secondaryContainer else MaterialTheme.colorScheme.surfaceContainerLow,
                    modifier = Modifier.heightIn(min = 62.dp).semantics { this.selected = on },
                ) {
                    Column(Modifier.padding(8.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.Center) {
                        Text(lang.native, style = MaterialTheme.typography.titleSmall, lineHeight = 26.sp) // +20% for Indic scripts
                        Text(lang.name, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
            }
        }
        Text("You can change this anytime in Settings", style = MaterialTheme.typography.bodySmall, modifier = Modifier.fillMaxWidth(), textAlign = TextAlign.Center)
        Button(onClick = { onDone(selected) }, modifier = Modifier.fillMaxWidth().height(48.dp)) { Text("Continue") }
        TextButton(onClick = { onDone("English") }, modifier = Modifier.fillMaxWidth()) { Text("Skip for now") }
    }
}`;

  return { react, swiftui, compose };
};

export const CODEGEN_B12: Record<string, Gen> = {
  'ticker-ribbon': tickerRibbon,
  'stock-row': stockRow,
  'breaking-strip': breakingStrip,
  'live-blog': liveBlog,
  'language-picker': languagePicker,
};
