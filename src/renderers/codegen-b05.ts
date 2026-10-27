/**
 * Code templates for batch 05 (commerce, see b05.tsx). Each generator reads the same flat spec as
 * its renderer and returns React + Tailwind, SwiftUI and Jetpack Compose (Material 3).
 */
import type { ComponentSpec } from '../types';
import { list, num, str } from './util';

type Lang = 'react' | 'swiftui' | 'compose';
type Gen = (s: ComponentSpec) => Record<Lang, string>;

const q = (s: string) => JSON.stringify(s);
const pipes = (s: ComponentSpec, k: string) => {
  const raw = str(s, k);
  return raw ? raw.split('|').map((x) => x.trim()) : [];
};
const nums = (s: ComponentSpec, k: string) => list(s, k).map(Number).filter((n) => !Number.isNaN(n));
const hex = (h: string, fb: string) => (/^#[0-9a-f]{6}$/i.test(h) ? h : fb);
function swiftColor(h: string): string {
  const x = h.replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(x)) return '.accentColor';
  const [r, g, b] = [0, 2, 4].map((i) => (parseInt(x.slice(i, i + 2), 16) / 255).toFixed(3));
  return `Color(red: ${r}, green: ${g}, blue: ${b})`;
}
function kColor(h: string): string {
  const x = h.replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(x)) return 'MaterialTheme.colorScheme.primary';
  return `Color(0xFF${x.toUpperCase()})`;
}
const accentOf = (s: ComponentSpec, fb = '#3b5bdb') => hex(str(s, 'accent'), fb);
const or = (v: string | undefined, fb: string) => (v === undefined || v === '' ? fb : v);
const kt = (s: string) => JSON.stringify(s).replace(/\$/g, '\\$');

/* ------------------------------------------------------------ product card */
const productCard: Gen = (s) => {
  const name = or(pipes(s, 'names')[0], 'Product');
  const brand = or(pipes(s, 'brands')[0], '');
  const price = or(pipes(s, 'prices')[0], '$0');
  const was = or(pipes(s, 'wases')[0], '');
  const badge = or(pipes(s, 'badges')[0], '');
  const rating = nums(s, 'ratings')[0] ?? 4.7;
  const reviews = or(pipes(s, 'reviews')[0], '0');
  const sw = list(s, 'swatches').map((c) => hex(c, '#101828'));
  const swatches = sw.length ? sw : ['#101828'];
  const a = accentOf(s, '#101828');
  return {
    react: `const swatches = ${JSON.stringify(swatches)};

export function ProductCard({ liked, onToggleLike }: { liked: boolean; onToggleLike: () => void }) {
  return (
    <article className="group w-[300px]">
      <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-gray-100">
        <img src="/products/item.jpg" alt=${q(name)} className="size-full object-cover transition group-hover:scale-[1.03]" />
        ${badge ? `<span className="absolute left-3 top-3 rounded-md bg-gray-900 px-2 py-1 text-xs font-semibold text-white">${badge}</span>` : ''}
        <button
          type="button"
          onClick={onToggleLike}
          aria-pressed={liked}
          aria-label={liked ? 'Remove ${name.replace(/'/g, '')} from wishlist' : 'Save ${name.replace(/'/g, '')} to wishlist'}
          className="absolute right-2.5 top-2.5 grid size-9 place-items-center rounded-full bg-white shadow-sm"
        >
          <Heart className={liked ? 'size-4 fill-rose-600 text-rose-600' : 'size-4 text-gray-900'} aria-hidden />
        </button>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <ul className="flex gap-1.5" aria-label="Colours">
          {swatches.map((c, i) => (
            <li key={c} className={\`size-3.5 rounded-full ring-1 ring-black/10 \${i === 0 ? 'ring-2 ring-offset-2 ring-gray-900' : ''}\`} style={{ background: c }} />
          ))}
        </ul>
        <p className="flex items-center gap-1 text-sm text-gray-500">
          <Star className="size-3.5 fill-amber-500 text-amber-500" aria-hidden />
          <span className="font-semibold text-gray-900">${rating}</span> (${reviews})
          <span className="sr-only">out of 5 stars</span>
        </p>
      </div>
      ${brand ? `<p className="mt-1 text-sm text-gray-500">${brand}</p>` : ''}
      <h3 className="truncate text-[15px] font-medium text-gray-900">${name}</h3>
      <p className="flex items-baseline gap-1.5 text-[15px] font-semibold">
        <span className="${was ? 'text-red-600' : 'text-gray-900'}">${price}</span>
        ${was ? `<s className="text-[13px] font-normal text-gray-500"><span className="sr-only">Was </span>${was}</s>` : ''}
      </p>
      <button className="mt-3 h-10 w-full rounded-full text-sm font-semibold text-white" style={{ background: '${a}' }}>Add to bag</button>
    </article>
  );
}`,
    swiftui: `struct ProductCard: View {
    @State private var liked = false
    let swatches: [Color] = [${swatches.map(swiftColor).join(', ')}]

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            ZStack(alignment: .topTrailing) {
                Image("product")
                    .resizable().scaledToFill()
                    .frame(height: 190)
                    .clipShape(.rect(cornerRadius: 12))
                Button { liked.toggle() } label: {
                    Image(systemName: liked ? "heart.fill" : "heart")
                        .foregroundStyle(liked ? .red : .primary)
                        .frame(width: 34, height: 34)
                        .glassEffect(.regular, in: .circle)
                }
                .padding(8)
                .accessibilityLabel(liked ? "Remove from Saved" : "Save")
            }${badge ? `
            .overlay(alignment: .topLeading) {
                Text(${q(badge)}).font(.caption.weight(.semibold))
                    .padding(.horizontal, 7).padding(.vertical, 2)
                    .background(.white, in: .rect(cornerRadius: 6)).padding(8)
            }` : ''}
            Text(${q(name)}).font(.subheadline.weight(.semibold)).lineLimit(1)
            HStack(spacing: 6) {
                Text(${q(price)}).foregroundStyle(${was ? '.red' : '.primary'})
                ${was ? `Text(${q(was)}).strikethrough().foregroundStyle(.secondary).font(.footnote)` : ''}
            }
            .font(.subheadline.weight(.semibold))
            HStack(spacing: 6) {
                ForEach(swatches.indices, id: \\.self) { i in
                    Circle().fill(swatches[i]).frame(width: 12, height: 12)
                        .overlay(Circle().strokeBorder(.black.opacity(0.12)))
                }
            }
        }
    }
}`,
    compose: `@Composable
fun ProductCard(liked: Boolean, onToggleLike: () -> Unit, onAdd: () -> Unit) {
    OutlinedCard(shape = RoundedCornerShape(12.dp)) {
        Box {
            Image(
                painter = painterResource(R.drawable.product),
                contentDescription = ${kt(name)},
                contentScale = ContentScale.Crop,
                modifier = Modifier.fillMaxWidth().height(160.dp)
            )${badge ? `
            Surface(
                color = MaterialTheme.colorScheme.primaryContainer,
                shape = RoundedCornerShape(8.dp),
                modifier = Modifier.padding(8.dp)
            ) { Text(${kt(badge)}, style = MaterialTheme.typography.labelMedium, modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)) }` : ''}
            IconToggleButton(checked = liked, onCheckedChange = { onToggleLike() }, modifier = Modifier.align(Alignment.TopEnd)) {
                Icon(
                    if (liked) Icons.Filled.Favorite else Icons.Outlined.FavoriteBorder,
                    contentDescription = if (liked) "Remove from wishlist" else "Save to wishlist"
                )
            }
        }
        Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(${kt(name)}, style = MaterialTheme.typography.titleSmall, maxLines = 1, overflow = TextOverflow.Ellipsis)
            Text("★ ${rating} (${reviews})", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.Bottom) {
                Text(${kt(price)}, style = MaterialTheme.typography.titleMedium, color = ${was ? 'MaterialTheme.colorScheme.error' : 'MaterialTheme.colorScheme.onSurface'})
                ${was ? `Text(${kt(was)}, style = MaterialTheme.typography.bodySmall.copy(textDecoration = TextDecoration.LineThrough))` : ''}
            }
            Button(onClick = onAdd, modifier = Modifier.fillMaxWidth(), colors = ButtonDefaults.buttonColors(containerColor = ${kColor(a)})) { Text("Add to bag") }
        }
    }
}`,
  };
};

