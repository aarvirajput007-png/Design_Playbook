/**
 * Code templates for batch 01 (AI-native patterns; renderers in b01.tsx). Each generator returns
 * idiomatic React + Tailwind, SwiftUI and Jetpack Compose (Material 3) built from the spec.
 */
import type { ComponentSpec } from '../types';
import { bool, list, num, str } from './util';

type Lang = 'react' | 'swiftui' | 'compose';
type Gen = (s: ComponentSpec) => Record<Lang, string>;

const q = (s: string) => JSON.stringify(s);
const pipes = (s: ComponentSpec, k: string) => (str(s, k) ? str(s, k).split('|').map((x) => x.trim()) : []);
const parts = (s: string) => s.split('::').map((x) => x.trim());
/** Strips the `Lead::rest` bold marker used in specs. */
const plain = (s: string) => s.replace('::', '');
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
const accentOf = (s: ComponentSpec, fallback: string) => str(s, 'accent') || fallback;

/* ------------------------------------------------------------------ */

const composer: Gen = (s) => {
  const placeholder = str(s, 'placeholder', 'Ask anything');
  const model = str(s, 'model', 'Lumen 4.1');
  const text = str(s, 'text');
  const tools = pipes(s, 'tools').map(parts);
  const atts = pipes(s, 'attachments').map(parts);
  const accent = accentOf(s, '#101828');
  const glassy = str(s, 'kind').endsWith('glass');
  return {
    react: `import { useRef, useState } from 'react';
import { Plus, Mic, ArrowUp, AudioLines, ChevronDown, X, FileText } from 'lucide-react';

type Attachment = { name: string; meta: string };

export function PromptComposer({ onSend }: { onSend: (text: string, files: Attachment[]) => void }) {
  const [text, setText] = useState(${q(text)});
  const [files, setFiles] = useState<Attachment[]>([${atts.map(([n, m]) => `{ name: ${q(n)}, meta: ${q(m ?? '')} }`).join(', ')}]);
  const ref = useRef<HTMLTextAreaElement>(null);
  const canSend = text.trim().length > 0 || files.length > 0;

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); if (canSend) { onSend(text, files); setText(''); setFiles([]); } }}
      className="${glassy ? 'rounded-3xl border border-white/10 bg-[#11131c]/55 p-3 text-white backdrop-blur-xl' : 'rounded-3xl border border-[#eaecf0] bg-white p-3 shadow-[0_12px_32px_-12px_rgba(16,24,40,0.16)]'}"
    >
      {files.length > 0 && (
        <ul className="mb-2 flex flex-wrap gap-2.5" aria-label="Attachments">
          {files.map((f) => (
            <li key={f.name} className="relative flex items-center gap-2.5 rounded-xl border border-[#eaecf0] py-2 pl-2 pr-3">
              <span className="grid size-9 place-items-center rounded-lg bg-[#f04438] text-white"><FileText size={18} aria-hidden /></span>
              <span className="text-[13px]"><b className="block font-semibold">{f.name}</b><span className="text-[#667085]">{f.meta}</span></span>
              <button type="button" aria-label={\`Remove \${f.name}\`} onClick={() => setFiles(files.filter((x) => x !== f))}
                className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-[#101828] text-white"><X size={11} /></button>
            </li>
          ))}
        </ul>
      )}
      <label htmlFor="prompt" className="sr-only">Message Lumen</label>
      <textarea
        id="prompt" ref={ref} rows={1} value={text} placeholder=${q(placeholder)}
        onChange={(e) => { setText(e.target.value); e.target.style.height = 'auto'; e.target.style.height = Math.min(e.target.scrollHeight, 200) + 'px'; }}
        onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); e.currentTarget.form?.requestSubmit(); } }}
        className="block min-h-11 w-full resize-none bg-transparent px-1.5 text-[15px] leading-relaxed outline-none placeholder:text-[#98a2b3]"
      />
      <div className="mt-2 flex items-center gap-1.5">
        <button type="button" aria-label="Add files" className="grid size-[34px] place-items-center rounded-full border border-[#eaecf0] text-[#667085]"><Plus size={18} /></button>
${tools.map(([l, , on]) => `        <button type="button" aria-pressed={${on ? 'true' : 'false'}} className="h-[34px] rounded-full border border-[#eaecf0] px-3 text-[13.5px] font-medium text-[#667085] aria-pressed:border-transparent aria-pressed:bg-[#eff8ff] aria-pressed:text-[#1849a9]">${l}</button>`).join('\n')}
        <button type="button" aria-haspopup="menu" className="ml-auto flex h-[30px] items-center gap-1 rounded-lg px-2 text-[13.5px] font-medium text-[#667085]">${model} <ChevronDown size={14} /></button>
        {!canSend && <button type="button" aria-label="Dictate" className="grid size-[34px] place-items-center text-[#667085]"><Mic size={18} /></button>}
        <button type={canSend ? 'submit' : 'button'} aria-label={canSend ? 'Send message' : 'Start voice mode'}
          className="grid size-9 place-items-center rounded-full bg-[${accent}] text-white">
          {canSend ? <ArrowUp size={18} strokeWidth={2.4} /> : <AudioLines size={18} />}
        </button>
      </div>
    </form>
  );
}`,
    swiftui: `struct PromptComposer: View {
    @State private var text = ${q(text)}
    @State private var photos: [Image] = []
    @FocusState private var focused: Bool
    var onSend: (String) -> Void

    private var canSend: Bool { !text.trimmingCharacters(in: .whitespaces).isEmpty || !photos.isEmpty }

    var body: some View {
        HStack(alignment: .bottom, spacing: 8) {
            Button { /* PhotosPicker / fileImporter */ } label: {
                Image(systemName: "plus").font(.title3).frame(width: 40, height: 40)
            }
            .accessibilityLabel("Add photos and files")
            ${glassy ? '.glassEffect(.regular.interactive(), in: .circle)' : '.background(Color(.secondarySystemBackground), in: .circle)'}

            HStack(alignment: .bottom) {
                TextField(${q(placeholder)}, text: $text, axis: .vertical)
                    .lineLimit(1...5)
                    .focused($focused)
                    .padding(.vertical, 11)
                Button {
                    canSend ? onSend(text) : startDictation()
                } label: {
                    Image(systemName: canSend ? "arrow.up" : "mic")
                        .font(.body.weight(canSend ? .bold : .regular))
                        .frame(width: 32, height: 32)
                        .foregroundStyle(canSend ? .white : .secondary)
                        .background(canSend ? ${swiftColor(accentOf(s, '#007aff'))} : .clear, in: .circle)
                }
                .accessibilityLabel(canSend ? "Send" : "Dictate")
                .padding(.bottom, 6)
            }
            .padding(.leading, 16).padding(.trailing, 6)
            ${glassy ? '.glassEffect(.regular, in: .rect(cornerRadius: 22))' : '.background(Color(.systemBackground), in: .rect(cornerRadius: 22))\n            .overlay(RoundedRectangle(cornerRadius: 22).stroke(Color(.separator)))'}

            if !canSend {
                Button { startVoiceMode() } label: {
                    Image(systemName: "waveform").frame(width: 40, height: 40)
                        .foregroundStyle(.background).background(.primary, in: .circle)
                }
                .accessibilityLabel("Voice mode")
            }
        }
        .padding(.horizontal, 12)
        .navigationTitle(${q(model)})
    }

    private func startDictation() {}
    private func startVoiceMode() {}
}`,
    compose: `@Composable
fun PromptComposer(onSend: (String) -> Unit) {
    var text by rememberSaveable { mutableStateOf(${q(text)}) }
    val canSend = text.isNotBlank()
    // M3 Expressive: the send button morphs from a pill to a 16.dp rounded square
    val corner by animateDpAsState(if (canSend) 16.dp else 24.dp, label = "sendShape")

    Surface(shape = RoundedCornerShape(28.dp), color = MaterialTheme.colorScheme.surfaceContainerHighest) {
        Column(Modifier.padding(8.dp)) {
            TextField(
                value = text,
                onValueChange = { text = it },
                placeholder = { Text(${q(placeholder)}) },
                maxLines = 5,
                colors = TextFieldDefaults.colors(
                    focusedContainerColor = Color.Transparent, unfocusedContainerColor = Color.Transparent,
                    focusedIndicatorColor = Color.Transparent, unfocusedIndicatorColor = Color.Transparent,
                ),
                modifier = Modifier.fillMaxWidth(),
            )
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                IconButton(onClick = { /* attach */ }) { Icon(Icons.Outlined.Add, contentDescription = "Add") }
${tools.map(([l, , on]) => `                FilterChip(selected = ${on ? 'true' : 'false'}, onClick = {}, label = { Text(${q(l)}) }, shape = RoundedCornerShape(16.dp))`).join('\n')}
                Spacer(Modifier.weight(1f))
                if (!canSend) IconButton(onClick = { /* voice input */ }) { Icon(Icons.Outlined.Mic, contentDescription = "Voice input") }
                FilledIconButton(
                    onClick = { if (canSend) { onSend(text); text = "" } },
                    shape = RoundedCornerShape(corner),
                    colors = IconButtonDefaults.filledIconButtonColors(containerColor = if (canSend) ${kColor(accentOf(s, '#6750a4'))} else MaterialTheme.colorScheme.secondaryContainer),
                    modifier = Modifier.size(width = 56.dp, height = 48.dp),
                ) {
                    Icon(if (canSend) Icons.AutoMirrored.Filled.Send else Icons.Outlined.GraphicEq, contentDescription = if (canSend) "Send" else "Live")
                }
            }
        }
    }
}`,
  };
};

