/**
 * Code generation for batch 04 (controls): toggle group, inline edit, form section, validation summary,
 * mentions input, rich-text editor, tag input, card input, passcode keypad, emoji picker.
 * Each generator reads the variation spec and returns React + Tailwind, SwiftUI and Jetpack Compose (M3) snippets.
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
  if (!/^[0-9a-f]{6}$/i.test(h)) return 'MaterialTheme.colorScheme.primary';
  return `Color(0xFF${h.toUpperCase()})`;
}
const swiftArr = (a: string[]) => `[${a.map(q).join(', ')}]`;
const kList = (a: string[]) => `listOf(${a.map(q).join(', ')})`;
const or = (a: string[], fallback: string[]) => (a.filter(Boolean).length ? a : fallback);

/* ---------------- toggle group ---------------- */
const toggleGroup: Gen = (s) => {
  const k = kind(s, 'format');
  const accent = accentOf(s);
  const multi = k === 'format' || k === 'ios-format' || k === 'ios-days' || k === 'm3-icons';
  const labels = or(pipes(s, 'labels'), list(s, 'icons'));
  const items = or(labels, ['Bold', 'Italic', 'Underline']);
  const sel = num(s, 'selected', 0);
  const on = nums(s, 'on');
  const title = str(s, 'title', 'View');
  return {
    react: multi
      ? `const ITEMS = ${JSON.stringify(items)};

export function ToggleGroup({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const toggle = (id: string) => onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id]);
  return (
    <div role="group" aria-label=${q(title)} className="inline-flex gap-0.5 rounded-[10px] bg-[#f2f4f7] p-[3px]">
      {ITEMS.map((id) => (
        <button
          key={id}
          type="button"
          aria-pressed={value.includes(id)}
          onClick={() => toggle(id)}
          className="h-[30px] min-w-8 rounded-[7px] px-2 text-sm font-medium text-[#667085] aria-pressed:bg-white aria-pressed:text-[#101828] aria-pressed:shadow-sm focus-visible:outline-2 focus-visible:outline-[${accent}]"
        >
          {id}
        </button>
      ))}
    </div>
  );
}
// Initial: ${JSON.stringify(on.map((i) => items[i]).filter(Boolean))}`
      : `const OPTIONS = ${JSON.stringify(items)};

export function ViewSwitcher({ value = ${q(items[sel] ?? items[0])}, onChange }: { value?: string; onChange: (v: string) => void }) {
  return (
    <div role="radiogroup" aria-label=${q(title)} className="grid rounded-[9px] border border-[#d0d5dd]" style={{ gridTemplateColumns: \`repeat(\${OPTIONS.length}, minmax(0, 1fr))\` }}>
      {OPTIONS.map((o) => (
        <button
          key={o}
          role="radio"
          aria-checked={o === value}
          onClick={() => onChange(o)}
          className="h-9 truncate border-l border-[#d0d5dd] text-sm font-medium text-[#667085] first:border-l-0 aria-checked:bg-[#f9fafb] aria-checked:font-semibold aria-checked:text-[#101828] aria-checked:shadow-[inset_0_-2px_0_${accent}]"
        >
          {o}
        </button>
      ))}
    </div>
  );
}`,
    swiftui: multi
      ? `struct ToggleGroup: View {
    let items = ${swiftArr(items)}
    @State private var selected: Set<Int> = [${on.join(', ')}]

    var body: some View {
        HStack(spacing: 8) {
            ForEach(items.indices, id: \\.self) { i in
                Toggle(items[i], isOn: Binding(
                    get: { selected.contains(i) },
                    set: { $0 ? _ = selected.insert(i) : _ = selected.remove(i) }
                ))
                .toggleStyle(.button)
                .buttonBorderShape(.circle)
                .tint(${swiftColor(accent)})
            }
        }
    }
}`
      : `struct ViewSwitcher: View {
    @State private var selection = ${q(items[sel] ?? items[0])}

    var body: some View {
        Picker(${q(title)}, selection: $selection) {
            ForEach(${swiftArr(items)}, id: \\.self) { Text($0).tag($0) }
        }
        .pickerStyle(.segmented)
        .glassEffect() // iOS 26 Liquid Glass capsule
    }
}`,
    compose: multi
      ? `@OptIn(ExperimentalMaterial3ExpressiveApi::class)
@Composable
fun ToggleGroup() {
    val items = ${kList(items)}
    val checked = remember { mutableStateListOf(${items.map((_, i) => (on.includes(i) ? 'true' : 'false')).join(', ')}) }
    Row(horizontalArrangement = Arrangement.spacedBy(ButtonGroupDefaults.ConnectedSpaceBetween)) {
        items.forEachIndexed { i, label ->
            ToggleButton(
                checked = checked[i],
                onCheckedChange = { checked[i] = it },
                modifier = Modifier.weight(1f).semantics { role = Role.Checkbox },
            ) { Text(label) }
        }
    }
}`
      : `@OptIn(ExperimentalMaterial3ExpressiveApi::class)
@Composable
fun ConnectedChoice() {
    val options = ${kList(items)}
    var selected by remember { mutableIntStateOf(${sel}) }
    Row(horizontalArrangement = Arrangement.spacedBy(ButtonGroupDefaults.ConnectedSpaceBetween)) {
        options.forEachIndexed { i, label ->
            ToggleButton(
                checked = selected == i,
                onCheckedChange = { selected = i },
                shapes = when (i) {
                    0 -> ButtonGroupDefaults.connectedLeadingButtonShapes()
                    options.lastIndex -> ButtonGroupDefaults.connectedTrailingButtonShapes()
                    else -> ButtonGroupDefaults.connectedMiddleButtonShapes()
                },
                colors = ToggleButtonDefaults.toggleButtonColors(checkedContainerColor = ${kColor(accent)}),
                modifier = Modifier.weight(1f).semantics { role = Role.RadioButton },
            ) {
                if (selected == i) Icon(Icons.Filled.Check, contentDescription = null)
                Text(label)
            }
        }
    }
}`,
  };
};

