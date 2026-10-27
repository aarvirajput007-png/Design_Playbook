/**
 * Code templates for batch 06 (data views; renderers in b06.tsx). Each generator returns
 * idiomatic React + Tailwind (inline SVG charts), SwiftUI (Swift Charts where native) and
 * Jetpack Compose Material 3 (Canvas charts) built from the spec.
 */
import type { ComponentSpec } from '../types';
import { bool, num, str } from './util';

type Lang = 'react' | 'swiftui' | 'compose';
type Gen = (s: ComponentSpec) => Record<Lang, string>;

const q = (s: string) => JSON.stringify(s);
const pipes = (s: ComponentSpec, k: string) => (str(s, k) ? str(s, k).split('|').map((x) => x.trim()) : []);
const parts = (s: string) => s.split('::').map((x) => x.trim());
const series = (raw: string) =>
  raw
    .split(/[\s,]+/)
    .filter(Boolean)
    .map(Number)
    .filter((n) => !Number.isNaN(n));
const nums = (s: ComponentSpec, k: string) => series(str(s, k));
const arr = (xs: number[]) => xs.join(', ');
const hexOk = (hex: string) => /^#[0-9a-f]{6}$/i.test(hex);
function swiftColor(hex: string, fallback = '.accentColor'): string {
  if (!hexOk(hex)) return fallback;
  const h = hex.slice(1);
  const [r, g, b] = [0, 2, 4].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(3));
  return `Color(red: ${r}, green: ${g}, blue: ${b})`;
}
function kColor(hex: string, fallback = 'MaterialTheme.colorScheme.primary'): string {
  return hexOk(hex) ? `Color(0xFF${hex.slice(1).toUpperCase()})` : fallback;
}
const tw = (hex: string, fallback: string) => (hexOk(hex) ? `[${hex}]` : fallback);
const isDark = (s: ComponentSpec) => ['dark', 'glassdark'].includes(str(s, 'mode'));
const isGlass = (s: ComponentSpec) => ['glass', 'glassdark'].includes(str(s, 'mode'));
/** Tailwind surface classes per mode. */
const surface = (s: ComponentSpec) =>
  str(s, 'mode') === 'glassdark'
    ? 'rounded-2xl border border-white/10 bg-[#161820]/55 text-white backdrop-blur-xl'
    : str(s, 'mode') === 'glass'
      ? 'rounded-3xl border border-white/70 bg-white/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] backdrop-blur-xl backdrop-saturate-150'
      : str(s, 'mode') === 'dark'
        ? 'rounded-2xl border border-white/10 bg-[#12151c] text-white'
        : 'rounded-xl border border-[#eaecf0] bg-white shadow-sm';
const swiftBg = (s: ComponentSpec) => (isGlass(s) ? '.glassEffect(.regular, in: .rect(cornerRadius: 22))' : '.background(Color(.secondarySystemGroupedBackground), in: .rect(cornerRadius: 12))');
const kSurface = (s: ComponentSpec) => (isDark(s) ? 'Color(0xFF211F26)' : 'MaterialTheme.colorScheme.surfaceContainer');

/** Shared React sparkline (defined inline in every snippet that needs it). */
const REACT_SPARK = `function Sparkline({ data, color, width = 120, height = 40 }: { data: number[]; color: string; width?: number; height?: number }) {
  const min = Math.min(...data), max = Math.max(...data), span = max - min || 1;
  const pts = data.map((v, i) => [(i / (data.length - 1)) * width, height - 2 - ((v - min) / span) * (height - 4)]);
  const d = pts.map(([x, y], i) => \`\${i ? 'L' : 'M'}\${x.toFixed(1)},\${y.toFixed(1)}\`).join(' ');
  return (
    <svg width={width} height={height} viewBox={\`0 0 \${width} \${height}\`} aria-hidden>
      <path d={\`\${d} L\${width},\${height} L0,\${height} Z\`} fill={color} fillOpacity={0.12} />
      <path d={d} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}`;

/** Shared Compose sparkline. */
const K_SPARK = `@Composable
fun Sparkline(data: List<Float>, color: Color, modifier: Modifier = Modifier, fill: Boolean = true) {
    Canvas(modifier) {
        if (data.size < 2) return@Canvas
        val min = data.min(); val span = (data.max() - min).takeIf { it > 0f } ?: 1f
        val step = size.width / (data.size - 1)
        val line = Path().apply {
            data.forEachIndexed { i, v ->
                val x = i * step; val y = size.height - (v - min) / span * size.height
                if (i == 0) moveTo(x, y) else lineTo(x, y)
            }
        }
        if (fill) {
            val area = Path().apply { addPath(line); lineTo(size.width, size.height); lineTo(0f, size.height); close() }
            drawPath(area, Brush.verticalGradient(listOf(color.copy(alpha = 0.25f), Color.Transparent)))
        }
        drawPath(line, color, style = Stroke(width = 2.5.dp.toPx(), cap = StrokeCap.Round, join = StrokeJoin.Round))
    }
}`;

const K_IMPORTS = `import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.*
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp`;

/* ------------------------------------------------------------------ */
/* 1. KPI card                                                         */
/* ------------------------------------------------------------------ */

const kpiCard: Gen = (s) => {
  const tiles = pipes(s, 'tiles').map(parts);
  const label = str(s, 'label') || tiles[0]?.[0] || 'Revenue';
  const value = str(s, 'value') || tiles[0]?.[1] || '$0';
  const delta = str(s, 'delta') || tiles[0]?.[2] || '0%';
  const up = (str(s, 'dir') || tiles[0]?.[3] || 'up') !== 'down';
  const good = str(s, 'good') ? str(s, 'good') !== 'bad' : tiles[0]?.[4] ? tiles[0][4] !== 'bad' : up;
  const compare = str(s, 'compare');
  const data = nums(s, 'data').length ? nums(s, 'data') : series(tiles[0]?.[5] ?? '1 2 3');
  const accent = str(s, 'accent') || (good ? '#079455' : '#d92d20');
  return {
    react: `import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

${REACT_SPARK}

export function KpiCard() {
  const data = [${arr(data)}];
  return (
    <section aria-label=${q(label)} className="w-[360px] p-5 ${surface(s)}">
      <h3 className="text-[13px] font-medium ${isDark(s) ? 'text-white/60' : 'text-[#667085]'}">${label}</h3>
      <div className="mt-2 flex items-center gap-2.5">
        <p className="text-3xl font-semibold tabular-nums tracking-tight">${value}</p>
        <span
          className="inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-semibold ${good ? 'bg-[#079455]/10 text-[#079455]' : 'bg-[#d92d20]/10 text-[#d92d20]'}"
          aria-label=${q(`${up ? 'Up' : 'Down'} ${delta}`)}
        >
          ${up ? '<ArrowUpRight size={13} aria-hidden />' : '<ArrowDownRight size={13} aria-hidden />'}${delta}
        </span>
      </div>
      ${compare ? `<p className="mt-0.5 text-[13px] ${isDark(s) ? 'text-white/60' : 'text-[#667085]'}">${compare}</p>` : ''}
      <div className="mt-4">
        <Sparkline data={data} color="${accent}" width={312} height={72} />
      </div>
    </section>
  );
}`,
    swiftui: `import SwiftUI
import Charts

struct KPICard: View {
    let data: [Double] = [${arr(data)}]

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            Text(${q(label)})
                .font(.subheadline.weight(.semibold))
                .foregroundStyle(.secondary)
            HStack(alignment: .firstTextBaseline, spacing: 8) {
                Text(${q(value)})
                    .font(.system(.largeTitle, design: .rounded).weight(.bold))
                    .monospacedDigit()
                Label(${q(delta)}, systemImage: ${q(up ? 'arrow.up.right' : 'arrow.down.right')})
                    .font(.footnote.weight(.semibold))
                    .foregroundStyle(${good ? '.green' : '.red'})
            }
            ${compare ? `Text(${q(compare)}).font(.footnote).foregroundStyle(.secondary)` : ''}
            Chart(Array(data.enumerated()), id: \\.offset) { point in
                AreaMark(x: .value("Day", point.offset), y: .value("Value", point.element))
                    .foregroundStyle(.linearGradient(colors: [${swiftColor(accent)}.opacity(0.25), .clear], startPoint: .top, endPoint: .bottom))
                LineMark(x: .value("Day", point.offset), y: .value("Value", point.element))
                    .foregroundStyle(${swiftColor(accent)})
                    .interpolationMethod(.catmullRom)
            }
            .chartXAxis(.hidden)
            .chartYAxis(.hidden)
            .chartYScale(domain: .automatic(includesZero: false))
            .frame(height: 64)
        }
        .padding(16)
        ${swiftBg(s)}
        .accessibilityElement(children: .combine)
    }
}`,
    compose: `${K_IMPORTS}

${K_SPARK}

@Composable
fun KpiCard() {
    val data = listOf(${data.map((n) => `${n}f`).join(', ')})
    Card(
        shape = RoundedCornerShape(${str(s, 'kind') === 'm3-expressive' ? 28 : 24}.dp),
        colors = CardDefaults.cardColors(containerColor = ${kSurface(s)}),
    ) {
        Column(Modifier.padding(20.dp)) {
            Text(${q(label)}, style = MaterialTheme.typography.titleSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Text(${q(value)}, style = MaterialTheme.typography.displaySmall)
                AssistChip(
                    onClick = {},
                    label = { Text(${q(`${up ? '↑' : '↓'} ${delta}`)}) },
                    colors = AssistChipDefaults.assistChipColors(labelColor = ${good ? 'Color(0xFF146C2E)' : 'MaterialTheme.colorScheme.error'}),
                )
            }
            ${compare ? `Text(${q(compare)}, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)` : ''}
            Sparkline(data, ${kColor(str(s, 'accent'))}, Modifier.fillMaxWidth().height(72.dp).padding(top = 16.dp))
        }
    }
}`,
  };
};