/* ------------------------------------------------------------------ */

const message: Gen = (s) => {
  const user = str(s, 'user', 'Hello');
  const heading = str(s, 'heading');
  const para = str(s, 'para');
  const bullets = pipes(s, 'bullets').map(plain);
  const code = str(s, 'code');
  const lang = str(s, 'lang', 'python');
  const time = str(s, 'time', 'Now');
  const ordered = bool(s, 'ordered');
  const md = [heading && `## ${heading}`, para, bullets.map((b, i) => `${ordered ? `${i + 1}.` : '-'} ${b}`).join('\n'), code && '```' + lang + '\n' + code + '\n```', str(s, 'after')].filter(Boolean).join('\n\n');
  const dark = bool(s, 'dark');
  return {
    react: `import ReactMarkdown from 'react-markdown';
import { Sparkles } from 'lucide-react';

const reply = ${'`'}${md.replace(/`/g, '\\`').replace(/\$\{/g, '\\${')}${'`'};

export function Conversation() {
  return (
    <div className="${dark ? 'bg-[#0b0d12] text-[#f5f6f8]' : 'bg-white text-[#101828]'} flex flex-col gap-5 p-6" role="log" aria-live="polite">
      <div className="flex justify-end">
        <p className="max-w-[80%] rounded-[18px] ${dark ? 'bg-[#232838]' : 'bg-[#f2f4f7]'} px-3.5 py-2.5 text-[14.5px]">${user}</p>
      </div>
      <article className="flex gap-3" aria-label="Lumen's reply">
        <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-[conic-gradient(from_210deg,#6366f1,#a855f7,#ec4899,#f59e0b,#22c55e,#06b6d4,#6366f1)] text-white">
          <Sparkles size={15} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="mb-2 text-[13px]"><b>Lumen</b> <time className="text-[#98a2b3]">${time}</time></p>
          <div className="prose prose-sm ${dark ? 'prose-invert' : ''} max-w-none prose-pre:rounded-[10px] prose-pre:bg-[#0f1320]">
            <ReactMarkdown>{reply}</ReactMarkdown>
          </div>
        </div>
      </article>
    </div>
  );
}`,
    swiftui: `struct AssistantMessage: View {
    // iOS 15+: Text renders inline markdown; use a markdown package for block elements.
    let user = ${q(user)}

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                HStack {
                    Spacer(minLength: 60)
                    Text(user)
                        .padding(.horizontal, 14).padding(.vertical, 9)
                        .foregroundStyle(.white)
                        .background(${swiftColor(accentOf(s, '#007aff'))}, in: .rect(cornerRadius: 20))
                }
                VStack(alignment: .leading, spacing: 10) {
                    Label("Lumen · ${time}", systemImage: "sparkles").font(.footnote).foregroundStyle(.secondary)
${heading ? `                    Text(${q(heading)}).font(.title3.bold())\n` : ''}${para ? `                    Text(${q(para)})\n` : ''}${bullets.map((b, i) => `                    Text("${ordered ? `${i + 1}.` : '•'} ${b.replace(/"/g, '\\"')}")`).join('\n')}${code ? `
                    VStack(alignment: .leading, spacing: 0) {
                        Text(${q(lang)}).font(.caption).foregroundStyle(.secondary).padding(8)
                        ScrollView(.horizontal) {
                            Text(${q(code)}).font(.system(.footnote, design: .monospaced)).padding(12)
                        }
                    }
                    .background(Color(.secondarySystemBackground), in: .rect(cornerRadius: 12))` : ''}
                }
                .textSelection(.enabled)
            }
            .padding(16)
        }
        ${dark ? '.preferredColorScheme(.dark)' : ''}
    }
}`,
    compose: `@Composable
fun AssistantMessage() {
    Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        Surface(
            color = MaterialTheme.colorScheme.primaryContainer,
            shape = RoundedCornerShape(24.dp, 24.dp, 6.dp, 24.dp),
            modifier = Modifier.align(Alignment.End).widthIn(max = 280.dp),
        ) { Text(${q(user)}, Modifier.padding(16.dp, 12.dp)) }

        ${str(s, 'kind') === 'm3-card' ? 'Card(shape = RoundedCornerShape(28.dp), colors = CardDefaults.cardColors(MaterialTheme.colorScheme.surfaceContainer)) {\n            Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {' : 'Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {\n            run {'}
                Text("Lumen · ${time}", style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.onSurfaceVariant)
${heading ? `                Text(${q(heading)}, style = MaterialTheme.typography.${str(s, 'kind') === 'm3-card' ? 'headlineSmall' : 'titleLarge'})\n` : ''}${para ? `                Text(${q(para)}, style = MaterialTheme.typography.bodyLarge)\n` : ''}${bullets.map((b, i) => `                Text(${q(`${ordered ? `${i + 1}.` : '•'} ${b}`)}, style = MaterialTheme.typography.bodyLarge)`).join('\n')}${code ? `
                Surface(shape = RoundedCornerShape(16.dp), color = MaterialTheme.colorScheme.surfaceContainerHigh) {
                    Text(
                        ${q(code)},
                        fontFamily = FontFamily.Monospace, fontSize = 13.sp,
                        modifier = Modifier.horizontalScroll(rememberScrollState()).padding(14.dp),
                    )
                }` : ''}
            }
        }
    }
}`,
  };
};

/* ------------------------------------------------------------------ */

const streaming: Gen = (s) => {
  const stop = str(s, 'stopLabel', 'Stop generating');
  const status = str(s, 'status');
  const kind = str(s, 'kind');
  const inComposer = kind.includes('composer') || kind.startsWith('ios');
  return {
    react: `import { useEffect, useRef, useState } from 'react';
import { Square } from 'lucide-react';