/* ----------------------------------------------------------- pricing table */
const pricingTable: Gen = (s) => {
  const plans = pipes(s, 'plans');
  const monthly = pipes(s, 'monthly');
  const yearly = pipes(s, 'yearly');
  const feats = pipes(s, 'features').map((f) => f.split(';').map((x) => x.trim()).filter(Boolean));
  const blurbs = pipes(s, 'blurbs');
  const hl = num(s, 'highlight', 1);
  const per = str(s, 'per', '/mo');
  const a = accentOf(s);
  const data = plans.map((p, i) => ({ name: p, monthly: monthly[i] ?? '', yearly: yearly[i] ?? monthly[i] ?? '', blurb: blurbs[i] ?? '', features: feats[i] ?? [] }));
  const yearlyOn = str(s, 'billing', 'yearly') === 'yearly';
  return {
    react: `const plans = ${JSON.stringify(data, null, 2)};

export function PricingTable() {
  const [yearly, setYearly] = useState(${yearlyOn});
  const [selected, setSelected] = useState(${hl});
  return (
    <section aria-labelledby="pricing-title" className="space-y-4">
      <h2 id="pricing-title" className="text-center text-xl font-bold text-gray-900">${str(s, 'title', 'Plans')}</h2>
      <div role="radiogroup" aria-label="Billing period" className="mx-auto flex w-fit rounded-full bg-gray-100 p-1 text-sm font-semibold">
        {['Monthly', 'Yearly'].map((t, i) => (
          <button key={t} role="radio" aria-checked={yearly === (i === 1)} onClick={() => setYearly(i === 1)}
            className={\`h-8 rounded-full px-3 \${yearly === (i === 1) ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'}\`}>
            {t}{i === 1 && <span className="ml-1.5 rounded-full bg-emerald-50 px-1.5 text-xs text-emerald-700">${str(s, 'save', 'Save 20%')}</span>}
          </button>
        ))}
      </div>
      <ul className="grid grid-cols-3 gap-2">
        {plans.map((p, i) => (
          <li key={p.name}>
            <button type="button" onClick={() => setSelected(i)} aria-pressed={selected === i}
              className="flex h-full w-full flex-col gap-2 rounded-xl bg-white p-3 text-left ring-1 ring-gray-200 aria-pressed:ring-2"
              style={{ boxShadow: selected === i ? '0 0 0 2px ${a}' : 'none' }}>
              {i === ${hl} && <span className="w-fit rounded-full px-2 text-[11px] font-bold text-white" style={{ background: '${a}' }}>Most popular</span>}
              <span className="text-sm font-semibold">{p.name}</span>
              <span className="text-2xl font-bold">{yearly ? p.yearly : p.monthly}<span className="text-xs font-normal text-gray-500">${per}</span></span>
              <span className="text-xs text-gray-500">{p.blurb}</span>
              <ul className="space-y-1.5 text-xs text-gray-700">
                {p.features.map((f) => <li key={f} className="flex gap-1.5"><Check className="size-3 text-emerald-600" aria-hidden />{f}</li>)}
              </ul>
            </button>
          </li>
        ))}
      </ul>
      ${str(s, 'enterprise') ? `<p className="flex justify-between rounded-lg bg-gray-100 px-3 py-2.5 text-sm text-gray-700">${str(s, 'enterprise')} <a href="/contact-sales" className="font-semibold text-gray-900">Contact sales →</a></p>` : ''}
    </section>
  );
}`,
    swiftui: `struct PricingView: View {
    enum Period: String, CaseIterable { case monthly = "Monthly", yearly = "Yearly" }
    struct Plan: Identifiable { let id: String; let monthly: String; let yearly: String; let blurb: String; let features: [String] }
    let plans: [Plan] = [
${data.map((p) => `        Plan(id: ${q(p.name)}, monthly: ${q(p.monthly)}, yearly: ${q(p.yearly)}, blurb: ${q(p.blurb)}, features: [${p.features.map(q).join(', ')}])`).join(',\n')}
    ]
    @State private var period: Period = .${yearlyOn ? 'yearly' : 'monthly'}
    @State private var selection = ${q(plans[hl] ?? plans[0] ?? '')}

    var body: some View {
        List {
            Picker("Billing", selection: $period) {
                ForEach(Period.allCases, id: \\.self) { Text($0.rawValue) }
            }
            .pickerStyle(.segmented)
            .listRowBackground(Color.clear)
            Section("Plans") {
                ForEach(plans) { plan in
                    Button { selection = plan.id } label: {
                        HStack {
                            VStack(alignment: .leading) {
                                Text(plan.id)
                                Text(plan.blurb).font(.footnote).foregroundStyle(.secondary)
                            }
                            Spacer()
                            Text(period == .yearly ? plan.yearly : plan.monthly).foregroundStyle(.secondary)
                            Image(systemName: "checkmark").opacity(selection == plan.id ? 1 : 0).foregroundStyle(.tint)
                        }
                    }
                    .tint(.primary)
                }
            }
            Section("Included") {
                ForEach(plans.first { $0.id == selection }?.features ?? [], id: \\.self) {
                    Label($0, systemImage: "checkmark.circle.fill").symbolRenderingMode(.multicolor)
                }
            }
        }
        .tint(${swiftColor(a)})
    }
}`,
    compose: `data class Plan(val name: String, val monthly: String, val yearly: String, val blurb: String, val features: List<String>)

private val plans = listOf(
${data.map((p) => `    Plan(${kt(p.name)}, ${kt(p.monthly)}, ${kt(p.yearly)}, ${kt(p.blurb)}, listOf(${p.features.map(kt).join(', ')}))`).join(',\n')}
)

@Composable
fun PricingPlans(onChoose: (Plan) -> Unit) {
    var yearly by remember { mutableStateOf(${yearlyOn}) }
    var selected by remember { mutableIntStateOf(${hl}) }
    Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        SingleChoiceSegmentedButtonRow(Modifier.fillMaxWidth()) {
            listOf("Monthly", "Yearly").forEachIndexed { i, label ->
                SegmentedButton(
                    selected = yearly == (i == 1),
                    onClick = { yearly = i == 1 },
                    shape = SegmentedButtonDefaults.itemShape(i, 2)
                ) { Text(label) }
            }
        }
        plans.forEachIndexed { i, plan ->
            val on = i == selected
            Card(
                onClick = { selected = i },
                colors = CardDefaults.cardColors(containerColor = if (on) MaterialTheme.colorScheme.primaryContainer else MaterialTheme.colorScheme.surfaceContainerLow),
                shape = RoundedCornerShape(16.dp)
            ) {
                Column(Modifier.padding(16.dp).fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text(plan.name, style = MaterialTheme.typography.titleMedium)
                        Text((if (yearly) plan.yearly else plan.monthly) + ${kt(per)}, style = MaterialTheme.typography.titleLarge)
                    }
                    if (on) {
                        plan.features.forEach { Row { Icon(Icons.Filled.Check, null); Spacer(Modifier.width(8.dp)); Text(it) } }
                        Button(onClick = { onChoose(plan) }, Modifier.fillMaxWidth()) { Text("Choose \${plan.name}") }
                    } else Text(plan.blurb, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
            }
        }
        TextButton(onClick = { /* open sales form */ }) { Text("Contact sales") }
    }
}`,
  };
};