/* ---------------- inline edit ---------------- */
const inlineEdit: Gen = (s) => {
  const accent = accentOf(s);
  const value = str(s, 'value', str(s, 'draft', pipes(s, 'values')[0] ?? 'Untitled'));
  const label = str(s, 'label', pipes(s, 'keys')[0] ?? 'Title');
  const max = num(s, 'max', 80);
  return {
    react: `import { useRef, useState } from 'react';

export function InlineEdit({ value: initial = ${q(value)}, onSave }: { value?: string; onSave: (v: string) => void }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(initial);
  const [value, setValue] = useState(initial);
  const btn = useRef<HTMLButtonElement>(null);
  const save = () => { setValue(draft); onSave(draft); setEditing(false); btn.current?.focus(); };
  const cancel = () => { setDraft(value); setEditing(false); };

  if (!editing)
    return (
      <button ref={btn} onClick={() => setEditing(true)} aria-label={\`Edit ${label}: \${value}\`}
        className="group flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xl font-semibold text-[#101828] hover:bg-[#f9fafb]">
        <span className="flex-1">{value}</span>
        <span aria-hidden className="opacity-0 group-hover:opacity-100">✎</span>
      </button>
    );

  return (
    <form onSubmit={(e) => { e.preventDefault(); save(); }} className="flex flex-col gap-2.5">
      <label className="sr-only" htmlFor="inline-edit">${label}</label>
      <input id="inline-edit" autoFocus maxLength={${max}} value={draft} onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => e.key === 'Escape' && cancel()}
        className="rounded-lg px-2 py-1.5 text-xl font-semibold text-[#101828] outline-none ring-2 ring-[${accent}]" />
      <div className="flex items-center justify-end gap-2">
        <span className="mr-auto text-xs tabular-nums text-[#98a2b3]">{draft.length}/${max} · ↵ save · Esc cancel</span>
        <button type="button" onClick={cancel} className="h-8 rounded-lg px-3 text-sm font-semibold ring-1 ring-[#d0d5dd]">Cancel</button>
        <button type="submit" className="h-8 rounded-lg bg-[${accent}] px-3 text-sm font-semibold text-white">Save</button>
      </div>
    </form>
  );
}`,
    swiftui: `struct InlineEditTitle: View {
    @State private var title = ${q(value)}
    @State private var draft = ""
    @State private var editing = false
    @FocusState private var focused: Bool

    var body: some View {
        HStack {
            if editing {
                TextField(${q(label)}, text: $draft)
                    .focused($focused)
                    .onSubmit { title = draft; editing = false }
                    .submitLabel(.done)
                Button("Cancel", role: .cancel) { editing = false }
                Button { title = draft; editing = false } label: { Image(systemName: "checkmark") }
                    .buttonStyle(.glassProminent)
                    .tint(${swiftColor(accent)})
            } else {
                Text(title).font(.title2.bold())
                Spacer()
                Button { draft = title; editing = true; focused = true } label: { Image(systemName: "pencil") }
                    .accessibilityLabel("Edit ${label}")
            }
        }
    }
}`,
    compose: `@Composable
fun InlineEditField() {
    var value by rememberSaveable { mutableStateOf(${q(value)}) }
    var draft by rememberSaveable { mutableStateOf(value) }
    var editing by rememberSaveable { mutableStateOf(false) }

    if (editing) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            OutlinedTextField(
                value = draft,
                onValueChange = { draft = it },
                label = { Text(${q(label)}) },
                singleLine = true,
                keyboardOptions = KeyboardOptions(imeAction = ImeAction.Done),
                keyboardActions = KeyboardActions(onDone = { value = draft; editing = false }),
                modifier = Modifier.weight(1f),
            )
            IconButton(onClick = { draft = value; editing = false }) { Icon(Icons.Filled.Close, "Cancel") }
            FilledIconButton(onClick = { value = draft; editing = false }, colors = IconButtonDefaults.filledIconButtonColors(containerColor = ${kColor(accent)})) {
                Icon(Icons.Filled.Check, "Save")
            }
        }
    } else {
        ListItem(
            headlineContent = { Text(${q(label)}) },
            supportingContent = { Text(value) },
            trailingContent = { Icon(Icons.Outlined.Edit, contentDescription = "Edit ${label}") },
            modifier = Modifier.clickable { editing = true },
        )
    }
}`,
  };
};

/* ---------------- fieldset ---------------- */
const fieldset: Gen = (s) => {
  const accent = accentOf(s);
  const legend = str(s, 'legend', 'Details');
  const desc = str(s, 'description', '');
  const labels = or(pipes(s, 'labels'), ['Name', 'Email']);
  const values = pipes(s, 'values');
  const toggles = pipes(s, 'toggles');
  const id = (l: string) => l.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const camel = (l: string) => l.toLowerCase().replace(/[^a-z0-9]+(.)/g, (_, c: string) => c.toUpperCase()).replace(/[^a-zA-Z0-9]/g, '') || 'field';
  return {
    react: `export function ${legend.replace(/[^A-Za-z]/g, '') || 'Form'}Section() {
  return (
    <fieldset className="grid grid-cols-[150px_minmax(0,1fr)] gap-5 border-y border-[#eaecf0] py-5" aria-describedby="${id(legend)}-desc">
      <div>
        <legend className="text-sm font-semibold text-[#101828]">${legend}</legend>
        <p id="${id(legend)}-desc" className="mt-1 text-[13px] leading-normal text-[#667085]">${desc}</p>
      </div>
      <div className="flex flex-col gap-3.5">
${labels
  .map(
    (l, i) => `        <label className="flex flex-col gap-1.5 text-sm font-medium text-[#344054]">
          ${l}
          <input name="${id(l)}" defaultValue=${q(values[i] ?? '')} className="h-9 rounded-lg border border-[#d0d5dd] px-3 text-[15px] text-[#101828] focus:border-[${accent}] focus:outline-none focus:ring-4 focus:ring-[${accent}]/15" />
        </label>`,
  )
  .join('\n')}
      </div>
    </fieldset>
  );
}`,
    swiftui: `struct ${legend.replace(/[^A-Za-z]/g, '') || 'Settings'}Form: View {
${labels.map((l, i) => `    @State private var ${camel(l)} = ${q(values[i] ?? '')}`).join('\n')}
${toggles.map((t) => `    @State private var ${camel(t)} = true`).join('\n')}

    var body: some View {
        Form {
            Section {
${labels.map((l) => `                LabeledContent(${q(l)}) { TextField(${q(l)}, text: $${camel(l)}).multilineTextAlignment(.leading) }`).join('\n')}
            } header: {
                Text(${q(legend)})
            } footer: {
                Text(${q(desc)})
            }${
              toggles.length
                ? `
            Section(${q(str(s, 'legend2', 'Options'))}) {
${toggles.map((t) => `                Toggle(${q(t)}, isOn: $${camel(t)})`).join('\n')}
            }`
                : ''
            }
        }
        .tint(${swiftColor(accent)})
    }
}`,
    compose: `@Composable
fun ${legend.replace(/[^A-Za-z]/g, '') || 'Form'}Section() {
${labels.map((l, i) => `    var ${camel(l)} by rememberSaveable { mutableStateOf(${q(values[i] ?? '')}) }`).join('\n')}
    Column(Modifier.padding(16.dp).semantics { heading() }, verticalArrangement = Arrangement.spacedBy(16.dp)) {
        Text(${q(legend)}, style = MaterialTheme.typography.titleSmall, color = ${kColor(accent)})
        Text(${q(desc)}, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
${labels.map((l) => `        OutlinedTextField(value = ${camel(l)}, onValueChange = { ${camel(l)} = it }, label = { Text(${q(l)}) }, modifier = Modifier.fillMaxWidth())`).join('\n')}
    }
}`,
  };
};