/** Streams tokens from an async iterator; the caret blinks while streaming. */
export function StreamingAnswer({ stream, onStop }: { stream: AsyncIterable<string>; onStop: () => void }) {
  const [text, setText] = useState('');
  const [done, setDone] = useState(false);
  const stopped = useRef(false);

  useEffect(() => {
    (async () => {
      for await (const token of stream) {
        if (stopped.current) break;
        setText((t) => t + token);
      }
      setDone(true);
    })();
  }, [stream]);

  return (
    <div className="flex flex-col gap-4">
${status ? `      {!text && (
        <p className="animate-pulse text-sm font-medium text-[#667085]" role="status">${status}…</p>
      )}\n` : ''}      <p className="whitespace-pre-wrap text-[14.5px] leading-relaxed text-[#101828]" aria-busy={!done}>
        {text}
        {!done && <span aria-hidden className="ml-0.5 inline-block h-[1.05em] w-0.5 translate-y-[0.15em] animate-[blink_1s_steps(1)_infinite] rounded-sm bg-[#2e90fa]" />}
      </p>
      <span className="sr-only" aria-live="polite">{done ? 'Response complete' : ''}</span>
      {!done && (
        <button
          onClick={() => { stopped.current = true; onStop(); }}
          className="${inComposer ? 'grid size-9 place-items-center self-end rounded-full bg-[#101828] text-white' : 'flex h-[34px] items-center gap-2 self-center rounded-full border border-[#eaecf0] bg-white px-3.5 text-[13.5px] font-medium shadow-sm'}"
          aria-label=${q(stop)}
        >
          <Square size={${inComposer ? 12 : 10}} fill="currentColor" aria-hidden />${inComposer ? '' : `\n          ${stop}`}
        </button>
      )}
    </div>
  );
}
// tailwind.config: keyframes: { blink: { '0%,49%': { opacity: '1' }, '50%,100%': { opacity: '0' } } }`,
    swiftui: `struct StreamingAnswer: View {
    @State private var text = ""
    @State private var isStreaming = true
    @State private var task: Task<Void, Never>?
    let tokens: AsyncStream<String>

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
${status ? `            if text.isEmpty {
                Label(${q(status)}, systemImage: "sparkles")
                    .foregroundStyle(.secondary)
                    .symbolEffect(.pulse)
            }\n` : ''}            (Text(text) + Text(isStreaming ? " ▍" : "").foregroundColor(${swiftColor(accentOf(s, '#007aff'))}))
                .contentTransition(.opacity)
                .animation(.easeOut(duration: 0.15), value: text)
            Spacer()
            HStack {
                TextField("Message", text: .constant("")).disabled(true)
                if isStreaming {
                    Button { task?.cancel(); isStreaming = false } label: {
                        Image(systemName: "stop.fill").font(.caption)
                            .frame(width: 32, height: 32)
                            .foregroundStyle(.background).background(.primary, in: .circle)
                    }
                    .accessibilityLabel(${q(stop)})
                }
            }
            .padding(.leading, 16).padding(.trailing, 6).frame(height: 44)
            ${kind === 'ios-glass' ? '.glassEffect(.regular, in: .capsule)' : '.overlay(Capsule().stroke(Color(.separator)))'}
        }
        .padding()
        .task {
            task = Task { for await t in tokens { text += t }; isStreaming = false }
        }
    }
}`,
    compose: `@Composable
fun StreamingAnswer(tokens: Flow<String>, onStop: () -> Unit) {
    var text by remember { mutableStateOf("") }
    var streaming by remember { mutableStateOf(true) }
    LaunchedEffect(tokens) {
        tokens.collect { text += it }
        streaming = false
    }
    val caretAlpha by rememberInfiniteTransition(label = "caret").animateFloat(
        1f, 0f, infiniteRepeatable(tween(500), RepeatMode.Reverse), label = "blink",
    )
    Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
${status ? `        if (text.isEmpty()) Text(${q(status)}, color = MaterialTheme.colorScheme.onSurfaceVariant)\n` : ''}        Row {
            Text(text, style = MaterialTheme.typography.bodyLarge, modifier = Modifier.semantics { liveRegion = LiveRegionMode.Polite })
            if (streaming) Box(Modifier.padding(start = 2.dp).size(2.dp, 20.dp).alpha(caretAlpha).background(MaterialTheme.colorScheme.primary))
        }
        if (streaming) {
${kind === 'm3-expressive' ? `            ExtendedFloatingActionButton(
                onClick = { streaming = false; onStop() },
                icon = { Icon(Icons.Filled.Stop, contentDescription = null) },
                text = { Text(${q(stop)}) },
                containerColor = MaterialTheme.colorScheme.primaryContainer,
                modifier = Modifier.align(Alignment.CenterHorizontally),
            )` : `            FilledIconButton(
                onClick = { streaming = false; onStop() },
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier.size(44.dp).align(Alignment.End),
            ) { Icon(Icons.Filled.Stop, contentDescription = ${q(stop)}) }`}
        }
    }
}`,
  };
};

/* ------------------------------------------------------------------ */

const suggestions: Gen = (s) => {
  const items = pipes(s, 'items').map(parts);
  const greeting = str(s, 'greeting', 'Hello');
  const sub = str(s, 'sub', 'How can I help?');
  const follow = str(s, 'kind').endsWith('followups');
  return {
    react: follow
      ? `import { Plus } from 'lucide-react';

const related = [${items.map(([t]) => q(t)).join(', ')}];

export function FollowUps({ onAsk }: { onAsk: (q: string) => void }) {
  return (
    <section aria-labelledby="related" className="pl-9">
      <h3 id="related" className="pb-1.5 text-[13px] font-semibold text-[#101828]">${str(s, 'title', 'Related')}</h3>
      <ul>
        {related.map((q) => (
          <li key={q} className="border-t border-[#eaecf0]">
            <button onClick={() => onAsk(q)} className="flex w-full items-center justify-between gap-3 py-2.5 text-left text-sm text-[#101828] hover:text-[#3b5bdb]">
              {q}<Plus size={16} aria-hidden className="text-[#98a2b3]" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}`
      : `import { ${[...new Set(items.map(([, , ic]) => ic || 'Sparkles'))].join(', ')} } from 'lucide-react';

const starters = [
${items.map(([t, d, ic]) => `  { title: ${q(t)}, detail: ${q(d ?? '')}, icon: ${ic || 'Sparkles'} },`).join('\n')}
];

export function EmptyChat({ onPick }: { onPick: (prompt: string) => void }) {
  return (
    <div className="flex flex-col gap-5 p-6">
      <hgroup>
        <h1 className="text-2xl font-semibold tracking-tight text-[#101828]">${greeting}</h1>
        <p className="text-[15px] text-[#667085]">${sub}</p>
      </hgroup>
      <ul className="grid grid-cols-2 gap-2.5">
        {starters.map(({ title, detail, icon: Icon }) => (
          <li key={title}>
            <button onClick={() => onPick(title)} className="flex h-full w-full flex-col gap-2.5 rounded-2xl border border-[#eaecf0] p-3.5 text-left hover:bg-[#f9fafb]">
              <Icon size={16} aria-hidden className="text-[#2e90fa]" />
              <span className="text-sm font-semibold text-[#101828]">{title}</span>
              {detail && <span className="text-[13px] text-[#667085]">{detail}</span>}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}`,
    swiftui: follow
      ? `struct FollowUpChips: View {
    let prompts = [${items.map(([t]) => q(t)).join(', ')}]
    var onAsk: (String) -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            ForEach(prompts, id: \\.self) { prompt in
                Button { onAsk(prompt) } label: {
                    Label(prompt, systemImage: "arrow.turn.down.right")
                        .padding(.horizontal, 14).padding(.vertical, 8)
                        .background(Color(.secondarySystemBackground), in: .capsule)
                }
                .buttonStyle(.plain)
            }
        }
    }
}`
      : `struct StarterPrompts: View {
    let starters: [(title: String, detail: String)] = [
${items.map(([t, d]) => `        (${q(t)}, ${q(d ?? '')}),`).join('\n')}
    ]
    var onPick: (String) -> Void

    var body: some View {
        VStack(spacing: 16) {
            Spacer()
            Image(systemName: "sparkles").font(.largeTitle).foregroundStyle(.tint)
            Text(${q(greeting)}).font(.title.bold())
            Text(${q(sub)}).foregroundStyle(.secondary)
            Spacer()
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 10) {
                    ForEach(starters, id: \\.title) { item in
                        Button { onPick(item.title) } label: {
                            VStack(alignment: .leading, spacing: 2) {
                                Text(item.title).fontWeight(.semibold)
                                Text(item.detail).foregroundStyle(.secondary)
                            }
                            .lineLimit(1)
                            .frame(width: 196, alignment: .leading)
                            .padding(.horizontal, 14).padding(.vertical, 12)
                            ${str(s, 'kind') === 'ios-glass' ? '.glassEffect(.regular.interactive(), in: .rect(cornerRadius: 16))' : '.background(Color(.secondarySystemBackground), in: .rect(cornerRadius: 16))'}
                        }
                        .buttonStyle(.plain)
                    }
                }
                .padding(.horizontal, 16)
            }
        }
    }
}`,
    compose: follow
      ? `@OptIn(ExperimentalLayoutApi::class)
@Composable
fun FollowUpChips(onAsk: (String) -> Unit) {
    val prompts = listOf(${items.map(([t]) => q(t)).join(', ')})
    FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        prompts.forEach { p ->
            SuggestionChip(
                onClick = { onAsk(p) },
                label = { Text(p) },
                icon = { Icon(Icons.Outlined.AutoAwesome, contentDescription = null, Modifier.size(18.dp)) },
            )
        }
    }
}`
      : `@Composable
fun StarterPrompts(onPick: (String) -> Unit) {
    val starters = listOf(${items.map(([t]) => q(t)).join(', ')})
    val brush = Brush.linearGradient(listOf(Color(0xFF4F6BED), Color(0xFF9B5DE5), Color(0xFFE0569C)))
    Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(20.dp)) {
        Column {
            Text(${q(greeting)}, style = MaterialTheme.typography.displaySmall.copy(brush = brush))
            Text(${q(sub)}, style = MaterialTheme.typography.displaySmall, color = MaterialTheme.colorScheme.outlineVariant)
        }
        starters.forEach { p ->
            Surface(
                onClick = { onPick(p) },
                shape = ${str(s, 'kind') === 'm3-cards' ? 'RoundedCornerShape(28.dp)' : 'CircleShape'},
                color = MaterialTheme.colorScheme.surfaceContainer,
            ) {
                Row(Modifier.padding(horizontal = 16.dp, vertical = 14.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Icon(Icons.Outlined.AutoAwesome, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
                    Text(p, style = MaterialTheme.typography.titleSmall)
                }
            }
        }
    }
}`,
  };
};

/* ------------------------------------------------------------------ */

