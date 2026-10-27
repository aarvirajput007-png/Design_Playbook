/**
 * Code generation for batch 10 (overlays): popover, context menu, hover card, inspector, modal wizard,
 * cookie consent, paywall, review prompt, permission prompt, share menu. Each generator reads the
 * variation spec and returns React + Tailwind, SwiftUI and Jetpack Compose (Material 3) snippets.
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
const kind = (s: ComponentSpec, d: string) => str(s, 'kind', d);
const accentOf = (s: ComponentSpec, web = '#3b5bdb') => {
  const k = kind(s, '');
  return str(s, 'accent', k.startsWith('ios') ? '#007aff' : k.startsWith('m3') ? '#6750a4' : web);
};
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
const or = <T,>(a: T[], fallback: T[]) => (a.length ? a : fallback);
const g = (a: string[], i: number, d = '') => a[i] ?? d;

/* ---------------- 1. popover ---------------- */
const popover: Gen = (s) => {
  const items = or(recs(s, 'items').filter((r) => r[0] !== '-'), [['Today'], ['Last 7 days'], ['Last 30 days']]).map((r) => g(r, 0));
  const sel = str(s, 'selected', items[0]);
  const title = str(s, 'title', 'Options');
  const accent = accentOf(s);
  return {
    react: `import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Check } from 'lucide-react';

const OPTIONS = ${JSON.stringify(items)};

export function OptionsPopover() {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(${q(sel)});
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', close); };
  }, [open]);

  return (
    <div ref={ref} className="relative inline-block">
      <button
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#d0d5dd] bg-white px-2.5 text-[13px] font-semibold focus-visible:ring-4 focus-visible:ring-[${accent}]/20"
      >
        {value} <ChevronDown size={14} aria-hidden />
      </button>
      {open && (
        <div role="dialog" aria-label=${q(title)} className="absolute left-0 top-full z-50 mt-2 w-56 rounded-xl border border-[#eaecf0] bg-white p-1.5 shadow-[0_20px_32px_-8px_rgba(16,24,40,0.18)]">
          {/* arrow */}
          <span aria-hidden className="absolute -top-1.5 left-6 size-3 rotate-45 border-l border-t border-[#eaecf0] bg-white" />
          <ul role="listbox" aria-label=${q(title)}>
            {OPTIONS.map((o) => (
              <li key={o} role="option" aria-selected={o === value}>
                <button onClick={() => { setValue(o); setOpen(false); }} className="flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-[13px] hover:bg-[#f2f4f7] aria-selected:font-semibold">
                  {o}{o === value && <Check size={14} className="text-[${accent}]" aria-hidden />}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}`,
    swiftui: `import SwiftUI

struct OptionsPopoverButton: View {
    let options = [${items.map(q).join(', ')}]
    @State private var selection = ${q(sel)}
    @State private var showing = false

    var body: some View {
        Button { showing = true } label: {
            Label(selection, systemImage: "arrow.up.arrow.down")
        }
        // On iPad this is a real popover with an arrow; on iPhone it adapts to a compact presentation.
        .popover(isPresented: $showing, arrowEdge: .top) {
            List {
                Section(${q(title)}) {
                    ForEach(options, id: \\.self) { option in
                        Button {
                            selection = option
                            showing = false
                        } label: {
                            HStack {
                                Text(option).foregroundStyle(.primary)
                                Spacer()
                                if option == selection { Image(systemName: "checkmark").foregroundStyle(${swiftColor(accent)}) }
                            }
                        }
                    }
                }
            }
            .frame(minWidth: 250, minHeight: 280)
            .presentationCompactAdaptation(.popover)
        }
    }
}`,
    compose: `@Composable
fun OptionsMenu() {
    val options = listOf(${items.map(q).join(', ')})
    var expanded by remember { mutableStateOf(false) }
    var selected by remember { mutableStateOf(${q(sel)}) }

    Box {
        IconButton(onClick = { expanded = true }) {
            Icon(Icons.Default.MoreVert, contentDescription = ${q(title)})
        }
        DropdownMenu(expanded = expanded, onDismissRequest = { expanded = false }) {
            options.forEach { option ->
                DropdownMenuItem(
                    text = { Text(option) },
                    onClick = { selected = option; expanded = false },
                    trailingIcon = if (option == selected) {
                        { Icon(Icons.Default.Check, contentDescription = "Selected", tint = ${kColor(accent)}) }
                    } else null,
                )
            }
        }
    }
}`,
  };
};

/* ---------------- 2. context menu ---------------- */
const contextMenu: Gen = (s) => {
  const items = or(recs(s, 'items').filter((r) => r[0] !== '-' && r[3] !== 'head'), [['Copy', 'Copy', '⌘C'], ['Delete', 'Trash2', '⌫', 'danger']]);
  const safe = items.filter((r) => r[3] !== 'danger');
  const danger = items.find((r) => r[3] === 'danger');
  return {
    react: `import { useEffect, useState, type MouseEvent } from 'react';

type Item = { label: string; shortcut?: string; danger?: boolean };
const ITEMS: Item[] = [
${items.map((r) => `  { label: ${q(g(r, 0))}${g(r, 2) ? `, shortcut: ${q(g(r, 2))}` : ''}${r[3] === 'danger' ? ', danger: true' : ''} },`).join('\n')}
];

export function WithContextMenu({ children, onAction }: { children: React.ReactNode; onAction: (label: string) => void }) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  useEffect(() => {
    const close = () => setPos(null);
    window.addEventListener('click', close);
    window.addEventListener('keydown', close);
    return () => { window.removeEventListener('click', close); window.removeEventListener('keydown', close); };
  }, []);

  return (
    <div onContextMenu={(e: MouseEvent) => { e.preventDefault(); setPos({ x: e.clientX, y: e.clientY }); }}>
      {children}
      {pos && (
        <ul role="menu" style={{ left: pos.x, top: pos.y }} className="fixed z-50 w-56 rounded-[10px] border border-[#eaecf0] bg-white p-1.5 shadow-[0_16px_32px_-6px_rgba(16,24,40,0.18)]">
          {ITEMS.map((it) => (
            <li key={it.label} role="none">
              {it.danger && <div role="separator" className="my-1 h-px bg-[#eaecf0]" />}
              <button role="menuitem" onClick={() => onAction(it.label)}
                className={\`flex h-8 w-full items-center rounded-md px-2 text-[13px] hover:bg-[#f2f4f7] focus:bg-[#f2f4f7] focus:outline-none \${it.danger ? 'text-[#d92d20]' : 'text-[#1d2433]'}\`}>
                {it.label}
                {it.shortcut && <kbd className="ml-auto pl-3 font-sans text-xs text-[#98a2b3]">{it.shortcut}</kbd>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}`,
    swiftui: `import SwiftUI

struct ItemRow: View {
    let title: String

    var body: some View {
        Text(title)
            .padding()
            .contextMenu {
${safe.map((r) => `                Button(${q(g(r, 0))}, systemImage: "circle") { }`).join('\n')}
${danger ? `                Divider()\n                Button(${q(g(danger, 0))}, systemImage: "trash", role: .destructive) { }` : ''}
            } preview: {
                // Lifted preview shown above the menu while the background blurs
                RoundedRectangle(cornerRadius: 14).fill(.tint.gradient)
                    .frame(width: 300, height: 220)
            }
    }
}`,
    compose: `@OptIn(ExperimentalFoundationApi::class)
@Composable
fun LongPressRow(title: String, onAction: (String) -> Unit) {
    var menu by remember { mutableStateOf(false) }
    val haptics = LocalHapticFeedback.current
    Box {
        ListItem(
            headlineContent = { Text(title) },
            modifier = Modifier.combinedClickable(
                onClick = { },
                onLongClick = { haptics.performHapticFeedback(HapticFeedbackType.LongPress); menu = true },
                onLongClickLabel = "Open actions",
            ),
        )
        DropdownMenu(expanded = menu, onDismissRequest = { menu = false }) {
${safe.map((r) => `            DropdownMenuItem(text = { Text(${q(g(r, 0))}) }, onClick = { menu = false; onAction(${q(g(r, 0))}) })`).join('\n')}
${danger ? `            HorizontalDivider()\n            DropdownMenuItem(\n                text = { Text(${q(g(danger, 0))}, color = MaterialTheme.colorScheme.error) },\n                leadingIcon = { Icon(Icons.Outlined.Delete, null, tint = MaterialTheme.colorScheme.error) },\n                onClick = { menu = false; onAction(${q(g(danger, 0))}) },\n            )` : ''}
        }
    }
}`,
  };
};

