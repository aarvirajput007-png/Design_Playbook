/**
 * Code generators for batch 02 (AI-native patterns). Each returns React + Tailwind, SwiftUI and
 * Jetpack Compose (Material 3) snippets that reflect the variation's spec values.
 */
import type { ComponentSpec } from '../types';
import { num, str } from './util';

type Lang = 'react' | 'swiftui' | 'compose';
type Gen = (s: ComponentSpec) => Record<Lang, string>;

/** JS / Swift string literal. */
const q = (s: string) => JSON.stringify(s);
/** Kotlin string literal (escape `$` templates). */
const kq = (s: string) => JSON.stringify(s).replace(/\$/g, '\\$');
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
const acc = (s: ComponentSpec, fb = '#7a5af8') => str(s, 'accent', fb);
const arr = (xs: string[]) => `[${xs.map(q).join(', ')}]`;
const swArr = (xs: string[]) => `[${xs.map(q).join(', ')}]`;
const kList = (xs: string[]) => `listOf(${xs.map(kq).join(', ')})`;

/* ---------------- thinking ---------------- */
const thinking: Gen = (s) => {
  const label = str(s, 'label', 'Thinking');
  const steps = pipes(s, 'steps');
  const cur = num(s, 'current', Math.max(0, steps.length - 1));
  const elapsed = str(s, 'elapsed', '12s');
  const a = acc(s);
  return {
    react: `const STEPS = ${arr(steps)};

export function ThinkingIndicator({ current = ${cur}, elapsed = ${q(elapsed)} }: { current?: number; elapsed?: string }) {
  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-2.5">
      <p className="flex items-center gap-1.5">
        <span
          className="animate-[shimmer_1.6s_linear_infinite] bg-[linear-gradient(100deg,#667085_30%,#e4e7ec_48%,#667085_66%)] bg-[length:200%_100%] bg-clip-text text-[15px] font-medium text-transparent"
        >
          ${label}…
        </span>
        <span className="text-xs text-[#98a2b3]">{elapsed}</span>
      </p>
      {STEPS.length > 0 && (
        <ol className="flex flex-col gap-2 border-l border-[#eaecf0] pl-3 text-[13px]">
          {STEPS.map((step, i) => (
            <li key={step} className={i < current ? 'text-[#667085]' : i === current ? 'text-[#101828]' : 'text-[#98a2b3]'}>
              {i < current ? '✓ ' : i === current ? <span className="mr-1 inline-block size-2 animate-pulse rounded-full" style={{ background: ${q(a)} }} /> : '○ '}
              {step}
            </li>
          ))}
        </ol>
      )}
      <span className="sr-only">Assistant is working, step {current + 1} of {STEPS.length}</span>
    </div>
  );
}
/* tailwind.config: keyframes: { shimmer: { from: { backgroundPosition: '200% 0' }, to: { backgroundPosition: '-200% 0' } } } */`,
    swiftui: `struct ThinkingIndicator: View {
    let steps = ${swArr(steps)}
    var current = ${cur}
    @State private var phase: CGFloat = -1

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack(spacing: 6) {
                Image(systemName: "sparkles").foregroundStyle(${swiftColor(a)})
                Text("${label}…")
                    .font(.body)
                    .foregroundStyle(.secondary)
                    .overlay {
                        LinearGradient(colors: [.clear, .white.opacity(0.8), .clear], startPoint: .leading, endPoint: .trailing)
                            .offset(x: phase * 120)
                            .mask(Text("${label}…").font(.body))
                    }
                    .onAppear {
                        withAnimation(.linear(duration: 1.6).repeatForever(autoreverses: false)) { phase = 1 }
                    }
                Text(${q(elapsed)}).font(.footnote).foregroundStyle(.tertiary)
            }
            ForEach(Array(steps.enumerated()), id: \\.offset) { i, step in
                HStack(spacing: 8) {
                    if i < current { Image(systemName: "checkmark").foregroundStyle(.secondary) }
                    else if i == current { ProgressView().controlSize(.mini) }
                    else { Image(systemName: "circle").foregroundStyle(.tertiary) }
                    Text(step).font(.subheadline).foregroundStyle(i <= current ? .primary : .secondary)
                }
            }
        }
        .accessibilityElement(children: .combine)
        .accessibilityLabel("${label}, step \\(current + 1) of \\(steps.count)")
    }
}`,
    compose: `@Composable
fun ThinkingIndicator(steps: List<String> = ${kList(steps)}, current: Int = ${cur}) {
    val transition = rememberInfiniteTransition(label = "shimmer")
    val x by transition.animateFloat(
        initialValue = -300f, targetValue = 900f,
        animationSpec = infiniteRepeatable(tween(1600, easing = LinearEasing)), label = "x",
    )
    val base = MaterialTheme.colorScheme.onSurfaceVariant
    val brush = Brush.linearGradient(listOf(base, base.copy(alpha = 0.25f), base), start = Offset(x, 0f), end = Offset(x + 300f, 0f))
    Column(Modifier.semantics { liveRegion = LiveRegionMode.Polite }, verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            CircularProgressIndicator(Modifier.size(20.dp), color = ${kColor(a)}, strokeWidth = 2.5.dp)
            Text(${kq(label + '…')}, style = MaterialTheme.typography.titleMedium.copy(brush = brush))
            Text(${kq(elapsed)}, style = MaterialTheme.typography.labelMedium, color = base)
        }
        steps.forEachIndexed { i, step ->
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                Icon(
                    if (i < current) Icons.Filled.CheckCircle else Icons.Outlined.Circle,
                    contentDescription = null,
                    tint = if (i <= current) ${kColor(a)} else MaterialTheme.colorScheme.outlineVariant,
                )
                Text(step, style = MaterialTheme.typography.bodyMedium, color = if (i <= current) MaterialTheme.colorScheme.onSurface else base)
            }
        }
    }
}`,
  };
};