/* --------------------------------------------------------------- cart item */
const cartItem: Gen = (s) => {
  const names = pipes(s, 'names');
  const metas = pipes(s, 'metas');
  const prices = pipes(s, 'prices');
  const qtys = nums(s, 'qtys');
  const items = names.map((n, i) => ({ id: `line-${i + 1}`, name: n, variant: metas[i] ?? '', price: prices[i] ?? '', qty: qtys[i] ?? 1 }));
  const first = items[0] ?? { id: 'line-1', name: 'Item', variant: '', price: '$0', qty: 1 };
  return {
    react: `type Line = { id: string; name: string; variant: string; price: string; qty: number };
const initial: Line[] = ${JSON.stringify(items, null, 2)};

export function CartLines() {
  const [lines, setLines] = useState(initial);
  const setQty = (id: string, qty: number) =>
    setLines((ls) => (qty <= 0 ? ls.filter((l) => l.id !== id) : ls.map((l) => (l.id === id ? { ...l, qty } : l))));
  return (
    <ul className="divide-y divide-gray-200" aria-label="Items in your bag">
      {lines.map((l) => (
        <li key={l.id} className="flex gap-3.5 py-4">
          <img src={\`/products/\${l.id}.jpg\`} alt="" className="h-24 w-[84px] rounded-lg bg-gray-100 object-cover" />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="flex justify-between gap-2">
              <h3 className="text-sm font-semibold text-gray-900">{l.name}</h3>
              <p className="text-sm font-semibold tabular-nums">{l.price}</p>
            </div>
            <p className="text-sm text-gray-500">{l.variant}</p>
            <div className="mt-auto flex items-center justify-between">
              <div className="flex h-8 items-center rounded-lg ring-1 ring-gray-300" role="group" aria-label={\`Quantity for \${l.name}\`}>
                <button className="grid size-8 place-items-center" aria-label={l.qty === 1 ? \`Remove \${l.name}\` : 'Decrease quantity'} onClick={() => setQty(l.id, l.qty - 1)}>
                  {l.qty === 1 ? <Trash2 className="size-4" aria-hidden /> : <Minus className="size-4" aria-hidden />}
                </button>
                <output className="min-w-5 text-center text-sm font-semibold tabular-nums" aria-live="polite">{l.qty}</output>
                <button className="grid size-8 place-items-center" aria-label="Increase quantity" onClick={() => setQty(l.id, l.qty + 1)}>
                  <Plus className="size-4" aria-hidden />
                </button>
              </div>
              <button className="text-sm text-gray-500 underline underline-offset-4" onClick={() => setQty(l.id, 0)}>Remove</button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}`,
    swiftui: `struct CartLine: Identifiable { let id: String; let name: String; let variant: String; let price: String; var qty: Int }

struct BagView: View {
    @State private var lines: [CartLine] = [
${items.map((l) => `        CartLine(id: ${q(l.id)}, name: ${q(l.name)}, variant: ${q(l.variant)}, price: ${q(l.price)}, qty: ${l.qty})`).join(',\n')}
    ]

    var body: some View {
        List {
            ForEach($lines) { $line in
                HStack(spacing: 12) {
                    Image(line.id).resizable().scaledToFill()
                        .frame(width: 64, height: 64).clipShape(.rect(cornerRadius: 10))
                    VStack(alignment: .leading, spacing: 2) {
                        Text(line.name).font(.headline).lineLimit(1)
                        Text(line.variant).font(.footnote).foregroundStyle(.secondary)
                        Text(line.price)
                    }
                    Spacer()
                    Stepper("Quantity \\(line.qty)", value: $line.qty, in: 1...10).labelsHidden().fixedSize()
                }
                .swipeActions(edge: .trailing, allowsFullSwipe: true) {
                    Button(role: .destructive) { lines.removeAll { $0.id == line.id } } label: { Label("Delete", systemImage: "trash") }
                    Button { /* move to Saved */ } label: { Label("Save", systemImage: "heart") }.tint(.orange)
                }
            }
        }
        .listStyle(.insetGrouped)
        .navigationTitle("Bag")
    }
}`,
    compose: `@Composable
fun CartLineItem(name: String = ${kt(first.name)}, variant: String = ${kt(first.variant)}, price: String = ${kt(first.price)}, onRemove: () -> Unit) {
    var qty by remember { mutableIntStateOf(${first.qty}) }
    val dismiss = rememberSwipeToDismissBoxState(confirmValueChange = { if (it == SwipeToDismissBoxValue.EndToStart) onRemove(); true })
    SwipeToDismissBox(
        state = dismiss,
        enableDismissFromStartToEnd = false,
        backgroundContent = {
            Box(Modifier.fillMaxSize().background(MaterialTheme.colorScheme.errorContainer).padding(horizontal = 24.dp), contentAlignment = Alignment.CenterEnd) {
                Icon(Icons.Outlined.Delete, contentDescription = "Remove", tint = MaterialTheme.colorScheme.onErrorContainer)
            }
        }
    ) {
        ListItem(
            leadingContent = { Image(painterResource(R.drawable.product), null, Modifier.size(80.dp).clip(RoundedCornerShape(12.dp)), contentScale = ContentScale.Crop) },
            headlineContent = { Text(name, maxLines = 1, overflow = TextOverflow.Ellipsis) },
            supportingContent = { Column { Text(variant); Text(price, style = MaterialTheme.typography.titleMedium) } },
            trailingContent = {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    IconButton(onClick = { if (qty == 1) onRemove() else qty-- }) {
                        Icon(if (qty == 1) Icons.Outlined.Delete else Icons.Filled.Remove, contentDescription = if (qty == 1) "Remove" else "Decrease")
                    }
                    Text("$qty", style = MaterialTheme.typography.labelLarge)
                    IconButton(onClick = { qty++ }) { Icon(Icons.Filled.Add, contentDescription = "Increase") }
                }
            }
        )
    }
}`,
  };
};