/* ---------------- 3. hover card ---------------- */
const hoverCard: Gen = (s) => {
  const name = str(s, 'name', 'Maya Chen');
  const handle = str(s, 'handle', 'mayachen');
  const bio = str(s, 'bio', str(s, 'title', ''));
  const stats = recs(s, 'stats');
  const cta = str(s, 'cta', 'Follow');
  const accent = accentOf(s, '#1f883d');
  return {
    react: `import { useRef, useState } from 'react';

export function MentionHoverCard() {
  const [open, setOpen] = useState(false);
  const timer = useRef<number>();
  const show = () => { clearTimeout(timer.current); timer.current = window.setTimeout(() => setOpen(true), 500); };
  const hide = () => { clearTimeout(timer.current); timer.current = window.setTimeout(() => setOpen(false), 200); };

  return (
    <span className="relative" onMouseEnter={show} onMouseLeave={hide} onFocus={show} onBlur={hide}>
      <a href="/${handle}" aria-describedby="hovercard-${handle}" className="font-semibold text-[#0969da] hover:underline">@${handle}</a>
      {open && (
        <div id="hovercard-${handle}" role="tooltip" onMouseEnter={show} onMouseLeave={hide}
          className="absolute left-0 top-full z-50 mt-2 w-80 rounded-xl border border-[#d0d7de] bg-white p-4 shadow-[0_8px_24px_rgba(140,149,159,0.3)]">
          <div className="flex items-start justify-between">
            <div className="grid size-14 place-items-center rounded-full bg-[${accent}] text-lg font-semibold text-white" aria-hidden>${name.split(' ').map((p) => p[0]).join('').slice(0, 2)}</div>
            <button className="rounded-md border border-[#d0d7de] bg-[#f6f8fa] px-3 py-1 text-[13px] font-semibold">${cta}</button>
          </div>
          <p className="mt-2 text-base font-semibold">${name}</p>
          <p className="text-sm text-[#667085]">${handle}</p>
          ${bio ? `<p className="mt-2 text-sm leading-snug">${bio.replace(/[{}<>]/g, '')}</p>` : ''}
          <p className="mt-2 flex gap-3 text-[13px] text-[#667085]">${stats.map((r) => `<span><b className="text-[#101828]">${g(r, 1)}</b> ${g(r, 0)}</span>`).join('')}</p>
        </div>
      )}
    </span>
  );
}`,
    swiftui: `import SwiftUI

struct MentionLink: View {
    @State private var hovering = false

    var body: some View {
        Text("@${handle}")
            .fontWeight(.semibold)
            .foregroundStyle(${swiftColor(accent)})
            // iPad pointer: show a card on hover; on touch, long-press shows the preview instead.
            .onHover { hovering = $0 }
            .popover(isPresented: $hovering, arrowEdge: .bottom) { card.padding().frame(width: 280) }
            .contextMenu {
                Button("Send Message", systemImage: "message") { }
                Button("Copy Username", systemImage: "doc.on.doc") { }
            } preview: { card.padding().frame(width: 320) }
    }

    private var card: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack(spacing: 12) {
                Circle().fill(.tint.gradient).frame(width: 52, height: 52)
                VStack(alignment: .leading) {
                    Text(${q(name)}).font(.headline)
                    Text("@${handle}").font(.subheadline).foregroundStyle(.secondary)
                }
            }
            Text(${q(bio)}).font(.subheadline)
            Button(${q(cta)}) { }.buttonStyle(.borderedProminent).buttonBorderShape(.capsule)
        }
    }
}`,
    compose: `@Composable
fun ProfilePeekCard(onDismiss: () -> Unit) {
    Dialog(onDismissRequest = onDismiss) {
        Card(shape = RoundedCornerShape(28.dp), colors = CardDefaults.cardColors(MaterialTheme.colorScheme.surfaceContainerHigh)) {
            Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                    Box(Modifier.size(56.dp).clip(CircleShape).background(${kColor(accent)}))
                    Column {
                        Text(${q(name)}, style = MaterialTheme.typography.titleLarge)
                        Text("@${handle}", style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
                Text(${q(bio)}, style = MaterialTheme.typography.bodyMedium)
                Row(horizontalArrangement = Arrangement.spacedBy(16.dp)) {
${stats.map((r) => `                    Column { Text(${q(g(r, 1))}, fontWeight = FontWeight.SemiBold); Text(${q(g(r, 0))}, style = MaterialTheme.typography.labelSmall) }`).join('\n')}
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(onClick = { }, modifier = Modifier.weight(1f)) { Text(${q(cta)}) }
                    FilledTonalIconButton(onClick = { }) { Icon(Icons.AutoMirrored.Outlined.Chat, contentDescription = "Message") }
                }
            }
        }
    }
}`,
  };
};