/* ---------------- voice ---------------- */
const voice: Gen = (s) => {
  const name = str(s, 'name', 'Nova');
  const status = str(s, 'status', 'Listening');
  const said = str(s, 'said');
  const timer = str(s, 'timer', '02:14');
  const a = acc(s);
  return {
    react: `export function VoiceMode({ onMute, onEnd, muted = false }: { onMute: () => void; onEnd: () => void; muted?: boolean }) {
  return (
    <section aria-label=${q(`${name} voice conversation`)} className="relative flex h-[440px] w-[420px] flex-col items-center rounded-3xl bg-[radial-gradient(90%_60%_at_50%_30%,#eef2ff,#fdf4ff_45%,#fff)] p-6">
      <header className="flex w-full items-center gap-2 text-sm">
        <span className="font-semibold text-[#101828]">${name}</span>
        <span className="rounded-full bg-black/5 px-2 text-xs text-[#667085]" aria-label="Call duration">${timer}</span>
      </header>
      <div aria-hidden className="mt-6 size-36 animate-pulse rounded-full shadow-[0_0_80px_rgba(192,132,252,0.55)]" style={{ background: 'conic-gradient(from 210deg, ${a}, #c084fc, #f472b6, #22d3ee, ${a})' }} />
      <p className="mt-8 text-[13px] text-[#667085]">${status}</p>
      <p aria-live="polite" className="mt-1 max-w-[320px] text-center text-lg text-[#101828]">{${q(said)}}</p>
      <div className="absolute bottom-6 flex gap-3">
        <button onClick={onMute} aria-pressed={muted} aria-label={muted ? 'Unmute' : 'Mute'} className="grid size-[52px] place-items-center rounded-full border border-[#eaecf0] bg-white text-xs font-semibold shadow-sm">{muted ? 'Unmute' : 'Mute'}</button>
        <button onClick={onEnd} aria-label="End voice chat" className="grid size-[52px] place-items-center rounded-full bg-[#101828] text-white">✕</button>
      </div>
    </section>
  );
}`,
    swiftui: `struct VoiceModeView: View {
    @State private var muted = false
    @State private var level: CGFloat = 0.6
    let transcript = ${q(said)}

    var body: some View {
        ZStack {
            Color.black.ignoresSafeArea()
            VStack(spacing: 28) {
                Spacer()
                Circle()
                    .fill(AngularGradient(colors: [${swiftColor(a)}, .purple, .pink, .cyan, ${swiftColor(a)}], center: .center))
                    .frame(width: 170, height: 170)
                    .blur(radius: 1)
                    .shadow(color: .purple.opacity(0.6), radius: 40)
                    .scaleEffect(1 + level * 0.06)
                    .animation(.easeInOut(duration: 0.6).repeatForever(), value: level)
                    .accessibilityHidden(true)
                VStack(spacing: 8) {
                    Text(${q(status)}).font(.subheadline).foregroundStyle(.secondary)
                    Text(transcript).font(.title3).multilineTextAlignment(.center).foregroundStyle(.white)
                }
                .padding(.horizontal, 28)
                Spacer()
                HStack(spacing: 28) {
                    Button { muted.toggle() } label: {
                        Image(systemName: muted ? "mic.slash.fill" : "mic.fill").font(.title2).frame(width: 64, height: 64)
                    }
                    .buttonStyle(.glass)
                    .accessibilityLabel(muted ? "Unmute" : "Mute")
                    Button(role: .destructive) { /* end session */ } label: {
                        Image(systemName: "xmark").font(.title2.bold()).frame(width: 64, height: 64)
                    }
                    .buttonStyle(.glassProminent)
                    .tint(.red)
                    .accessibilityLabel("End ${name} voice")
                }
                .buttonBorderShape(.circle)
            }
            .padding(.bottom, 24)
        }
        .preferredColorScheme(.dark)
    }
}`,
    compose: `@Composable
fun VoiceModeScreen(onMute: () -> Unit, onEnd: () -> Unit, muted: Boolean = false) {
    val pulse by rememberInfiniteTransition(label = "orb").animateFloat(
        0.96f, 1.04f, infiniteRepeatable(tween(1200), RepeatMode.Reverse), label = "scale",
    )
    Column(
        Modifier.fillMaxSize().background(MaterialTheme.colorScheme.surface).padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Row(Modifier.fillMaxWidth()) {
            Text(${kq(name)}, style = MaterialTheme.typography.titleLarge)
            Spacer(Modifier.weight(1f))
            Text(${kq(timer)}, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
        Spacer(Modifier.height(48.dp))
        Box(
            Modifier.size(200.dp).scale(pulse).clip(MaterialShapes.Cookie9Sided.toShape())
                .background(MaterialTheme.colorScheme.primaryContainer),
            contentAlignment = Alignment.Center,
        ) { Icon(Icons.Filled.Mic, null, Modifier.size(48.dp), tint = ${kColor(a)}) }
        Spacer(Modifier.height(28.dp))
        Text(${kq(status)}, color = ${kColor(a)}, style = MaterialTheme.typography.labelLarge)
        Text(
            ${kq(said)},
            style = MaterialTheme.typography.headlineMedium,
            modifier = Modifier.semantics { liveRegion = LiveRegionMode.Polite },
        )
        Spacer(Modifier.weight(1f))
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
            FilledTonalIconButton(onClick = onMute, modifier = Modifier.size(72.dp), shape = RoundedCornerShape(24.dp)) {
                Icon(if (muted) Icons.Filled.MicOff else Icons.Filled.Mic, contentDescription = if (muted) "Unmute" else "Mute")
            }
            Button(
                onClick = onEnd,
                modifier = Modifier.height(72.dp),
                colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.error),
            ) { Icon(Icons.Filled.CallEnd, null); Spacer(Modifier.width(10.dp)); Text("End") }
        }
    }
}
// MaterialShapes / toShape(): androidx.compose.material3 1.4 (@OptIn(ExperimentalMaterial3ExpressiveApi::class))`,
  };
};