/* ------------------------------------------------------------ order summary */
const orderSummary: Gen = (s) => {
  const labels = pipes(s, 'labels');
  const values = pipes(s, 'values');
  const rows = labels.map((l, i) => ({ label: l, value: values[i] ?? '' }));
  const total = str(s, 'total', '$0.00');
  const eta = str(s, 'eta');
  const cta = str(s, 'cta', 'Place order');
  const a = accentOf(s);
  const good = (v: string) => /^[−-]/.test(v) || /free/i.test(v);
  return {
    react: `const lines = ${JSON.stringify(rows, null, 2)};

export function OrderSummary({ onPlaceOrder, placing }: { onPlaceOrder: () => void; placing: boolean }) {
  return (
    <section aria-labelledby="summary-title" className="w-[380px] space-y-4 rounded-2xl bg-white p-5 ring-1 ring-gray-200">
      <h2 id="summary-title" className="text-[17px] font-semibold text-gray-900">${str(s, 'title', 'Order summary')}</h2>
      <dl className="space-y-2.5 text-sm">
        {lines.map((l) => (
          <div key={l.label} className="flex justify-between">
            <dt className="text-gray-500">{l.label}</dt>
            <dd className={\`font-medium tabular-nums \${/^[−-]/.test(l.value) || /free/i.test(l.value) ? 'text-emerald-700' : 'text-gray-900'}\`}>{l.value}</dd>
          </div>
        ))}
        <div className="flex items-baseline justify-between border-t border-gray-200 pt-3.5">
          <dt className="text-base font-semibold text-gray-900">Total</dt>
          <dd className="text-[22px] font-bold tabular-nums text-gray-900">${total}</dd>
        </div>
      </dl>
      ${eta ? `<p className="flex items-center gap-2 rounded-lg bg-gray-50 px-3 py-2.5 text-sm text-gray-700"><Truck className="size-4 text-gray-500" aria-hidden />${eta}</p>` : ''}
      <button onClick={onPlaceOrder} disabled={placing} aria-busy={placing}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-lg text-[15px] font-semibold text-white disabled:opacity-60"
        style={{ background: '${a}' }}>
        <Lock className="size-4" aria-hidden /> {placing ? 'Placing order…' : ${q(cta)}}
      </button>
    </section>
  );
}`,
    swiftui: `struct OrderSummaryView: View {
    let lines: [(String, String)] = [
${rows.map((r) => `        (${q(r.label)}, ${q(r.value)})`).join(',\n')}
    ]
    var onPlaceOrder: () -> Void = {}

    var body: some View {
        List {
            Section {
                ForEach(lines, id: \\.0) { line in
                    LabeledContent(line.0) {
                        Text(line.1).foregroundStyle(line.1.hasPrefix("−") || line.1.hasPrefix("-") || line.1 == "Free" ? .green : .secondary)
                    }
                }
                LabeledContent("Total") { Text(${q(total)}).fontWeight(.semibold).foregroundStyle(.primary) }
                    .fontWeight(.semibold)
            } header: { Text("Summary") } footer: { Text(${q(eta)}) }
        }
        .listStyle(.insetGrouped)
        .safeAreaInset(edge: .bottom) {
            HStack {
                VStack(alignment: .leading) {
                    Text(${q(total)}).font(.title3.bold())
                    Text(${q(eta)}).font(.caption).foregroundStyle(.secondary)
                }
                Spacer()
                Button(${q(cta)}, action: onPlaceOrder)
                    .buttonStyle(.borderedProminent).buttonBorderShape(.capsule).controlSize(.large)
            }
            .padding(.horizontal, 20).padding(.vertical, 10)
            .glassEffect(.regular, in: .capsule)
            .padding(.horizontal, 12)
        }
        .tint(${swiftColor(a)})
    }
}`,
    compose: `@Composable
fun OrderSummary(onPlaceOrder: () -> Unit) {
    val lines = listOf(
${rows.map((r) => `        ${kt(r.label)} to ${kt(r.value)}`).join(',\n')}
    )
    Scaffold(
        bottomBar = {
            Surface(color = MaterialTheme.colorScheme.surfaceContainer) {
                Row(Modifier.fillMaxWidth().padding(16.dp), verticalAlignment = Alignment.CenterVertically) {
                    Column(Modifier.weight(1f)) {
                        Text("Total", style = MaterialTheme.typography.labelMedium)
                        Text(${kt(total)}, style = MaterialTheme.typography.headlineSmall)
                    }
                    Button(onClick = onPlaceOrder, shape = RoundedCornerShape(16.dp), modifier = Modifier.height(56.dp)) { Text(${kt(cta)}) }
                }
            }
        }
    ) { padding ->
        OutlinedCard(Modifier.padding(padding).padding(16.dp)) {
            Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                lines.forEach { (label, value) ->
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text(label, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        Text(value, color = if (value.startsWith("−") || value.startsWith("-") || value == "Free") Color(0xFF146C2E) else MaterialTheme.colorScheme.onSurface)
                    }
                }
                HorizontalDivider()
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("Total", style = MaterialTheme.typography.titleMedium)
                    Text(${kt(total)}, style = MaterialTheme.typography.titleLarge)
                }
                ${eta ? `Text(${kt(eta)}, style = MaterialTheme.typography.bodyMedium)` : ''}
            }
        }
    }
}
// Savings rows: ${rows.filter((r) => good(r.value)).map((r) => r.label).join(', ') || 'none'}`,
  };
};

/* ---------------------------------------------------------- payment methods */
const paymentMethods: Gen = (s) => {
  const methods = pipes(s, 'methods').map((m, i) => {
    const [type, title, sub] = m.split('·').map((x) => x.trim());
    return { id: `pm_${i + 1}`, type: type ?? 'card', title: title ?? '', sub: sub ?? '' };
  });
  const sel = num(s, 'selected', 0);
  const def = num(s, 'defaultIdx', 0);
  const add = str(s, 'add', 'Add new card');
  const a = accentOf(s, '#635bff');
  return {
    react: `const methods = ${JSON.stringify(methods, null, 2)};
const DEFAULT_ID = ${q(methods[def]?.id ?? '')};

export function PaymentMethods({ onAdd }: { onAdd: () => void }) {
  const [selected, setSelected] = useState(${q(methods[sel]?.id ?? '')});
  return (
    <fieldset className="w-[400px] space-y-2">
      <legend className="mb-3 text-base font-semibold text-gray-900">${str(s, 'title', 'Payment method')}</legend>
      {methods.map((m) => (
        <label key={m.id} className="flex cursor-pointer items-center gap-3 rounded-xl px-3.5 py-3 ring-1 ring-gray-200 has-[:checked]:ring-2" style={{ boxShadow: selected === m.id ? 'inset 0 0 0 2px ${a}' : 'none' }}>
          <input type="radio" name="payment" value={m.id} checked={selected === m.id} onChange={() => setSelected(m.id)} className="size-4" style={{ accentColor: '${a}' }} />
          <span className="grid h-[26px] w-[38px] place-items-center rounded bg-gray-100 text-[10px] font-extrabold uppercase text-gray-700" aria-hidden>{m.type.slice(0, 4)}</span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1.5 text-sm font-medium text-gray-900">
              {m.title}
              {m.id === DEFAULT_ID && <span className="rounded-full bg-gray-100 px-1.5 text-[11px] font-semibold text-gray-700">Default</span>}
            </span>
            <span className="block text-[13px] text-gray-500">{m.sub}</span>
          </span>
        </label>
      ))}
      <button type="button" onClick={onAdd} className="flex w-full items-center gap-3 rounded-xl border-[1.5px] border-dashed border-gray-300 px-3.5 py-3 text-sm font-medium text-gray-700">
        <Plus className="size-4" aria-hidden /> ${add}
      </button>
    </fieldset>
  );
}`,
    swiftui: `struct PaymentMethod: Identifiable { let id: String; let type: String; let title: String; let detail: String }

struct PaymentMethodsView: View {
    let methods: [PaymentMethod] = [
${methods.map((m) => `        PaymentMethod(id: ${q(m.id)}, type: ${q(m.type)}, title: ${q(m.title)}, detail: ${q(m.sub)})`).join(',\n')}
    ]
    @State private var selected = ${q(methods[sel]?.id ?? '')}
    let defaultID = ${q(methods[def]?.id ?? '')}

    var body: some View {
        List {
            Section("Saved") {
                ForEach(methods) { m in
                    Button { selected = m.id } label: {
                        HStack(spacing: 12) {
                            Image(systemName: m.type == "apple" ? "apple.logo" : m.type == "bank" ? "building.columns" : "creditcard")
                                .frame(width: 40, height: 28)
                                .background(.quaternary, in: .rect(cornerRadius: 5))
                            VStack(alignment: .leading) {
                                HStack {
                                    Text(m.title)
                                    if m.id == defaultID { Text("DEFAULT").font(.caption2.weight(.semibold)).foregroundStyle(.secondary) }
                                }
                                if !m.detail.isEmpty { Text(m.detail).font(.footnote).foregroundStyle(.secondary) }
                            }
                            Spacer()
                            if selected == m.id { Image(systemName: "checkmark").foregroundStyle(.tint) }
                        }
                    }
                    .tint(.primary)
                }
                Button { /* present card scanner / form */ } label: { Label(${q(add)}, systemImage: "plus.circle.fill") }
            }
        }
        .listStyle(.insetGrouped)
        .tint(${swiftColor(a)})
    }
}`,
    compose: `data class PayMethod(val id: String, val type: String, val title: String, val detail: String)

@Composable
fun PaymentMethods(onAdd: () -> Unit) {
    val methods = listOf(
${methods.map((m) => `        PayMethod(${kt(m.id)}, ${kt(m.type)}, ${kt(m.title)}, ${kt(m.sub)})`).join(',\n')}
    )
    var selected by remember { mutableStateOf(${kt(methods[sel]?.id ?? '')}) }
    Column(Modifier.selectableGroup()) {
        methods.forEach { m ->
            ListItem(
                modifier = Modifier.selectable(selected = selected == m.id, onClick = { selected = m.id }, role = Role.RadioButton),
                leadingContent = { Icon(if (m.type == "bank") Icons.Outlined.AccountBalance else Icons.Outlined.CreditCard, contentDescription = null) },
                headlineContent = { Text(m.title) },
                supportingContent = { Text(m.detail) },
                overlineContent = if (m.id == ${kt(methods[def]?.id ?? '')}) ({ Text("Default") }) else null,
                trailingContent = { RadioButton(selected = selected == m.id, onClick = null) }
            )
        }
        HorizontalDivider()
        ListItem(
            modifier = Modifier.clickable(onClick = onAdd),
            leadingContent = { Icon(Icons.Filled.Add, contentDescription = null, tint = MaterialTheme.colorScheme.primary) },
            headlineContent = { Text(${kt(add)}, color = MaterialTheme.colorScheme.primary) }
        )
    }
}`,
  };
};