/* ---------------- 4. inspector ---------------- */
const inspector: Gen = (s) => {
  const fields = recs(s, 'fields').map((r) => ({ sec: g(r, 0), label: g(r, 1), value: g(r, 2), type: g(r, 3, 'num') }));
  const accent = accentOf(s, '#0d99ff');
  const title = str(s, 'sheetTitle', str(s, 'title', 'Properties'));
  const nums = fields.filter((f) => f.type === 'num' && !Number.isNaN(parseFloat(f.value)));
  const toggles = fields.filter((f) => f.type === 'toggle');
  const sliders = fields.filter((f) => f.type === 'slider');
  const ident = (l: string) => l.replace(/[^A-Za-z0-9]/g, '').replace(/^./, (c) => c.toLowerCase()) || 'value';
  return {
    react: `type Field = { section: string; label: string; value: string; type: string };
const FIELDS: Field[] = ${JSON.stringify(fields.map((f) => ({ section: f.sec, label: f.label, value: f.value, type: f.type })), null, 2)};

export function InspectorPanel({ onChange }: { onChange: (label: string, value: string) => void }) {
  const sections = [...new Set(FIELDS.map((f) => f.section))];
  return (
    <aside aria-label=${q(title)} className="w-[250px] shrink-0 border-l border-[#eaecf0] bg-white text-xs">
      {sections.map((sec) => (
        <section key={sec} aria-labelledby={\`sec-\${sec}\`} className="border-b border-[#eaecf0] p-3">
          <h3 id={\`sec-\${sec}\`} className="mb-2 font-semibold text-[#101828]">{sec || 'General'}</h3>
          <div className="grid grid-cols-2 gap-1.5">
            {FIELDS.filter((f) => f.section === sec).map((f) =>
              f.type === 'toggle' ? (
                <label key={f.label} className="col-span-2 flex items-center justify-between">
                  {f.label}
                  <input type="checkbox" role="switch" defaultChecked={f.value === 'on'} onChange={(e) => onChange(f.label, e.target.checked ? 'on' : 'off')} className="accent-[${accent}]" />
                </label>
              ) : f.type === 'color' ? (
                <label key={f.label} className="col-span-2 flex h-7 items-center gap-2 rounded-md bg-[#f5f5f6] px-2">
                  <input type="color" aria-label={f.label} defaultValue={f.value.startsWith('#') ? f.value : '#ffffff'} onChange={(e) => onChange(f.label, e.target.value)} className="size-4 rounded border-0 bg-transparent p-0" />
                  <span className="font-mono uppercase">{f.value.replace('#', '')}</span>
                </label>
              ) : (
                <label key={f.label} className="flex h-7 items-center gap-1.5 rounded-md bg-[#f5f5f6] px-2 focus-within:ring-2 focus-within:ring-[${accent}]">
                  <span className="text-[#98a2b3]">{f.label}</span>
                  <input aria-label={f.label} defaultValue={f.value} onChange={(e) => onChange(f.label, e.target.value)} inputMode={f.type === 'num' ? 'decimal' : 'text'} className="w-full min-w-0 bg-transparent outline-none" />
                </label>
              ),
            )}
          </div>
        </section>
      ))}
    </aside>
  );
}`,
    swiftui: `import SwiftUI

struct InspectorDemo: View {
    @State private var showInspector = true
${nums.map((f) => `    @State private var ${ident(f.label)}: Double = ${parseFloat(f.value)}`).join('\n')}
${sliders.map((f) => `    @State private var ${ident(f.label)}: Double = ${(parseFloat(f.value) || 0) / 100}`).join('\n')}
${toggles.map((f) => `    @State private var ${ident(f.label)} = ${f.value === 'on'}`).join('\n')}

    var body: some View {
        Canvas { _, _ in }
            // iPad/Mac: trailing column; iPhone: a resizable sheet at the medium detent.
            .inspector(isPresented: $showInspector) {
                Form {
${nums.map((f) => `                    Stepper("${f.label}: \\(Int(${ident(f.label)}))", value: $${ident(f.label)})`).join('\n')}
${sliders.map((f) => `                    LabeledContent(${q(f.label)}) { Slider(value: $${ident(f.label)}) }`).join('\n')}
${toggles.map((f) => `                    Toggle(${q(f.label)}, isOn: $${ident(f.label)})`).join('\n')}
                }
                .navigationTitle(${q(title)})
                .inspectorColumnWidth(min: 220, ideal: 260)
                .presentationDetents([.medium, .large])
            }
            .tint(${swiftColor(accent)})
    }
}`,
    compose: `@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun InspectorSheet(onDismiss: () -> Unit) {
${nums.map((f) => `    var ${ident(f.label)} by remember { mutableStateOf(${q(f.value)}) }`).join('\n')}
${sliders.map((f) => `    var ${ident(f.label)} by remember { mutableFloatStateOf(${(parseFloat(f.value) || 0) / 100}f) }`).join('\n')}
${toggles.map((f) => `    var ${ident(f.label)} by remember { mutableStateOf(${f.value === 'on'}) }`).join('\n')}
    ModalBottomSheet(onDismissRequest = onDismiss) {
        Column(Modifier.padding(horizontal = 24.dp, vertical = 8.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Text(${q(title)}, style = MaterialTheme.typography.headlineSmall)
${nums.map((f) => `            OutlinedTextField(${ident(f.label)}, { ${ident(f.label)} = it }, label = { Text(${q(f.label)}) }, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number), singleLine = true)`).join('\n')}
${sliders.map((f) => `            Text(${q(f.label)}); Slider(value = ${ident(f.label)}, onValueChange = { ${ident(f.label)} = it })`).join('\n')}
${toggles.map((f) => `            Row(verticalAlignment = Alignment.CenterVertically) { Text(${q(f.label)}, Modifier.weight(1f)); Switch(${ident(f.label)}, { ${ident(f.label)} = it }) }`).join('\n')}
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) {
                TextButton(onClick = onDismiss) { Text("Reset") }
                Button(onClick = onDismiss, colors = ButtonDefaults.buttonColors(${kColor(accent)})) { Text("Apply") }
            }
        }
    }
}`,
  };
};