/* ---------------- validation summary ---------------- */
const validationSummary: Gen = (s) => {
  const accent = accentOf(s);
  const title = str(s, 'title', 'There is a problem');
  const labels = or(pipes(s, 'labels'), ['Email']);
  const errs = pipes(s, 'fieldErrors');
  const errors = labels.map((l, i) => ({ l, e: errs[i] || pipes(s, 'errors')[i] || '' })).filter((x) => x.e);
  const list0 = errors.length ? errors : [{ l: labels[0], e: `Enter your ${labels[0].toLowerCase()}` }];
  const id = (l: string) => l.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return {
    react: `import { useEffect, useRef } from 'react';

const ERRORS = ${JSON.stringify(list0.map((x) => ({ field: id(x.l), message: x.e })), null, 2)};

/** Render above the form after a failed submit; moves focus here so screen readers announce it. */
export function ErrorSummary({ title = ${q(title)} }: { title?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <div ref={ref} tabIndex={-1} role="alert" aria-labelledby="error-summary-title"
      className="flex flex-col gap-3 border-4 border-[#d4351c] p-4 focus:outline-[3px] focus:outline-[#ffdd00]">
      <h2 id="error-summary-title" className="text-xl font-bold text-[#0b0c0c]">{title}</h2>
      <ul className="flex flex-col gap-2">
        {ERRORS.map((e) => (
          <li key={e.field}>
            <a href={\`#\${e.field}\`} className="font-bold text-[#d4351c] underline underline-offset-2">{e.message}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function FieldError({ id, message }: { id: string; message: string }) {
  return <p id={\`\${id}-error\`} className="text-sm font-semibold text-[#d92d20]"><span className="sr-only">Error: </span>{message}</p>;
}
// Inputs: aria-invalid="true" aria-describedby={\`\${id}-error\`}; accent ${accent}`,
    swiftui: `struct ValidatedForm: View {
${labels.map((l, i) => `    @State private var ${id(l).replace(/-(.)/g, (_, c: string) => c.toUpperCase()) || 'field' + i} = ""`).join('\n')}
    @State private var errors: [String: String] = ${list0.length ? `[${list0.map((x) => `${q(x.l)}: ${q(x.e)}`).join(', ')}]` : '[:]'}
    @State private var showAlert = false

    var body: some View {
        Form {
            if !errors.isEmpty {
                Section {
                    Label("\\(errors.count) fields need attention", systemImage: "exclamationmark.triangle.fill")
                        .foregroundStyle(.red)
                }
            }
${labels
  .map((l, i) => {
    const v = id(l).replace(/-(.)/g, (_, c: string) => c.toUpperCase()) || 'field' + i;
    return `            Section {
                TextField(${q(l)}, text: $${v})
            } header: { Text(${q(l)}) } footer: {
                if let e = errors[${q(l)}] { Text(e).foregroundStyle(.red) }
            }`;
  })
  .join('\n')}
        }
        .alert(${q(title)}, isPresented: $showAlert) {
            Button("Review", role: .cancel) {}
        } message: {
            Text(errors.values.sorted().joined(separator: "\\n"))
        }
        .tint(${swiftColor(accent)})
    }
}`,
    compose: `@Composable
fun ValidatedForm() {
    val errors = remember { mutableStateMapOf(${list0.map((x) => `${q(x.l)} to ${q(x.e)}`).join(', ')}) }
    Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        if (errors.isNotEmpty()) {
            Card(
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.errorContainer),
                modifier = Modifier.semantics { liveRegion = LiveRegionMode.Assertive },
            ) {
                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text(${q(title)}, style = MaterialTheme.typography.titleMedium, color = MaterialTheme.colorScheme.onErrorContainer)
                    errors.values.forEach { Text(it, textDecoration = TextDecoration.Underline, color = MaterialTheme.colorScheme.onErrorContainer) }
                }
            }
        }
${labels
  .map(
    (l) => `        var ${id(l).replace(/-(.)/g, (_, c: string) => c.toUpperCase()) || 'field'} by rememberSaveable { mutableStateOf("") }
        OutlinedTextField(
            value = ${id(l).replace(/-(.)/g, (_, c: string) => c.toUpperCase()) || 'field'},
            onValueChange = { ${id(l).replace(/-(.)/g, (_, c: string) => c.toUpperCase()) || 'field'} = it; errors.remove(${q(l)}) },
            label = { Text(${q(l)}) },
            isError = errors.containsKey(${q(l)}),
            supportingText = { errors[${q(l)}]?.let { Text(it) } },
            trailingIcon = { if (errors.containsKey(${q(l)})) Icon(Icons.Filled.Error, contentDescription = "Error") },
            modifier = Modifier.fillMaxWidth(),
        )`,
  )
  .join('\n')}
        Button(onClick = {}, colors = ButtonDefaults.buttonColors(containerColor = ${kColor(accent)})) { Text(${q(str(s, 'cta', 'Continue'))}) }
    }
}`,
  };
};