/* --------------------------------------------------------------- promo code */
const promoCode: Gen = (s) => {
  const code = str(s, 'code', 'FALL25');
  const error = str(s, 'error', 'This code isn’t valid.');
  const saving = str(s, 'saving', '−$0.00');
  const a = accentOf(s);
  return {
    react: `export function PromoCode({ validate }: { validate: (code: string) => Promise<{ ok: true; saving: string } | { ok: false; message: string }> }) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [applied, setApplied] = useState<{ code: string; saving: string } | null>({ code: ${q(code)}, saving: ${q(saving)} });

  async function apply(e: React.FormEvent) {
    e.preventDefault();
    const res = await validate(value.trim().toUpperCase());
    if (res.ok) { setApplied({ code: value.trim().toUpperCase(), saving: res.saving }); setValue(''); setError(null); }
    else setError(res.message); // e.g. ${q(error)}
  }

  if (applied)
    return (
      <div className="flex items-center justify-between">
        <span className="inline-flex h-[30px] items-center gap-1.5 rounded-lg bg-gray-100 pl-2.5 pr-1.5 text-[13px] font-semibold tracking-wide text-gray-700">
          <Tag className="size-3.5 text-gray-500" aria-hidden />{applied.code}
          <button onClick={() => setApplied(null)} aria-label={\`Remove code \${applied.code}\`} className="grid size-5 place-items-center rounded"><X className="size-3.5" aria-hidden /></button>
        </span>
        <span className="text-sm font-semibold text-emerald-700">{applied.saving}</span>
      </div>
    );
  if (!open) return <button onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 text-sm font-medium" style={{ color: '${a}' }}><Ticket className="size-4" aria-hidden />Have a promo code?</button>;
  return (
    <form onSubmit={apply} className="space-y-1.5">
      <label htmlFor="promo" className="sr-only">Promo code</label>
      <div className="flex gap-2">
        <input id="promo" value={value} onChange={(e) => setValue(e.target.value)} autoComplete="off" autoCapitalize="characters"
          aria-invalid={!!error} {...(error && { 'aria-describedby': 'promo-error' })}
          className="h-[42px] flex-1 rounded-lg px-3 text-sm uppercase tracking-wide ring-1 ring-gray-300 aria-[invalid=true]:ring-red-300" />
        <button disabled={!value.trim()} className="h-[42px] rounded-lg bg-gray-900 px-4 text-sm font-semibold text-white disabled:opacity-40">Apply</button>
      </div>
      {error && <p id="promo-error" role="alert" className="text-[13px] text-red-600">{error}</p>}
    </form>
  );
}`,
    swiftui: `struct PromoCodeSection: View {
    @State private var code = ""
    @State private var applied: String? = ${q(code)}
    @State private var error: String?

    var body: some View {
        Section {
            if let applied {
                HStack {
                    Label(applied, systemImage: "tag.fill")
                        .font(.subheadline.weight(.semibold))
                        .padding(.horizontal, 12).padding(.vertical, 6)
                        .background(.green.opacity(0.15), in: .capsule)
                        .foregroundStyle(.green)
                    Spacer()
                    Text(${q(saving)}).foregroundStyle(.green)
                    Button("Remove", systemImage: "xmark.circle.fill") { self.applied = nil }
                        .labelStyle(.iconOnly).foregroundStyle(.secondary)
                }
            } else {
                HStack {
                    TextField("Promo code", text: $code)
                        .textInputAutocapitalization(.characters)
                        .autocorrectionDisabled()
                    Button("Apply") {
                        if code.uppercased() == ${q(code)} { applied = code.uppercased(); error = nil }
                        else { error = ${q(error)} }
                    }
                    .fontWeight(.semibold)
                    .disabled(code.isEmpty)
                }
            }
        } header: { Text("Promo code") } footer: {
            if let error { Label(error, systemImage: "exclamationmark.circle").foregroundStyle(.red) }
        }
        .tint(${swiftColor(a)})
    }
}`,
    compose: `@Composable
fun PromoCodeField(onApply: (String) -> String?) {
    var code by remember { mutableStateOf("") }
    var error by remember { mutableStateOf<String?>(null) }
    var applied by remember { mutableStateOf<String?>(${kt(code)}) }
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        applied?.let { c ->
            InputChip(
                selected = true,
                onClick = { applied = null },
                label = { Text(c) },
                leadingIcon = { Icon(Icons.AutoMirrored.Outlined.Label, contentDescription = null) },
                trailingIcon = { Icon(Icons.Filled.Close, contentDescription = "Remove \$c") }
            )
            Text("${saving.replace(/\$/g, '\\$')} applied", color = Color(0xFF146C2E))
        }
        Row(verticalAlignment = Alignment.Top, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            OutlinedTextField(
                value = code,
                onValueChange = { code = it.uppercase(); error = null },
                label = { Text("Promo code") },
                isError = error != null,
                supportingText = { error?.let { Text(it) } },
                trailingIcon = { if (error != null) Icon(Icons.Filled.Error, contentDescription = null) },
                singleLine = true,
                keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Characters, imeAction = ImeAction.Done),
                modifier = Modifier.weight(1f)
            )
            FilledTonalButton(onClick = {
                val err = onApply(code) // e.g. ${kt(error)}
                if (err == null) { applied = code; code = "" } else error = err
            }, enabled = code.isNotBlank(), modifier = Modifier.height(56.dp), shape = RoundedCornerShape(16.dp)) { Text("Apply") }
        }
    }
}`,
  };
};