/* ---------------- agent plan ---------------- */
const agentPlan: Gen = (s) => {
  const title = str(s, 'title', 'Plan');
  const goal = str(s, 'goal');
  const steps = pipes(s, 'steps');
  const cur = num(s, 'current', -1);
  const primary = str(s, 'primary', 'Approve plan');
  const secondary = str(s, 'secondary', 'Edit');
  const a = acc(s, '#0f766e');
  return {
    react: `type StepState = 'done' | 'running' | 'pending';
const STEPS = ${arr(steps)};
const stateOf = (i: number, current: number): StepState => (current < 0 ? 'pending' : i < current ? 'done' : i === current ? 'running' : 'pending');

export function AgentPlan({ current = ${cur}, onApprove, onEdit }: { current?: number; onApprove: () => void; onEdit: () => void }) {
  return (
    <section aria-labelledby="plan-title" className="w-[420px] overflow-hidden rounded-2xl border border-[#eaecf0] bg-white shadow-md">
      <header className="px-4 pt-3.5">
        <h2 id="plan-title" className="text-sm font-semibold text-[#101828]">${title} · {STEPS.length} steps</h2>
        ${goal ? `<p className="mt-1 text-[13px] text-[#667085]">{${q(goal)}}</p>` : ''}
      </header>
      <ol className="flex flex-col gap-0.5 p-2">
        {STEPS.map((step, i) => {
          const st = stateOf(i, current);
          return (
            <li key={step} aria-current={st === 'running' ? 'step' : false} className="flex min-h-[34px] items-center gap-2.5 rounded-lg px-2 text-[13.5px] aria-[current=step]:bg-[${a}]/5 aria-[current=step]:font-semibold">
              <span aria-hidden className={st === 'done' ? 'grid size-5 place-items-center rounded-full bg-[${a}] text-[11px] text-white' : 'grid size-5 place-items-center rounded-full border-[1.5px] border-dashed border-[#d0d5dd] text-[11px] text-[#667085]'}>
                {st === 'done' ? '✓' : i + 1}
              </span>
              <span className={st === 'pending' ? 'text-[#667085]' : 'text-[#101828]'}>{step}</span>
              <span className="sr-only">({st})</span>
            </li>
          );
        })}
      </ol>
      <footer className="flex justify-end gap-2 border-t border-[#eaecf0] bg-[#f9fafb] px-4 py-3">
        <button onClick={onEdit} className="h-8 rounded-lg border border-[#d0d5dd] bg-white px-3 text-[13px] font-semibold">${secondary}</button>
        <button onClick={onApprove} className="h-8 rounded-lg bg-[${a}] px-3 text-[13px] font-semibold text-white">${primary}</button>
      </footer>
    </section>
  );
}`,
    swiftui: `struct AgentPlanView: View {
    enum StepState { case done, running, pending }
    let steps = ${swArr(steps)}
    var current = ${cur}
    var onApprove: () -> Void = {}

    func state(_ i: Int) -> StepState { current < 0 ? .pending : i < current ? .done : i == current ? .running : .pending }

    var body: some View {
        NavigationStack {
            List {
                ${goal ? `Section { Text(${q(goal)}).foregroundStyle(.secondary) }` : ''}
                Section {
                    ForEach(Array(steps.enumerated()), id: \\.offset) { i, step in
                        Label {
                            Text(step)
                        } icon: {
                            switch state(i) {
                            case .done: Image(systemName: "checkmark.circle.fill").foregroundStyle(.green)
                            case .running: ProgressView()
                            case .pending: Image(systemName: "\\(i + 1).circle").foregroundStyle(${swiftColor(a)})
                            }
                        }
                    }
                } footer: {
                    Text("You’ll be asked before anything is paid for or sent.")
                }
            }
            .navigationTitle(${q(title)})
            .navigationBarTitleDisplayMode(.inline)
            .toolbar { ToolbarItem(placement: .topBarTrailing) { Button(${q(secondary)}) {} } }
            .safeAreaInset(edge: .bottom) {
                Button(action: onApprove) { Text(${q(primary)}).frame(maxWidth: .infinity) }
                    .buttonStyle(.glassProminent)
                    .controlSize(.large)
                    .padding()
            }
        }
    }
}`,
    compose: `@Composable
fun AgentPlanCard(steps: List<String> = ${kList(steps)}, current: Int = ${cur}, onApprove: () -> Unit, onEdit: () -> Unit) {
    ElevatedCard(shape = RoundedCornerShape(24.dp)) {
        Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Text(${kq(title)}, style = MaterialTheme.typography.titleMedium)
            ${goal ? `Text(${kq(goal)}, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)` : ''}
            steps.forEachIndexed { i, step ->
                val done = current >= 0 && i < current
                val running = i == current
                ListItem(
                    headlineContent = { Text(step, fontWeight = if (running) FontWeight.Medium else FontWeight.Normal) },
                    leadingContent = {
                        when {
                            done -> Icon(Icons.Filled.CheckCircle, contentDescription = "Done", tint = ${kColor(a)})
                            running -> CircularProgressIndicator(Modifier.size(24.dp), strokeWidth = 3.dp)
                            else -> Box(
                                Modifier.size(28.dp).clip(if (i % 2 == 0) CircleShape else RoundedCornerShape(9.dp))
                                    .background(MaterialTheme.colorScheme.primaryContainer),
                                contentAlignment = Alignment.Center,
                            ) { Text("\${i + 1}", style = MaterialTheme.typography.labelLarge) }
                        }
                    },
                )
            }
            Row(Modifier.align(Alignment.End), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedButton(onClick = onEdit) { Text(${kq(secondary)}) }
                Button(onClick = onApprove) { Text(${kq(primary)}) }
            }
        }
    }
}`,
  };
};

/* ---------------- image grid ---------------- */
const imageGrid: Gen = (s) => {
  const prompt = str(s, 'prompt');
  const ratios = pipes(s, 'ratios');
  const ratio = num(s, 'ratio', 0);
  const model = str(s, 'model', 'Lumen Image 3');
  const a = acc(s);
  const r = ratios[ratio] ?? '1:1';
  const [rw, rh] = r.split(':').map(Number);
  return {
    react: `const RATIOS = ${arr(ratios.length ? ratios : ['1:1'])};

export function GeneratedImages({ images, ratio = ${q(r)}, onRatio, onVary, onUpscale, onDownload }: {
  images: { id: string; src: string; alt: string }[];
  ratio?: string;
  onRatio: (r: string) => void;
  onVary: (id: string) => void;
  onUpscale: (id: string) => void;
  onDownload: (id: string) => void;
}) {
  return (
    <section aria-label="Generated images" className="flex w-[440px] flex-col gap-3 rounded-2xl border border-[#eaecf0] bg-white p-4">
      <p className="text-sm text-[#101828]">{${q(prompt)}}</p>
      <p className="text-xs text-[#667085]">${model} · {images.length} images</p>
      <div role="radiogroup" aria-label="Aspect ratio" className="flex gap-1.5">
        {RATIOS.map((r) => (
          <button key={r} role="radio" aria-checked={r === ratio} onClick={() => onRatio(r)} className="h-7 rounded-md border border-[#eaecf0] px-2.5 text-[13px] aria-checked:border-transparent aria-checked:bg-[#101828] aria-checked:text-white">
            {r}
          </button>
        ))}
      </div>
      <ul className="grid grid-cols-2 gap-2">
        {images.map((img) => (
          <li key={img.id} className="group relative overflow-hidden rounded-[10px]" style={{ aspectRatio: ratio.replace(':', ' / ') }}>
            <img src={img.src} alt={img.alt} className="size-full object-cover" />
            <div className="absolute right-1.5 top-1.5 flex gap-1 opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100">
              <button aria-label="Variations" onClick={() => onVary(img.id)} className="size-7 rounded-lg bg-white/85 backdrop-blur">⇄</button>
              <button aria-label="Upscale" onClick={() => onUpscale(img.id)} className="size-7 rounded-lg bg-white/85 backdrop-blur">⤢</button>
              <button aria-label="Download" onClick={() => onDownload(img.id)} className="size-7 rounded-lg bg-white/85 backdrop-blur">↓</button>
            </div>
          </li>
        ))}
      </ul>
      <button className="self-end rounded-lg px-3 py-1.5 text-[13px] font-semibold text-white" style={{ background: ${q(a)} }}>Download all</button>
    </section>
  );
}`,
    swiftui: `struct GeneratedImagesView: View {
    let prompt = ${q(prompt)}
    let images: [Image]
    @State private var ratio = ${q(r)}
    private let columns = [GridItem(.flexible(), spacing: 4), GridItem(.flexible(), spacing: 4)]

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 12) {
                Text(prompt).font(.body)
                Picker("Aspect ratio", selection: $ratio) {
                    ForEach(${swArr(ratios.length ? ratios : ['1:1'])}, id: \\.self) { Text($0) }
                }
                .pickerStyle(.segmented)
                LazyVGrid(columns: columns, spacing: 4) {
                    ForEach(images.indices, id: \\.self) { i in
                        images[i].resizable().scaledToFill()
                            .aspectRatio(${rw || 1} / ${rh || 1}, contentMode: .fit)
                            .clipShape(.rect(cornerRadius: 14))
                            .contextMenu {
                                Button("Variations", systemImage: "shuffle") {}
                                Button("Upscale", systemImage: "arrow.up.left.and.arrow.down.right") {}
                                ShareLink(item: images[i], preview: SharePreview("Generated image", image: images[i]))
                            }
                            .accessibilityLabel("Generated image \\(i + 1) of \\(images.count)")
                    }
                }
                Text(${q(model)}).font(.footnote).foregroundStyle(.secondary)
            }
            .padding()
        }
        .toolbar {
            ToolbarItemGroup(placement: .bottomBar) {
                Button("Vary", systemImage: "shuffle") {}
                Button("Upscale", systemImage: "arrow.up.left.and.arrow.down.right") {}
                Button("Save", systemImage: "square.and.arrow.down") {}
            }
        }
        .tint(${swiftColor(a)})
    }
}`,
    compose: `@Composable
fun GeneratedImages(images: List<Painter>, onDownload: () -> Unit, onVary: () -> Unit) {
    var ratio by remember { mutableStateOf(${kq(r)}) }
    Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Surface(color = MaterialTheme.colorScheme.surfaceContainer, shape = RoundedCornerShape(20.dp)) {
            Text(${kq(prompt)}, Modifier.padding(16.dp), style = MaterialTheme.typography.bodyLarge)
        }
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            ${kList(ratios.length ? ratios : ['1:1'])}.forEach { r ->
                FilterChip(selected = r == ratio, onClick = { ratio = r }, label = { Text(r) },
                    leadingIcon = if (r == ratio) {{ Icon(Icons.Filled.Check, null, Modifier.size(18.dp)) }} else null)
            }
        }
        LazyVerticalGrid(GridCells.Fixed(2), horizontalArrangement = Arrangement.spacedBy(6.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            itemsIndexed(images) { i, img ->
                Image(img, contentDescription = "Generated image \${i + 1}", contentScale = ContentScale.Crop,
                    modifier = Modifier.aspectRatio(${rw || 1}f / ${rh || 1}f).clip(RoundedCornerShape(16.dp)))
            }
        }
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Button(onClick = onDownload, colors = ButtonDefaults.buttonColors(containerColor = ${kColor(a)})) { Text("Download") }
            FilledTonalButton(onClick = onVary) { Text("Variations") }
        }
    }
}`,
  };
};