/* ---------------- mentions input ---------------- */
const mentionsInput: Gen = (s) => {
  const accent = accentOf(s, '#4a154b');
  const people = pipes(s, 'people').map((p) => p.split('/').map((x) => x.trim()));
  const ps = people.length ? people : [['Maya Chen', 'maya', 'Design']];
  const query = str(s, 'query', 'ma');
  const before = str(s, 'before', '');
  const json = JSON.stringify(ps.map(([name = '', handle = '', meta = '']) => ({ name, handle, meta })), null, 2);
  return {
    react: `import { useState } from 'react';

const PEOPLE = ${json};

export function MentionsInput() {
  const [text, setText] = useState(${q(`${before} @${query}`.trim())});
  const [active, setActive] = useState(0);
  const match = /@(\\w*)$/.exec(text);
  const q = match?.[1]?.toLowerCase() ?? '';
  const options = match ? PEOPLE.filter((p) => p.name.toLowerCase().includes(q) || p.handle.startsWith(q)) : [];
  const insert = (handle: string) => setText(text.replace(/@\\w*$/, \`@\${handle} \`));

  return (
    <div className="relative w-[420px]">
      {options.length > 0 && (
        <ul id="mention-list" role="listbox" aria-label="People" className="absolute bottom-full mb-2 w-full rounded-xl bg-white p-1.5 shadow-xl ring-1 ring-black/5">
          {options.map((p, i) => (
            <li key={p.handle} id={\`opt-\${p.handle}\`} role="option" aria-selected={i === active}
              onMouseDown={(e) => { e.preventDefault(); insert(p.handle); }}
              className="flex h-10 items-center gap-2.5 rounded-lg px-2.5 text-sm aria-selected:bg-[${accent}] aria-selected:text-white">
              <span className="font-semibold">{p.name}</span>
              <span className="truncate opacity-70">{p.meta}</span>
            </li>
          ))}
        </ul>
      )}
      <textarea
        role="combobox"
        aria-expanded={options.length > 0}
        aria-controls="mention-list"
        aria-activedescendant={options.length ? \`opt-\${options[active].handle}\` : ''}
        aria-label="Message"
        value={text}
        onChange={(e) => { setText(e.target.value); setActive(0); }}
        onKeyDown={(e) => {
          if (!options.length) return;
          if (e.key === 'ArrowDown') { e.preventDefault(); setActive((active + 1) % options.length); }
          if (e.key === 'ArrowUp') { e.preventDefault(); setActive((active - 1 + options.length) % options.length); }
          if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); insert(options[active].handle); }
        }}
        className="min-h-20 w-full rounded-xl border border-[#d0d5dd] p-3 text-[15px] focus:outline-none focus:ring-4 focus:ring-[${accent}]/15"
      />
    </div>
  );
}`,
    swiftui: `struct Person: Identifiable { let id: String; let name: String; let meta: String }

struct MentionsComposer: View {
    let people = [${ps.map(([n = '', h = '', m = '']) => `Person(id: ${q(h || n)}, name: ${q(n)}, meta: ${q(m)})`).join(', ')}]
    @State private var text = ${q(`${before} @${query}`.trim())}

    private var query: String? {
        guard let at = text.lastIndex(of: "@") else { return nil }
        let q = text[text.index(after: at)...]
        return q.contains(" ") ? nil : String(q)
    }
    private var matches: [Person] {
        guard let q = query else { return [] }
        return people.filter { q.isEmpty || $0.name.localizedCaseInsensitiveContains(q) }
    }

    var body: some View {
        VStack(spacing: 8) {
            if !matches.isEmpty {
                VStack(spacing: 0) {
                    ForEach(matches) { p in
                        Button { insert(p) } label: {
                            LabeledContent { Text(p.meta) } label: { Text(p.name) }
                                .padding(.horizontal, 14).frame(minHeight: 52)
                        }
                    }
                }
                .glassEffect(in: .rect(cornerRadius: 22))
            }
            TextField("Message", text: $text, axis: .vertical)
                .padding(.horizontal, 16).frame(minHeight: 48)
                .glassEffect(in: .capsule)
        }
        .tint(${swiftColor(accent)})
    }

    private func insert(_ p: Person) {
        if let at = text.lastIndex(of: "@") { text = String(text[..<at]) + "@\\(p.id) " }
    }
}`,
    compose: `data class Person(val name: String, val handle: String, val meta: String)

@Composable
fun MentionsComposer() {
    val people = listOf(${ps.map(([n = '', h = '', m = '']) => `Person(${q(n)}, ${q(h)}, ${q(m)})`).join(', ')})
    var text by remember { mutableStateOf(${q(`${before} @${query}`.trim())}) }
    val query = Regex("@(\\\\w*)$").find(text)?.groupValues?.get(1)
    val matches = query?.let { q -> people.filter { it.name.contains(q, ignoreCase = true) } }.orEmpty()

    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        if (matches.isNotEmpty()) {
            Surface(shape = RoundedCornerShape(16.dp), tonalElevation = 3.dp, shadowElevation = 2.dp) {
                Column(Modifier.padding(vertical = 8.dp)) {
                    matches.forEach { p ->
                        ListItem(
                            headlineContent = { Text(p.name) },
                            supportingContent = { Text(p.meta) },
                            modifier = Modifier.clickable { text = text.replace(Regex("@\\\\w*$"), "@\${p.handle} ") },
                        )
                    }
                }
            }
        }
        TextField(
            value = text,
            onValueChange = { text = it },
            placeholder = { Text("Message") },
            shape = RoundedCornerShape(28.dp),
            colors = TextFieldDefaults.colors(focusedIndicatorColor = Color.Transparent, unfocusedIndicatorColor = Color.Transparent, cursorColor = ${kColor(accent)}),
            modifier = Modifier.fillMaxWidth(),
        )
    }
}`,
  };
};