/* ---------------- 5. modal wizard ---------------- */
const modalWizard: Gen = (s) => {
  const steps = or(pipes(s, 'steps'), ['Details', 'Template', 'Invite']);
  const cur = num(s, 'current', 0);
  const title = str(s, 'title', 'Create project');
  const heading = str(s, 'heading', steps[cur] ?? steps[0]);
  const cta = str(s, 'cta', 'Next');
  const accent = accentOf(s);
  return {
    react: `import { useState } from 'react';
import { Check, X } from 'lucide-react';

const STEPS = ${JSON.stringify(steps)};

export function WizardDialog({ onClose, onFinish }: { onClose: () => void; onFinish: () => void }) {
  const [step, setStep] = useState(${cur});
  const last = step === STEPS.length - 1;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[#0c111d]/45 p-4 backdrop-blur-[2px]">
      <div role="dialog" aria-modal="true" aria-labelledby="wiz-title" className="flex w-full max-w-lg flex-col gap-4 rounded-2xl bg-white p-5 shadow-[0_24px_48px_-12px_rgba(16,24,40,0.3)]">
        <header className="flex items-center justify-between">
          <h2 id="wiz-title" className="text-base font-bold">${title}</h2>
          <button onClick={onClose} aria-label="Close"><X size={18} /></button>
        </header>
        <ol className="flex items-center gap-2" aria-label="Progress">
          {STEPS.map((s, i) => (
            <li key={s} aria-current={i === step ? 'step' : false} className="flex flex-1 items-center gap-1.5 text-xs font-semibold">
              <span className={\`grid size-[22px] place-items-center rounded-full \${i < step ? 'bg-[${accent}] text-white' : i === step ? 'bg-[${accent}]/10 text-[${accent}] ring-[1.5px] ring-[${accent}]' : 'bg-[#f2f4f7] text-[#98a2b3]'}\`}>
                {i < step ? <Check size={12} strokeWidth={3} aria-hidden /> : i + 1}
              </span>
              {s}
            </li>
          ))}
        </ol>
        <section aria-live="polite">
          <h3 className="text-[15px] font-bold">{step === ${cur} ? ${q(heading)} : STEPS[step]}</h3>
          {/* step content */}
        </section>
        <footer className="flex items-center justify-between border-t border-[#eaecf0] pt-3">
          <span className="text-xs text-[#667085]">Step {step + 1} of {STEPS.length}</span>
          <div className="flex gap-2">
            <button disabled={step === 0} onClick={() => setStep(step - 1)} className="h-9 rounded-lg border border-[#d0d5dd] px-3.5 text-sm font-semibold disabled:opacity-40">Back</button>
            <button onClick={() => (last ? onFinish() : setStep(step + 1))} className="h-9 rounded-lg bg-[${accent}] px-3.5 text-sm font-semibold text-white">{last ? 'Finish' : ${q(cta)}}</button>
          </div>
        </footer>
      </div>
    </div>
  );
}`,
    swiftui: `import SwiftUI

struct WizardSheet: View {
    let steps = [${steps.map(q).join(', ')}]
    @State private var step = ${cur}
    @Environment(\\.dismiss) private var dismiss

    var body: some View {
        NavigationStack {
            VStack(alignment: .leading, spacing: 16) {
                HStack(spacing: 6) {
                    ForEach(steps.indices, id: \\.self) { i in
                        Capsule().fill(i <= step ? ${swiftColor(accent)} : Color.secondary.opacity(0.2)).frame(height: 4)
                    }
                }
                .accessibilityElement()
                .accessibilityLabel("Step \\(step + 1) of \\(steps.count)")
                Text(step == ${cur} ? ${q(heading)} : steps[step]).font(.largeTitle.bold())
                Spacer()
                Button {
                    if step < steps.count - 1 { withAnimation { step += 1 } } else { dismiss() }
                } label: {
                    Text(step < steps.count - 1 ? ${q(cta)} : "Done").frame(maxWidth: .infinity).padding(.vertical, 6)
                }
                .buttonStyle(.borderedProminent)
                .controlSize(.large)
            }
            .padding()
            .navigationTitle(${q(title)})
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button(step == 0 ? "Cancel" : "Back") { if step == 0 { dismiss() } else { step -= 1 } }
                }
            }
        }
        .tint(${swiftColor(accent)})
    }
}`,
    compose: `@Composable
fun WizardScreen(onClose: () -> Unit) {
    val steps = listOf(${steps.map(q).join(', ')})
    var step by rememberSaveable { mutableIntStateOf(${cur}) }
    val progress by animateFloatAsState((step + 1f) / steps.size, label = "progress")
    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text(${q(title)}) },
                navigationIcon = { IconButton(onClick = onClose) { Icon(Icons.Default.Close, contentDescription = "Close") } },
            )
        },
    ) { padding ->
        Column(Modifier.padding(padding).padding(horizontal = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            // M3 Expressive: LinearWavyProgressIndicator(progress = { progress })
            LinearProgressIndicator(progress = { progress }, modifier = Modifier.fillMaxWidth(), color = ${kColor(accent)})
            Text("Step \${step + 1} of \${steps.size}", style = MaterialTheme.typography.labelMedium, color = ${kColor(accent)})
            Text(if (step == ${cur}) ${q(heading)} else steps[step], style = MaterialTheme.typography.headlineMedium)
            Spacer(Modifier.weight(1f))
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.padding(bottom = 24.dp)) {
                OutlinedButton(onClick = { if (step > 0) step-- }, enabled = step > 0) { Text("Back") }
                Button(onClick = { if (step < steps.lastIndex) step++ else onClose() }, modifier = Modifier.weight(1f).height(56.dp)) {
                    Text(if (step < steps.lastIndex) ${q(cta)} else "Done")
                }
            }
        }
    }
}`,
  };
};