const modelPicker: Gen = (s) => {
  const ms = pipes(s, 'models').map((m) => {
    const [name, desc = '', badge = '', state = ''] = parts(m);
    return { name, desc, badge, state };
  });
  const sel = (ms.find((m) => m.state === 'selected') ?? ms[0] ?? { name: 'Default' }).name;
  const upsell = str(s, 'upsell');
  return {
    react: `import { useState } from 'react';
import { Check, ChevronDown, Lock } from 'lucide-react';

const models = [
${ms.map((m) => `  { name: ${q(m.name)}, description: ${q(m.desc)}, badge: ${q(m.badge)}, locked: ${m.state === 'locked'} },`).join('\n')}
];

export function ModelPicker() {
  const [open, setOpen] = useState(true);
  const [model, setModel] = useState(${q(sel)});
  return (
    <div className="relative">
      <button aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}
        className="flex h-9 items-center gap-1.5 rounded-[10px] bg-[#f2f4f7] px-2.5 text-[17px] font-semibold">
        {model} <ChevronDown size={16} className="text-[#667085]" />
      </button>
      {open && (
        <div role="menu" aria-label=${q(str(s, 'title', 'Model'))} className="absolute mt-2 w-80 rounded-2xl border border-[#eaecf0] bg-white p-1.5 shadow-xl">
          {models.map((m) => (
            <button key={m.name} role="menuitemradio" aria-checked={m.name === model} aria-disabled={m.locked}
              onClick={() => !m.locked && (setModel(m.name), setOpen(false))}
              className="flex w-full items-start gap-2.5 rounded-[10px] px-2.5 py-2 text-left hover:bg-[#f9fafb] aria-checked:bg-[#f9fafb]">
              <span className="flex-1">
                <span className="flex items-center gap-1.5 text-sm font-semibold">{m.name}
                  {m.badge && <span className="rounded-full bg-[#f4f3ff] px-1.5 text-[11px] text-[#7a5af8]">{m.badge}</span>}
                </span>
                <span className="text-[13px] text-[#667085]">{m.description}</span>
              </span>
              {m.name === model ? <Check size={17} aria-hidden /> : m.locked ? <Lock size={15} aria-label="Requires Pro" /> : null}
            </button>
          ))}${upsell ? `
          <hr className="mx-1 my-1.5 border-[#eaecf0]" />
          <a href="/upgrade" role="menuitem" className="block rounded-[10px] px-2.5 py-2 text-[13.5px] hover:bg-[#f9fafb]">${upsell}</a>` : ''}
        </div>
      )}
    </div>
  );
}`,
    swiftui: str(s, 'kind') === 'ios-list'
      ? `struct ModelSettings: View {
    @AppStorage("defaultModel") private var model = ${q(sel)}
    let models: [(name: String, detail: String, locked: Bool)] = [
${ms.map((m) => `        (${q(m.name)}, ${q(m.desc)}, ${m.state === 'locked'}),`).join('\n')}
    ]

    var body: some View {
        List {
            Section {
                Picker(${q(str(s, 'title', 'Default model'))}, selection: $model) {
                    ForEach(models, id: \\.name) { m in
                        VStack(alignment: .leading) {
                            Label(m.name, systemImage: m.locked ? "lock" : "").labelStyle(.titleAndIcon)
                            Text(m.detail).foregroundStyle(.secondary)
                        }
                        .tag(m.name)
                        .disabled(m.locked)
                    }
                }
                .pickerStyle(.inline)
                .labelsHidden()
            } footer: {
                Text(${q(str(s, 'footer', 'New chats start with this model. You can switch any time from the chat title.'))})
            }
        }
        .navigationTitle("Model")
    }
}`
      : `struct ModelMenu: View {
    @State private var model = ${q(sel)}

    var body: some View {
        Menu {
            Picker("Model", selection: $model) {
${ms.map((m) => `                Button {} label: { Text(${q(m.name)}); Text(${q(m.desc)}) }${m.state === 'locked' ? '\n                    .disabled(true)' : ''}
                    .tag(${q(m.name)})`).join('\n')}
            }
            .pickerStyle(.inline)
        } label: {
            HStack(spacing: 4) {
                Text(model).font(.headline)
                Image(systemName: "chevron.down").font(.caption.bold()).foregroundStyle(.secondary)
            }
        }
        .accessibilityLabel("Model, \\(model)")
    }
}`,
    compose: str(s, 'kind') === 'm3-segmented'
      ? `@OptIn(ExperimentalMaterial3ExpressiveApi::class)
@Composable
fun ModelModes() {
    val modes = listOf(${ms.map((m) => q(m.name)).join(', ')})
    var selected by remember { mutableIntStateOf(${Math.max(0, ms.findIndex((m) => m.name === sel))}) }
    Row(horizontalArrangement = Arrangement.spacedBy(ButtonGroupDefaults.ConnectedSpaceBetween)) {
        modes.forEachIndexed { i, label ->
            ToggleButton(
                checked = selected == i,
                onCheckedChange = { selected = i },
                shapes = when (i) {
                    0 -> ButtonGroupDefaults.connectedLeadingButtonShapes()
                    modes.lastIndex -> ButtonGroupDefaults.connectedTrailingButtonShapes()
                    else -> ButtonGroupDefaults.connectedMiddleButtonShapes()
                },
                modifier = Modifier.weight(1f).height(56.dp).semantics { role = Role.RadioButton },
            ) {
                if (selected == i) Icon(Icons.Filled.Check, contentDescription = null)
                Text(label)
            }
        }
    }
}`
      : `@Composable
fun ModelPicker() {
    data class Model(val name: String, val detail: String, val locked: Boolean)
    val models = listOf(
${ms.map((m) => `        Model(${q(m.name)}, ${q(m.desc)}, ${m.state === 'locked'}),`).join('\n')}
    )
    var expanded by remember { mutableStateOf(true) }
    var current by remember { mutableStateOf(${q(sel)}) }
    Box {
        TextButton(onClick = { expanded = true }) {
            Text(current, style = MaterialTheme.typography.titleLarge)
            Icon(Icons.Filled.ArrowDropDown, contentDescription = "Choose model")
        }
        DropdownMenu(expanded, onDismissRequest = { expanded = false }, shape = RoundedCornerShape(16.dp)) {
            models.forEach { m ->
                DropdownMenuItem(
                    text = { Column { Text(m.name); Text(m.detail, style = MaterialTheme.typography.bodySmall) } },
                    onClick = { current = m.name; expanded = false },
                    enabled = !m.locked,
                    trailingIcon = {
                        when {
                            m.name == current -> Icon(Icons.Filled.Check, contentDescription = "Selected")
                            m.locked -> Icon(Icons.Outlined.Lock, contentDescription = "Requires Pro")
                        }
                    },
                )
            }${upsell ? `
            HorizontalDivider()
            DropdownMenuItem(text = { Text(${q(upsell)}) }, onClick = { /* upgrade */ }, leadingIcon = { Icon(Icons.Outlined.AutoAwesome, null) })` : ''}
        }
    }
}`,
  };
};

/* ------------------------------------------------------------------ */