/* ---------------- rich text ---------------- */
const richText: Gen = (s) => {
  const accent = accentOf(s, '#2e90fa');
  const heading = str(s, 'heading', 'Untitled');
  const para = str(s, 'paragraph', '');
  const bullets = pipes(s, 'bullets');
  const html = `<h2>${heading}</h2><p>${para}</p>${bullets.length ? `<ul>${bullets.map((b) => `<li>${b}</li>`).join('')}</ul>` : ''}`;
  return {
    react: `// Tiptap (ProseMirror) editor with a grouped, accessible toolbar.
import { EditorContent, useEditor, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';

const MARKS: { label: string; run: (e: Editor) => void; active: (e: Editor) => boolean }[] = [
  { label: 'Heading 1', run: (e) => e.chain().focus().toggleHeading({ level: 1 }).run(), active: (e) => e.isActive('heading', { level: 1 }) },
  { label: 'Bold', run: (e) => e.chain().focus().toggleBold().run(), active: (e) => e.isActive('bold') },
  { label: 'Italic', run: (e) => e.chain().focus().toggleItalic().run(), active: (e) => e.isActive('italic') },
  { label: 'Bullet list', run: (e) => e.chain().focus().toggleBulletList().run(), active: (e) => e.isActive('bulletList') },
  { label: 'Numbered list', run: (e) => e.chain().focus().toggleOrderedList().run(), active: (e) => e.isActive('orderedList') },
];

export function RichTextEditor() {
  const editor = useEditor({
    extensions: [StarterKit, Link.configure({ openOnClick: false })],
    content: ${q(html)},
    editorProps: { attributes: { class: 'prose prose-sm max-w-none px-5 py-4 focus:outline-none', 'aria-label': 'Document' } },
  });
  if (!editor) return null;
  return (
    <div className="overflow-hidden rounded-xl bg-white ring-1 ring-[#eaecf0]">
      <div role="toolbar" aria-label="Formatting" className="flex gap-0.5 border-b border-[#eaecf0] bg-[#fcfcfd] px-2 py-1.5">
        {MARKS.map((m) => (
          <button key={m.label} type="button" aria-label={m.label} aria-pressed={m.active(editor)} onClick={() => m.run(editor)}
            className="h-7 min-w-7 rounded-md px-1.5 text-[13px] font-semibold text-[#475467] aria-pressed:bg-[${accent}]/10 aria-pressed:text-[${accent}]">
            {m.label.split(' ').map((w) => w[0]).join('')}
          </button>
        ))}
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}`,
    swiftui: `// iOS 26: TextEditor binds to AttributedString, so the system format panel (Aa) and B/I/U menu work out of the box.
struct NoteEditor: View {
    @State private var text: AttributedString = {
        var title = AttributedString(${q(heading + '\n')})
        title.font = .title2.bold()
        var body = AttributedString(${q([para, ...bullets.map((b) => `• ${b}`)].join('\n'))})
        body.font = .body
        return title + body
    }()
    @State private var selection = AttributedTextSelection()

    var body: some View {
        TextEditor(text: $text, selection: $selection)
            .padding(.horizontal)
            .toolbar {
                ToolbarItemGroup(placement: .keyboard) {
                    Button("Bold", systemImage: "bold") {
                        text.transformAttributes(in: &selection) { $0.font = ($0.font ?? .body).bold() }
                    }
                    Button("Checklist", systemImage: "checklist") {}
                    Spacer()
                    Button("Writing Tools", systemImage: "sparkles") {}
                }
            }
            .tint(${swiftColor(accent)})
    }
}`,
    compose: `// compose-rich-editor (com.mohamedrejeb.richeditor) on top of Material 3.
@Composable
fun RichTextScreen() {
    val state = rememberRichTextState()
    LaunchedEffect(Unit) { state.setHtml(${q(html)}) }
    Column {
        OutlinedRichTextEditor(state = state, modifier = Modifier.fillMaxWidth().weight(1f))
        HorizontalFloatingToolbar(expanded = true) {
            val bold = state.currentSpanStyle.fontWeight == FontWeight.Bold
            IconToggleButton(checked = bold, onCheckedChange = { state.toggleSpanStyle(SpanStyle(fontWeight = FontWeight.Bold)) }) {
                Icon(Icons.Filled.FormatBold, contentDescription = "Bold")
            }
            IconToggleButton(checked = state.currentSpanStyle.fontStyle == FontStyle.Italic, onCheckedChange = { state.toggleSpanStyle(SpanStyle(fontStyle = FontStyle.Italic)) }) {
                Icon(Icons.Filled.FormatItalic, contentDescription = "Italic")
            }
            IconToggleButton(checked = state.isUnorderedList, onCheckedChange = { state.toggleUnorderedList() }) {
                Icon(Icons.AutoMirrored.Filled.FormatListBulleted, contentDescription = "Bulleted list")
            }
            FilledIconButton(onClick = {}, colors = IconButtonDefaults.filledIconButtonColors(containerColor = ${kColor(accent)})) {
                Icon(Icons.Filled.AutoAwesome, contentDescription = "Help me write")
            }
        }
    }
}`,
  };
};

/* ---------------- tag input ---------------- */
const tagInput: Gen = (s) => {
  const accent = accentOf(s);
  const tags = or(pipes(s, 'tags'), ['Design']);
  const sugg = pipes(s, 'suggestions').map((x) => x.split('/')[0].trim());
  const max = num(s, 'max', 0) || 10;
  const label = str(s, 'label', str(s, 'title', 'Tags')).replace(/:$/, '');
  return {
    react: `import { useState } from 'react';

const SUGGESTIONS = ${JSON.stringify(sugg)};
const MAX = ${max};

export function TagInput() {
  const [tags, setTags] = useState<string[]>(${JSON.stringify(tags)});
  const [text, setText] = useState('');
  const full = tags.length >= MAX;
  const add = (t: string) => { const v = t.trim(); if (v && !full && !tags.includes(v)) setTags([...tags, v]); setText(''); };
  const matches = text ? SUGGESTIONS.filter((s) => s.toLowerCase().includes(text.toLowerCase())) : [];

  return (
    <div className="flex w-[400px] flex-col gap-2">
      <label htmlFor="tag-input" className="text-sm font-medium text-[#344054]">${label}</label>
      <div className="flex min-h-[42px] flex-wrap items-center gap-1.5 rounded-lg border border-[#d0d5dd] px-2 py-1.5 focus-within:border-[${accent}] focus-within:ring-4 focus-within:ring-[${accent}]/15">
        <ul className="contents" aria-label="Selected ${label.toLowerCase()}">
          {tags.map((t) => (
            <li key={t} className="inline-flex h-[26px] items-center gap-1.5 rounded-md bg-[#f2f4f7] pl-2 pr-1 text-[13px] font-medium text-[#344054]">
              {t}
              <button type="button" aria-label={\`Remove \${t}\`} onClick={() => setTags(tags.filter((x) => x !== t))} className="text-[#98a2b3]">×</button>
            </li>
          ))}
        </ul>
        <input id="tag-input" value={text} disabled={full} onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(matches[0] ?? text); }
            if (e.key === 'Backspace' && !text) setTags(tags.slice(0, -1));
          }}
          aria-describedby="tag-help" className="min-w-24 flex-1 text-sm outline-none disabled:bg-transparent" />
      </div>
      {matches.length > 0 && (
        <ul role="listbox" className="rounded-lg bg-white p-1 shadow-lg ring-1 ring-black/5">
          {matches.map((m) => <li key={m} role="option" aria-selected={false} onMouseDown={() => add(m)} className="rounded-md px-2.5 py-1.5 text-sm hover:bg-[#f2f4f7]">{m}</li>)}
        </ul>
      )}
      <p id="tag-help" aria-live="polite" className={\`text-xs \${full ? 'text-[#d92d20]' : 'text-[#667085]'}\`}>{full ? \`You can add up to \${MAX}\` : \`\${tags.length}/\${MAX}\`}</p>
    </div>
  );
}`,
    swiftui: `struct TagInput: View {
    @State private var tags = ${swiftArr(tags)}
    @State private var text = ""
    let suggestions = ${swiftArr(sugg)}
    let maxTags = ${max}

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text(${q(label)}).font(.headline)
            ScrollView(.horizontal, showsIndicators: false) {
                HStack {
                    ForEach(tags, id: \\.self) { tag in
                        Button { tags.removeAll { $0 == tag } } label: {
                            Label(tag, systemImage: "xmark.circle.fill").labelStyle(.titleAndIcon)
                        }
                        .buttonStyle(.glass)
                        .accessibilityLabel("Remove \\(tag)")
                    }
                }
            }
            TextField("Add ${label.toLowerCase()}", text: $text)
                .textInputSuggestions {
                    ForEach(suggestions.filter { text.isEmpty || $0.localizedCaseInsensitiveContains(text) }, id: \\.self) {
                        Text($0).textInputCompletion($0)
                    }
                }
                .onSubmit { if tags.count < maxTags, !text.isEmpty { tags.append(text); text = "" } }
                .disabled(tags.count >= maxTags)
            if tags.count >= maxTags { Text("You can add up to \\(maxTags).").font(.footnote).foregroundStyle(.red) }
        }
        .tint(${swiftColor(accent)})
    }
}`,
    compose: `@OptIn(ExperimentalLayoutApi::class)
@Composable
fun TagInput() {
    val tags = remember { mutableStateListOf(${tags.map(q).join(', ')}) }
    var text by remember { mutableStateOf("") }
    val max = ${max}
    val full = tags.size >= max
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            tags.forEach { tag ->
                InputChip(
                    selected = false,
                    onClick = { tags.remove(tag) },
                    label = { Text(tag) },
                    trailingIcon = { Icon(Icons.Filled.Close, contentDescription = "Remove $tag", Modifier.size(InputChipDefaults.IconSize)) },
                )
            }
        }
        OutlinedTextField(
            value = text,
            onValueChange = { text = it },
            label = { Text(${q(label)}) },
            enabled = !full,
            isError = full,
            supportingText = { Text(if (full) "You can add up to $max" else "\${tags.size}/$max") },
            keyboardOptions = KeyboardOptions(imeAction = ImeAction.Done),
            keyboardActions = KeyboardActions(onDone = { if (text.isNotBlank()) { tags.add(text.trim()); text = "" } }),
            colors = OutlinedTextFieldDefaults.colors(focusedBorderColor = ${kColor(accent)}),
            modifier = Modifier.fillMaxWidth(),
        )
        val matches = ${kList(sugg)}.filter { text.isNotEmpty() && it.contains(text, ignoreCase = true) }
        matches.forEach { s -> SuggestionChip(onClick = { tags.add(s); text = "" }, label = { Text(s) }) }
    }
}`,
  };
};