/* ---------------- inline edit ---------------- */
const inlineEdit: Gen = (s) => {
  const sel = str(s, 'sel');
  const rewrite = str(s, 'rewrite', sel);
  const actions = pipes(s, 'actions').length ? pipes(s, 'actions') : ['Rewrite', 'Shorter', 'Fix grammar', 'Translate'];
  const instruction = str(s, 'instruction', 'Ask AI to edit…');
  const a = acc(s, '#2563eb');
  return {
    react: `const ACTIONS = ${arr(actions)};

export function InlineAiEdit({ onAction, onAccept, onReject, suggestion }: {
  onAction: (action: string, prompt?: string) => void;
  onAccept: () => void;
  onReject: () => void;
  suggestion?: { removed: string; added: string };
}) {
  if (suggestion) {
    return (
      <div role="group" aria-label="AI suggestion" className="flex flex-col gap-3">
        <p className="text-[15px] leading-relaxed">
          <del className="bg-[#fef3f2] text-[#b42318]">{suggestion.removed}</del>{' '}
          <ins className="bg-[#ecfdf3] text-[#067647] no-underline">{suggestion.added}</ins>
        </p>
        <div className="flex gap-2">
          <button onClick={onReject} className="h-8 rounded-lg border border-[#d0d5dd] px-3 text-xs font-semibold">Reject <kbd>Esc</kbd></button>
          <button onClick={onAccept} className="h-8 rounded-lg bg-[#101828] px-3 text-xs font-semibold text-white">Accept <kbd>Tab</kbd></button>
        </div>
      </div>
    );
  }
  return (
    <div role="menu" aria-label="Ask AI" className="w-[268px] rounded-xl border border-[#eaecf0] bg-white p-1.5 shadow-xl">
      <form onSubmit={(e) => { e.preventDefault(); onAction('custom', new FormData(e.currentTarget).get('q') as string); }}>
        <input name="q" autoFocus aria-label="Ask AI to edit" placeholder=${q(instruction)} className="h-9 w-full rounded-lg border-[1.5px] border-[${a}] px-2 text-[13px] outline-none ring-[3px] ring-[${a}]/15" />
      </form>
      <p className="px-2 pb-1 pt-2 text-[11px] font-semibold text-[#98a2b3]">EDIT SELECTION</p>
      {ACTIONS.map((a) => (
        <button key={a} role="menuitem" onClick={() => onAction(a)} className="flex h-8 w-full items-center rounded-md px-2 text-left text-[13px] hover:bg-[#f2f4f7] focus-visible:bg-[#f2f4f7]">
          {a}
        </button>
      ))}
    </div>
  );
}

// Example suggestion: { removed: ${q(sel)}, added: ${q(rewrite)} }`,
    swiftui: `struct NoteEditor: View {
    @State private var text = ${q(sel)}
    @State private var selection: TextSelection?

    var body: some View {
        TextEditor(text: $text, selection: $selection)
            .font(.body)
            // System Writing Tools (Proofread, Rewrite, Friendly, Professional, Concise…) appear in the edit menu automatically.
            .writingToolsBehavior(.complete)
            .contextMenu {
                // Custom AI actions alongside the system ones
${actions.map((x) => `                Button(${q(x)}, systemImage: "sparkles") { applyAI(${q(x)}) }`).join('\n')}
            }
            .tint(${swiftColor(a)})
    }

    func applyAI(_ action: String) {
        // Call your model, then show a diff before replacing:
        // ${JSON.stringify(rewrite).slice(1, -1)}
    }
}`,
    compose: `@Composable
fun InlineAiSuggestion(original: String = ${kq(sel)}, suggestion: String = ${kq(rewrite)}, onAccept: () -> Unit, onReject: () -> Unit, onRetry: () -> Unit) {
    val diff = buildAnnotatedString {
        withStyle(SpanStyle(color = MaterialTheme.colorScheme.error, textDecoration = TextDecoration.LineThrough)) { append(original) }
        append("  ")
        withStyle(SpanStyle(color = Color(0xFF0B5A1D), background = Color(0xFFC4EED0))) { append(suggestion) }
    }
    Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            ${kList(actions)}.forEachIndexed { i, a ->
                FilterChip(selected = i == 0, onClick = {}, label = { Text(a) })
            }
        }
        Surface(color = MaterialTheme.colorScheme.surfaceContainer, shape = RoundedCornerShape(16.dp)) {
            Text(diff, Modifier.padding(16.dp), style = MaterialTheme.typography.bodyLarge)
        }
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
            Button(onClick = onAccept, colors = ButtonDefaults.buttonColors(containerColor = ${kColor(a)})) {
                Icon(Icons.Filled.Check, null); Spacer(Modifier.width(8.dp)); Text("Accept")
            }
            FilledTonalIconButton(onClick = onReject, shape = RoundedCornerShape(16.dp)) { Icon(Icons.Filled.Close, "Reject") }
            FilledTonalIconButton(onClick = onRetry, shape = RoundedCornerShape(16.dp)) { Icon(Icons.Filled.Refresh, "Try again") }
        }
    }
}`,
  };
};