const citations: Gen = (s) => {
  const srcs = pipes(s, 'sources').map((x) => {
    const [domain, title = '', snippet = ''] = parts(x);
    return { domain, title, snippet };
  });
  const text = str(s, 'text');
  const segs = text.split(/\[(\d+)\]/);
  return {
    react: `import { ExternalLink } from 'lucide-react';

const sources = [
${srcs.map((x) => `  { domain: ${q(x.domain)}, title: ${q(x.title)}, snippet: ${q(x.snippet)}, url: ${q('https://' + x.domain)} },`).join('\n')}
];

function Cite({ n }: { n: number }) {
  const s = sources[n - 1];
  return (
    <span className="group relative">
      <a href={s.url} aria-describedby={\`cite-\${n}\`}
        className="mx-0.5 inline-grid h-[17px] min-w-[17px] place-items-center rounded-[5px] bg-[#eef0f3] px-1 align-[0.15em] text-[11px] font-semibold text-[#667085] hover:bg-[#1570ef] hover:text-white">
        {n}
      </a>
      <span id={\`cite-\${n}\`} role="tooltip"
        className="invisible absolute left-0 top-6 z-10 w-64 rounded-xl border border-[#eaecf0] bg-white p-3.5 shadow-xl group-hover:visible group-focus-within:visible">
        <span className="block text-[12.5px] text-[#667085]">{s.domain}</span>
        <span className="block text-sm font-semibold">{s.title}</span>
        <span className="block text-[13px] text-[#667085]">{s.snippet}</span>
      </span>
    </span>
  );
}

export function CitedAnswer() {
  return (
    <div className="flex flex-col gap-3.5">
      <p className="text-[14.5px] leading-[1.65] text-[#101828]">
${segs.map((seg, i) => (i % 2 ? `        <Cite n={${seg}} />` : seg ? `        {${q(seg)}}` : '')).filter(Boolean).join('\n')}
      </p>
      <ol className="flex gap-2" aria-label="Sources">
        {sources.map((s, i) => (
          <li key={s.url} className="w-40 rounded-xl border border-[#eaecf0] bg-[#f9fafb] p-2.5">
            <a href={s.url} className="line-clamp-2 text-[13px] font-medium">{s.title}</a>
            <span className="mt-1.5 flex items-center gap-1.5 text-xs text-[#667085]">{s.domain} <ExternalLink size={12} aria-hidden /> <span className="ml-auto">{i + 1}</span></span>
          </li>
        ))}
      </ol>
    </div>
  );
}`,
    swiftui: `struct Source: Identifiable { let id: Int; let domain, title, snippet: String }

struct CitedAnswer: View {
    let sources: [Source] = [
${srcs.map((x, i) => `        Source(id: ${i + 1}, domain: ${q(x.domain)}, title: ${q(x.title)}, snippet: ${q(x.snippet)}),`).join('\n')}
    ]
    @State private var showSources = ${str(s, 'kind') === 'ios-sheet'}

    // Inline citations as markdown links: tap opens the source; long-press previews via contextMenu.
    private var answer: AttributedString {
        try! AttributedString(markdown: ${q(text.replace(/\[(\d+)\]/g, (_, n) => ` [${n}](https://${srcs[+n - 1]?.domain ?? 'example.com'})`))})
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Button("\\(sources.count) sources") { showSources = true }.font(.subheadline.weight(.semibold))
            Text(answer).tint(${swiftColor(accentOf(s, '#007aff'))})
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 8) {
                    ForEach(sources) { s in
                        VStack(alignment: .leading, spacing: 6) {
                            Text(s.title).font(.footnote.weight(.medium)).lineLimit(2)
                            Text("\\(s.domain) · \\(s.id)").font(.caption).foregroundStyle(.secondary)
                        }
                        .frame(width: 150, alignment: .leading).padding(10)
                        .background(Color(.secondarySystemBackground), in: .rect(cornerRadius: 12))
                    }
                }
            }
        }
        .sheet(isPresented: $showSources) {
            NavigationStack {
                List(sources) { s in
                    Link(destination: URL(string: "https://\\(s.domain)")!) {
                        VStack(alignment: .leading) { Text(s.title); Text("\\(s.id) · \\(s.domain)").font(.footnote).foregroundStyle(.secondary) }
                    }
                }
                .navigationTitle("Sources")
            }
            .presentationDetents([.medium, .large])
        }
    }
}`,
    compose: `data class Source(val n: Int, val domain: String, val title: String)

@Composable
fun CitedAnswer(onOpen: (Source) -> Unit) {
    val sources = listOf(
${srcs.map((x, i) => `        Source(${i + 1}, ${q(x.domain)}, ${q(x.title)}),`).join('\n')}
    )
    val chip = MaterialTheme.colorScheme.secondaryContainer
    val text = buildAnnotatedString {
${segs.map((seg, i) => (i % 2 ? `        withLink(LinkAnnotation.Clickable("cite-${seg}") { onOpen(sources[${+seg - 1}]) }) {
            withStyle(SpanStyle(background = chip, fontSize = 11.sp, fontWeight = FontWeight.SemiBold)) { append(" ${seg} ") }
        }` : seg ? `        append(${q(seg)})` : '')).filter(Boolean).join('\n')}
    }
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text(text, style = MaterialTheme.typography.bodyLarge)
        ${str(s, 'kind') === 'm3-carousel' ? `HorizontalMultiBrowseCarousel(
            state = rememberCarouselState { sources.size },
            preferredItemWidth = 196.dp, itemSpacing = 8.dp, modifier = Modifier.height(168.dp),
        ) { i -> Card(Modifier.maskClip(MaterialTheme.shapes.extraLarge)) { Text(sources[i].title, Modifier.padding(14.dp)) } }` : `FilledTonalButton(onClick = { /* open sources sheet */ }) { Text("Sources · \${sources.size}") }`}
    }
}`,
  };
};

/* ------------------------------------------------------------------ */

const reasoning: Gen = (s) => {
  const steps = pipes(s, 'steps').map(parts);
  const label = str(s, 'label', 'Thought for 12s');
  const kind = str(s, 'kind');
  const expanded = kind.endsWith('expanded') || kind.endsWith('live') || kind === 'ios-glass';
  return {
    react: `import { ChevronRight } from 'lucide-react';

const steps = [
${steps.map(([t, d]) => `  { title: ${q(t)}, detail: ${q(d ?? '')} },`).join('\n')}
];

export function ReasoningDisclosure({ seconds = ${parseInt(label.replace(/\D/g, '')) || 12} }) {
  return (
    <details${expanded ? ' open' : ''} className="group">
      <summary className="flex cursor-pointer list-none items-center gap-1.5 text-sm font-medium text-[#667085] hover:text-[#101828]">
        Thought for {seconds}s
        <ChevronRight size={15} aria-hidden className="transition-transform group-open:rotate-90" />
      </summary>
      <ol className="mt-3 border-l-2 border-[#eaecf0] pl-3">
        {steps.map((s) => (
          <li key={s.title} className="pb-3 text-[13.5px]">
            <p className="font-semibold text-[#101828]">{s.title}</p>
            <p className="text-[#667085]">{s.detail}</p>
          </li>
        ))}
      </ol>
    </details>
  );
}`,
    swiftui: `struct ReasoningDisclosure: View {
    @State private var isExpanded = ${expanded}
    let steps: [(title: String, detail: String)] = [
${steps.map(([t, d]) => `        (${q(t)}, ${q(d ?? '')}),`).join('\n')}
    ]

    var body: some View {
        DisclosureGroup(isExpanded: $isExpanded) {
            VStack(alignment: .leading, spacing: 12) {
                ForEach(steps, id: \\.title) { step in
                    VStack(alignment: .leading, spacing: 2) {
                        Text(step.title).fontWeight(.semibold)
                        Text(step.detail).foregroundStyle(.secondary)
                    }
                    .font(.subheadline)
                }
            }
            .padding(.top, 8)
        } label: {
            Label(${q(label)}, systemImage: "brain")
                .font(.subheadline.weight(.semibold))
                .foregroundStyle(.secondary)${kind === 'ios-glass' ? '\n                .symbolEffect(.pulse)' : ''}
        }
        .padding(16)
        ${kind === 'ios-glass' ? '.glassEffect(.regular, in: .rect(cornerRadius: 22))' : '.background(Color(.secondarySystemBackground), in: .rect(cornerRadius: 22))'}
    }
}`,
    compose: `@Composable