/* ---------------- card input ---------------- */
const cardInput: Gen = (s) => {
  const accent = accentOf(s, '#635bff');
  const amount = str(s, 'amount', '$0.00');
  return {
    react: `import { useState } from 'react';

const BRANDS: [RegExp, string][] = [[/^4/, 'Visa'], [/^(5[1-5]|2[2-7])/, 'Mastercard'], [/^3[47]/, 'Amex']];
const brandOf = (n: string) => BRANDS.find(([re]) => re.test(n))?.[1] ?? '';
const groupDigits = (v: string) => v.replace(/\\D/g, '').slice(0, 19).replace(/(\\d{4})(?=\\d)/g, '$1 ');
const formatExpiry = (v: string) => v.replace(/\\D/g, '').slice(0, 4).replace(/^(\\d{2})(\\d)/, '$1 / $2');

export function CardInput() {
  const [number, setNumber] = useState(${q(str(s, 'number', ''))});
  const [expiry, setExpiry] = useState(${q(str(s, 'expiry', ''))});
  const brand = brandOf(number.replace(/\\s/g, ''));
  const field = 'h-11 w-full px-3 text-[15px] text-[#30313d] placeholder:text-[#87909f] focus:outline-none';
  return (
    <form className="flex w-[400px] flex-col gap-3.5" onSubmit={(e) => e.preventDefault()}>
      <fieldset className="rounded-lg shadow-[0_0_0_1px_#e0e0e6] focus-within:shadow-[0_0_0_1px_${accent},0_0_0_4px_${accent}2e]">
        <legend className="mb-1.5 text-sm font-medium text-[#30313d]">Card information</legend>
        <div className="flex items-center border-b border-[#e0e0e6] pr-3">
          <input aria-label="Card number" inputMode="numeric" autoComplete="cc-number" placeholder="1234 1234 1234 1234"
            value={number} onChange={(e) => setNumber(groupDigits(e.target.value))} className={field} />
          <span aria-live="polite" className="text-xs font-bold uppercase text-[#475467]">{brand}</span>
        </div>
        <div className="grid grid-cols-2">
          <input aria-label="Expiration date" inputMode="numeric" autoComplete="cc-exp" placeholder="MM / YY"
            value={expiry} onChange={(e) => setExpiry(formatExpiry(e.target.value))} className={\`\${field} border-r border-[#e0e0e6]\`} />
          <input aria-label="Security code" inputMode="numeric" autoComplete="cc-csc" placeholder="CVC" maxLength={4} className={field} />
        </div>
      </fieldset>
      <input aria-label="ZIP code" autoComplete="postal-code" placeholder="ZIP" defaultValue=${q(str(s, 'postal', ''))} className={\`\${field} rounded-lg shadow-[0_0_0_1px_#e0e0e6]\`} />
      <button className="h-[46px] rounded-lg bg-[${accent}] font-semibold text-white">Pay ${amount}</button>
    </form>
  );
}
// In production, mount Stripe's PaymentElement / CardElement so raw card data never touches your servers.`,
    swiftui: `import PassKit

struct CardForm: View {
    @State private var number = ${q(str(s, 'number', ''))}
    @State private var expiry = ${q(str(s, 'expiry', ''))}
    @State private var cvc = ""
    @State private var postcode = ${q(str(s, 'postal', ''))}

    private var brand: String {
        let n = number.filter(\\.isNumber)
        if n.hasPrefix("4") { return "Visa" }
        if let p = Int(n.prefix(2)), (51...55).contains(p) { return "Mastercard" }
        if n.hasPrefix("34") || n.hasPrefix("37") { return "Amex" }
        return ""
    }

    var body: some View {
        Form {
            Section {
                PayWithApplePayButton(.buy) { /* present PKPaymentAuthorizationController */ }
                    .frame(height: 50)
                    .listRowInsets(EdgeInsets())
            }
            Section("Card") {
                HStack {
                    TextField("Card number", text: $number).keyboardType(.numberPad).textContentType(.creditCardNumber)
                    if !brand.isEmpty { Text(brand).font(.caption.bold()).foregroundStyle(.secondary) }
                }
                HStack {
                    TextField("MM/YY", text: $expiry).keyboardType(.numberPad).textContentType(.creditCardExpiration)
                    Divider()
                    TextField("CVC", text: $cvc).keyboardType(.numberPad).textContentType(.creditCardSecurityCode)
                }
                TextField("Postcode", text: $postcode).textContentType(.postalCode)
            }
            Section {
                Button("Pay ${amount}") {}.frame(maxWidth: .infinity).bold()
            }
        }
        .tint(${swiftColor(accent)})
    }
}`,
    compose: `@Composable
fun CardForm() {
    var number by rememberSaveable { mutableStateOf(${q(str(s, 'number', '').replace(/\s/g, ''))}) }
    var expiry by rememberSaveable { mutableStateOf(${q(str(s, 'expiry', '').replace(/\D/g, ''))}) }
    var cvc by rememberSaveable { mutableStateOf("") }
    val brand = when {
        number.startsWith("4") -> "Visa"
        number.take(2).toIntOrNull() in 51..55 -> "Mastercard"
        number.startsWith("34") || number.startsWith("37") -> "Amex"
        else -> ""
    }
    val numberError = number.isNotEmpty() && number.length < 15
    Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
        OutlinedTextField(
            value = number,
            onValueChange = { number = it.filter(Char::isDigit).take(19) },
            label = { Text("Card number") },
            leadingIcon = { Icon(Icons.Outlined.CreditCard, contentDescription = null) },
            trailingIcon = { if (brand.isNotEmpty()) Text(brand, style = MaterialTheme.typography.labelSmall) },
            isError = numberError,
            supportingText = { if (numberError) Text("Card number is incomplete") },
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
            modifier = Modifier.fillMaxWidth().semantics { contentType = ContentType.CreditCardNumber },
        )
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            OutlinedTextField(expiry, { expiry = it.filter(Char::isDigit).take(4) }, label = { Text("MM/YY") },
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number), modifier = Modifier.weight(1f))
            OutlinedTextField(cvc, { cvc = it.filter(Char::isDigit).take(4) }, label = { Text("CVC") },
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.NumberPassword), modifier = Modifier.weight(1f))
        }
        Button(onClick = {}, enabled = !numberError && number.isNotEmpty(), colors = ButtonDefaults.buttonColors(containerColor = ${kColor(accent)}), modifier = Modifier.fillMaxWidth()) {
            Text("Pay ${amount}")
        }
    }
}`,
  };
};