/* ---------------- summary ---------------- */
const summary: Gen = (s) => {
  const title = str(s, 'title', 'Summary');
  const source = str(s, 'source');
  const bullets = pipes(s, 'bullets').map((b) => b.replace(/\s*\[\d+\]$/, ''));
  const cites = pipes(s, 'bullets').map((b) => (b.match(/\[(\d+)\]$/) ?? [])[1] ?? '');
  const disclosure = str(s, 'disclosure', 'Generated by AI · may be inaccurate');
  const sources = num(s, 'sources', 0);
  const a = acc(s);
  return {
    react: `const POINTS = ${JSON.stringify(bullets.map((t, i) => ({ text: t, cite: cites[i] ? Number(cites[i]) : undefined })), null, 2)};

export function AiSummaryCard({ onCite }: { onCite: (n: number) => void }) {
  return (
    <section aria-labelledby="ai-summary" className="w-[420px] overflow-hidden rounded-[14px] border border-[#eaecf0] bg-white">
      <div className="flex flex-col gap-2.5 bg-gradient-to-b from-[${a}]/[0.06] to-white p-4">
        <header className="flex items-center gap-2">
          <span aria-hidden>✦</span>
          <h3 id="ai-summary" className="text-[13px] font-semibold text-[#101828]">${title}</h3>
          <span className="ml-auto text-xs text-[#667085]">{${q(source)}}</span>
        </header>
        <ul className="flex list-disc flex-col gap-1.5 pl-4 text-sm text-[#344054] marker:text-[${a}]">
          {POINTS.map((p) => (
            <li key={p.text}>
              {p.text}
              {p.cite && (
                <button onClick={() => onCite(p.cite!)} aria-label={\`Source \${p.cite}\`} className="ml-1 rounded px-1 text-[10.5px] font-semibold text-[${a}] bg-[${a}]/10">
                  {p.cite}
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>
      <footer className="flex items-center gap-2 border-t border-[#eaecf0] px-4 py-2.5 text-xs text-[#667085]">
        <span>${sources} sources</span>·<span>{${q(disclosure)}}</span>
        <button className="ml-auto hover:text-[#101828]">Helpful</button>
        <button className="hover:text-[#101828]">Not helpful</button>
      </footer>
    </section>
  );
}`,
    swiftui: `struct AISummaryCard: View {
    let points = ${swArr(bullets)}

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            Label(${q(title)}, systemImage: "sparkles")
                .font(.subheadline.weight(.semibold))
                .foregroundStyle(${swiftColor(a)})
            ForEach(points, id: \\.self) { point in
                HStack(alignment: .firstTextBaseline, spacing: 8) {
                    Text("•").foregroundStyle(.secondary)
                    Text(point)
                }
                .font(.subheadline)
            }
            Text(${q(`${disclosure}${source ? ' · ' + source : ''}`)})
                .font(.footnote)
                .foregroundStyle(.secondary)
        }
        .padding(14)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(
            LinearGradient(colors: [.cyan.opacity(0.12), .purple.opacity(0.12)], startPoint: .topLeading, endPoint: .bottomTrailing),
            in: .rect(cornerRadius: 16)
        )
        .accessibilityElement(children: .combine)
    }
}`,
    compose: `@Composable
fun AiSummaryCard(points: List<String> = ${kList(bullets)}) {
    Card(
        shape = RoundedCornerShape(24.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainer),
    ) {
        Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            AssistChip(onClick = {}, label = { Text("AI summary") }, leadingIcon = { Icon(Icons.Filled.AutoAwesome, null, tint = ${kColor(a)}) })
            Text(${kq(title)}, style = MaterialTheme.typography.titleLarge)
            ${source ? `Text(${kq(source)}, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)` : ''}
            points.forEach { p ->
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Box(Modifier.padding(top = 8.dp).size(6.dp).clip(CircleShape).background(${kColor(a)}))
                    Text(p, style = MaterialTheme.typography.bodyLarge)
                }
            }
            Text(${kq(disclosure)}, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
}`,
  };
};