/* ---------------- 6. cookie consent ---------------- */
const cookieConsent: Gen = (s) => {
  const title = str(s, 'title', 'We value your privacy');
  const body = str(s, 'body', 'We use optional cookies to measure traffic.');
  const cats = or(recs(s, 'categories'), [['Strictly necessary', 'Required for the site to work.', 'locked'], ['Analytics', 'Anonymous traffic stats.', 'off'], ['Advertising', 'Measure ads on partner sites.', 'off']]);
  const btns = pipes(s, 'buttons');
  const reject = btns.find((b) => /reject|don.t|deny/i.test(b)) ?? 'Reject all';
  const accept = btns.find((b) => /accept|allow/i.test(b) && !/don/i.test(b)) ?? 'Accept all';
  const accent = accentOf(s, '#101828');
  const id = (n: string) => n.toLowerCase().replace(/[^a-z0-9]+/g, '_');
  return {
    react: `import { useState } from 'react';

type Purpose = { id: string; name: string; description: string; locked?: boolean };
const PURPOSES: Purpose[] = [
${cats.map((c) => `  { id: ${q(id(g(c, 0)))}, name: ${q(g(c, 0))}, description: ${q(g(c, 1))}${c[2] === 'locked' ? ', locked: true' : ''} },`).join('\n')}
];

/** Equal-weight choices (EDPB 03/2022): Reject and Accept share one style; nothing optional loads before consent. */
export function CookieConsent({ onSave }: { onSave: (granted: Record<string, boolean>) => void }) {
  const [custom, setCustom] = useState(false);
  const [granted, setGranted] = useState<Record<string, boolean>>(Object.fromEntries(PURPOSES.map((p) => [p.id, !!p.locked])));
  const all = (v: boolean) => onSave(Object.fromEntries(PURPOSES.map((p) => [p.id, p.locked ? true : v])));

  return (
    <div role="dialog" aria-labelledby="cc-title" aria-describedby="cc-body" className="fixed inset-x-0 bottom-0 z-50 border-t border-[#eaecf0] bg-white p-5 shadow-[0_-12px_24px_-8px_rgba(16,24,40,0.12)]">
      <h2 id="cc-title" className="text-sm font-bold">${title}</h2>
      <p id="cc-body" className="mt-1 text-[13px] text-[#475467]">${body.replace(/[{}<>]/g, '')} <a href="/cookies" className="underline">Cookie policy</a></p>
      {custom && (
        <ul className="mt-3 divide-y divide-[#eaecf0]">
          {PURPOSES.map((p) => (
            <li key={p.id} className="flex items-start justify-between gap-3 py-2.5">
              <label htmlFor={p.id}><b className="text-sm">{p.name}</b><span className="block text-xs text-[#667085]">{p.description}</span></label>
              <input id={p.id} type="checkbox" role="switch" checked={granted[p.id]} disabled={p.locked}
                onChange={(e) => setGranted({ ...granted, [p.id]: e.target.checked })} className="mt-1 accent-[${accent}]" />
            </li>
          ))}
        </ul>
      )}
      <div className="mt-3 grid grid-cols-3 gap-2">
        <button onClick={() => all(false)} className="h-9 rounded-lg bg-[${accent}] text-[13px] font-semibold text-white">${reject}</button>
        <button onClick={() => (custom ? onSave(granted) : setCustom(true))} className="h-9 rounded-lg border border-[#d0d5dd] text-[13px] font-semibold">{custom ? 'Save choices' : 'Customise'}</button>
        <button onClick={() => all(true)} className="h-9 rounded-lg bg-[${accent}] text-[13px] font-semibold text-white">${accept}</button>
      </div>
    </div>
  );
}`,
    swiftui: `import SwiftUI

struct PrivacyChoicesView: View {
${cats.map((c) => `    @State private var ${id(g(c, 0)).replace(/_(.)/g, (_, x) => x.toUpperCase())} = ${c[2] === 'on' || c[2] === 'locked'}`).join('\n')}
    var onSave: (_ allowAll: Bool?) -> Void = { _ in }

    var body: some View {
        NavigationStack {
            Form {
                Section {
${cats.map((c) => `                    Toggle(isOn: $${id(g(c, 0)).replace(/_(.)/g, (_, x) => x.toUpperCase())}) {
                        Text(${q(g(c, 0))}); Text(${q(g(c, 1))})
                    }${c[2] === 'locked' ? '\n                    .disabled(true)' : ''}`).join('\n')}
                } header: { Text(${q(body)}) } footer: {
                    Text("Strictly necessary data can’t be turned off.")
                }
                Section {
                    // Equal weight: both buttons share one style and size.
                    HStack {
                        Button(${q(reject)}) { onSave(false) }.frame(maxWidth: .infinity)
                        Button(${q(accept)}) { onSave(true) }.frame(maxWidth: .infinity)
                    }
                    .buttonStyle(.bordered)
                    .controlSize(.large)
                }
            }
            .navigationTitle(${q(title)})
            .navigationBarTitleDisplayMode(.inline)
        }
        .tint(${swiftColor(accent)})
    }
}`,
    compose: `@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ConsentSheet(onResult: (accepted: Boolean) -> Unit, onManage: () -> Unit) {
    ModalBottomSheet(onDismissRequest = { }, sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)) {
        Column(Modifier.padding(horizontal = 24.dp).padding(bottom = 32.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Text(${q(title)}, style = MaterialTheme.typography.headlineSmall)
            Text(${q(body)}, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
            // Equal weight: identical filled buttons for Accept and Reject.
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Button(onClick = { onResult(true) }, modifier = Modifier.weight(1f)) { Text(${q(accept)}) }
                Button(onClick = { onResult(false) }, modifier = Modifier.weight(1f)) { Text(${q(reject)}) }
            }
            OutlinedButton(onClick = onManage, modifier = Modifier.fillMaxWidth()) { Text("Manage choices") }
        }
    }
}

@Composable
fun PurposeRow(title: String, summary: String, checked: Boolean, locked: Boolean, onChange: (Boolean) -> Unit) {
    ListItem(
        headlineContent = { Text(title) },
        supportingContent = { Text(summary) },
        trailingContent = {
            Switch(
                checked = checked, onCheckedChange = onChange, enabled = !locked,
                thumbContent = if (locked) { { Icon(Icons.Default.Lock, null, Modifier.size(SwitchDefaults.IconSize)) } } else null,
            )
        },
    )
}`,
  };
};