/* ---------------- keypad ---------------- */
const keypad: Gen = (s) => {
  const k = kind(s, 'pos');
  const accent = accentOf(s, '#12b76a');
  const len = num(s, 'length', 6);
  const amountMode = k === 'pos' || k === 'glass' || k === 'm3-amount';
  const title = str(s, 'title', amountMode ? 'Amount' : 'Enter Passcode');
  return {
    react: `import { useState } from 'react';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '${amountMode ? '.' : ''}', '0', 'del'];

export function Keypad({ onComplete }: { onComplete: (value: string) => void }) {
  const [value, setValue] = useState('');
  const press = (key: string) => {
    if (key === 'del') return setValue((v) => v.slice(0, -1));
    const next = value + key;
    setValue(next);${amountMode ? '' : `\n    if (next.length === ${len}) onComplete(next);`}
  };
  return (
    <div className="flex w-[340px] flex-col gap-4">
      <h2 className="text-center text-lg font-semibold">${title}</h2>
      ${
        amountMode
          ? `<output aria-live="polite" className="text-center text-5xl font-bold tabular-nums">{value || '0'}</output>`
          : `<div role="img" aria-label={\`\${value.length} of ${len} digits entered\`} className="flex justify-center gap-3">
        {Array.from({ length: ${len} }, (_, i) => (
          <span key={i} className={\`size-3 rounded-full border-[1.5px] border-current \${i < value.length ? 'bg-current' : ''}\`} />
        ))}
      </div>`
      }
      <div className="grid grid-cols-3 gap-2">
        {KEYS.map((key, i) =>
          key ? (
            <button key={i} type="button" onClick={() => press(key)} aria-label={key === 'del' ? 'Delete' : key}
              className="h-14 rounded-xl bg-[#f9fafb] text-2xl font-medium active:bg-[#f2f4f7] focus-visible:outline-2 focus-visible:outline-[${accent}]">
              {key === 'del' ? '⌫' : key}
            </button>
          ) : <span key={i} />,
        )}
      </div>${amountMode ? `\n      <button onClick={() => onComplete(value)} className="h-[52px] rounded-xl bg-[${accent}] text-[17px] font-semibold text-white">${str(s, 'cta', 'Continue')}</button>` : ''}
    </div>
  );
}`,
    swiftui: `struct PasscodeKeypad: View {
    @State private var entry = ""
    let length = ${len}
    private let rows = [["1", "2", "3"], ["4", "5", "6"], ["7", "8", "9"], ["", "0", "⌫"]]

    var body: some View {
        VStack(spacing: 28) {
            Text(${q(title)}).font(.title3)
            ${
              amountMode
                ? `Text(entry.isEmpty ? "0" : entry).font(.system(size: 48, weight: .bold)).monospacedDigit()`
                : `HStack(spacing: 22) {
                ForEach(0..<length, id: \\.self) { i in
                    Circle().strokeBorder(lineWidth: 1.5)
                        .background(Circle().fill(i < entry.count ? Color.primary : .clear))
                        .frame(width: 13, height: 13)
                }
            }
            .accessibilityLabel("\\(entry.count) of \\(length) digits entered")`
            }
            Grid(horizontalSpacing: 26, verticalSpacing: 16) {
                ForEach(rows, id: \\.self) { row in
                    GridRow {
                        ForEach(row, id: \\.self) { key in
                            if key.isEmpty { Color.clear.frame(width: 78, height: 78) } else {
                                Button { tap(key) } label: {
                                    Text(key).font(.system(size: 34)).frame(width: 78, height: 78)
                                }
                                .buttonStyle(.glass)
                                .buttonBorderShape(.circle)
                                .accessibilityLabel(key == "⌫" ? "Delete" : key)
                            }
                        }
                    }
                }
            }
        }
        .tint(${swiftColor(accent)})
        .sensoryFeedback(.impact(weight: .light), trigger: entry)
    }

    private func tap(_ key: String) {
        if key == "⌫" { if !entry.isEmpty { entry.removeLast() } }
        else if ${amountMode ? 'entry.count < 9' : 'entry.count < length'} { entry += key }
    }
}`,
    compose: `@Composable