/* ----------------------------------------------------------- order tracking */
const orderTracking: Gen = (s) => {
  const steps = pipes(s, 'steps').map((x) => {
    const [label, time, detail] = x.split('·').map((y) => y.trim());
    return { label: label ?? '', time: time ?? '', detail: detail ?? '' };
  });
  const cur = num(s, 'current', 2);
  const eta = str(s, 'eta');
  const etaSub = str(s, 'etaSub');
  const courier = str(s, 'courier', 'Courier');
  const tracking = str(s, 'tracking');
  const a = accentOf(s);
  return {
    react: `const steps = ${JSON.stringify(steps, null, 2)};
const CURRENT = ${cur};

export function OrderTracking() {
  return (
    <section aria-labelledby="eta" className="w-[400px] space-y-4 rounded-2xl bg-white p-5 ring-1 ring-gray-200">
      <div>
        <p className="text-sm text-gray-500">${str(s, 'orderNo', 'Your order')}</p>
        <h2 id="eta" className="text-xl font-bold text-gray-900">${eta}</h2>
        <p className="text-sm font-medium text-emerald-700">${etaSub}</p>
      </div>
      <p className="flex items-center gap-2.5 rounded-lg bg-gray-50 px-3 py-2.5 text-sm">
        <Truck className="size-4 text-gray-500" aria-hidden />
        <span className="font-medium">${courier}</span>
        <span className="flex-1 truncate tabular-nums text-gray-500">${tracking}</span>
        <button aria-label="Copy tracking number" onClick={() => navigator.clipboard.writeText(${q(tracking)})}><Copy className="size-4 text-gray-500" aria-hidden /></button>
      </p>
      <ol className="space-y-0">
        {steps.map((s, i) => {
          const done = i < CURRENT, now = i === CURRENT;
          return (
            <li key={s.label} className="relative flex gap-3 pb-3.5 last:pb-0" {...(now && { 'aria-current': 'step' as const })}>
              <span className={\`relative z-10 grid size-6 shrink-0 place-items-center rounded-full \${done || now ? 'text-white' : 'ring-2 ring-inset ring-gray-300'}\`}
                style={done || now ? { background: '${a}', boxShadow: now ? '0 0 0 5px ${a}2e' : 'none' } : {}}>
                {done && <Check className="size-3.5" aria-hidden />}
              </span>
              {i < steps.length - 1 && <span aria-hidden className="absolute left-[11px] top-7 h-[calc(100%-28px)] w-0.5" style={{ background: done ? '${a}' : '#eaecf0' }} />}
              <div className="flex-1">
                <p className="flex justify-between text-sm"><span className={now ? 'font-semibold' : done ? 'font-medium' : 'text-gray-500'}>{s.label}</span><time className="text-[13px] text-gray-500">{s.time}</time></p>
                {s.detail && <p className="text-[13px] text-gray-500">{s.detail}</p>}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}`,
    swiftui: `import ActivityKit

struct DeliveryAttributes: ActivityAttributes {
    struct ContentState: Codable, Hashable { var step: Int; var eta: String; var detail: String }
    var orderNumber: String
}

struct OrderTrackingView: View {
    let steps = [${steps.map((x) => q(x.label)).join(', ')}]
    let times = [${steps.map((x) => q(x.time)).join(', ')}]
    let current = ${cur}

    var body: some View {
        List {
            Section {
                VStack(alignment: .leading, spacing: 2) {
                    Text(${q(eta)}).font(.title.bold())
                    Text(${q(etaSub)}).foregroundStyle(.secondary)
                }
            }
            Section("Shipment") {
                ForEach(steps.indices, id: \\.self) { i in
                    HStack(spacing: 12) {
                        Image(systemName: i < current ? "checkmark.circle.fill" : i == current ? "shippingbox.circle.fill" : "circle")
                            .foregroundStyle(i <= current ? AnyShapeStyle(.tint) : AnyShapeStyle(.tertiary))
                            .font(.title3)
                        Text(steps[i]).fontWeight(i == current ? .semibold : .regular)
                            .foregroundStyle(i <= current ? .primary : .secondary)
                        Spacer()
                        Text(times[i]).foregroundStyle(.secondary)
                    }
                    .accessibilityElement(children: .combine)
                }
            }
            Section("Carrier") {
                LabeledContent(${q(courier)}, value: ${q(tracking)})
            }
        }
        .tint(${swiftColor(a)})
    }
}

// Start a Live Activity when the order ships:
// try Activity.request(attributes: DeliveryAttributes(orderNumber: ${q(str(s, 'orderNo', 'W48213'))}),
//                      content: .init(state: .init(step: ${cur}, eta: ${q(eta)}, detail: ${q(etaSub)}), staleDate: nil))`,
    compose: `@Composable
fun OrderTracking() {
    val steps = listOf(${steps.map((x) => kt(x.label)).join(', ')})
    val times = listOf(${steps.map((x) => kt(x.time)).join(', ')})
    val current = ${cur}
    Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        Text(${kt(eta)}, style = MaterialTheme.typography.headlineMedium)
        Text(${kt(etaSub)}, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
        LinearWavyProgressIndicator(
            progress = { current / ${Math.max(1, steps.length - 1)}f },
            modifier = Modifier.fillMaxWidth(),
            color = ${kColor(a)}
        )
        steps.forEachIndexed { i, label ->
            ListItem(
                leadingContent = {
                    Icon(
                        if (i < current) Icons.Filled.CheckCircle else if (i == current) Icons.Filled.LocalShipping else Icons.Outlined.Circle,
                        contentDescription = null,
                        tint = if (i <= current) ${kColor(a)} else MaterialTheme.colorScheme.outlineVariant
                    )
                },
                headlineContent = { Text(label, fontWeight = if (i == current) FontWeight.SemiBold else FontWeight.Normal) },
                trailingContent = { Text(times[i]) }
            )
        }
        Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainer)) {
            ListItem(headlineContent = { Text(${kt(courier)}) }, supportingContent = { Text(${kt(tracking)}) })
        }
    }
}`,
  };
};