/* ------------------------------------------------------------------ */
/* 2. Line chart                                                       */
/* ------------------------------------------------------------------ */

const lineChart: Gen = (s) => {
  const title = str(s, 'title', 'Revenue');
  const value = str(s, 'value');
  const delta = str(s, 'delta');
  const data = nums(s, 'data');
  const data2 = nums(s, 'data2');
  const ranges = pipes(s, 'ranges');
  const sel = num(s, 'selected', 0);
  const up = str(s, 'dir', 'up') !== 'down';
  const color = str(s, 'color') || str(s, 'accent') || (up ? '#079455' : '#d92d20');
  const prefix = str(s, 'prefix');
  const hover = num(s, 'hover', -1);
  return {
    react: `import { useMemo, useState } from 'react';

const DATA = [${arr(data)}];
${data2.length ? `const PREV = [${arr(data2)}];` : ''}
const RANGES = [${ranges.map(q).join(', ')}];

export function LineChart({ width = 400, height = 180 }: { width?: number; height?: number }) {
  const [range, setRange] = useState(RANGES[${sel}] ?? '');
  const [hover, setHover] = useState<number | null>(${hover >= 0 ? hover : 'null'});
  const all = [...DATA${data2.length ? ', ...PREV' : ''}];
  const min = Math.min(...all), max = Math.max(...all), span = max - min || 1;
  const x = (i: number) => (i / (DATA.length - 1)) * width;
  const y = (v: number) => height - 8 - ((v - min) / span) * (height - 16);
  const path = (vals: number[]) => vals.map((v, i) => \`\${i ? 'L' : 'M'}\${x(i)},\${y(v)}\`).join(' ');
  const line = useMemo(() => path(DATA), [width, height]);

  return (
    <figure className="w-full p-5 ${surface(s)}">
      <figcaption className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[13px] font-medium opacity-60">${title}</p>
          <p className="text-[28px] font-bold tabular-nums tracking-tight">${value}${delta ? ` <span className="ml-1 align-middle text-sm font-semibold ${up ? 'text-[#079455]' : 'text-[#d92d20]'}">${delta}</span>` : ''}</p>
        </div>
        <div role="tablist" aria-label="Range" className="flex rounded-lg bg-black/5 p-0.5">
          {RANGES.map((r) => (
            <button key={r} role="tab" aria-selected={r === range} onClick={() => setRange(r)}
              className={\`rounded-md px-2.5 py-1 text-[13px] font-semibold \${r === range ? 'bg-white shadow-sm' : 'opacity-60'}\`}>{r}</button>
          ))}
        </div>
      </figcaption>
      <svg
        width={width} height={height} className="mt-4 overflow-visible" role="img" aria-label=${q(`${title} chart`)}
        onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setHover(Math.round(((e.clientX - r.left) / width) * (DATA.length - 1))); }}
        onMouseLeave={() => setHover(null)}
      >
        {[0.25, 0.5, 0.75].map((f) => <line key={f} x1={0} x2={width} y1={height * f} y2={height * f} stroke="currentColor" strokeOpacity={0.08} />)}
        <path d={\`\${line} L\${width},\${height} L0,\${height} Z\`} fill="${color}" fillOpacity={0.14} />
        ${data2.length ? `<path d={path(PREV)} fill="none" stroke="currentColor" strokeOpacity={0.35} strokeDasharray="4 4" strokeWidth={1.5} />` : ''}
        <path d={line} fill="none" stroke="${color}" strokeWidth={2} strokeLinejoin="round" />
        {hover !== null && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={0} y2={height} stroke="currentColor" strokeOpacity={0.3} />
            <circle cx={x(hover)} cy={y(DATA[hover])} r={4.5} fill="${color}" stroke="white" strokeWidth={2} />
            <text x={x(hover)} y={12} textAnchor="middle" className="fill-current text-xs font-semibold">${prefix}{DATA[hover]}</text>
          </g>
        )}
      </svg>
    </figure>
  );
}`,
    swiftui: `import SwiftUI
import Charts

struct LineChartCard: View {
    let values: [Double] = [${arr(data)}]
    ${data2.length ? `let previous: [Double] = [${arr(data2)}]` : ''}
    @State private var range = ${q(ranges[sel] ?? '1M')}
    @State private var selected: Int?

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            VStack(alignment: .leading, spacing: 2) {
                Text(${q(title)}).font(.subheadline.weight(.semibold)).foregroundStyle(.secondary)
                HStack(alignment: .firstTextBaseline) {
                    Text(${q(value)}).font(.title.bold()).monospacedDigit()
                    ${delta ? `Text(${q(delta)}).font(.headline).foregroundStyle(${up ? '.green' : '.red'})` : ''}
                }
            }
            Picker("Range", selection: $range) {
                ${(ranges.length ? ranges : ['1M']).map((r) => `Text(${q(r)}).tag(${q(r)})`).join('\n                ')}
            }
            .pickerStyle(.segmented)
            Chart {
                ForEach(Array(values.enumerated()), id: \\.offset) { i, v in
                    AreaMark(x: .value("Day", i), y: .value("Value", v))
                        .foregroundStyle(.linearGradient(colors: [${swiftColor(color)}.opacity(0.25), .clear], startPoint: .top, endPoint: .bottom))
                    LineMark(x: .value("Day", i), y: .value("Value", v), series: .value("Series", "Current"))
                        .foregroundStyle(${swiftColor(color)})
                        .interpolationMethod(.catmullRom)
                }
                ${data2.length ? `ForEach(Array(previous.enumerated()), id: \\.offset) { i, v in
                    LineMark(x: .value("Day", i), y: .value("Value", v), series: .value("Series", "Previous"))
                        .foregroundStyle(.secondary)
                        .lineStyle(StrokeStyle(lineWidth: 1.5, dash: [4, 4]))
                }` : ''}
                if let selected {
                    RuleMark(x: .value("Day", selected))
                        .foregroundStyle(.secondary)
                        .annotation(position: .top, overflowResolution: .init(x: .fit, y: .disabled)) {
                            Text(values[selected], format: .number.precision(.fractionLength(2)))
                                .font(.caption.weight(.semibold))
                                .padding(6)
                                .background(.regularMaterial, in: .rect(cornerRadius: 8))
                        }
                }
            }
            .chartXSelection(value: $selected)
            .chartYScale(domain: .automatic(includesZero: false))
            .chartYAxis { AxisMarks(position: .trailing) }
            .frame(height: 180)
        }
        .padding(16)
        ${swiftBg(s)}
    }
}`,
    compose: `${K_IMPORTS}
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.ui.input.pointer.pointerInput

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun LineChartCard() {
    val values = listOf(${data.map((n) => `${n}f`).join(', ')})
    val ranges = listOf(${(ranges.length ? ranges : ['1M']).map(q).join(', ')})
    var range by remember { mutableIntStateOf(${sel}) }
    var hover by remember { mutableStateOf<Int?>(${hover >= 0 ? hover : 'null'}) }
    val line = ${kColor(color)}

    Card(shape = RoundedCornerShape(24.dp), colors = CardDefaults.cardColors(containerColor = ${kSurface(s)})) {
        Column(Modifier.padding(20.dp)) {
            Text(${q(title)}, style = MaterialTheme.typography.titleSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            Text(${q(value)}, style = MaterialTheme.typography.${str(s, 'kind') === 'm3-expressive' ? 'displayMedium' : 'headlineMedium'})
            ${delta ? `Text(${q(delta)}, color = ${up ? 'Color(0xFF146C2E)' : 'MaterialTheme.colorScheme.error'}, style = MaterialTheme.typography.labelLarge)` : ''}
            Canvas(
                Modifier.fillMaxWidth().height(180.dp).padding(top = 16.dp).pointerInput(Unit) {
                    detectDragGestures(onDragEnd = { hover = null }) { change, _ ->
                        hover = ((change.position.x / size.width) * (values.size - 1)).toInt().coerceIn(0, values.lastIndex)
                    }
                },
            ) {
                val min = values.min(); val span = (values.max() - min).takeIf { it > 0f } ?: 1f
                fun pt(i: Int) = Offset(i * size.width / (values.size - 1), size.height - (values[i] - min) / span * size.height)
                repeat(4) { k -> val y = size.height * k / 3f; drawLine(Color.Gray.copy(alpha = 0.15f), Offset(0f, y), Offset(size.width, y)) }
                val path = Path().apply { values.indices.forEach { i -> if (i == 0) moveTo(pt(i).x, pt(i).y) else lineTo(pt(i).x, pt(i).y) } }
                val area = Path().apply { addPath(path); lineTo(size.width, size.height); lineTo(0f, size.height); close() }
                drawPath(area, Brush.verticalGradient(listOf(line.copy(alpha = 0.22f), Color.Transparent)))
                drawPath(path, line, style = Stroke(2.5.dp.toPx(), cap = StrokeCap.Round, join = StrokeJoin.Round))
                hover?.let { i ->
                    drawLine(Color.Gray, Offset(pt(i).x, 0f), Offset(pt(i).x, size.height))
                    drawCircle(Color.White, 6.dp.toPx(), pt(i)); drawCircle(line, 4.dp.toPx(), pt(i))
                }
            }
            SingleChoiceSegmentedButtonRow(Modifier.fillMaxWidth().padding(top = 16.dp)) {
                ranges.forEachIndexed { i, r ->
                    SegmentedButton(selected = i == range, onClick = { range = i }, shape = SegmentedButtonDefaults.itemShape(i, ranges.size)) { Text(r) }
                }
            }
        }
    }
}`,
  };
};