fun PinKeypad(onComplete: (String) -> Unit) {
    var entry by rememberSaveable { mutableStateOf("") }
    val keys = listOf("1", "2", "3", "4", "5", "6", "7", "8", "9", "${amountMode ? '.' : ''}", "0", "del")
    val haptics = LocalHapticFeedback.current
    Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(24.dp)) {
        Text(${q(title)}, style = MaterialTheme.typography.headlineSmall)
        ${
          amountMode
            ? `Text(entry.ifEmpty { "0" }, style = MaterialTheme.typography.displayMedium)`
            : `Row(horizontalArrangement = Arrangement.spacedBy(14.dp), modifier = Modifier.semantics { contentDescription = "\${entry.length} of ${len} digits" }) {
            repeat(${len}) { i -> Box(Modifier.size(14.dp).clip(CircleShape).background(if (i < entry.length) ${kColor(accent)} else MaterialTheme.colorScheme.outlineVariant)) }
        }`
        }
        LazyVerticalGrid(columns = GridCells.Fixed(3), horizontalArrangement = Arrangement.spacedBy(12.dp), verticalArrangement = Arrangement.spacedBy(12.dp), modifier = Modifier.width(280.dp)) {
            items(keys) { key ->
                if (key.isEmpty()) Spacer(Modifier.size(72.dp)) else {
                    val interaction = remember { MutableInteractionSource() }
                    val pressed by interaction.collectIsPressedAsState()
                    val corner by animateDpAsState(if (pressed) 20.dp else 36.dp, label = "morph")
                    Surface(
                        onClick = {
                            haptics.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                            entry = if (key == "del") entry.dropLast(1) else entry + key
                            ${amountMode ? '' : `if (entry.length == ${len}) onComplete(entry)`}
                        },
                        shape = RoundedCornerShape(corner),
                        color = if (pressed) ${kColor(accent)} else MaterialTheme.colorScheme.surfaceContainerHigh,
                        interactionSource = interaction,
                        modifier = Modifier.size(72.dp),
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            if (key == "del") Icon(Icons.AutoMirrored.Filled.Backspace, "Delete") else Text(key, style = MaterialTheme.typography.headlineMedium)
                        }
                    }
                }
            }
        }
    }
}`,
  };
};

/* ---------------- emoji picker ---------------- */
const emojiPicker: Gen = (s) => {
  const accent = accentOf(s, '#7a5af8');
  const grid = str(s, 'emojis', str(s, 'quick', '👍 ❤️ 😂 🎉 👀 🙏')).split(/\s+/).filter(Boolean);
  const quick = str(s, 'quick', '👍 ❤️ 😂 🎉 👀 🙏').split(/\s+/).filter(Boolean);
  const recent = str(s, 'recent', quick.join(' ')).split(/\s+/).filter(Boolean);
  return {
    react: `import { useState } from 'react';

const RECENT = ${JSON.stringify(recent)};
const EMOJI = ${JSON.stringify(grid)};
const TONES = ['', '\\u{1F3FB}', '\\u{1F3FC}', '\\u{1F3FD}', '\\u{1F3FE}', '\\u{1F3FF}'];

export function EmojiPicker({ onPick }: { onPick: (emoji: string) => void }) {
  const [query, setQuery] = useState('');
  const [tone, setTone] = useState(0);
  const cell = (e: string) => (
    <button key={e} type="button" aria-label={e} onClick={() => onPick(e)}
      className="grid h-[34px] place-items-center rounded-lg text-[22px] hover:bg-[${accent}]/10 focus-visible:outline-2 focus-visible:outline-[${accent}]">
      {e}
    </button>
  );
  return (
    <div role="dialog" aria-label="Emoji picker" className="flex w-[360px] flex-col overflow-hidden rounded-xl bg-white shadow-xl ring-1 ring-[#eaecf0]">
      <div className="flex gap-2 p-2.5">
        <input type="search" aria-label="Search emoji" placeholder="Search all emoji" value={query} onChange={(e) => setQuery(e.target.value)}
          className="h-[34px] flex-1 rounded-lg bg-[#f2f4f7] px-2.5 text-sm outline-none focus:ring-2 focus:ring-[${accent}]" />
        <button type="button" aria-label="Skin tone" onClick={() => setTone((tone + 1) % TONES.length)} className="size-[34px] rounded-lg bg-[#f2f4f7] text-xl">
          {'✋' + TONES[tone]}
        </button>
      </div>
      <section aria-label="Frequently used" className="px-2.5">
        <h3 className="px-1 text-xs font-semibold text-[#667085]">Frequently used</h3>
        <div className="grid grid-cols-9">{RECENT.map(cell)}</div>
      </section>
      <section aria-label="All emoji" className="max-h-56 overflow-y-auto px-2.5 pb-2.5">
        <div className="grid grid-cols-9">{EMOJI.map(cell)}</div>
      </section>
    </div>
  );
}`,
    swiftui: `// Emoji on iOS come from the system keyboard. For quick reactions, show a glass capsule bar.
struct ReactionBar: View {
    let reactions = ${swiftArr(quick)}
    @Binding var picked: String?
    @State private var showKeyboard = false

    var body: some View {
        HStack(spacing: 4) {
            ForEach(reactions, id: \\.self) { emoji in
                Button { picked = emoji } label: {
                    Text(emoji).font(.system(size: 24)).frame(width: 40, height: 40)
                        .background(picked == emoji ? ${swiftColor(accent)} : .clear, in: .circle)
                }
                .accessibilityLabel(emoji)
            }
            Button { showKeyboard = true } label: { Image(systemName: "face.smiling").frame(width: 40, height: 40) }
                .accessibilityLabel("More reactions")
        }
        .padding(6)
        .glassEffect(in: .capsule)
        .sheet(isPresented: $showKeyboard) {
            // A TextField with .keyboardType(.emoji) isn't public; use a focused field and let people switch to the emoji keyboard.
            EmojiEntrySheet(picked: $picked)
        }
    }
}

struct EmojiEntrySheet: View {
    @Binding var picked: String?
    @State private var text = ""
    @FocusState private var focused: Bool
    var body: some View {
        TextField("Search Emoji", text: $text)
            .focused($focused)
            .onAppear { focused = true }
            .onChange(of: text) { _, new in if let c = new.last { picked = String(c) } }
            .padding()
            .presentationDetents([.height(320)])
    }
}`,
    compose: `// androidx.emoji2:emoji2-emojipicker provides the full picker; reactions use a custom bar.
@Composable
fun EmojiSheet(onPick: (String) -> Unit) {
    val quick = ${kList(quick)}
    var selected by remember { mutableStateOf<String?>(null) }
    Column(verticalArrangement = Arrangement.spacedBy(12.dp), modifier = Modifier.padding(16.dp)) {
        Surface(shape = CircleShape, color = MaterialTheme.colorScheme.surfaceContainerHighest, shadowElevation = 2.dp) {
            Row(Modifier.padding(6.dp)) {
                quick.forEach { e ->
                    val shape by animateDpAsState(if (selected == e) 14.dp else 21.dp, label = "shape")
                    Box(
                        Modifier.size(42.dp).clip(RoundedCornerShape(shape))
                            .background(if (selected == e) ${kColor(accent)}.copy(alpha = 0.2f) else Color.Transparent)
                            .clickable(onClickLabel = "React with $e") { selected = e; onPick(e) },
                        contentAlignment = Alignment.Center,
                    ) { Text(e, fontSize = 24.sp) }
                }
            }
        }
        AndroidView(
            factory = { ctx -> EmojiPickerView(ctx).apply { setOnEmojiPickedListener { onPick(it.emoji) } } },
            modifier = Modifier.fillMaxWidth().height(320.dp),
        )
    }
}`,
  };
};

export const CODEGEN_B04: Record<string, Gen> = {
  'toggle-group': toggleGroup,
  'inline-edit': inlineEdit,
  fieldset,
  'validation-summary': validationSummary,
  'mentions-input': mentionsInput,
  'rich-text': richText,
  'tag-input': tagInput,
  'card-input': cardInput,
  keypad,
  'emoji-picker': emojiPicker,
};