/* ----------------------------------------------------------- review summary */
const reviewSummary: Gen = (s) => {
  const avg = num(s, 'avg', 4.6);
  const count = str(s, 'count', '0');
  const dist = nums(s, 'dist');
  const d = [0, 1, 2, 3, 4].map((i) => dist[i] ?? 0);
  const ai = str(s, 'ai');
  const chips = pipes(s, 'aiChips').map((c) => c.replace(/^[+-]/, ''));
  return {
    react: `const distribution = ${JSON.stringify(d)}; // % for 5★ → 1★

export function ReviewSummary({ onFilter }: { onFilter: (stars: number) => void }) {
  return (
    <section aria-labelledby="reviews-title" className="w-[420px] space-y-4 rounded-2xl bg-white p-5 ring-1 ring-gray-200">
      <h2 id="reviews-title" className="text-[17px] font-semibold text-gray-900">Reviews</h2>
      <div className="flex items-center gap-5">
        <div>
          <p className="text-[44px] font-bold leading-none tracking-tight text-gray-900">${avg.toFixed(1)}</p>
          <p className="sr-only">${avg.toFixed(1)} out of 5 stars from ${count} reviews</p>
          <p aria-hidden className="text-amber-500">${'★'.repeat(Math.round(avg))}${'☆'.repeat(5 - Math.round(avg))}</p>
          <p className="text-[13px] text-gray-500">${count} reviews</p>
        </div>
        <ul className="flex-1 space-y-1.5">
          {distribution.map((pct, i) => (
            <li key={i}>
              <button onClick={() => onFilter(5 - i)} className="flex w-full items-center gap-2 text-xs text-gray-500" aria-label={\`\${5 - i} stars, \${pct}% of reviews\`}>
                <span className="w-2.5">{5 - i}</span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-gray-100"><span className="block h-full rounded-full bg-amber-500" style={{ width: \`\${pct}%\` }} /></span>
                <span className="w-8 text-right tabular-nums">{pct}%</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      ${ai ? `<aside className="space-y-2.5 rounded-xl border border-violet-200 bg-violet-50/40 p-4" aria-label="AI summary of reviews">
        <p className="flex items-center gap-1.5 text-sm font-semibold"><Sparkles className="size-4 text-violet-500" aria-hidden />What customers say</p>
        <p className="text-sm leading-relaxed text-gray-700">${ai.replace(/[{}<>]/g, '')}</p>
        <ul className="flex flex-wrap gap-1.5">${chips.map((c) => `<li className="rounded-full bg-white px-2.5 py-1 text-xs font-medium ring-1 ring-gray-200">${c}</li>`).join('')}</ul>
        <p className="text-[11.5px] text-gray-400">AI-generated from ${count} reviews</p>
      </aside>` : ''}
    </section>
  );
}`,
    swiftui: `struct ReviewSummaryView: View {
    let average = ${avg.toFixed(1)}
    let distribution: [Double] = [${d.map((x) => (x / 100).toFixed(2)).join(', ')}] // 5★ → 1★

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack { Text("Ratings & Reviews").font(.title2.bold()); Spacer(); Button("See All") {} }
            HStack(alignment: .bottom, spacing: 16) {
                VStack {
                    Text(average, format: .number.precision(.fractionLength(1))).font(.system(size: 60, weight: .bold, design: .rounded))
                    Text("out of 5").font(.subheadline.weight(.semibold)).foregroundStyle(.secondary)
                }
                VStack(alignment: .trailing, spacing: 3) {
                    ForEach(0..<5) { i in
                        HStack(spacing: 6) {
                            Text(String(repeating: "★", count: 5 - i)).font(.system(size: 8)).foregroundStyle(.secondary)
                            ProgressView(value: distribution[i]).tint(.secondary)
                        }
                    }
                    Text("${count} Ratings").font(.footnote).foregroundStyle(.secondary)
                }
            }
            .accessibilityElement(children: .ignore)
            .accessibilityLabel("\\(average) out of 5, ${count} ratings")${ai ? `
            GroupBox {
                Text(${q(ai)})
                Text("Summarised with AI").font(.caption).foregroundStyle(.secondary)
            } label: { Label("Review summary", systemImage: "sparkles") }` : ''}
        }
        .padding()
    }
}`,
    compose: `@Composable
fun ReviewSummary() {
    val distribution = listOf(${d.map((x) => `${(x / 100).toFixed(2)}f`).join(', ')})
    Column(Modifier.padding(horizontal = 24.dp, vertical = 16.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        Text("Ratings and reviews", style = MaterialTheme.typography.titleMedium)
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(20.dp)) {
            Column(Modifier.semantics(mergeDescendants = true) { contentDescription = "${avg.toFixed(1)} out of 5, ${count} reviews" }) {
                Text("${avg.toFixed(1)}", style = MaterialTheme.typography.displayMedium)
                Text("${count}", style = MaterialTheme.typography.bodySmall)
            }
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                distribution.forEachIndexed { i, p ->
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text("\${5 - i}", style = MaterialTheme.typography.labelSmall, modifier = Modifier.width(12.dp))
                        LinearProgressIndicator(progress = { p }, modifier = Modifier.weight(1f).height(10.dp), strokeCap = StrokeCap.Round, drawStopIndicator = {})
                    }
                }
            }
        }${ai ? `
        Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.primaryContainer), shape = RoundedCornerShape(24.dp)) {
            Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically) { Icon(Icons.Filled.AutoAwesome, null); Spacer(Modifier.width(8.dp)); Text("What customers say") }
                Text(${kt(ai)})
                FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf(${chips.map(kt).join(', ')}).forEach { AssistChip(onClick = {}, label = { Text(it) }) }
                }
                Text("Generated by AI from customer reviews", style = MaterialTheme.typography.bodySmall)
            }
        }` : ''}
    }
}`,
  };
};

/* --------------------------------------------------------- variant selector */
const variantSelector: Gen = (s) => {
  const sizes = pipes(s, 'sizes');
  const sold = nums(s, 'soldOut');
  const sz = num(s, 'size', 0);
  const colors = list(s, 'colors').map((c) => hex(c, '#101828'));
  const names = pipes(s, 'colorNames');
  const ci = num(s, 'color', 0);
  const stock = str(s, 'stock');
  const label = str(s, 'sizeLabel', 'Size');
  const sw = colors.map((c, i) => ({ hex: c, name: names[i] ?? c }));
  return {
    react: `const colours = ${JSON.stringify(sw)};
const sizes = ${JSON.stringify(sizes.map((x, i) => ({ label: x, soldOut: sold.includes(i) })))};

export function VariantSelector() {
  const [colour, setColour] = useState(${ci});
  const [size, setSize] = useState(${sz});
  return (
    <div className="w-[400px] space-y-5">
      <fieldset>
        <legend className="mb-2.5 text-sm text-gray-500">Colour: <b className="font-semibold text-gray-900">{colours[colour]?.name}</b></legend>
        <div className="flex gap-2.5">
          {colours.map((c, i) => (
            <label key={c.hex} className="cursor-pointer">
              <input type="radio" name="colour" className="peer sr-only" checked={colour === i} onChange={() => setColour(i)} />
              <span className="block size-8 rounded-full ring-1 ring-black/10 peer-checked:ring-2 peer-checked:ring-gray-900 peer-checked:ring-offset-2 peer-focus-visible:outline" style={{ background: c.hex }} />
              <span className="sr-only">{c.name}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <div className="mb-2.5 flex justify-between">
          <legend className="text-sm text-gray-500">${label}: <b className="font-semibold text-gray-900">{sizes[size]?.label}</b></legend>
          <a href="#size-guide" className="text-[13px] font-medium underline underline-offset-4">Size guide</a>
        </div>
        <div className="grid grid-cols-5 gap-2">
          {sizes.map((s, i) => (
            <label key={s.label} className={s.soldOut ? 'cursor-not-allowed' : 'cursor-pointer'}>
              <input type="radio" name="size" className="peer sr-only" disabled={s.soldOut} checked={size === i} onChange={() => setSize(i)} />
              <span className="grid h-11 place-items-center rounded-lg text-sm font-medium ring-1 ring-gray-300 peer-checked:ring-2 peer-checked:ring-gray-900 peer-disabled:bg-gray-50 peer-disabled:text-gray-400 peer-disabled:line-through">
                {s.label}{s.soldOut && <span className="sr-only"> (sold out)</span>}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      ${stock ? `<p className="flex items-center gap-2 text-[13px] font-medium text-amber-700"><span className="size-2 rounded-full bg-amber-500" aria-hidden />${stock}</p>` : ''}
    </div>
  );
}`,
    swiftui: `struct VariantPicker: View {
    let colors: [(name: String, color: Color)] = [${sw.map((c) => `(${q(c.name)}, ${swiftColor(c.hex)})`).join(', ')}]
    let sizes = [${sizes.map(q).join(', ')}]
    let soldOut: Set<Int> = [${sold.join(', ')}]
    @State private var color = ${ci}
    @State private var size = ${sz}

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            Text("Color · \\(colors[color].name)").foregroundStyle(.secondary)
            HStack(spacing: 14) {
                ForEach(colors.indices, id: \\.self) { i in
                    Button { color = i } label: {
                        Circle().fill(colors[i].color).frame(width: 32, height: 32)
                            .padding(2.5)
                            .overlay(Circle().strokeBorder(color == i ? Color.accentColor : .clear, lineWidth: 2))
                    }
                    .accessibilityLabel(colors[i].name)
                    .accessibilityAddTraits(color == i ? .isSelected : [])
                }
            }
            HStack { Text(${q(label)}).foregroundStyle(.secondary); Spacer(); Button("Fit Guide", systemImage: "ruler") {} }
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 8) {
                    ForEach(sizes.indices, id: \\.self) { i in
                        Button(sizes[i]) { size = i }
                            .buttonStyle(.bordered)
                            .buttonBorderShape(.capsule)
                            .tint(size == i ? .primary : .secondary)
                            .strikethrough(soldOut.contains(i))
                            .disabled(soldOut.contains(i))
                    }
                }
            }${stock ? `
            Label(${q(stock)}, systemImage: "flame.fill").foregroundStyle(.orange)` : ''}
        }
    }
}`,
    compose: `@Composable
fun VariantSelector() {
    val sizes = listOf(${sizes.map(kt).join(', ')})
    val soldOut = setOf(${sold.join(', ')})
    val colors = listOf(${sw.map((c) => `${kt(c.name)} to ${kColor(c.hex)}`).join(', ')})
    var size by remember { mutableIntStateOf(${sz}) }
    var color by remember { mutableIntStateOf(${ci}) }
    Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text("Colour · \${colors.getOrNull(color)?.first ?: ""}", style = MaterialTheme.typography.labelLarge)
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            colors.forEachIndexed { i, (name, c) ->
                Box(
                    Modifier.size(40.dp).clip(CircleShape).background(c)
                        .border(if (i == color) 2.dp else 1.dp, if (i == color) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.outlineVariant, CircleShape)
                        .selectable(selected = i == color, onClick = { color = i }, role = Role.RadioButton)
                        .semantics { contentDescription = name }
                )
            }
        }
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
            Text(${kt(label)}, style = MaterialTheme.typography.labelLarge)
            TextButton(onClick = { /* open size guide */ }) { Text("Size guide") }
        }
        FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            sizes.forEachIndexed { i, s ->
                FilterChip(
                    selected = i == size,
                    onClick = { size = i },
                    enabled = i !in soldOut,
                    label = { Text(s, textDecoration = if (i in soldOut) TextDecoration.LineThrough else null) },
                    leadingIcon = if (i == size) ({ Icon(Icons.Filled.Check, null) }) else null
                )
            }
        }${stock ? `
        Text(${kt(stock)}, color = MaterialTheme.colorScheme.error)` : ''}
    }
}`,
  };
};