/* ---------------- command bar ---------------- */
const commandBar: Gen = (s) => {
  const query = str(s, 'query');
  const ai = str(s, 'ai', 'Ask AI');
  const items = pipes(s, 'items').filter((x) => !x.startsWith('#')).map((x) => x.split(';'));
  const labels = items.map(([, l]) => l ?? '');
  const a = acc(s, '#5e6ad2');
  return {
    react: `import { useState } from 'react';

const ACTIONS = ${JSON.stringify(items.map(([icon, label, hint]) => ({ icon, label, hint: hint || undefined })), null, 2)};

export function CommandBar({ onAsk, onRun }: { onAsk: (q: string) => void; onRun: (label: string) => void }) {
  const [query, setQuery] = useState(${q(query)});
  const [active, setActive] = useState(0); // 0 = Ask AI row
  const rows = ['ai', ...ACTIONS.map((a) => a.label)];
  return (
    <div role="dialog" aria-modal="true" aria-label="Command menu" className="w-[460px] overflow-hidden rounded-[14px] border border-[#eaecf0] bg-white/90 shadow-2xl backdrop-blur-xl">
      <input
        role="combobox"
        aria-expanded="true"
        aria-controls="cmd-list"
        aria-activedescendant={\`cmd-\${active}\`}
        autoFocus
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') setActive((i) => Math.min(i + 1, rows.length - 1));
          if (e.key === 'ArrowUp') setActive((i) => Math.max(i - 1, 0));
          if (e.key === 'Tab' || (e.key === 'Enter' && active === 0)) { e.preventDefault(); onAsk(query); }
          else if (e.key === 'Enter') onRun(rows[active]);
        }}
        placeholder="Type a command or ask anything…"
        className="h-[52px] w-full border-b border-[#eaecf0] bg-transparent px-4 text-[15px] outline-none"
      />
      <ul id="cmd-list" role="listbox" className="p-1.5">
        <li id="cmd-0" role="option" aria-selected={active === 0} className="flex h-11 items-center gap-2.5 rounded-lg px-2.5 text-sm aria-selected:bg-[${a}]/10">
          <span aria-hidden>✦</span><b>${ai}:</b> <span className="truncate text-[#667085]">“{query}”</span>
          <kbd className="ml-auto rounded border px-1.5 text-[11px]">Tab</kbd>
        </li>
        {ACTIONS.map((a, i) => (
          <li key={a.label} id={\`cmd-\${i + 1}\`} role="option" aria-selected={active === i + 1} onClick={() => onRun(a.label)} className="flex h-[38px] items-center gap-2.5 rounded-lg px-2.5 text-sm aria-selected:bg-[#f2f4f7]">
            {a.label}
            {a.hint && <kbd className="ml-auto rounded border px-1.5 text-[11px] text-[#667085]">{a.hint}</kbd>}
          </li>
        ))}
      </ul>
    </div>
  );
}`,
    swiftui: `struct CommandBarView: View {
    @State private var query = ${q(query)}
    let actions = ${swArr(labels)}

    var body: some View {
        NavigationStack {
            List {
                Section {
                    Button {
                        // send query to the assistant
                    } label: {
                        Label {
                            VStack(alignment: .leading) {
                                Text(${q(ai)}).fontWeight(.semibold)
                                Text("“\\(query)”").font(.subheadline).foregroundStyle(.secondary)
                            }
                        } icon: { Image(systemName: "sparkles").foregroundStyle(${swiftColor(a)}) }
                    }
                }
                Section("Actions") {
                    ForEach(actions, id: \\.self) { action in
                        Button(action) {}
                    }
                }
            }
            .searchable(text: $query, placement: .navigationBarDrawer(displayMode: .always), prompt: "Search or ask")
            .searchToolbarBehavior(.minimize)
            .navigationTitle("Search")
        }
    }
}`,
    compose: `@Composable
fun CommandSearch(actions: List<String> = ${kList(labels)}, onAsk: (String) -> Unit, onRun: (String) -> Unit) {
    var query by rememberSaveable { mutableStateOf(${kq(query)}) }
    var expanded by rememberSaveable { mutableStateOf(true) }
    SearchBar(
        inputField = {
            SearchBarDefaults.InputField(
                query = query, onQueryChange = { query = it }, onSearch = { onAsk(it) },
                expanded = expanded, onExpandedChange = { expanded = it },
                placeholder = { Text("Search or ask") },
                leadingIcon = { Icon(Icons.Filled.Search, null) },
            )
        },
        expanded = expanded,
        onExpandedChange = { expanded = it },
    ) {
        ListItem(
            headlineContent = { Text(${kq(ai)}) },
            supportingContent = { Text(query, maxLines = 1, overflow = TextOverflow.Ellipsis) },
            leadingContent = { Icon(Icons.Filled.AutoAwesome, null, tint = ${kColor(a)}) },
            colors = ListItemDefaults.colors(containerColor = MaterialTheme.colorScheme.primaryContainer),
            modifier = Modifier.padding(horizontal = 12.dp).clip(RoundedCornerShape(24.dp)).clickable { onAsk(query) },
        )
        actions.forEach { a ->
            ListItem(headlineContent = { Text(a) }, modifier = Modifier.clickable { onRun(a) })
        }
    }
}`,
  };
};

/* ---------------- attachments ---------------- */
const attachments: Gen = (s) => {
  const files = pipes(s, 'files').filter(Boolean).map((f) => {
    const [type = 'doc', name = '', meta = '', state = 'done'] = f.split(';');
    return { type, name, meta, state };
  });
  const prompt = str(s, 'prompt');
  const error = str(s, 'error', 'This file type isn’t supported.');
  const a = acc(s, '#101828');
  const sample = files.length ? files : [{ type: 'pdf', name: 'Quote.pdf', meta: 'PDF · 2.1 MB', state: 'done' }];
  return {
    react: `type Attachment = { id: string; name: string; meta: string; kind: 'image' | 'file' | 'link'; progress?: number; error?: string; preview?: string };

// e.g. ${JSON.stringify(sample.map((f) => ({ name: f.name, state: f.state })))}
export function PromptAttachments({ items, onRemove, onRetry }: { items: Attachment[]; onRemove: (id: string) => void; onRetry: (id: string) => void }) {
  const uploading = items.some((i) => (i.progress ?? 100) < 100);
  return (
    <div className="flex w-[440px] flex-col gap-2.5 rounded-[20px] border border-[#d0d5dd] bg-white p-3">
      <ul aria-label="Attachments" className="flex flex-wrap gap-2 pt-1.5">
        {items.map((f) => (
          <li key={f.id} className={\`relative flex h-[52px] max-w-[220px] items-center gap-2 rounded-[10px] border pl-1.5 pr-2.5 \${f.error ? 'border-[#fecdca] bg-[#fef3f2]' : 'border-[#eaecf0]'}\`}>
            {f.preview ? <img src={f.preview} alt="" className="size-[38px] rounded-lg object-cover" /> : <span aria-hidden className="grid size-[38px] place-items-center rounded-lg bg-[#e5484d] text-[10px] font-bold text-white">FILE</span>}
            <span className="min-w-0">
              <span className="block truncate text-[13px] font-semibold">{f.name}</span>
              <span className={\`block truncate text-xs \${f.error ? 'text-[#d92d20]' : 'text-[#667085]'}\`}>
                {f.error ?? ((f.progress ?? 100) < 100 ? \`Uploading… \${f.progress}%\` : f.meta)}
              </span>
            </span>
            {(f.progress ?? 100) < 100 && <progress className="sr-only" value={f.progress} max={100} aria-label={\`Uploading \${f.name}\`} />}
            {f.error ? <button onClick={() => onRetry(f.id)} className="text-xs font-semibold text-[#b42318]">Retry</button> : null}
            <button onClick={() => onRemove(f.id)} aria-label={\`Remove \${f.name}\`} className="grid size-5 place-items-center rounded-full text-[#667085]">✕</button>
          </li>
        ))}
      </ul>
      {items.some((i) => i.error) && <p role="alert" className="text-[12.5px] text-[#b42318]">{${q(error)}}</p>}
      <textarea aria-label="Message" defaultValue={${q(prompt)}} rows={2} className="resize-none px-1 text-[15px] outline-none" />
      <button disabled={uploading} aria-label="Send" className="size-8 self-end rounded-full text-white disabled:bg-[#e4e7ec]" style={uploading ? {} : { background: ${q(a)} }}>↑</button>
    </div>
  );
}`,
    swiftui: `struct Attachment: Identifiable { let id = UUID(); var name: String; var meta: String; var progress: Double?; var error: String? }

struct AttachmentChips: View {
    @State var items: [Attachment] = [
${sample.map((f) => `        .init(name: ${q(f.name)}, meta: ${q(f.meta)}, progress: ${/^\d+$/.test(f.state) ? (+f.state / 100).toFixed(2) : 'nil'}, error: ${f.state === 'error' ? q(f.meta || 'Not supported') : 'nil'})`).join(',\n')}
    ]

    var body: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 10) {
                ForEach(items) { item in
                    HStack(spacing: 8) {
                        ZStack {
                            RoundedRectangle(cornerRadius: 8).fill(item.error == nil ? Color.red.opacity(0.85) : Color.gray.opacity(0.2))
                            if let p = item.progress { ProgressView(value: p).progressViewStyle(.circular).tint(.white) }
                            else { Image(systemName: item.error == nil ? "doc.fill" : "exclamationmark.triangle.fill").foregroundStyle(item.error == nil ? .white : .red) }
                        }
                        .frame(width: 38, height: 38)
                        VStack(alignment: .leading) {
                            Text(item.name).font(.footnote.weight(.semibold)).lineLimit(1)
                            Text(item.error ?? item.meta).font(.caption).foregroundStyle(item.error == nil ? .secondary : .red)
                        }
                        Button { items.removeAll { $0.id == item.id } } label: { Image(systemName: "xmark.circle.fill") }
                            .foregroundStyle(.secondary)
                            .accessibilityLabel("Remove \\(item.name)")
                    }
                    .padding(6)
                    .glassEffect(.regular, in: .rect(cornerRadius: 14))
                }
            }
            .padding(.horizontal)
        }
        .tint(${swiftColor(a)})
    }
}`,
    compose: `data class Attachment(val name: String, val meta: String, val progress: Float? = null, val error: String? = null)

@Composable
fun AttachmentChips(
    items: List<Attachment> = listOf(
${sample.map((f) => `        Attachment(${kq(f.name)}, ${kq(f.meta)}${/^\d+$/.test(f.state) ? `, progress = ${(+f.state / 100).toFixed(2)}f` : ''}${f.state === 'error' ? `, error = ${kq(f.meta || 'Not supported')}` : ''})`).join(',\n')}
    ),
    onRemove: (Attachment) -> Unit,
) {
    FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        items.forEach { f ->
            InputChip(
                selected = false,
                onClick = {},
                label = { Text(f.error ?: f.name, maxLines = 1, overflow = TextOverflow.Ellipsis) },
                leadingIcon = {
                    when {
                        f.progress != null -> CircularProgressIndicator(progress = { f.progress }, Modifier.size(18.dp), strokeWidth = 2.dp)
                        f.error != null -> Icon(Icons.Filled.Error, null, tint = MaterialTheme.colorScheme.error)
                        else -> Icon(Icons.Filled.Description, null, tint = ${kColor(a)})
                    }
                },
                trailingIcon = {
                    IconButton(onClick = { onRemove(f) }, Modifier.size(20.dp)) { Icon(Icons.Filled.Close, "Remove \${f.name}") }
                },
                colors = if (f.error != null) InputChipDefaults.inputChipColors(containerColor = MaterialTheme.colorScheme.errorContainer) else InputChipDefaults.inputChipColors(),
            )
        }
    }
}`,
  };
};