/* ---------------- 7. paywall ---------------- */
const paywall: Gen = (s) => {
  const plans = or(recs(s, 'plans'), [['Yearly', '€59.99', '/yr'], ['Monthly', '€8.99', '/mo']]);
  const sel = str(s, 'selected', g(plans[0], 0));
  const title = str(s, 'title', 'Go Pro');
  const benefits = recs(s, 'benefits').map((b) => g(b, 0));
  const cta = str(s, 'cta', 'Start free trial');
  const fine = str(s, 'fine', 'Cancel anytime.');
  const accent = accentOf(s, '#4f46e5');
  return {
    react: `import { useState } from 'react';
import { Check } from 'lucide-react';

const PLANS = [
${plans.map((p) => `  { id: ${q(g(p, 0))}, price: ${q(g(p, 1))}, per: ${q(g(p, 2))}${g(p, 3) ? `, badge: ${q(g(p, 3))}` : ''} },`).join('\n')}
];
const BENEFITS = ${JSON.stringify(benefits)};

export function Paywall({ onSubscribe, onClose }: { onSubscribe: (plan: string) => void; onClose: () => void }) {
  const [plan, setPlan] = useState(${q(sel)});
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="pw-title" className="flex w-full max-w-md flex-col gap-4 rounded-2xl bg-white p-5">
      <div className="flex justify-between"><h2 id="pw-title" className="text-xl font-bold">${title.replace(/[{}<>]/g, '')}</h2><button onClick={onClose} aria-label="Close">✕</button></div>
      <fieldset className="grid grid-cols-2 gap-2">
        <legend className="sr-only">Choose a plan</legend>
        {PLANS.map((p) => (
          <label key={p.id} className="relative cursor-pointer rounded-xl border-[1.5px] border-[#eaecf0] p-3 has-[:checked]:border-[${accent}] has-[:checked]:bg-[${accent}]/5">
            <input type="radio" name="plan" value={p.id} checked={plan === p.id} onChange={() => setPlan(p.id)} className="sr-only" />
            <span className="flex justify-between text-[13px] font-semibold">{p.id}{'badge' in p && <span className="rounded-full bg-[${accent}] px-1.5 text-[10px] text-white">{p.badge}</span>}</span>
            <span className="text-xl font-bold">{p.price}<span className="text-xs font-medium text-[#667085]"> {p.per}</span></span>
          </label>
        ))}
      </fieldset>
      <ul className="space-y-2 text-[13px]">
        {BENEFITS.map((b) => <li key={b} className="flex gap-2"><Check size={16} className="text-[${accent}]" aria-hidden />{b}</li>)}
      </ul>
      <button onClick={() => onSubscribe(plan)} className="h-10 rounded-[10px] bg-[${accent}] text-sm font-semibold text-white">${cta}</button>
      <p className="text-center text-[11px] text-[#98a2b3]">${fine.replace(/[{}<>]/g, '')}</p>
    </div>
  );
}`,
    swiftui: `import SwiftUI
import StoreKit

struct ProPaywall: View {
    // Product IDs from App Store Connect; StoreKit renders prices, trial terms and Restore Purchases.
    let groupID = "pro.subscriptions"

    var body: some View {
        SubscriptionStoreView(groupID: groupID) {
            VStack(spacing: 12) {
                Text(${q(title)}).font(.largeTitle.bold()).multilineTextAlignment(.center)
${benefits.map((b) => `                Label(${q(b)}, systemImage: "checkmark.circle.fill")`).join('\n')}
            }
            .padding()
        }
        .subscriptionStoreControlStyle(.prominentPicker)   // plan rows with radio selection
        .subscriptionStoreButtonLabel(.action)              // "${cta}"
        .storeButton(.visible, for: .restorePurchases)
        .subscriptionStorePolicyDestination(url: URL(string: "https://example.com/terms")!, for: .termsOfService)
        .tint(${swiftColor(accent)})
    }
}`,
    compose: `@Composable
fun PaywallScreen(onSubscribe: (String) -> Unit, onRestore: () -> Unit, onClose: () -> Unit) {
    val plans = listOf(${plans.map((p) => `Triple(${q(g(p, 0))}, ${q(g(p, 1) + g(p, 2))}, ${q(g(p, 3))})`).join(', ')})
    var selected by rememberSaveable { mutableStateOf(${q(sel)}) }
    Column(Modifier.fillMaxSize().padding(20.dp).selectableGroup(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
            IconButton(onClick = onClose) { Icon(Icons.Default.Close, contentDescription = "Close") }
            TextButton(onClick = onRestore) { Text("Restore") }
        }
        Text(${q(title)}, style = MaterialTheme.typography.headlineMedium)
${benefits.map((b) => `        Row(horizontalArrangement = Arrangement.spacedBy(14.dp)) { Icon(Icons.Default.Check, null, tint = ${kColor(accent)}); Text(${q(b)}) }`).join('\n')}
        plans.forEach { (name, price, badge) ->
            val on = name == selected
            Surface(
                shape = RoundedCornerShape(16.dp),
                color = if (on) MaterialTheme.colorScheme.secondaryContainer else Color.Transparent,
                border = if (on) null else BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                modifier = Modifier.fillMaxWidth().height(60.dp).selectable(on, role = Role.RadioButton) { selected = name },
            ) {
                Row(Modifier.padding(horizontal = 16.dp), verticalAlignment = Alignment.CenterVertically) {
                    RadioButton(selected = on, onClick = null)
                    Text(name, Modifier.weight(1f).padding(start = 12.dp))
                    if (badge.isNotEmpty()) { AssistChip(onClick = { }, label = { Text(badge) }) }
                    Text(price, fontWeight = FontWeight.Medium)
                }
            }
        }
        Spacer(Modifier.weight(1f))
        Button(onClick = { onSubscribe(selected) }, modifier = Modifier.fillMaxWidth().height(56.dp)) { Text(${q(cta)}) }
        Text(${q(fine)}, style = MaterialTheme.typography.bodySmall, modifier = Modifier.align(Alignment.CenterHorizontally))
    }
}`,
  };
};