/* ------------------------------------------------------------------ */
/* 3. Bar chart                                                        */
/* ------------------------------------------------------------------ */

const barChart: Gen = (s) => {
  const title = str(s, 'title', 'Activity');
  const value = str(s, 'value');
  const labels = pipes(s, 'labels');
  const sets = pipes(s, 'series').map(parts).map(([name = '', color = '#3b5bdb', d = '']) => ({ name, color, data: series(d) }));
  const layout = str(s, 'layout', 'grouped');
  const hi = num(s, 'highlight', -1);
  const avg = str(s, 'avg');
  const goal = str(s, 'goal');
  const stacked = layout === 'stacked';
  const rows = labels.map((l, i) => sets.map((st) => `{ label: ${q(l)}, series: ${q(st.name)}, value: ${st.data[i] ?? 0} }`).join(', ')).join(',\n  ');
  return {
    react: `const LABELS = [${labels.map(q).join(', ')}];
const SERIES = [
  ${sets.map((st) => `{ name: ${q(st.name)}, color: ${q(st.color)}, data: [${arr(st.data)}] }`).join(',\n  ')}
];
const HIGHLIGHT = ${hi};

export function BarChart({ height = 176 }: { height?: number }) {
  const totals = LABELS.map((_, i) => ${stacked ? 'SERIES.reduce((a, s) => a + s.data[i], 0)' : 'Math.max(...SERIES.map((s) => s.data[i]))'});
  const max = Math.max(...totals${avg ? `, ${avg}` : ''}${goal ? `, ${goal}` : ''});
  return (
    <figure className="w-full p-5 ${surface(s)}">
      <figcaption>
        <p className="text-[13px] font-medium opacity-60">${title}</p>
        <p className="text-[28px] font-bold tabular-nums">${value}${str(s, 'unit') ? ` <span className="text-base font-semibold opacity-60">${str(s, 'unit')}</span>` : ''}</p>
      </figcaption>
      ${sets.length > 1 ? `<ul className="mt-3 flex gap-4 text-xs opacity-80" aria-label="Legend">
        {SERIES.map((s) => <li key={s.name} className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm" style={{ background: s.color }} />{s.name}</li>)}
      </ul>` : ''}
      <div role="img" aria-label=${q(`${title} by ${labels.length ? 'period' : 'category'}`)} className="relative mt-4 flex items-end gap-2" style={{ height }}>
        ${avg ? `<div className="absolute inset-x-0 border-t border-dashed border-[#34c759]" style={{ bottom: \`\${(${avg} / max) * 100}%\` }} aria-hidden />` : ''}
        {LABELS.map((label, i) => (
          <div key={label} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
            <div className="flex w-full flex-1 ${stacked ? 'flex-col-reverse' : 'items-end'} justify-${stacked ? 'start' : 'center'} gap-[3px]">
              {SERIES.map((s) => (
                <div
                  key={s.name}
                  title={\`\${s.name}: \${s.data[i]}\`}
                  className="${stacked ? 'w-full first:rounded-b-none last:rounded-t-md' : 'flex-1 rounded-t-md'}"
                  style={{ height: \`\${(s.data[i] / max) * 100}%\`, background: HIGHLIGHT < 0 || HIGHLIGHT === i ? s.color : '#eaecf0' }}
                />
              ))}
            </div>
            <span className={\`text-[11px] \${i === HIGHLIGHT ? 'font-semibold' : 'opacity-50'}\`}>{label}</span>
          </div>
        ))}
      </div>
    </figure>
  );
}`,
    swiftui: `import SwiftUI
import Charts

struct BarPoint: Identifiable {
    let id = UUID()
    let label: String
    let series: String
    let value: Double
}

struct BarChartCard: View {
    let points: [BarPoint] = [
        ${labels.map((l, i) => sets.map((st) => `BarPoint(label: ${q(l)}, series: ${q(st.name)}, value: ${st.data[i] ?? 0})`).join(', ')).join(',\n        ')}
    ]

    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(${q(title.toUpperCase())}).font(.footnote.weight(.semibold)).foregroundStyle(.secondary)
            Text(${q(value)}).font(.title.bold()).monospacedDigit()
            Chart {
                ForEach(points) { p in
                    BarMark(x: .value("Day", p.label), y: .value("Value", p.value))
                        .foregroundStyle(by: .value("Series", p.series))
                        ${stacked ? '' : sets.length > 1 ? '.position(by: .value("Series", p.series))' : ''}
                        .clipShape(.rect(topLeadingRadius: 4, topTrailingRadius: 4))
                        ${hi >= 0 ? `.opacity(p.label == ${q(labels[hi] ?? '')} ? 1 : 0.35)` : ''}
                }
                ${avg ? `RuleMark(y: .value("Average", ${avg}))
                    .foregroundStyle(.green)
                    .lineStyle(StrokeStyle(lineWidth: 1, dash: [4, 3]))
                    .annotation(position: .top, alignment: .trailing) { Text("avg").font(.caption2.bold()).foregroundStyle(.green) }` : ''}
                ${goal ? `RuleMark(y: .value("Goal", ${goal})).lineStyle(StrokeStyle(lineWidth: 1, dash: [1, 3]))` : ''}
            }
            .chartForegroundStyleScale([${sets.map((st) => `${q(st.name)}: ${swiftColor(st.color)}`).join(', ')}])
            .chartYAxis { AxisMarks(position: .trailing) }
            .frame(height: 180)
            .padding(.top, 8)
        }
        .padding(16)
        ${swiftBg(s)}
    }
}`,
    compose: `${K_IMPORTS}
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Size

@Composable
fun BarChartCard() {
    val labels = listOf(${labels.map(q).join(', ')})
    val series = listOf(
        ${sets.map((st) => `${kColor(st.color)} to listOf(${st.data.map((n) => `${n}f`).join(', ')})`).join(',\n        ')}
    )
    val highlight = ${hi}
    val muted = MaterialTheme.colorScheme.secondaryContainer
    Card(shape = RoundedCornerShape(24.dp), colors = CardDefaults.cardColors(containerColor = ${kSurface(s)})) {
        Column(Modifier.padding(20.dp)) {
            Text(${q(title)}, style = MaterialTheme.typography.titleSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            Text(${q(value)}, style = MaterialTheme.typography.headlineMedium)
            Canvas(Modifier.fillMaxWidth().height(176.dp).padding(top = 16.dp)) {
                val totals = labels.indices.map { i -> ${stacked ? 'series.sumOf { it.second[i].toDouble() }.toFloat()' : 'series.maxOf { it.second[i] }'} }
                val max = maxOf(totals.max()${goal ? `, ${goal}f` : ''})
                val slot = size.width / labels.size
                val barW = ${str(s, 'kind') === 'm3-expressive' ? '16.dp.toPx()' : `slot * ${stacked || sets.length === 1 ? '0.5f' : '0.7f'} / ${stacked ? 1 : sets.length}`}
                labels.indices.forEach { i ->
                    var base = size.height
                    series.forEachIndexed { s, (color, data) ->
                        val h = data[i] / max * size.height
                        val x = slot * i + (slot - barW * ${stacked ? 1 : 'series.size'}) / 2 + ${stacked ? '0f' : 's * barW'}
                        val top = ${stacked ? 'base - h' : 'size.height - h'}
                        drawRoundRect(
                            color = if (highlight < 0 || highlight == i) color else muted,
                            topLeft = Offset(x, top), size = Size(barW - 2.dp.toPx(), h),
                            cornerRadius = CornerRadius(${str(s, 'kind') === 'm3-expressive' ? 'barW / 2' : '6.dp.toPx()'}),
                        )
                        ${stacked ? 'base -= h' : ''}
                    }
                }
                ${goal ? `val gy = size.height - ${goal}f / max * size.height
                drawLine(Color.Gray, Offset(0f, gy), Offset(size.width, gy), pathEffect = PathEffect.dashPathEffect(floatArrayOf(4f, 8f)))` : ''}
            }
            Row(Modifier.fillMaxWidth()) { labels.forEach { Text(it, Modifier.weight(1f), style = MaterialTheme.typography.labelSmall, textAlign = androidx.compose.ui.text.style.TextAlign.Center) } }
        }
    }
}`,
  };
};

/* ------------------------------------------------------------------ */
/* 4. Donut chart                                                      */
/* ------------------------------------------------------------------ */

const donutChart: Gen = (s) => {
  const title = str(s, 'title', 'Spending');
  const total = str(s, 'total');
  const center = str(s, 'centerLabel', 'Total');
  const segs = pipes(s, 'segments').map(parts).map(([name = '', color = '#3b5bdb', v = '0', label = '']) => ({ name, color, value: Number(v) || 0, label: label || v }));
  const rings = str(s, 'kind') === 'ios-rings';
  const stroke = num(s, 'stroke', 22);
  return {
    react: `const SEGMENTS = [
  ${segs.map((g) => `{ name: ${q(g.name)}, color: ${q(g.color)}, value: ${g.value}, label: ${q(g.label)} }`).join(',\n  ')}
];

export function DonutChart({ size = 180, stroke = ${stroke} }: { size?: number; stroke?: number }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const sum = SEGMENTS.reduce((a, s) => a + s.value, 0);
  let offset = 0;
  return (
    <figure className="w-[360px] p-5 ${surface(s)}">
      <figcaption className="text-[15px] font-semibold">${title}</figcaption>
      <div className="relative mx-auto my-5" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90" role="img" aria-label=${q(`${title}: ${segs.map((g) => `${g.name} ${g.label}`).join(', ')}`)}>
          {SEGMENTS.map((s) => {
            const len = (s.value / sum) * c;
            const el = <circle key={s.name} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={s.color} strokeWidth={stroke}
              strokeDasharray={\`\${Math.max(len - 2, 0)} \${c}\`} strokeDashoffset={-offset} />;
            offset += len;
            return el;
          })}
        </svg>
        <div className="absolute inset-0 grid place-content-center text-center">
          <span className="text-xs opacity-60">${center}</span>
          <span className="text-2xl font-bold tabular-nums">${total}</span>
        </div>
      </div>
      <ul className="divide-y divide-black/5">
        {SEGMENTS.map((s) => (
          <li key={s.name} className="flex items-center gap-3 py-2 text-sm">
            <span className="size-2.5 rounded-sm" style={{ background: s.color }} aria-hidden />
            <span className="flex-1 font-medium">{s.name}</span>
            <span className="opacity-60">{Math.round((s.value / sum) * 100)}%</span>
            <span className="w-20 text-right font-semibold tabular-nums">{s.label}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}`,
    swiftui: rings
      ? `import SwiftUI

struct ActivityRings: View {
    let rings: [(name: String, color: Color, progress: Double, label: String)] = [
        ${segs.map((g) => `(${q(g.name)}, ${swiftColor(g.color)}, ${(g.value / 100).toFixed(2)}, ${q(g.label)})`).join(',\n        ')}
    ]

    var body: some View {
        HStack(spacing: 20) {
            ZStack {
                ForEach(Array(rings.enumerated()), id: \\.offset) { i, ring in
                    let inset = CGFloat(i) * ${stroke + 3}
                    Circle().stroke(ring.color.opacity(0.25), lineWidth: ${stroke}).padding(inset)
                    Circle().trim(from: 0, to: ring.progress)
                        .stroke(ring.color, style: StrokeStyle(lineWidth: ${stroke}, lineCap: .round))
                        .rotationEffect(.degrees(-90))
                        .padding(inset)
                }
            }
            .frame(width: 150, height: 150)
            VStack(alignment: .leading, spacing: 8) {
                ForEach(rings, id: \\.name) { ring in
                    VStack(alignment: .leading) {
                        Text(ring.name).font(.subheadline.weight(.semibold))
                        Text(ring.label).font(.title3.bold()).foregroundStyle(ring.color)
                    }
                }
            }
        }
        .padding(16)
        .background(Color(.secondarySystemGroupedBackground), in: .rect(cornerRadius: 12))
        .accessibilityElement(children: .combine)
    }
}`
      : `import SwiftUI
import Charts

struct Slice: Identifiable { let id = UUID(); let name: String; let value: Double; let label: String; let color: Color }

struct DonutCard: View {
    let slices: [Slice] = [
        ${segs.map((g) => `Slice(name: ${q(g.name)}, value: ${g.value}, label: ${q(g.label)}, color: ${swiftColor(g.color)})`).join(',\n        ')}
    ]
    @State private var selection: Double?

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            Text(${q(title)}).font(.headline)
            Chart(slices) { s in
                SectorMark(angle: .value("Amount", s.value), innerRadius: .ratio(0.72), angularInset: 1.5)
                    .cornerRadius(${isGlass(s) ? 6 : 2})
                    .foregroundStyle(s.color)
            }
            .chartAngleSelection(value: $selection)
            .chartBackground { _ in
                VStack {
                    Text(${q(center)}).font(.caption).foregroundStyle(.secondary)
                    Text(${q(total)}).font(.title2.bold()).monospacedDigit()
                }
            }
            .frame(height: 180)
            ForEach(slices) { s in
                LabeledContent {
                    Text(s.label).monospacedDigit().fontWeight(.semibold)
                } label: {
                    Label { Text(s.name) } icon: { Circle().fill(s.color).frame(width: 10, height: 10) }
                }
            }
        }
        .padding(16)
        ${swiftBg(s)}
    }
}`,
    compose: `${K_IMPORTS}

@Composable
fun DonutCard() {
    val slices = listOf(
        ${segs.map((g) => `Triple(${q(g.name)}, ${g.value}f, ${kColor(g.color)})`).join(',\n        ')}
    )
    val labels = listOf(${segs.map((g) => q(g.label)).join(', ')})
    val sum = slices.sumOf { it.second.toDouble() }.toFloat()
    Card(shape = RoundedCornerShape(${str(s, 'kind') === 'm3-rings' ? 28 : 24}.dp), colors = CardDefaults.cardColors(containerColor = ${kSurface(s)})) {
        Column(Modifier.padding(20.dp)) {
            Text(${q(title)}, style = MaterialTheme.typography.titleMedium)
            Box(Modifier.fillMaxWidth().padding(vertical = 16.dp), contentAlignment = Alignment.Center) {
                Canvas(Modifier.size(180.dp)) {
                    val w = ${stroke}.dp.toPx()
                    val gap = ${str(s, 'kind') === 'm3-rings' ? 14 : 2}f
                    var start = -90f
                    slices.forEach { (_, v, color) ->
                        val sweep = v / sum * 360f
                        drawArc(color, start + gap / 2, sweep - gap, useCenter = false,
                            topLeft = Offset(w / 2, w / 2), size = androidx.compose.ui.geometry.Size(size.width - w, size.height - w),
                            style = Stroke(w, cap = ${str(s, 'kind') === 'm3-rings' ? 'StrokeCap.Round' : 'StrokeCap.Butt'}))
                        start += sweep
                    }
                }
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Text(${q(center)}, style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    Text(${q(total)}, style = MaterialTheme.typography.headlineSmall)
                }
            }
            slices.forEachIndexed { i, (name, v, color) ->
                ListItem(
                    headlineContent = { Text(name) },
                    leadingContent = { Box(Modifier.size(12.dp).background(color, CircleShape)) },
                    trailingContent = { Text("\${(v / sum * 100).toInt()}%  \${labels[i]}", fontWeight = FontWeight.SemiBold) },
                    colors = ListItemDefaults.colors(containerColor = Color.Transparent),
                )
            }
        }
    }
}`,
  };
};

/* ------------------------------------------------------------------ */
/* 5. Sparkline row                                                    */
/* ------------------------------------------------------------------ */

const sparklineRow: Gen = (s) => {
  const rows = pipes(s, 'rows').map(parts).map(([sym = '', name = '', price = '', change = '', dir = 'up', d = '']) => ({ sym, name, price, change, up: dir !== 'down', data: series(d) }));
  const title = str(s, 'title', 'Watchlist');
  return {
    react: `${REACT_SPARK}

const ROWS = [
  ${rows.map((r) => `{ symbol: ${q(r.sym)}, name: ${q(r.name)}, price: ${q(r.price)}, change: ${q(r.change)}, up: ${r.up}, data: [${arr(r.data)}] }`).join(',\n  ')}
];

export function Watchlist({ onSelect }: { onSelect?: (symbol: string) => void }) {
  return (
    <section aria-labelledby="watchlist-title" className="w-[400px] overflow-hidden ${surface(s)}">
      <h2 id="watchlist-title" className="px-4 pb-2 pt-3.5 text-[15px] font-semibold">${title}</h2>
      <ul role="list">
        {ROWS.map((r) => (
          <li key={r.symbol}>
            <button
              onClick={() => onSelect?.(r.symbol)}
              className="grid h-[60px] w-full grid-cols-[minmax(0,1fr)_72px_96px] items-center gap-3 border-t border-black/5 px-4 text-left hover:bg-black/[0.03] focus-visible:outline-2"
              aria-label={\`\${r.name}, \${r.price}, \${r.change}\`}
            >
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold">{r.symbol}</span>
                <span className="block truncate text-xs opacity-60">{r.name}</span>
              </span>
              <Sparkline data={r.data} color={r.up ? '#079455' : '#d92d20'} width={72} height={28} />
              <span className="text-right">
                <span className="block text-[15px] font-semibold tabular-nums">{r.price}</span>
                <span className={\`text-xs font-semibold \${r.up ? 'text-[#079455]' : 'text-[#d92d20]'}\`}>{r.change}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}`,
    swiftui: `import SwiftUI
import Charts

struct Quote: Identifiable {
    let id: String
    let name: String
    let price: String
    let change: String
    let isUp: Bool
    let history: [Double]
}

struct WatchlistRow: View {
    let quote: Quote

    var body: some View {
        HStack(spacing: 12) {
            VStack(alignment: .leading, spacing: 2) {
                Text(quote.id).font(.headline)
                Text(quote.name).font(.footnote).foregroundStyle(.secondary).lineLimit(1)
            }
            Spacer(minLength: 8)
            Chart(Array(quote.history.enumerated()), id: \\.offset) { p in
                LineMark(x: .value("t", p.offset), y: .value("price", p.element))
                    .foregroundStyle(quote.isUp ? .green : .red)
                RuleMark(y: .value("open", quote.history.first ?? 0))
                    .lineStyle(StrokeStyle(lineWidth: 1, dash: [1, 3]))
                    .foregroundStyle(.secondary)
            }
            .chartXAxis(.hidden).chartYAxis(.hidden)
            .chartYScale(domain: .automatic(includesZero: false))
            .frame(width: 72, height: 30)
            VStack(alignment: .trailing, spacing: 3) {
                Text(quote.price).font(.subheadline.weight(.semibold)).monospacedDigit()
                Text(quote.change)
                    .font(.footnote.weight(.semibold)).monospacedDigit()
                    .foregroundStyle(.white)
                    .frame(minWidth: 68, alignment: .trailing)
                    .padding(.horizontal, 6).padding(.vertical, 2)
                    .background(quote.isUp ? Color.green : Color.red, in: .rect(cornerRadius: 6))
            }
        }
        .frame(minHeight: 60)
        .accessibilityElement(children: .combine)
    }
}

struct WatchlistView: View {
    let quotes: [Quote] = [
        ${rows.map((r) => `Quote(id: ${q(r.sym)}, name: ${q(r.name)}, price: ${q(r.price)}, change: ${q(r.change)}, isUp: ${r.up}, history: [${arr(r.data)}])`).join(',\n        ')}
    ]
    var body: some View {
        List(quotes) { WatchlistRow(quote: $0) }
            .listStyle(${str(s, 'kind') === 'ios-stocks' ? '.plain' : '.insetGrouped'})
            .navigationTitle(${q(title)})
    }
}`,
    compose: `${K_IMPORTS}

${K_SPARK}

data class Quote(val symbol: String, val name: String, val price: String, val change: String, val up: Boolean, val history: List<Float>)

@Composable
fun WatchlistItem(q: Quote, onClick: () -> Unit) {
    val trend = if (q.up) Color(0xFF146C2E) else MaterialTheme.colorScheme.error
    ListItem(
        modifier = Modifier.clickable(onClick = onClick),
        leadingContent = {
            Box(Modifier.size(40.dp).background(MaterialTheme.colorScheme.secondaryContainer, CircleShape), contentAlignment = Alignment.Center) {
                Text(q.symbol.take(2), style = MaterialTheme.typography.labelLarge)
            }
        },
        headlineContent = { Text(q.symbol, maxLines = 1, overflow = TextOverflow.Ellipsis) },
        supportingContent = { Text(q.name, maxLines = 1, overflow = TextOverflow.Ellipsis) },
        trailingContent = {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                Sparkline(q.history, trend, Modifier.size(56.dp, 28.dp), fill = false)
                Column(horizontalAlignment = Alignment.End) {
                    Text(q.price, style = MaterialTheme.typography.titleSmall)
                    Text(q.change, color = trend, style = MaterialTheme.typography.labelMedium)
                }
            }
        },
    )
}

@Composable
fun Watchlist() {
    val quotes = listOf(
        ${rows.map((r) => `Quote(${q(r.sym)}, ${q(r.name)}, ${q(r.price)}, ${q(r.change)}, ${r.up}, listOf(${r.data.map((n) => `${n}f`).join(', ')}))`).join(',\n        ')}
    )
    Column { quotes.forEach { WatchlistItem(it) {} } }
}`.replace(K_IMPORTS, `${K_IMPORTS}\nimport androidx.compose.foundation.clickable`),
  };
};

/* ------------------------------------------------------------------ */
/* 6. Transaction row                                                  */
/* ------------------------------------------------------------------ */

const transactionRow: Gen = (s) => {
  const rows = pipes(s, 'rows').map(parts).map(([group = '', merchant = '', meta = '', amount = '', status = '', icon = 'ShoppingBag', color = '#475467']) => ({ group, merchant, meta, amount, status, icon, color }));
  const groups = [...new Set(rows.map((r) => r.group))];
  const title = str(s, 'title', 'Transactions');
  const icons = [...new Set(rows.map((r) => r.icon))].filter((i) => i !== 'Clock');
  return {
    react: `import { Clock, ${icons.join(', ')} } from 'lucide-react';

const TX = [
  ${rows.map((r) => `{ group: ${q(r.group)}, merchant: ${q(r.merchant)}, meta: ${q(r.meta)}, amount: ${q(r.amount)}, status: ${q(r.status || 'settled')}, Icon: ${r.icon}, color: ${q(r.color)} }`).join(',\n  ')}
];

export function TransactionList() {
  const groups = [${groups.map(q).join(', ')}];
  return (
    <section aria-labelledby="tx-title" className="w-[400px]">
      <h2 id="tx-title" className="mb-2 px-1 text-base font-semibold">${title}</h2>
      <div className="overflow-hidden ${surface(s)}">
        {groups.map((g) => (
          <div key={g} role="group" aria-label={g}>
            <h3 className="px-4 pb-1 pt-3 text-xs font-semibold opacity-60">{g}</h3>
            <ul>
              {TX.filter((t) => t.group === g).map((t) => (
                <li key={t.merchant} className="flex min-h-14 items-center gap-3 px-4 py-2">
                  <span className="relative grid size-9 shrink-0 place-items-center rounded-[10px] text-white" style={{ background: t.color }}>
                    <t.Icon size={17} aria-hidden />
                    {t.status === 'pending' && (
                      <span className="absolute -bottom-1 -right-1 grid size-4 place-items-center rounded-full border-2 border-white bg-[#f79009]">
                        <Clock size={9} strokeWidth={3} aria-hidden />
                      </span>
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{t.merchant}</span>
                    <span className="block truncate text-xs opacity-60">
                      {t.status === 'pending' && <b className="font-semibold text-[#dc6803]">Pending · </b>}
                      {t.status === 'declined' && <b className="font-semibold text-[#d92d20]">Declined · </b>}
                      {t.meta}
                    </span>
                  </span>
                  <span
                    className={\`text-sm font-semibold tabular-nums \${t.amount.startsWith('+') ? 'text-[#079455]' : ''} \${t.status === 'declined' ? 'line-through opacity-50' : ''}\`}
                    aria-label={\`\${t.amount.startsWith('+') ? 'Received' : 'Spent'} \${t.amount.replace(/[+−-]/, '')}\`}
                  >
                    {t.amount}
                  </span>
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

struct Transaction: Identifiable {
    let id = UUID()
    let day: String
    let merchant: String
    let detail: String
    let amount: String
    let pending: Bool
    let symbol: String
    let tint: Color
    var isCredit: Bool { amount.hasPrefix("+") }
}

struct TransactionRow: View {
    let tx: Transaction
    var body: some View {
        HStack(spacing: 12) {
            Image(systemName: tx.symbol)
                .font(.system(size: 17, weight: .semibold))
                .foregroundStyle(.white)
                .frame(width: 38, height: 38)
                .background(tx.tint, in: .rect(cornerRadius: 10))
                .overlay(alignment: .bottomTrailing) {
                    if tx.pending {
                        Image(systemName: "clock.fill").font(.system(size: 11)).foregroundStyle(.orange)
                            .background(Circle().fill(.background)).offset(x: 4, y: 4)
                    }
                }
            VStack(alignment: .leading, spacing: 2) {
                Text(tx.merchant).font(.body.weight(.semibold)).lineLimit(1)
                (tx.pending ? Text("Pending · ").foregroundStyle(.orange).bold() : Text(""))
                    + Text(tx.detail).foregroundStyle(.secondary)
            }
            .font(.footnote)
            Spacer()
            Text(tx.amount)
                .font(.body.weight(.semibold)).monospacedDigit()
                .foregroundStyle(tx.isCredit ? .green : .primary)
        }
        .accessibilityElement(children: .combine)
    }
}

struct TransactionsView: View {
    let items: [Transaction] = [
        ${rows.map((r) => `Transaction(day: ${q(r.group)}, merchant: ${q(r.merchant)}, detail: ${q(r.meta)}, amount: ${q(r.amount)}, pending: ${r.status === 'pending'}, symbol: "creditcard.fill", tint: ${swiftColor(r.color, '.gray')})`).join(',\n        ')}
    ]
    var body: some View {
        List {
            ForEach([${groups.map(q).join(', ')}], id: \\.self) { day in
                Section(day) {
                    ForEach(items.filter { $0.day == day }) { tx in
                        NavigationLink { Text(tx.merchant) } label: { TransactionRow(tx: tx) }
                    }
                }
            }
        }
        .listStyle(.insetGrouped)
        .navigationTitle(${q(title)})
    }
}`,
    compose: `${K_IMPORTS}
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Schedule
import androidx.compose.material.icons.outlined.ShoppingBag

data class Tx(val day: String, val merchant: String, val detail: String, val amount: String, val pending: Boolean, val tint: Color)

@OptIn(androidx.compose.foundation.ExperimentalFoundationApi::class)
@Composable
fun TransactionList() {
    val txs = listOf(
        ${rows.map((r) => `Tx(${q(r.group)}, ${q(r.merchant)}, ${q(r.meta)}, ${q(r.amount)}, ${r.status === 'pending'}, ${kColor(r.color, 'Color.Gray')})`).join(',\n        ')}
    )
    LazyColumn {
        txs.groupBy { it.day }.forEach { (day, list) ->
            stickyHeader {
                Text(day, Modifier.fillMaxWidth().background(MaterialTheme.colorScheme.surface).padding(16.dp, 12.dp, 16.dp, 4.dp),
                    style = MaterialTheme.typography.titleSmall, color = MaterialTheme.colorScheme.primary)
            }
            items(list) { tx ->
                ListItem(
                    leadingContent = {
                        Box {
                            Box(Modifier.size(40.dp).background(tx.tint, CircleShape), contentAlignment = Alignment.Center) {
                                Icon(Icons.Outlined.ShoppingBag, null, tint = Color.White)
                            }
                            if (tx.pending) Icon(Icons.Outlined.Schedule, "Pending", Modifier.size(16.dp).align(Alignment.BottomEnd), tint = Color(0xFFF79009))
                        }
                    },
                    headlineContent = { Text(tx.merchant, maxLines = 1, overflow = TextOverflow.Ellipsis) },
                    supportingContent = { Text(if (tx.pending) "Pending · \${tx.detail}" else tx.detail, maxLines = 1, overflow = TextOverflow.Ellipsis) },
                    trailingContent = {
                        Text(tx.amount, style = MaterialTheme.typography.titleMedium,
                            color = if (tx.amount.startsWith("+")) Color(0xFF146C2E) else MaterialTheme.colorScheme.onSurface)
                    },
                )
            }
        }
    }
}`,
  };
};

/* ------------------------------------------------------------------ */
/* 7. Balance card                                                     */
/* ------------------------------------------------------------------ */

const SF: Record<string, string> = { Send: 'paperplane.fill', ArrowDownLeft: 'arrow.down.left', Plus: 'plus', ArrowUp: 'arrow.up', ArrowDown: 'arrow.down', CreditCard: 'creditcard', ArrowLeftRight: 'arrow.left.arrow.right', TrendingUp: 'chart.line.uptrend.xyaxis', Target: 'target', Ellipsis: 'ellipsis' };
const MI: Record<string, string> = { Send: 'Send', ArrowDownLeft: 'CallReceived', Plus: 'Add', ArrowUp: 'ArrowUpward', ArrowDown: 'ArrowDownward', CreditCard: 'CreditCard', ArrowLeftRight: 'SwapHoriz', TrendingUp: 'TrendingUp', Target: 'TrackChanges', Ellipsis: 'MoreHoriz' };

const balanceCard: Gen = (s) => {
  const label = str(s, 'label', 'Total balance');
  const value = str(s, 'value', '$0.00');
  const hidden = bool(s, 'hidden');
  const delta = str(s, 'delta');
  const note = str(s, 'deltaNote');
  const actions = pipes(s, 'actions').map(parts).map(([l = '', icon = 'Plus']) => ({ l, icon }));
  const lucide = [...new Set(actions.map((a) => a.icon))];
  const micons = [...new Set(actions.map((a) => MI[a.icon] ?? 'Add'))];
  return {
    react: `import { useState } from 'react';
import { Eye, EyeOff, ${lucide.join(', ')} } from 'lucide-react';

export function BalanceCard({ onAction }: { onAction?: (action: string) => void }) {
  const [hidden, setHidden] = useState(${hidden});
  return (
    <section aria-label=${q(label)} className="w-[380px] p-5 ${surface(s)}">
      <div className="flex items-center gap-2 text-[13px] font-medium opacity-70">
        ${label}
        <button
          onClick={() => setHidden((h) => !h)}
          aria-pressed={hidden}
          aria-label={hidden ? 'Show balance' : 'Hide balance'}
          className="grid size-7 place-items-center rounded-full bg-black/5"
        >
          {hidden ? <EyeOff size={15} /> : <Eye size={15} />}
        </button>
      </div>
      <p className="mt-2 text-4xl font-semibold tabular-nums tracking-tight" aria-live="polite">
        {hidden ? <span aria-label="Balance hidden">••••••</span> : ${q(value)}}
      </p>
      ${delta ? `<p className="mt-1 text-[13px] opacity-70">${delta} ${note}</p>` : ''}
      <div className="mt-5 grid grid-cols-${actions.length} gap-2">
        ${actions
          .map(
            (a, i) => `<button onClick={() => onAction?.(${q(a.l)})} className="flex h-10 items-center justify-center gap-1.5 rounded-[10px] text-sm font-semibold ${i === 0 ? `bg-${tw(str(s, 'accent'), '[#101828]')} text-white` : 'border border-[#d0d5dd] bg-white text-[#101828]'}">
          <${a.icon} size={16} aria-hidden /> ${a.l}
        </button>`,
          )
          .join('\n        ')}
      </div>
    </section>
  );
}`,
    swiftui: `import SwiftUI

struct BalanceCard: View {
    @State private var isHidden = ${hidden}
    let balance = ${q(value)}

    var body: some View {
        VStack(spacing: 20) {
            VStack(spacing: 4) {
                Button { isHidden.toggle() } label: {
                    Label(${q(label)}, systemImage: isHidden ? "eye.slash" : "eye")
                        .labelStyle(.titleAndIcon)
                        .font(.subheadline)
                        .foregroundStyle(.secondary)
                }
                .accessibilityLabel(isHidden ? "Show balance" : "Hide balance")
                Text(isHidden ? "••••••" : balance)
                    .font(.system(size: 44, weight: .bold, design: .rounded))
                    .monospacedDigit()
                    .contentTransition(.numericText())
                    .redacted(reason: isHidden ? .privacy : [])
                ${delta ? `Text(${q(`${delta} ${note}`.trim())}).font(.subheadline.weight(.semibold)).foregroundStyle(${str(s, 'dir') === 'down' ? '.red' : '.green'})` : ''}
            }
            HStack(spacing: 22) {
                ${actions.map((a) => `ActionButton(title: ${q(a.l)}, symbol: ${q(SF[a.icon] ?? 'plus')})`).join('\n                ')}
            }
        }
        .padding(20)
        ${isGlass(s) ? '.glassEffect(.regular, in: .rect(cornerRadius: 22))' : ''}
        .animation(.snappy, value: isHidden)
    }
}

struct ActionButton: View {
    let title: String
    let symbol: String
    var body: some View {
        Button {} label: {
            VStack(spacing: 6) {
                Image(systemName: symbol)
                    .font(.system(size: 20, weight: .semibold))
                    .frame(width: 52, height: 52)
                    .background(Color.accentColor, in: Circle())
                    .foregroundStyle(.white)
                Text(title).font(.footnote.weight(.medium))
            }
        }
        .buttonStyle(.plain)
    }
}`,
    compose: `${K_IMPORTS}
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.*
import androidx.compose.runtime.saveable.rememberSaveable

@Composable
fun BalanceCard() {
    var hidden by rememberSaveable { mutableStateOf(${hidden}) }
    Card(
        shape = RoundedCornerShape(${str(s, 'kind') === 'm3-expressive' ? 32 : 24}.dp),
        colors = CardDefaults.cardColors(containerColor = ${str(s, 'kind') === 'm3-tonal' ? 'MaterialTheme.colorScheme.primaryContainer' : kSurface(s)}),
    ) {
        Column(Modifier.padding(24.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(${q(label)}, style = MaterialTheme.typography.titleSmall)
                IconButton(onClick = { hidden = !hidden }) {
                    Icon(if (hidden) Icons.Outlined.VisibilityOff else Icons.Outlined.Visibility, if (hidden) "Show balance" else "Hide balance")
                }
            }
            Text(
                if (hidden) "••••••" else ${q(value)},
                style = MaterialTheme.typography.${str(s, 'kind') === 'm3-expressive' ? 'displayLarge' : 'displaySmall'},
            )
            ${delta ? `Text(${q(`${delta} ${note}`.trim())}, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)` : ''}
            Row(Modifier.fillMaxWidth().padding(top = 20.dp), horizontalArrangement = Arrangement.SpaceEvenly) {
                ${actions
                  .map(
                    (a, i) => `Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    ${i === 0 ? 'FilledIconButton' : 'FilledTonalIconButton'}(onClick = {}, modifier = Modifier.size(56.dp), shape = RoundedCornerShape(16.dp)) {
                        Icon(Icons.Outlined.${MI[a.icon] ?? 'Add'}, contentDescription = null)
                    }
                    Text(${q(a.l)}, style = MaterialTheme.typography.labelMedium, modifier = Modifier.padding(top = 6.dp))
                }`,
                  )
                  .join('\n                ')}
            }
        }
    }
}
// Icons used: ${micons.join(', ')} (material-icons-extended)`,
  };
};

/* ------------------------------------------------------------------ */
/* 8. Budget progress                                                  */
/* ------------------------------------------------------------------ */

const budgetProgress: Gen = (s) => {
  const title = str(s, 'title', 'Budget');
  const cur = str(s, 'currency', '$');
  const daysLeft = str(s, 'daysLeft');
  const rows = pipes(s, 'rows').map(parts).map(([name = '', icon = 'Wallet', color = '#3b5bdb', spent = '0', limit = '1']) => ({ name, icon, color, spent: Number(spent) || 0, limit: Number(limit) || 1 }));
  const exp = str(s, 'kind') === 'm3-expressive';
  return {
    react: `const BUDGETS = [
  ${rows.map((r) => `{ name: ${q(r.name)}, color: ${q(r.color)}, spent: ${r.spent}, limit: ${r.limit} }`).join(',\n  ')}
];
const fmt = (n: number) => ${q(cur)} + Math.round(n).toLocaleString();

export function BudgetProgress() {
  return (
    <section aria-labelledby="budget-title" className="w-[380px] p-5 ${surface(s)}">
      <header className="flex items-center justify-between">
        <h2 id="budget-title" className="text-[15px] font-semibold">${title}</h2>
        ${daysLeft ? `<span className="rounded-full bg-black/5 px-2 py-0.5 text-xs font-semibold opacity-80">${daysLeft}</span>` : ''}
      </header>
      <ul className="mt-3 divide-y divide-black/5">
        {BUDGETS.map((b) => {
          const pct = Math.round((b.spent / b.limit) * 100);
          const over = b.spent > b.limit;
          return (
            <li key={b.name} className="py-3">
              <div className="flex items-baseline justify-between text-sm">
                <span className="font-medium">{b.name}</span>
                <span className={\`font-semibold tabular-nums \${over ? 'text-[#d92d20]' : ''}\`}>
                  {fmt(b.spent)} <span className="font-normal opacity-60">/ {fmt(b.limit)}</span>
                </span>
              </div>
              <div
                role="progressbar"
                aria-label={\`\${b.name} budget\`}
                aria-valuemin={0}
                aria-valuemax={b.limit}
                aria-valuenow={b.spent}
                aria-valuetext={over ? \`\${fmt(b.spent - b.limit)} over budget\` : \`\${fmt(b.limit - b.spent)} left\`}
                className="mt-2 h-${exp ? '3' : '1.5'} overflow-hidden rounded-full bg-black/[0.06]"
              >
                <div className="h-full rounded-full" style={{ width: \`\${Math.min(pct, 100)}%\`, background: over ? '#d92d20' : b.color }} />
              </div>
              <p className={\`mt-1 text-xs \${over ? 'font-semibold text-[#d92d20]' : 'opacity-60'}\`}>
                {over ? \`⚠ \${fmt(b.spent - b.limit)} over budget\` : \`\${fmt(b.limit - b.spent)} left · \${pct}%\`}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}`,
    swiftui: `import SwiftUI

struct Budget: Identifiable {
    let id = UUID()
    let name: String
    let spent: Double
    let limit: Double
    let tint: Color
    var isOver: Bool { spent > limit }
}

struct BudgetRow: View {
    let budget: Budget
    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack {
                Text(budget.name)
                Spacer()
                Text(budget.spent, format: .currency(code: ${q(cur === '€' ? 'EUR' : 'USD')}).precision(.fractionLength(0)))
                    .fontWeight(.semibold)
                    .foregroundStyle(budget.isOver ? .red : .primary)
            }
            ProgressView(value: min(budget.spent, budget.limit), total: budget.limit)
                .tint(budget.isOver ? .red : budget.tint)
            Label(budget.isOver ? "Over by \\(Int(budget.spent - budget.limit))" : "\\(Int(budget.limit - budget.spent)) left",
                  systemImage: budget.isOver ? "exclamationmark.triangle.fill" : "checkmark.circle")
                .font(.caption)
                .foregroundStyle(budget.isOver ? .red : .secondary)
        }
        .padding(.vertical, 4)
    }
}

struct BudgetsView: View {
    let budgets: [Budget] = [
        ${rows.map((r) => `Budget(name: ${q(r.name)}, spent: ${r.spent}, limit: ${r.limit}, tint: ${swiftColor(r.color)})`).join(',\n        ')}
    ]
    var body: some View {
        List {
            Section {
                ForEach(budgets) { BudgetRow(budget: $0) }
            } header: {
                Text(${q(title)})
            } footer: {
                ${daysLeft ? `Text(${q(daysLeft)})` : 'EmptyView()'}
            }
        }
        .listStyle(.insetGrouped)
    }
}`,
    compose: `${K_IMPORTS}

data class Budget(val name: String, val spent: Float, val limit: Float, val color: Color)

@Composable
fun BudgetRow(b: Budget) {
    val over = b.spent > b.limit
    Column(Modifier.padding(vertical = 10.dp)) {
        Row {
            Text(b.name, Modifier.weight(1f), style = MaterialTheme.typography.titleSmall)
            Text("${cur}\${b.spent.toInt()} / ${cur}\${b.limit.toInt()}", color = if (over) MaterialTheme.colorScheme.error else MaterialTheme.colorScheme.onSurface)
        }
        LinearProgressIndicator(
            progress = { (b.spent / b.limit).coerceAtMost(1f) },
            modifier = Modifier.fillMaxWidth().height(${exp ? 12 : 6}.dp).padding(top = 6.dp),
            color = if (over) MaterialTheme.colorScheme.error else b.color,
            ${exp ? 'gapSize = 4.dp, // M3 Expressive: gap + default stop indicator' : ''}
        )
        Text(
            if (over) "${cur}\${(b.spent - b.limit).toInt()} over budget" else "${cur}\${(b.limit - b.spent).toInt()} left",
            style = MaterialTheme.typography.labelMedium,
            color = if (over) MaterialTheme.colorScheme.error else MaterialTheme.colorScheme.onSurfaceVariant,
        )
    }
}

@Composable
fun Budgets() {
    val budgets = listOf(
        ${rows.map((r) => `Budget(${q(r.name)}, ${r.spent}f, ${r.limit}f, ${kColor(r.color)})`).join(',\n        ')}
    )
    Card(shape = RoundedCornerShape(${exp ? 28 : 24}.dp), colors = CardDefaults.cardColors(containerColor = ${kSurface(s)})) {
        Column(Modifier.padding(20.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(${q(title)}, Modifier.weight(1f), style = MaterialTheme.typography.titleMedium)
                ${daysLeft ? `SuggestionChip(onClick = {}, label = { Text(${q(daysLeft)}) })` : ''}
            }
            budgets.forEach { BudgetRow(it) }
        }
    }
}`,
  };
};

/* ------------------------------------------------------------------ */
/* 9. Activity heatmap                                                 */
/* ------------------------------------------------------------------ */

const heatmap: Gen = (s) => {
  const title = str(s, 'title', 'Activity');
  const streak = num(s, 'streak', 0);
  const weeks = num(s, 'weeks', 26);
  const scale = pipes(s, 'scale');
  const pal = scale.length === 5 ? scale : isDark(s) ? ['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353'] : ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39'];
  const month = ['web-calendar', 'ios-month', 'm3-month'].includes(str(s, 'kind'));
  const total = str(s, 'total');
  return {
    react: `const PALETTE = [${pal.map(q).join(', ')}];

/** counts: one number per day, oldest first (${month ? 'one month' : `${weeks} weeks × 7`}). */
export function ActivityHeatmap({ counts, max = 10 }: { counts: number[]; max?: number }) {
  const level = (n: number) => (n === 0 ? 0 : Math.min(4, Math.ceil((n / max) * 4)));
  return (
    <figure className="p-5 ${surface(s)}">
      <figcaption className="mb-3 flex items-center justify-between gap-2">
        <span>
          <span className="block text-[15px] font-semibold">${title}</span>
          ${total ? `<span className="block text-[13px] opacity-60">${total}</span>` : ''}
        </span>
        ${streak ? `<span className="rounded-full bg-[#fff4e5] px-2.5 py-1 text-[13px] font-semibold text-[#c4320a]">🔥 ${streak}-day streak</span>` : ''}
      </figcaption>
      <div
        role="grid"
        aria-label=${q(`${title} heatmap`)}
        className="grid gap-[3px]"
        style={{ ${month ? "gridTemplateColumns: 'repeat(7, minmax(0, 1fr))'" : "gridAutoFlow: 'column', gridTemplateRows: 'repeat(7, 11px)', gridAutoColumns: '11px'"} }}
      >
        {counts.map((n, i) => (
          <span
            key={i}
            role="gridcell"
            aria-label={\`\${n} on day \${i + 1}\`}
            title={\`\${n} on day \${i + 1}\`}
            className="${month ? 'grid aspect-square place-items-center rounded-lg text-xs font-medium' : 'rounded-[2.5px]'}"
            style={{ background: PALETTE[level(n)] }}
          >${month ? '{i + 1}' : ''}</span>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-end gap-1 text-[11px] opacity-70" aria-hidden>
        Less {PALETTE.map((c) => <span key={c} className="size-[11px] rounded-[2.5px]" style={{ background: c }} />)} More
      </div>
    </figure>
  );
}`,
    swiftui: `import SwiftUI

struct ActivityHeatmap: View {
    /// One value per day, oldest first.
    let counts: [Int]
    var maxCount = 10
    let palette: [Color] = [${pal.map((c) => swiftColor(c, 'Color(.systemFill)')).join(', ')}]

    private func level(_ n: Int) -> Int { n == 0 ? 0 : min(4, Int((Double(n) / Double(maxCount) * 4).rounded(.up))) }

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack {
                VStack(alignment: .leading) {
                    Text(${q(title)}).font(.headline)
                    ${total ? `Text(${q(total)}).font(.footnote).foregroundStyle(.secondary)` : ''}
                }
                Spacer()
                ${streak ? `Label("${streak}-day streak", systemImage: "flame.fill")
                    .font(.footnote.weight(.semibold))
                    .foregroundStyle(.orange)
                    .padding(.horizontal, 10).padding(.vertical, 4)
                    .background(.orange.opacity(0.12), in: Capsule())` : ''}
            }
            ${
              month
                ? `LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 6), count: 7), spacing: 6) {
                ForEach(counts.indices, id: \\.self) { i in
                    Text("\\(i + 1)")
                        .font(.footnote.weight(.medium))
                        .frame(maxWidth: .infinity, minHeight: 36)
                        .background(palette[level(counts[i])], in: Circle())
                        .accessibilityLabel("Day \\(i + 1), \\(counts[i]) minutes")
                }
            }`
                : `LazyHGrid(rows: Array(repeating: GridItem(.fixed(12), spacing: 3), count: 7), spacing: 3) {
                ForEach(counts.indices, id: \\.self) { i in
                    RoundedRectangle(cornerRadius: 3.5)
                        .fill(palette[level(counts[i])])
                        .frame(width: 12, height: 12)
                        .accessibilityLabel("\\(counts[i]) on day \\(i + 1)")
                }
            }`
            }
        }
        .padding(16)
        ${swiftBg(s)}
    }
}`,
    compose: `${K_IMPORTS}
import androidx.compose.foundation.lazy.grid.*

@Composable
fun ActivityHeatmap(counts: List<Int>, maxCount: Int = 10) {
    val palette = listOf(${pal.map((c) => kColor(c, 'MaterialTheme.colorScheme.surfaceVariant')).join(', ')})
    fun level(n: Int) = if (n == 0) 0 else minOf(4, kotlin.math.ceil(n.toFloat() / maxCount * 4).toInt())
    Card(shape = RoundedCornerShape(24.dp), colors = CardDefaults.cardColors(containerColor = ${kSurface(s)})) {
        Column(Modifier.padding(20.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) {
                    Text(${q(title)}, style = MaterialTheme.typography.titleMedium)
                    ${total ? `Text(${q(total)}, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)` : ''}
                }
                ${streak ? `AssistChip(onClick = {}, label = { Text("🔥 ${streak}-day streak") })` : ''}
            }
            ${
              month
                ? `LazyVerticalGrid(GridCells.Fixed(7), Modifier.height(260.dp).padding(top = 16.dp), verticalArrangement = Arrangement.spacedBy(6.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                items(counts.size) { i ->
                    Box(Modifier.aspectRatio(1f).background(palette[level(counts[i])], if (level(counts[i]) == 4) CircleShape else RoundedCornerShape(12.dp)), contentAlignment = Alignment.Center) {
                        Text("\${i + 1}", style = MaterialTheme.typography.labelLarge)
                    }
                }
            }`
                : `LazyHorizontalGrid(GridCells.Fixed(7), Modifier.height(112.dp).padding(top = 16.dp), verticalArrangement = Arrangement.spacedBy(3.dp), horizontalArrangement = Arrangement.spacedBy(3.dp)) {
                items(counts.size) { i ->
                    Box(Modifier.size(12.dp).background(palette[level(counts[i])], RoundedCornerShape(4.dp)))
                }
            }`
            }
        }
    }
}`,
  };
};

/* ------------------------------------------------------------------ */
/* 10. Leaderboard                                                     */
/* ------------------------------------------------------------------ */

const leaderboard: Gen = (s) => {
  const title = str(s, 'title', 'Leaderboard');
  const unit = str(s, 'unit');
  const rows = pipes(s, 'rows').map(parts).map(([rank = '', name = '', score = '', change = '0', you = '']) => ({ rank: Number(rank) || 0, name, score, change: Number(change) || 0, you: you === 'you' }));
  const podium = str(s, 'kind').includes('podium') || ['web-glassdark', 'ios-glass'].includes(str(s, 'kind'));
  return {
    react: `import { ChevronUp, ChevronDown, Minus, Crown } from 'lucide-react';

const ROWS = [
  ${rows.map((r) => `{ rank: ${r.rank}, name: ${q(r.name)}, score: ${q(r.score)}, change: ${r.change}, you: ${r.you} }`).join(',\n  ')}
];
const MEDAL = ['#f5b301', '#a8b2bd', '#c97a3d'];
const initials = (n: string) => n.split(' ').map((p) => p[0]).slice(0, 2).join('');

function RankChange({ change }: { change: number }) {
  if (!change) return <Minus size={12} className="opacity-40" aria-label="No change" />;
  const Up = change > 0;
  return (
    <span className={\`inline-flex items-center text-xs font-semibold \${Up ? 'text-[#079455]' : 'text-[#d92d20]'}\`} aria-label={\`\${Up ? 'Up' : 'Down'} \${Math.abs(change)}\`}>
      {Up ? <ChevronUp size={13} /> : <ChevronDown size={13} />}{Math.abs(change)}
    </span>
  );
}

export function Leaderboard() {
  ${podium ? 'const [first, second, third] = ROWS;' : ''}
  return (
    <section aria-labelledby="lb-title" className="w-[380px] overflow-hidden ${surface(s)}">
      <h2 id="lb-title" className="px-4 pt-4 text-base font-semibold">${title}</h2>
      ${
        podium
          ? `<ol className="grid grid-cols-3 items-end gap-2 px-4 pt-4" aria-label="Top three">
        {[second, first, third].map((r, i) => (
          <li key={r.rank} className="flex flex-col items-center">
            {r.rank === 1 && <Crown size={20} fill={MEDAL[0]} color={MEDAL[0]} aria-hidden />}
            <span className="grid size-12 place-items-center rounded-full bg-indigo-500 font-bold text-white" style={{ boxShadow: \`0 0 0 2px #fff, 0 0 0 4px \${MEDAL[r.rank - 1]}\` }}>{initials(r.name)}</span>
            <span className="mt-2 text-[13px] font-semibold">{r.name.split(' ')[0]}</span>
            <span className="text-xs opacity-60">{r.score}${unit ? ` ${unit}` : ''}</span>
            <span className="mt-2 grid w-full place-items-start justify-center rounded-t-xl pt-2 text-xl font-extrabold" style={{ height: [68, 92, 52][i], background: \`\${MEDAL[r.rank - 1]}40\` }}>{r.rank}</span>
          </li>
        ))}
      </ol>`
          : ''
      }
      <ol className="mt-2" start={${podium ? 4 : 1}}>
        {ROWS${podium ? '.slice(3)' : ''}.map((r) => (
          <li key={r.rank} {...(r.you ? { 'aria-current': 'true' as const } : {})} className={\`flex min-h-[52px] items-center gap-3 border-t border-black/5 px-4 \${r.you ? 'bg-indigo-500/10' : ''}\`}>
            <span className="w-6 text-center text-sm font-semibold opacity-60">{r.rank}</span>
            <span className="grid size-[34px] place-items-center rounded-full bg-slate-500 text-xs font-bold text-white">{initials(r.name)}</span>
            <span className="min-w-0 flex-1 truncate text-sm font-medium">{r.name}{r.you && <b className="ml-1.5 text-xs text-indigo-600">You</b>}</span>
            <span className="text-sm font-semibold tabular-nums">{r.score}</span>
            <span className="w-8 text-right"><RankChange change={r.change} /></span>
          </li>
        ))}
      </ol>
    </section>
  );
}`,
    swiftui: `import SwiftUI

struct Ranked: Identifiable {
    var id: Int { rank }
    let rank: Int
    let name: String
    let score: String
    let change: Int
    var isMe = false
}

struct LeaderboardRow: View {
    let entry: Ranked
    private let medals: [Color] = [.yellow, .gray, .brown]
    var body: some View {
        HStack(spacing: 12) {
            if entry.rank <= 3 {
                Text("\\(entry.rank)").font(.caption.bold()).foregroundStyle(.white)
                    .frame(width: 24, height: 24).background(medals[entry.rank - 1], in: Circle())
            } else {
                Text("\\(entry.rank)").font(.subheadline.weight(.semibold)).foregroundStyle(.secondary).frame(width: 24)
            }
            Text(entry.name.split(separator: " ").compactMap(\\.first).prefix(2).map(String.init).joined())
                .font(.caption.bold()).foregroundStyle(.white)
                .frame(width: 34, height: 34).background(.indigo.gradient, in: Circle())
            Text(entry.name).fontWeight(entry.isMe ? .bold : .regular).lineLimit(1)
            Spacer()
            Text(entry.score${unit ? ` + " ${unit}"` : ''}).fontWeight(.semibold).monospacedDigit()
            Group {
                if entry.change == 0 { Image(systemName: "minus").foregroundStyle(.tertiary) }
                else { Label("\\(abs(entry.change))", systemImage: entry.change > 0 ? "chevron.up" : "chevron.down")
                        .foregroundStyle(entry.change > 0 ? .green : .red) }
            }
            .font(.caption.weight(.semibold))
            .frame(width: 36, alignment: .trailing)
        }
        .listRowBackground(entry.isMe ? Color.accentColor.opacity(0.1) : nil)
        .accessibilityElement(children: .combine)
    }
}

struct LeaderboardView: View {
    let entries: [Ranked] = [
        ${rows.map((r) => `Ranked(rank: ${r.rank}, name: ${q(r.name)}, score: ${q(r.score)}, change: ${r.change}${r.you ? ', isMe: true' : ''})`).join(',\n        ')}
    ]
    var body: some View {
        List(entries) { LeaderboardRow(entry: $0) }
            .listStyle(.insetGrouped)
            .navigationTitle(${q(title)})
    }
}`,
    compose: `${K_IMPORTS}
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.KeyboardArrowDown
import androidx.compose.material.icons.filled.KeyboardArrowUp
import androidx.compose.material.icons.filled.Remove

data class Ranked(val rank: Int, val name: String, val score: String, val change: Int, val isMe: Boolean = false)

private val Medals = listOf(Color(0xFFF5B301), Color(0xFFA8B2BD), Color(0xFFC97A3D))

@Composable
fun LeaderboardRow(r: Ranked) {
    ListItem(
        modifier = Modifier.background(if (r.isMe) MaterialTheme.colorScheme.secondaryContainer else Color.Transparent, RoundedCornerShape(16.dp)),
        leadingContent = {
            Box(
                Modifier.size(40.dp).background(
                    if (r.rank <= 3) Medals[r.rank - 1] else MaterialTheme.colorScheme.secondaryContainer,
                    if (r.rank <= 3) CircleShape else RoundedCornerShape(12.dp),
                ),
                contentAlignment = Alignment.Center,
            ) { Text("\${r.rank}", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold) }
        },
        headlineContent = { Text(if (r.isMe) "\${r.name} (You)" else r.name, maxLines = 1, overflow = TextOverflow.Ellipsis) },
        trailingContent = {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(r.score, style = MaterialTheme.typography.titleSmall)
                Spacer(Modifier.width(8.dp))
                when {
                    r.change > 0 -> Icon(Icons.Filled.KeyboardArrowUp, "Up \${r.change}", tint = Color(0xFF146C2E))
                    r.change < 0 -> Icon(Icons.Filled.KeyboardArrowDown, "Down \${-r.change}", tint = MaterialTheme.colorScheme.error)
                    else -> Icon(Icons.Filled.Remove, "No change", tint = MaterialTheme.colorScheme.outline)
                }
            }
        },
        colors = ListItemDefaults.colors(containerColor = Color.Transparent),
    )
}

@Composable
fun Leaderboard() {
    val rows = listOf(
        ${rows.map((r) => `Ranked(${r.rank}, ${q(r.name)}, ${q(r.score)}, ${r.change}${r.you ? ', isMe = true' : ''})`).join(',\n        ')}
    )
    Column(Modifier.padding(12.dp)) {
        Text(${q(title)}, style = MaterialTheme.typography.headlineSmall, modifier = Modifier.padding(4.dp, 4.dp, 4.dp, 12.dp))
        rows.forEach { LeaderboardRow(it) }
    }
}`,
  };
};

/* ------------------------------------------------------------------ */

export const CODEGEN_B06: Record<string, (s: ComponentSpec) => Record<Lang, string>> = {
  'kpi-card': kpiCard,
  'line-chart': lineChart,
  'bar-chart': barChart,
  'donut-chart': donutChart,
  'sparkline-row': sparklineRow,
  'transaction-row': transactionRow,
  'balance-card': balanceCard,
  'budget-progress': budgetProgress,
  'activity-heatmap': heatmap,
  'leaderboard': leaderboard,
};