/* ---------------- artifact ---------------- */
const artifact: Gen = (s) => {
  const title = str(s, 'title', 'Q4 launch plan');
  const type = str(s, 'type', 'Document');
  const version = num(s, 'version', 3);
  const versions = num(s, 'versions', 3);
  const publish = str(s, 'publish', 'Publish');
  const a = acc(s, '#d97757');
  return {
    react: `import { useState, type ReactNode } from 'react';

export function ArtifactPanel({ chat, preview, code, onPublish }: { chat: ReactNode; preview: ReactNode; code: string; onPublish: () => void }) {
  const [tab, setTab] = useState<'preview' | 'code'>('preview');
  const [version, setVersion] = useState(${version});
  return (
    <div className="grid h-[360px] w-[480px] grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] overflow-hidden rounded-[14px] border border-[#eaecf0] bg-[#faf9f7]">
      <aside aria-label="Chat" className="border-r border-[#eaecf0] p-3">{chat}</aside>
      <section aria-label=${q(`${title} (${type})`)} className="flex min-w-0 flex-col bg-white">
        <header className="flex h-11 items-center gap-1.5 border-b border-[#eaecf0] px-2.5">
          <div role="tablist" aria-label="View" className="flex rounded-md bg-[#f2f4f7] p-0.5">
            {(['preview', 'code'] as const).map((t) => (
              <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className="h-6 rounded px-2 text-xs font-semibold capitalize text-[#667085] aria-selected:bg-white aria-selected:text-[#101828] aria-selected:shadow-sm">
                {t}
              </button>
            ))}
          </div>
          <select aria-label="Version" value={version} onChange={(e) => setVersion(+e.target.value)} className="h-[26px] rounded-md border border-[#eaecf0] px-1.5 text-xs">
            {Array.from({ length: ${versions} }, (_, i) => <option key={i} value={i + 1}>v{i + 1}</option>)}
          </select>
          <button onClick={onPublish} className="ml-auto h-[26px] rounded-md px-2.5 text-xs font-semibold text-white" style={{ background: ${q(a)} }}>${publish}</button>
        </header>
        <div role="tabpanel" className="min-h-0 flex-1 overflow-auto p-3.5">
          {tab === 'preview' ? preview : <pre className="font-mono text-xs leading-relaxed">{code}</pre>}
        </div>
      </section>
    </div>
  );
}`,
    swiftui: `struct ArtifactSheet: View {
    enum Tab: String, CaseIterable { case preview = "Preview", code = "Code" }
    @State private var tab: Tab = .preview
    @State private var version = ${version}
    let versions = ${versions}
    let code: String

    var body: some View {
        NavigationStack {
            Group {
                switch tab {
                case .preview: ScrollView { Text(${q(title)}).font(.title2.bold()).frame(maxWidth: .infinity, alignment: .leading).padding() }
                case .code: ScrollView([.horizontal, .vertical]) { Text(code).font(.system(.footnote, design: .monospaced)).padding() }
                }
            }
            .safeAreaInset(edge: .top) {
                Picker("View", selection: $tab) { ForEach(Tab.allCases, id: \\.self) { Text($0.rawValue) } }
                    .pickerStyle(.segmented).padding(.horizontal)
            }
            .navigationTitle(${q(title)})
            .navigationSubtitle(${q(type)})
            .toolbar {
                ToolbarItem(placement: .confirmationAction) { Button(${q(publish)}) {}.buttonStyle(.glassProminent) }
                ToolbarItemGroup(placement: .bottomBar) {
                    Button("Previous version", systemImage: "chevron.left") { version -= 1 }.disabled(version == 1)
                    Text("Version \\(version) of \\(versions)").monospacedDigit()
                    Button("Next version", systemImage: "chevron.right") { version += 1 }.disabled(version == versions)
                }
            }
            .tint(${swiftColor(a)})
        }
        .presentationDetents([.large])
    }
}`,
    compose: `@Composable
fun ArtifactPane(code: String, preview: @Composable () -> Unit, onPublish: () -> Unit, onClose: () -> Unit) {
    var tab by rememberSaveable { mutableIntStateOf(0) }
    var version by rememberSaveable { mutableIntStateOf(${version}) }
    var menu by remember { mutableStateOf(false) }
    Scaffold(
        topBar = {
            TopAppBar(
                title = { Column { Text(${kq(title)}); Text(${kq(type)}, style = MaterialTheme.typography.labelMedium) } },
                navigationIcon = { IconButton(onClick = onClose) { Icon(Icons.Filled.Close, "Close") } },
                actions = {
                    Box {
                        AssistChip(onClick = { menu = true }, label = { Text("v\$version") }, trailingIcon = { Icon(Icons.Filled.ArrowDropDown, null) })
                        DropdownMenu(menu, { menu = false }) {
                            (1..${versions}).forEach { v -> DropdownMenuItem(text = { Text("Version \$v") }, onClick = { version = v; menu = false }) }
                        }
                    }
                },
            )
        },
        floatingActionButton = {
            ExtendedFloatingActionButton(onClick = onPublish, icon = { Icon(Icons.Filled.RocketLaunch, null) }, text = { Text(${kq(publish)}) },
                containerColor = MaterialTheme.colorScheme.primaryContainer)
        },
    ) { pad ->
        Column(Modifier.padding(pad)) {
            PrimaryTabRow(selectedTabIndex = tab) {
                listOf("Preview", "Code").forEachIndexed { i, t -> Tab(selected = tab == i, onClick = { tab = i }, text = { Text(t) }) }
            }
            if (tab == 0) Box(Modifier.padding(16.dp)) { preview() }
            else Text(code, Modifier.padding(16.dp).horizontalScroll(rememberScrollState()), fontFamily = FontFamily.Monospace, color = ${kColor(a)})
        }
    }
}`,
  };
};