/* ---------------- 8. review prompt ---------------- */
const reviewPrompt: Gen = (s) => {
  const k = kind(s, 'web-nps');
  const title = str(s, 'title', 'How likely are you to recommend us?');
  const accent = accentOf(s, '#0f766e');
  const cta = str(s, 'cta', 'Submit');
  const dismiss = str(s, 'dismiss', 'Not now');
  const nps = k === 'web-nps';
  return {
    react: nps
      ? `import { useState } from 'react';

export function NpsSlideIn({ onSubmit, onDismiss }: { onSubmit: (score: number, reason: string) => void; onDismiss: () => void }) {
  const [score, setScore] = useState<number | null>(null);
  const [reason, setReason] = useState('');
  return (
    <aside role="dialog" aria-labelledby="nps-q" className="fixed bottom-4 right-4 z-50 w-80 rounded-[14px] border border-[#eaecf0] bg-white p-4 shadow-[0_20px_32px_-8px_rgba(16,24,40,0.22)]">
      <div className="flex justify-between gap-3">
        <p id="nps-q" className="text-sm font-semibold">${title.replace(/[{}<>]/g, '')}</p>
        <button onClick={onDismiss} aria-label="Dismiss survey">✕</button>
      </div>
      <div role="radiogroup" aria-labelledby="nps-q" className="mt-3 grid grid-cols-11 gap-[3px]">
        {Array.from({ length: 11 }, (_, i) => (
          <button key={i} role="radio" aria-checked={score === i} onClick={() => setScore(i)}
            className="h-[30px] rounded-md border border-[#d0d5dd] text-xs font-semibold aria-checked:border-[${accent}] aria-checked:bg-[${accent}] aria-checked:text-white">{i}</button>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-[11px] text-[#667085]"><span>Not likely</span><span>Very likely</span></div>
      {score !== null && (
        <textarea value={reason} onChange={(e) => setReason(e.target.value)} aria-label="Reason for your score" placeholder="What’s the main reason for your score?" className="mt-3 h-16 w-full rounded-lg border border-[#d0d5dd] p-2 text-[13px] focus:outline-[${accent}]" />
      )}
      <button disabled={score === null} onClick={() => score !== null && onSubmit(score, reason)} className="mt-3 h-8 w-full rounded-lg bg-[${accent}] text-[13px] font-semibold text-white disabled:opacity-40">${cta}</button>
    </aside>
  );
}`
      : `import { useState } from 'react';
import { Star } from 'lucide-react';

export function RatingCard({ onSubmit, onDismiss }: { onSubmit: (stars: number) => void; onDismiss: () => void }) {
  const [stars, setStars] = useState(${num(s, 'stars', 0)});
  return (
    <div role="dialog" aria-labelledby="rate-title" className="w-80 rounded-2xl border border-[#eaecf0] bg-white p-4 shadow-lg">
      <p id="rate-title" className="text-sm font-semibold">${title.replace(/[{}<>]/g, '')}</p>
      <div role="radiogroup" aria-label="Rating" className="mt-3 flex gap-1.5">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} role="radio" aria-checked={stars === n} aria-label={\`\${n} star\${n > 1 ? 's' : ''}\`} onClick={() => setStars(n)}>
            <Star size={26} className={n <= stars ? 'fill-[${accent}] text-[${accent}]' : 'text-[#d0d5dd]'} />
          </button>
        ))}
      </div>
      <div className="mt-4 flex justify-end gap-2">
        <button onClick={onDismiss} className="px-3 py-2 text-[13px] font-semibold text-[#667085]">${dismiss}</button>
        <button disabled={!stars} onClick={() => onSubmit(stars)} className="rounded-full bg-[${accent}] px-4 py-2 text-[13px] font-bold text-white disabled:opacity-40">${cta}</button>
      </div>
    </div>
  );
}`,
    swiftui: `import SwiftUI
import StoreKit

struct RunSummaryView: View {
    @Environment(\\.requestReview) private var requestReview
    @AppStorage("completedRuns") private var completedRuns = 0

    var body: some View {
        Button("Save run") {
            completedRuns += 1
            // Ask after a success moment, never from a "Rate us" button. iOS shows it at most 3 times a year.
            if completedRuns == 10 {
                Task { try? await Task.sleep(for: .seconds(1)); requestReview() }
            }
        }
        .buttonStyle(.borderedProminent)
        .tint(${swiftColor(accent)})
    }
}`,
    compose: `// build.gradle: implementation("com.google.android.play:review-ktx:2.0.2")
@Composable
fun AskForReviewAfterTrip(activity: Activity, tripsCompleted: Int) {
    LaunchedEffect(tripsCompleted) {
        if (tripsCompleted != 3) return@LaunchedEffect
        val manager = ReviewManagerFactory.create(activity)
        manager.requestReviewFlow().addOnCompleteListener { request ->
            if (request.isSuccessful) {
                // The system sheet can't be styled and may not show (quota); continue the flow either way.
                manager.launchReviewFlow(activity, request.result)
            }
        }
    }
}

@Composable
fun RatingPrePrompt(onRate: () -> Unit, onDismiss: () -> Unit) {
    AlertDialog(
        onDismissRequest = onDismiss,
        icon = { Icon(Icons.Outlined.StarOutline, contentDescription = null) },
        title = { Text(${q(title)}) },
        text = { Text(${q(str(s, 'body', 'Your rating helps others find us.'))}) },
        confirmButton = { TextButton(onClick = onRate) { Text(${q(cta)}) } },
        dismissButton = { TextButton(onClick = onDismiss) { Text(${q(dismiss)}) } },
    )
}`,
  };
};

/* ---------------- 9. permission prompt ---------------- */
const permissionPrompt: Gen = (s) => {
  const k = kind(s, 'web-browser');
  const title = str(s, 'title', 'Get alerts that matter');
  const body = str(s, 'body', 'We only notify you about things you care about.');
  const cta = str(s, 'cta', str(s, 'primingCta', 'Continue'));
  const secondary = str(s, 'secondary', 'Not now');
  const accent = accentOf(s, '#0e7490');
  const what = /location/.test(k) ? 'location' : /camera/.test(k) ? 'camera' : 'notifications';
  const webCall =
    what === 'camera'
      ? `await navigator.mediaDevices.getUserMedia({ video: true, audio: true });`
      : what === 'location'
        ? `await new Promise((res, rej) => navigator.geolocation.getCurrentPosition(res, rej));`
        : `await Notification.requestPermission();`;
  const swiftCall =
    what === 'camera'
      ? `let granted = await AVCaptureDevice.requestAccess(for: .video)`
      : what === 'location'
        ? `locationManager.requestWhenInUseAuthorization()   // add NSLocationWhenInUseUsageDescription\n                    let granted = true`
        : `let granted = (try? await UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .badge, .sound])) ?? false`;
  const perm = what === 'camera' ? 'Manifest.permission.CAMERA' : what === 'location' ? 'Manifest.permission.ACCESS_FINE_LOCATION' : 'Manifest.permission.POST_NOTIFICATIONS';
  return {
    react: `import { useState } from 'react';

/** Soft ask first; only the primary button triggers the one-time browser prompt. */
export function PermissionPriming({ onDone }: { onDone: (granted: boolean) => void }) {
  const [busy, setBusy] = useState(false);
  async function enable() {
    setBusy(true);
    try {
      ${webCall}
      onDone(true);
    } catch {
      onDone(false);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div role="region" aria-labelledby="perm-title" className="flex gap-3 rounded-2xl border border-[${accent}]/30 bg-[${accent}]/5 p-4">
      <div className="flex flex-col gap-1">
        <h3 id="perm-title" className="text-sm font-semibold">${title.replace(/[{}<>]/g, '')}</h3>
        <p className="text-[13px] text-[#475467]">${body.replace(/[{}<>]/g, '')}</p>
        <div className="mt-2 flex gap-2">
          <button onClick={enable} disabled={busy} className="h-8 rounded-lg bg-[${accent}] px-3 text-[13px] font-semibold text-white">${cta}</button>
          <button onClick={() => onDone(false)} className="h-8 px-3 text-[13px] font-semibold text-[#667085]">${secondary}</button>
        </div>
      </div>
    </div>
  );
}`,
    swiftui: `import SwiftUI
${what === 'camera' ? 'import AVFoundation' : what === 'location' ? 'import CoreLocation' : 'import UserNotifications'}

struct PermissionPrimingView: View {
    var onFinish: (Bool) -> Void
${what === 'location' ? '    private let locationManager = CLLocationManager()\n' : ''}
    var body: some View {
        VStack(spacing: 16) {
            Spacer()
            Image(systemName: "${what === 'camera' ? 'camera.viewfinder' : what === 'location' ? 'location.fill' : 'bell.badge.fill'}")
                .font(.system(size: 56)).foregroundStyle(${swiftColor(accent)})
            Text(${q(title)}).font(.title.bold()).multilineTextAlignment(.center)
            Text(${q(body)}).foregroundStyle(.secondary).multilineTextAlignment(.center)
            Spacer()
            Button {
                Task {
                    // The system alert appears only once, so ask after the person opts in here.
                    ${swiftCall}
                    onFinish(granted)
                }
            } label: { Text(${q(cta)}).frame(maxWidth: .infinity) }
            .buttonStyle(.borderedProminent).controlSize(.large).tint(${swiftColor(accent)})
            Button(${q(secondary)}) { onFinish(false) }
        }
        .padding(24)
    }
}`,
    compose: `@Composable
fun PermissionPriming(onResult: (Boolean) -> Unit) {
    val launcher = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { granted -> onResult(granted) }
    Column(Modifier.fillMaxSize().padding(24.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text(${q(title)}, style = MaterialTheme.typography.headlineLarge)
        Text(${q(body)}, style = MaterialTheme.typography.bodyLarge, color = MaterialTheme.colorScheme.onSurfaceVariant)
        Spacer(Modifier.weight(1f))
        Button(
            onClick = {
                ${what === 'notifications' ? `if (Build.VERSION.SDK_INT >= 33) launcher.launch(${perm}) else onResult(true)` : `launcher.launch(${perm})`}
            },
            colors = ButtonDefaults.buttonColors(${kColor(accent)}),
            modifier = Modifier.fillMaxWidth().height(56.dp),
        ) { Text(${q(cta)}) }
        TextButton(onClick = { onResult(false) }, modifier = Modifier.align(Alignment.CenterHorizontally)) { Text(${q(secondary)}) }
    }
}`,
  };
};