/* --------------------------------------------------------------- add to bag */
const addToBag: Gen = (s) => {
  const name = str(s, 'name', 'Product');
  const price = str(s, 'price', '$0');
  const variant = str(s, 'variant');
  const cta = str(s, 'cta', 'Add to bag');
  const a = accentOf(s, '#101828');
  return {
    react: `export function BuyBar({ onAdd }: { onAdd: () => Promise<void> }) {
  const [status, setStatus] = useState<'idle' | 'adding' | 'added'>('idle');
  async function add() {
    setStatus('adding');
    await onAdd();
    setStatus('added');
    setTimeout(() => setStatus('idle'), 6000);
  }
  return (
    <>
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-gray-200 bg-white/90 px-4 py-3 backdrop-blur">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-gray-900">${name}</p>
          <p className="text-[13px] font-semibold tabular-nums">${price}${variant ? ` · <span className="font-normal text-gray-500">${variant}</span>` : ''}</p>
        </div>
        <button onClick={add} disabled={status === 'adding'} className="inline-flex h-10 items-center gap-1.5 rounded-lg px-4 text-sm font-semibold text-white disabled:opacity-60" style={{ background: '${a}' }}>
          <ShoppingBag className="size-4" aria-hidden /> {status === 'adding' ? 'Adding…' : ${q(cta)}}
        </button>
        <button className="inline-flex h-10 items-center gap-1 rounded-lg bg-[#5b3df5] px-4 text-sm font-bold text-white" aria-label="Buy now with hop Pay">
          <Zap className="size-4 fill-white" aria-hidden /> hop <span className="rounded bg-white/25 px-1 text-xs">Pay</span>
        </button>
      </div>
      <div role="status" aria-live="polite" className="sr-only">{status === 'added' ? '${name.replace(/'/g, '')} added to bag' : ''}</div>
    </>
  );
}`,
    swiftui: `struct BuyBar: View {
    @State private var added = false
    var onAdd: () -> Void = {}

    var body: some View {
        HStack(spacing: 12) {
            VStack(alignment: .leading) {
                Text(${q(price)}).font(.title3.bold())
                Text(${q(variant)}).font(.caption).foregroundStyle(.secondary)
            }
            Spacer()
            Button {
                onAdd()
                added = true
            } label: {
                Text(${q(cta)}).fontWeight(.semibold).padding(.horizontal, 8)
            }
            .buttonStyle(.borderedProminent)
            .buttonBorderShape(.capsule)
            .controlSize(.large)
            .sensoryFeedback(.success, trigger: added)
        }
        .padding(.leading, 20).padding(8)
        .glassEffect(.regular, in: .capsule)
        .padding(.horizontal, 12)
        .tint(${swiftColor(a)})
        .sheet(isPresented: $added) {
            VStack(spacing: 12) {
                Image(systemName: "checkmark.circle.fill").font(.largeTitle).foregroundStyle(.green)
                Text("Added to Bag").font(.title3.bold())
                Text(${q(name)}).foregroundStyle(.secondary)
                Button("Check Out") {}.buttonStyle(.borderedProminent).controlSize(.large)
                Button("Continue Shopping") { added = false }
            }
            .padding()
            .presentationDetents([.medium])
        }
    }
}`,
    compose: `@Composable
fun ProductBuyBar(snackbarHostState: SnackbarHostState, onAdd: () -> Unit, onViewBag: () -> Unit) {
    val scope = rememberCoroutineScope()
    BottomAppBar(containerColor = MaterialTheme.colorScheme.surfaceContainer) {
        Column(Modifier.weight(1f).padding(start = 8.dp)) {
            Text(${kt(price)}, style = MaterialTheme.typography.titleLarge)
            Text(${kt(variant)}, style = MaterialTheme.typography.bodySmall)
        }
        IconButton(onClick = { /* wishlist */ }) { Icon(Icons.Outlined.FavoriteBorder, contentDescription = "Save") }
        Button(
            onClick = {
                onAdd()
                scope.launch {
                    val r = snackbarHostState.showSnackbar(${kt(name + ' added to bag')}, actionLabel = "View bag", duration = SnackbarDuration.Short)
                    if (r == SnackbarResult.ActionPerformed) onViewBag()
                }
            },
            shape = RoundedCornerShape(16.dp),
            colors = ButtonDefaults.buttonColors(containerColor = ${kColor(a === '#101828' ? '#6750a4' : a)}),
            modifier = Modifier.height(56.dp).padding(end = 8.dp)
        ) {
            Icon(Icons.Outlined.ShoppingBag, contentDescription = null)
            Spacer(Modifier.width(8.dp))
            Text(${kt(cta)})
        }
    }
}`,
  };
};

export const CODEGEN_B05: Record<string, (s: ComponentSpec) => Record<'react' | 'swiftui' | 'compose', string>> = {
  'product-card': productCard,
  'pricing-table': pricingTable,
  'cart-item': cartItem,
  'order-summary': orderSummary,
  'payment-methods': paymentMethods,
  'promo-code': promoCode,
  'order-tracking': orderTracking,
  'review-summary': reviewSummary,
  'variant-selector': variantSelector,
  'add-to-bag': addToBag,
};