/* ---------------- usage ---------------- */
const usage: Gen = (s) => {
  const left = num(s, 'left', 32);
  const limit = num(s, 'limit', 50);
  const unit = str(s, 'unit', 'messages');
  const reset = str(s, 'reset', '6 PM');
  const message = str(s, 'message', 'Get more with an upgrade.');
  const cta = str(s, 'cta', 'Upgrade');
  const credits = str(s, 'credits');
  const a = acc(s);
  return {
    react: `export function UsageMeter({ left = ${left}, limit = ${limit}, onUpgrade }: { left?: number; limit?: number; onUpgrade: () => void }) {
  const used = limit - left;
  const low = left / limit <= 0.1;
  return (
    <section aria-labelledby="usage-h" className="w-[400px] overflow-hidden rounded-2xl border border-[#eaecf0] bg-white">
      <div className="flex flex-col gap-3 p-[18px]">
        <header className="flex items-center gap-2">
          <h3 id="usage-h" className="text-sm font-semibold text-[#101828]">Usage</h3>
          <span className="ml-auto text-xs text-[#667085]">Resets ${reset}</span>
        </header>
        <p className="flex items-baseline gap-1.5">
          <span className="text-3xl font-bold tabular-nums tracking-tight text-[#101828]">{left}</span>
          <span className="text-sm text-[#667085]">of {limit} ${unit} left</span>
        </p>
        <div role="meter" aria-label=${q(`${unit} used`)} aria-valuemin={0} aria-valuemax={limit} aria-valuenow={used} aria-valuetext={\`\${left} of \${limit} ${unit} left, resets ${reset}\`} className="h-2 overflow-hidden rounded-full bg-[#f2f4f7]">
          <div className="h-full rounded-full" style={{ width: \`\${(used / limit) * 100}%\`, background: low ? '#f04438' : ${q(a)} }} />
        </div>
        ${credits ? `<p className="text-sm text-[#667085]">Balance: <b className="text-[#101828]">{${q(credits)}}</b></p>` : ''}
      </div>
      <footer className="flex items-center gap-3 border-t border-[#eaecf0] px-[18px] py-3">
        <p className="flex-1 text-[13px] text-[#344054]">{${q(message)}}</p>
        <button onClick={onUpgrade} className="h-8 rounded-lg px-3 text-[13px] font-semibold text-white" style={{ background: ${q(a)} }}>${cta}</button>
      </footer>
    </section>
  );
}`,
    swiftui: `struct UsageView: View {
    var left = ${left}
    var limit = ${limit}

    var body: some View {
        Form {
            Section {
                VStack(alignment: .leading, spacing: 10) {
                    HStack(alignment: .firstTextBaseline, spacing: 6) {
                        Text("\\(left)").font(.largeTitle.bold()).monospacedDigit()
                        Text("of \\(limit) ${unit} left").foregroundStyle(.secondary)
                    }
                    Gauge(value: Double(limit - left), in: 0...Double(limit)) { Text("${unit[0]?.toUpperCase() ?? ''}${unit.slice(1)} used") }
                        .gaugeStyle(.linearCapacity)
                        .tint(Double(left) / Double(limit) <= 0.1 ? .red : ${swiftColor(a)})
                    Text("Resets today at ${reset}").font(.subheadline).foregroundStyle(.secondary)
                }
                .padding(.vertical, 4)
                .accessibilityElement(children: .combine)
            }
            ${credits ? `Section { LabeledContent("Credit balance", value: ${q(credits)}) }` : ''}
            Section {
                Button { } label: {
                    Label { VStack(alignment: .leading) { Text(${q(cta)}); Text(${q(message)}).font(.footnote).foregroundStyle(.secondary) } }
                    icon: { Image(systemName: "crown.fill").foregroundStyle(.orange) }
                }
            }
        }
        .navigationTitle("Usage")
    }
}`,
    compose: `@Composable
fun UsageCard(left: Int = ${left}, limit: Int = ${limit}, onUpgrade: () -> Unit) {
    Card(shape = RoundedCornerShape(28.dp), colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainer)) {
        Column(Modifier.padding(24.dp), verticalArrangement = Arrangement.spacedBy(18.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(20.dp)) {
                Box(contentAlignment = Alignment.Center) {
                    CircularProgressIndicator(
                        progress = { left / limit.toFloat() },
                        modifier = Modifier.size(124.dp).semantics { contentDescription = "\$left of \$limit ${unit} left" },
                        color = ${kColor(a)},
                        strokeWidth = 10.dp,
                        trackColor = MaterialTheme.colorScheme.secondaryContainer,
                        strokeCap = StrokeCap.Round,
                    )
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Text("\$left", style = MaterialTheme.typography.headlineLarge)
                        Text("of \$limit", style = MaterialTheme.typography.labelMedium)
                    }
                }
                Column {
                    Text(${kq(`${unit[0]?.toUpperCase() ?? ''}${unit.slice(1)} left`)}, style = MaterialTheme.typography.titleLarge)
                    Text(${kq(`Resets at ${reset}`)}, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    ${credits ? `Text(${kq(`Balance ${credits}`)}, style = MaterialTheme.typography.labelLarge)` : ''}
                }
            }
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(${kq(message)}, Modifier.weight(1f), style = MaterialTheme.typography.bodyMedium)
                Button(onClick = onUpgrade) { Text(${kq(cta)}) }
            }
        }
    }
}`,
  };
};

export const CODEGEN_B02: Record<string, (s: ComponentSpec) => Record<'react' | 'swiftui' | 'compose', string>> = {
  'ai-thinking': thinking,
  'ai-voice': voice,
  'ai-agent-plan': agentPlan,
  'ai-image-grid': imageGrid,
  'ai-inline-edit': inlineEdit,
  'ai-summary': summary,
  'ai-command-bar': commandBar,
  'ai-attachments': attachments,
  'ai-artifact': artifact,
  'ai-usage': usage,
};