/* ---------------- 10. share menu ---------------- */
const shareMenu: Gen = (s) => {
  const title = str(s, 'title', 'Shared item');
  const url = str(s, 'url', 'example.com/item');
  const people = recs(s, 'people');
  const access = str(s, 'access', 'Anyone with the link');
  const accent = accentOf(s);
  return {
    react: `import { useState } from 'react';
import { Link, Check } from 'lucide-react';

const PEOPLE = ${JSON.stringify(people.map((p) => ({ name: g(p, 0), detail: g(p, 1), role: g(p, 2) })), null, 2)};

export function ShareDialog({ onClose }: { onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  const link = 'https://${url}';
  async function share() {
    // Prefer the native share sheet where available (mobile browsers, Safari).
    if (navigator.share) return navigator.share({ title: ${q(title)}, url: link });
    await navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="share-title" className="w-full max-w-md space-y-3 rounded-2xl bg-white p-5 shadow-xl">
      <h2 id="share-title" className="text-base font-bold">Share “${title.replace(/[{}<>"]/g, '')}”</h2>
      <form className="flex gap-2" onSubmit={(e) => e.preventDefault()}>
        <input aria-label="Add people or emails" placeholder="Add people or emails" className="h-9 flex-1 rounded-lg border border-[#d0d5dd] px-3 text-sm focus:outline-[${accent}]" />
        <button className="h-9 rounded-lg bg-[${accent}] px-3.5 text-sm font-semibold text-white">Invite</button>
      </form>
      <ul aria-label="People with access" className="space-y-2">
        {PEOPLE.map((p) => (
          <li key={p.name} className="flex items-center justify-between text-[13px]">
            <span><b className="block">{p.name}</b><span className="text-[#667085]">{p.detail}</span></span>
            <span className="text-[#344054]">{p.role}</span>
          </li>
        ))}
      </ul>
      <p className="text-[13px]"><b>General access:</b> ${access.replace(/[{}<>]/g, '')}</p>
      <div className="flex justify-between border-t border-[#eaecf0] pt-3">
        <button onClick={share} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#d0d5dd] px-3 text-sm font-semibold text-[${accent}]">
          {copied ? <Check size={16} aria-hidden /> : <Link size={16} aria-hidden />}{copied ? 'Copied' : 'Copy link'}
        </button>
        <button onClick={onClose} className="h-9 rounded-lg bg-[#101828] px-3.5 text-sm font-semibold text-white">Done</button>
      </div>
      <span role="status" className="sr-only">{copied ? 'Link copied' : ''}</span>
    </div>
  );
}`,
    swiftui: `import SwiftUI

struct ShareButton: View {
    let url = URL(string: "https://${url}")!

    var body: some View {
        // Presents the system share sheet: suggested contacts, app row and actions.
        ShareLink(item: url, subject: Text(${q(title)}), message: Text(${q(title)})) {
            Label("Share", systemImage: "square.and.arrow.up")
        }
        .tint(${swiftColor(accent)})
    }
}

// For live collaboration (Collaborate vs Send Copy), share a CKShare or a
// Transferable that exports a collaboration item; the sheet adds the mode picker.`,
    compose: `@Composable
fun ShareButton() {
    val context = LocalContext.current
    IconButton(onClick = {
        val send = Intent(Intent.ACTION_SEND).apply {
            type = "text/plain"
            putExtra(Intent.EXTRA_TEXT, "https://${url}")
            putExtra(Intent.EXTRA_TITLE, ${q(title)})   // shown in the sharesheet preview
        }
        // System sharesheet: preview + Copy, Direct Share contacts, then the app grid.
        context.startActivity(Intent.createChooser(send, null))
    }) {
        Icon(Icons.Default.Share, contentDescription = "Share", tint = ${kColor(accent)})
    }
}`,
  };
};

export const CODEGEN_B10: Record<string, Gen> = {
  popover,
  'context-menu': contextMenu,
  'hover-card': hoverCard,
  inspector,
  'modal-wizard': modalWizard,
  'cookie-consent': cookieConsent,
  paywall,
  'review-prompt': reviewPrompt,
  'permission-prompt': permissionPrompt,
  'share-menu': shareMenu,
};