fun ReasoningDisclosure() {
    var expanded by rememberSaveable { mutableStateOf(${expanded}) }
    val steps = listOf(
${steps.map(([t, d]) => `        ${q(t)} to ${q(d ?? '')},`).join('\n')}
    )
    Column {
        FilledTonalButton(
            onClick = { expanded = !expanded },
            modifier = Modifier.semantics { stateDescription = if (expanded) "Expanded" else "Collapsed" },
        ) {
            Text(if (expanded) ${q(label)} else ${q(str(s, 'showLabel', 'Show thinking'))})
            Icon(if (expanded) Icons.Filled.ExpandLess else Icons.Filled.ExpandMore, contentDescription = null)
        }
        AnimatedVisibility(expanded) {
            Surface(shape = RoundedCornerShape(28.dp), color = MaterialTheme.colorScheme.surfaceContainer, modifier = Modifier.padding(top = 8.dp)) {
                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    steps.forEach { (title, detail) ->
                        Column {
                            Text(title, style = MaterialTheme.typography.titleSmall)
                            Text(detail, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                    }
                }
            }
        }
    }
}`,
  };
};

/* ------------------------------------------------------------------ */

const toolCall: Gen = (s) => {
  const steps = pipes(s, 'steps').map(parts);
  const open = num(s, 'open', -1);
  const output = str(s, 'output');
  const title = str(s, 'title', 'Working on it');
  return {
    react: `import { CircleCheck, CircleX, CircleDashed, ChevronDown, Loader2 } from 'lucide-react';

type Status = 'done' | 'running' | 'failed' | 'queued';
const steps: { label: string; meta: string; status: Status; output?: string }[] = [
${steps.map(([l, m, st = 'done'], i) => `  { label: ${q(l)}, meta: ${q(m ?? '')}, status: ${q(st)}${i === open && output ? `, output: ${q(output)}` : ''} },`).join('\n')}
];

const icon = {
  done: <CircleCheck size={16} className="text-[#17b26a]" aria-label="Done" />,
  running: <Loader2 size={16} className="animate-spin text-[#1570ef]" aria-label="Running" />,
  failed: <CircleX size={16} className="text-[#f04438]" aria-label="Failed" />,
  queued: <CircleDashed size={16} className="text-[#98a2b3]" aria-label="Queued" />,
};

export function AgentSteps() {
  const done = steps.filter((s) => s.status === 'done').length;
  return (
    <section aria-label=${q(title)} className="overflow-hidden rounded-xl border border-[#eaecf0]">
      <header className="flex h-10 items-center gap-2 border-b border-[#eaecf0] bg-[#f9fafb] px-3 text-[13px] font-semibold">
        ${q(title).slice(1, -1)}<span className="ml-auto font-medium text-[#98a2b3]" aria-live="polite">{done}/{steps.length}</span>
      </header>
      <ol>
        {steps.map((s, i) => (
          <li key={s.label} className="border-t border-[#eaecf0] first:border-t-0">
            <details open={i === ${open}}>
              <summary className="flex h-11 cursor-pointer list-none items-center gap-2.5 px-3 text-[13.5px]">
                <span className="font-medium">{s.label}</span>
                {s.meta && <span className={s.status === 'failed' ? 'text-[#f04438]' : 'text-[#98a2b3]'}>· {s.meta}</span>}
                <span className="ml-auto">{icon[s.status]}</span>
                <ChevronDown size={15} aria-hidden className="text-[#98a2b3]" />
              </summary>
              {s.output && <pre className="mx-3 mb-3 ml-[50px] overflow-x-auto rounded-[10px] bg-[#0b0e14] p-3 text-xs text-[#cbd5e1]">{s.output}</pre>}
            </details>
          </li>
        ))}
      </ol>
    </section>
  );
}`,
    swiftui: `enum StepStatus { case done, running, failed, queued }

struct AgentStep: Identifiable { let id = UUID(); let label, meta: String; let status: StepStatus; var output: String? = nil }

struct AgentSteps: View {
    let steps: [AgentStep] = [
${steps.map(([l, m, st = 'done'], i) => `        AgentStep(label: ${q(l)}, meta: ${q(m ?? '')}, status: .${st}${i === open && output ? `, output: ${q(output)}` : ''}),`).join('\n')}
    ]

    var body: some View {
        List(steps) { step in
            DisclosureGroup {
                if let out = step.output {
                    Text(out).font(.system(.caption, design: .monospaced))
                        .frame(maxWidth: .infinity, alignment: .leading).padding(10)
                        .background(Color(.secondarySystemBackground), in: .rect(cornerRadius: 10))
                }
            } label: {
                HStack {
                    Text(step.label)
                    if !step.meta.isEmpty { Text("· \\(step.meta)").foregroundStyle(.secondary) }
                    Spacer()
                    switch step.status {
                    case .done: Image(systemName: "checkmark.circle.fill").foregroundStyle(.green)
                    case .running: ProgressView()
                    case .failed: Image(systemName: "xmark.circle.fill").foregroundStyle(.red)
                    case .queued: Image(systemName: "circle.dashed").foregroundStyle(.tertiary)
                    }
                }
            }
        }
        .listStyle(.insetGrouped)
        .navigationTitle(${q(title)})
    }
}`,
    compose: `enum class StepStatus { Done, Running, Failed, Queued }
data class AgentStep(val label: String, val meta: String, val status: StepStatus, val output: String? = null)

@Composable
fun AgentSteps() {
    val steps = listOf(
${steps.map(([l, m, st = 'done'], i) => `        AgentStep(${q(l)}, ${q(m ?? '')}, StepStatus.${st.charAt(0).toUpperCase() + st.slice(1)}${i === open && output ? `, ${q(output)}` : ''}),`).join('\n')}
    )
    var open by remember { mutableIntStateOf(${open}) }
    Text(${q(title)}, style = MaterialTheme.typography.${str(s, 'kind') === 'm3-expressive' ? 'headlineSmall' : 'titleSmall'})
    Surface(shape = RoundedCornerShape(16.dp), color = MaterialTheme.colorScheme.surfaceContainer) {
        Column {
            steps.forEachIndexed { i, step ->
                ListItem(
                    headlineContent = { Text(step.label) },
                    supportingContent = { if (step.meta.isNotEmpty()) Text(step.meta) },
                    trailingContent = {
                        when (step.status) {
                            StepStatus.Done -> Icon(Icons.Filled.CheckCircle, "Done", tint = Color(0xFF17B26A))
                            StepStatus.Running -> CircularProgressIndicator(Modifier.size(18.dp), strokeWidth = 2.dp)
                            StepStatus.Failed -> Icon(Icons.Filled.Error, "Failed", tint = MaterialTheme.colorScheme.error)
                            StepStatus.Queued -> Icon(Icons.Outlined.Circle, "Queued", tint = MaterialTheme.colorScheme.outline)
                        }
                    },
                    colors = ListItemDefaults.colors(containerColor = Color.Transparent),
                    modifier = Modifier.clickable { open = if (open == i) -1 else i },
                )
                if (open == i && step.output != null) {
                    Text(step.output, fontFamily = FontFamily.Monospace, fontSize = 12.sp,
                        modifier = Modifier.padding(start = 16.dp, end = 16.dp, bottom = 12.dp)
                            .background(MaterialTheme.colorScheme.surfaceContainerHigh, RoundedCornerShape(16.dp)).padding(12.dp))
                }
            }
        }
    }
}`,
  };
};

/* ------------------------------------------------------------------ */

const LABEL: Record<string, string> = { Copy: 'Copy', Check: 'Copied', ThumbsUp: 'Good response', ThumbsDown: 'Bad response', RefreshCw: 'Regenerate', Share: 'Share', Share2: 'Share', Volume2: 'Read aloud', EllipsisVertical: 'More', Ellipsis: 'More' };
const SF_A: Record<string, string> = { Copy: 'doc.on.doc', Check: 'checkmark', ThumbsUp: 'hand.thumbsup', ThumbsDown: 'hand.thumbsdown', RefreshCw: 'arrow.clockwise', Share: 'square.and.arrow.up', Share2: 'square.and.arrow.up', Volume2: 'speaker.wave.2', TextSelect: 'selection.pin.in.out', EllipsisVertical: 'ellipsis', Ellipsis: 'ellipsis' };
const MI_A: Record<string, string> = { Copy: 'ContentCopy', Check: 'Check', ThumbsUp: 'ThumbUp', ThumbsDown: 'ThumbDown', RefreshCw: 'Refresh', Share: 'Share', Share2: 'Share', Volume2: 'VolumeUp', EllipsisVertical: 'MoreVert', Ellipsis: 'MoreHoriz' };

const responseActions: Gen = (s) => {
  const actions = list(s, 'actions').length ? list(s, 'actions') : ['Copy', 'ThumbsUp', 'ThumbsDown', 'RefreshCw', 'Share'];
  const reasons = pipes(s, 'reasons');
  const kind = str(s, 'kind');
  const title = str(s, 'feedbackTitle', 'What went wrong?');
  const menu = pipes(s, 'menu').map(parts);
  return {
    react: `import { useState } from 'react';
import { ${[...new Set(actions.map((a) => (a === 'Check' ? 'Copy' : a)).concat('Check'))].join(', ')} } from 'lucide-react';

const reasons = [${(reasons.length ? reasons : ['Not factually correct', 'Didn’t follow instructions', 'Too long', 'Other']).map(q).join(', ')}];

export function ResponseActions({ text, onRegenerate }: { text: string; onRegenerate: () => void }) {
  const [copied, setCopied] = useState(false);
  const [rating, setRating] = useState<'up' | 'down' | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const btn = 'grid size-8 place-items-center rounded-lg text-[#667085] hover:bg-[#f2f4f7] hover:text-[#101828] aria-pressed:text-[#101828]';

  return (
    <div className="relative">
      <div role="toolbar" aria-label="Response actions" className="flex items-center">
        <button className={btn} aria-label={copied ? 'Copied' : 'Copy'} title="Copy"
          onClick={() => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); }}>
          {copied ? <Check size={16} /> : <Copy size={16} />}
        </button>
        <button className={btn} aria-label="Good response" aria-pressed={rating === 'up'} onClick={() => setRating('up')}><ThumbsUp size={16} fill={rating === 'up' ? 'currentColor' : 'none'} /></button>
        <button className={btn} aria-label="Bad response" aria-pressed={rating === 'down'} onClick={() => setRating('down')}><ThumbsDown size={16} fill={rating === 'down' ? 'currentColor' : 'none'} /></button>
${actions.filter((a) => !['Copy', 'Check', 'ThumbsUp', 'ThumbsDown'].includes(a)).map((a) => `        <button className={btn} aria-label=${q(LABEL[a] ?? a)} title=${q(LABEL[a] ?? a)}${a === 'RefreshCw' ? ' onClick={onRegenerate}' : ''}><${a} size={16} /></button>`).join('\n')}
      </div>
      {rating === 'down' && (
        <div role="dialog" aria-labelledby="fb-title" className="absolute z-10 mt-2 w-[340px] rounded-[14px] border border-[#eaecf0] bg-white p-4 shadow-xl">
          <h3 id="fb-title" className="text-[15px] font-semibold">${title}</h3>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {reasons.map((r) => (
              <button key={r} role="checkbox" aria-checked={picked.includes(r)}
                onClick={() => setPicked((p) => (p.includes(r) ? p.filter((x) => x !== r) : [...p, r]))}
                className="rounded-full border border-[#eaecf0] px-3 py-1.5 text-[13px] font-medium aria-checked:border-[#101828] aria-checked:bg-[#101828] aria-checked:text-white">
                {r}
              </button>
            ))}
          </div>
          <textarea aria-label="Details" placeholder="Tell us more (optional)" className="mt-3 h-16 w-full rounded-lg border border-[#eaecf0] p-2.5 text-[13.5px]" />
          <button className="mt-3 rounded-lg bg-[#101828] px-3.5 py-2 text-[13.5px] font-semibold text-white">Submit</button>
        </div>
      )}
    </div>
  );
}`,
    swiftui: kind === 'ios-menu'
      ? `struct AssistantBubble: View {
    let text: String
    var body: some View {
        Text(text)
            .padding(14)
            .background(Color(.systemBackground), in: .rect(cornerRadius: 20))
            .contextMenu {
${menu.map(([l, ic]) => `                Button(${q(l)}, systemImage: ${q(SF_A[ic] ?? 'circle')}) { }`).join('\n')}
            }
    }
}`
      : kind === 'ios-feedback'
        ? `struct FeedbackSheet: View {
    @Environment(\\.dismiss) private var dismiss
    @State private var picked: Set<String> = []
    @State private var details = ""
    let reasons = [${reasons.map(q).join(', ')}]

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    ForEach(reasons, id: \\.self) { r in
                        Button { picked.formSymmetricDifference([r]) } label: {
                            HStack { Text(r).foregroundStyle(.primary); Spacer(); if picked.contains(r) { Image(systemName: "checkmark").foregroundStyle(.tint) } }
                        }
                        .accessibilityAddTraits(picked.contains(r) ? .isSelected : [])
                    }
                } header: { Text(${q(title)}) }
                Section { TextField("Add details (optional)", text: $details, axis: .vertical).lineLimit(3...6) }
            }
            .navigationTitle("Feedback").navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Cancel") { dismiss() } }
                ToolbarItem(placement: .confirmationAction) { Button("Send") { dismiss() } }
            }
        }
    }
}`
        : `struct ResponseActions: View {
    let text: String
    @State private var copied = false
    @State private var rating: Bool? = nil

    var body: some View {
        HStack(spacing: 2) {
            Button { UIPasteboard.general.string = text; copied = true } label: {
                Image(systemName: copied ? "checkmark" : "doc.on.doc")
            }
            .accessibilityLabel(copied ? "Copied" : "Copy")
            Button { rating = true } label: { Image(systemName: rating == true ? "hand.thumbsup.fill" : "hand.thumbsup") }
                .accessibilityLabel("Good response")
            Button { rating = false } label: { Image(systemName: rating == false ? "hand.thumbsdown.fill" : "hand.thumbsdown") }
                .accessibilityLabel("Bad response")
${actions.filter((a) => !['Copy', 'Check', 'ThumbsUp', 'ThumbsDown'].includes(a)).map((a) => `            Button { } label: { Image(systemName: ${q(SF_A[a] ?? 'circle')}) }.accessibilityLabel(${q(LABEL[a] ?? a)})`).join('\n')}
        }
        .buttonStyle(.borderless)
        .frame(height: 44)
        .foregroundStyle(.secondary)
        .sensoryFeedback(.success, trigger: copied)
    }
}`,
    compose: kind === 'm3-feedback'
      ? `@OptIn(ExperimentalMaterial3Api::class, ExperimentalLayoutApi::class)
@Composable
fun FeedbackSheet(onDismiss: () -> Unit, onSend: (Set<String>, String) -> Unit) {
    val reasons = listOf(${reasons.map(q).join(', ')})
    var picked by remember { mutableStateOf(setOf<String>()) }
    var details by remember { mutableStateOf("") }
    ModalBottomSheet(onDismissRequest = onDismiss) {
        Column(Modifier.padding(horizontal = 24.dp, vertical = 8.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            Text(${q(title)}, style = MaterialTheme.typography.headlineSmall)
            FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                reasons.forEach { r ->
                    FilterChip(
                        selected = r in picked,
                        onClick = { picked = if (r in picked) picked - r else picked + r },
                        label = { Text(r) },
                        leadingIcon = if (r in picked) {{ Icon(Icons.Filled.Check, null, Modifier.size(18.dp)) }} else null,
                    )
                }
            }
            OutlinedTextField(details, { details = it }, label = { Text("Details (optional)") }, minLines = 3, modifier = Modifier.fillMaxWidth())
            Row(Modifier.align(Alignment.End)) {
                TextButton(onClick = onDismiss) { Text("Cancel") }
                Button(onClick = { onSend(picked, details) }) { Text("Send feedback") }
            }
        }
    }
}`
      : `@Composable
fun ResponseActions(onCopy: () -> Unit, onRegenerate: () -> Unit) {
    var rating by remember { mutableStateOf<Boolean?>(${list(s, 'pressed').includes('ThumbsUp') ? 'true' : list(s, 'pressed').includes('ThumbsDown') ? 'false' : 'null'}) }
    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(${kind === 'm3-expressive' ? '8' : '0'}.dp)) {
${kind === 'm3-expressive' ? `        Row(horizontalArrangement = Arrangement.spacedBy(2.dp)) {
            listOf(true to Icons.Outlined.ThumbUp, false to Icons.Outlined.ThumbDown).forEachIndexed { i, (value, icon) ->
                val on = rating == value
                FilledTonalIconToggleButton(
                    checked = on, onCheckedChange = { rating = value },
                    shape = if (on) CircleShape else if (i == 0) RoundedCornerShape(20.dp, 6.dp, 6.dp, 20.dp) else RoundedCornerShape(6.dp, 20.dp, 20.dp, 6.dp),
                    modifier = Modifier.size(52.dp, 40.dp),
                ) { Icon(icon, contentDescription = if (value) "Good response" else "Bad response") }
            }
        }
        FilledTonalIconButton(onClick = onRegenerate, shape = RoundedCornerShape(12.dp),
            colors = IconButtonDefaults.filledTonalIconButtonColors(containerColor = MaterialTheme.colorScheme.tertiaryContainer)) {
            Icon(Icons.Outlined.Refresh, contentDescription = "Regenerate")
        }` : `        IconToggleButton(checked = rating == true, onCheckedChange = { rating = true }) { Icon(Icons.Outlined.ThumbUp, "Good response") }
        IconToggleButton(checked = rating == false, onCheckedChange = { rating = false }) { Icon(Icons.Outlined.ThumbDown, "Bad response") }`}
${actions.filter((a) => !['ThumbsUp', 'ThumbsDown', 'RefreshCw', 'Check'].includes(a) || (a === 'RefreshCw' && kind !== 'm3-expressive')).map((a) => `        IconButton(onClick = ${a === 'Copy' ? 'onCopy' : a === 'RefreshCw' ? 'onRegenerate' : '{ }'}) { Icon(Icons.Outlined.${MI_A[a] ?? 'MoreVert'}, contentDescription = ${q(LABEL[a] ?? a)}) }`).join('\n')}
    }
}`,
  };
};

/* ------------------------------------------------------------------ */

const history: Gen = (s) => {
  const items = pipes(s, 'items').map(parts);
  const sections = [...new Set(items.map((i) => i[0]))];
  const projects = pipes(s, 'projects').map(parts);
  const query = str(s, 'query');
  const kind = str(s, 'kind');
  const active = items.find((i) => i[2] === 'active')?.[1] ?? items[0]?.[1] ?? '';
  return {
    react: kind === 'web-search'
      ? `import { useMemo, useState } from 'react';
import { Search, MessageCircle } from 'lucide-react';

const chats = [
${items.map(([sec, t]) => `  { section: ${q(sec)}, title: ${q(t)} },`).join('\n')}
];

export function ChatSearch({ onOpen }: { onOpen: (title: string) => void }) {
  const [query, setQuery] = useState(${q(query)});
  const [active, setActive] = useState(0);
  const results = useMemo(() => chats.filter((c) => c.title.toLowerCase().includes(query.toLowerCase())), [query]);
  return (
    <div role="dialog" aria-label="Search chats" className="w-[460px] overflow-hidden rounded-2xl border border-[#eaecf0] bg-white shadow-2xl">
      <div className="flex h-[52px] items-center gap-2.5 border-b border-[#eaecf0] px-4">
        <Search size={18} className="text-[#667085]" aria-hidden />
        <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} role="combobox" aria-expanded aria-controls="chat-results"
          aria-activedescendant={\`chat-\${active}\`} placeholder="Search chats" className="flex-1 text-[15px] outline-none"
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') setActive((a) => Math.min(a + 1, results.length - 1));
            if (e.key === 'ArrowUp') setActive((a) => Math.max(a - 1, 0));
            if (e.key === 'Enter' && results[active]) onOpen(results[active].title);
          }} />
      </div>
      <ul id="chat-results" role="listbox" className="p-2">
        {results.map((c, i) => (
          <li key={c.title} id={\`chat-\${i}\`} role="option" aria-selected={i === active}
            className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm aria-selected:bg-[#f2f4f7]">
            <MessageCircle size={16} className="text-[#667085]" aria-hidden />{c.title}
            <span className="ml-auto text-xs text-[#98a2b3]">{c.section}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}`
      : `import { SquarePen, Search, Folder, Pin } from 'lucide-react';

const sections = {
${sections.map((sec) => `  ${q(sec)}: [${items.filter((i) => i[0] === sec).map((i) => q(i[1])).join(', ')}],`).join('\n')}
};
const projects = [${projects.map(([n, c]) => `{ name: ${q(n)}, count: ${Number(c) || 0} }`).join(', ')}];

export function ChatSidebar({ current = ${q(active)} }) {
  return (
    <aside className="flex h-full w-[280px] flex-col gap-1 ${kind === 'web-dark' ? 'bg-[#0d0f14] text-[#f5f6f8]' : 'bg-[#f9fafb] text-[#101828]'} px-2.5 py-3">
      <div className="flex gap-1">
        <a href="/new" className="flex h-9 flex-1 items-center gap-2.5 rounded-[9px] px-2.5 text-sm font-medium hover:bg-black/5"><SquarePen size={16} aria-hidden />New chat</a>
        <button aria-label="Search chats" className="grid size-9 place-items-center rounded-[9px] hover:bg-black/5"><Search size={17} /></button>
      </div>
      {projects.length > 0 && (
        <nav aria-label="Projects" className="mt-2.5">
          <h2 className="px-2.5 py-1 text-xs font-semibold text-[#98a2b3]">Projects</h2>
          {projects.map((p) => (
            <a key={p.name} href="#" className="flex h-[34px] items-center gap-2.5 rounded-lg px-2.5 text-sm hover:bg-black/5">
              <Folder size={16} aria-hidden />{p.name}<span className="ml-auto text-xs text-[#98a2b3]">{p.count}</span>
            </a>
          ))}
        </nav>
      )}
      <nav aria-label="Chat history" className="min-h-0 flex-1 overflow-y-auto">
        {Object.entries(sections).map(([section, chats]) => (
          <section key={section} className="mt-2.5">
            <h2 className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-[#98a2b3]">
              {section === 'Pinned' && <Pin size={12} aria-hidden />}{section}
            </h2>
            {chats.map((title) => (
              <a key={title} href="#" aria-current={title === current ? 'page' : false}
                className="block h-[34px] truncate rounded-lg px-2.5 text-sm leading-[34px] hover:bg-black/5 aria-[current=page]:bg-black/[0.08] aria-[current=page]:font-medium">
                {title}
              </a>
            ))}
          </section>
        ))}
      </nav>
    </aside>
  );
}`,
    swiftui: `struct Chat: Identifiable, Hashable { let id = UUID(); let title: String; let section: String; var pinned = false }

struct ChatHistory: View {
    @State private var chats: [Chat] = [
${items.map(([sec, t, f]) => `        Chat(title: ${q(t)}, section: ${q(sec)}${f === 'pinned' || sec === 'Pinned' ? ', pinned: true' : ''}),`).join('\n')}
    ]
    @State private var selection: Chat.ID?
    @State private var query = ${q(query)}
    private let sections = [${sections.map(q).join(', ')}]

    var body: some View {
        NavigationSplitView {
            List(selection: $selection) {
                ForEach(sections, id: \\.self) { section in
                    Section(section) {
                        ForEach(chats.filter { $0.section == section && (query.isEmpty || $0.title.localizedCaseInsensitiveContains(query)) }) { chat in
                            Label(chat.title, systemImage: chat.pinned ? "pin" : "bubble.left")
                                .swipeActions {
                                    Button(role: .destructive) { chats.removeAll { $0.id == chat.id } } label: { Label("Delete", systemImage: "trash") }
                                    Button { } label: { Label("Pin", systemImage: "pin") }.tint(.orange)
                                }
                        }
                    }
                }
            }
            .listStyle(${kind === 'ios-list' ? '.insetGrouped' : '.sidebar'})
            .searchable(text: $query, prompt: "Search")
            .navigationTitle(${q(str(s, 'title', 'Chats'))})
            .toolbar { Button("New chat", systemImage: "square.and.pencil") { } }
        } detail: {
            Text("Select a chat")
        }
    }
}`,
    compose: kind === 'm3-drawer'
      ? `@Composable
fun ChatHistoryDrawer(drawerState: DrawerState, content: @Composable () -> Unit) {
    val sections = linkedMapOf(
${sections.map((sec) => `        ${q(sec)} to listOf(${items.filter((i) => i[0] === sec).map((i) => q(i[1])).join(', ')}),`).join('\n')}
    )
    var current by remember { mutableStateOf(${q(active)}) }
    ModalNavigationDrawer(
        drawerState = drawerState,
        drawerContent = {
            ModalDrawerSheet(Modifier.width(300.dp)) {
                ExtendedFloatingActionButton(
                    onClick = { }, icon = { Icon(Icons.Outlined.Edit, null) }, text = { Text("New chat") },
                    modifier = Modifier.padding(12.dp),
                )
                LazyColumn(Modifier.padding(horizontal = 12.dp)) {
                    sections.forEach { (section, chats) ->
                        item { Text(section, style = MaterialTheme.typography.titleSmall, modifier = Modifier.padding(16.dp, 12.dp, 16.dp, 6.dp)) }
                        items(chats) { title ->
                            NavigationDrawerItem(
                                label = { Text(title, maxLines = 1, overflow = TextOverflow.Ellipsis) },
                                selected = title == current,
                                onClick = { current = title },
                            )
                        }
                    }
                }
            }
        },
        content = content,
    )
}`
      : `@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ChatHistoryScreen() {
    var query by rememberSaveable { mutableStateOf(${q(query)}) }
    var expanded by rememberSaveable { mutableStateOf(${kind === 'm3-search'}) }
    val chats = listOf(
${items.map(([sec, t]) => `        ${q(sec)} to ${q(t)},`).join('\n')}
    )
    Scaffold(
        floatingActionButton = { ExtendedFloatingActionButton(onClick = { }, icon = { Icon(Icons.Outlined.Edit, null) }, text = { Text("New chat") }) },
    ) { padding ->
        Column(Modifier.padding(padding)) {
            SearchBar(
                inputField = {
                    SearchBarDefaults.InputField(
                        query = query, onQueryChange = { query = it }, onSearch = { },
                        expanded = expanded, onExpandedChange = { expanded = it },
                        placeholder = { Text("Search chats") },
                        leadingIcon = { Icon(Icons.Filled.Search, contentDescription = null) },
                    )
                },
                expanded = expanded,
                onExpandedChange = { expanded = it },
                modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp),
            ) {
                chats.filter { it.second.contains(query, ignoreCase = true) }.forEach { (_, title) ->
                    ListItem(headlineContent = { Text(title) }, leadingContent = { Icon(Icons.Outlined.ChatBubbleOutline, null) })
                }
            }
            LazyColumn {
                chats.groupBy { it.first }.forEach { (section, rows) ->
                    item { Text(section, color = MaterialTheme.colorScheme.primary, style = MaterialTheme.typography.titleSmall, modifier = Modifier.padding(16.dp, 14.dp, 16.dp, 6.dp)) }
                    items(rows) { (_, title) ->
                        ListItem(
                            headlineContent = { Text(title, maxLines = 1, overflow = TextOverflow.Ellipsis) },
                            leadingContent = { Icon(if (section == "Pinned") Icons.Outlined.PushPin else Icons.Outlined.ChatBubbleOutline, null) },
                            trailingContent = { Icon(Icons.Filled.MoreVert, contentDescription = "More options") },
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

export const CODEGEN_B01: Record<string, (s: ComponentSpec) => Record<Lang, string>> = {
  'ai-composer': composer,
  'ai-message': message,
  'ai-streaming': streaming,
  'ai-suggestions': suggestions,
  'ai-model-picker': modelPicker,
  'ai-citations': citations,
  'ai-reasoning': reasoning,
  'ai-tool-call': toolCall,
  'ai-response-actions': responseActions,
  'ai-history': history,
};

