import type { ComponentSpec } from '../types';
import { bool, list, num, str } from './util';

export type CodeLang = 'react' | 'swiftui' | 'compose';

/** #3b5bdb -> Color(red: 0.231, green: 0.357, blue: 0.859) */
function swiftColor(hex: string): string {
  const h = hex.replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(h)) return '.clear';
  const [r, g, b] = [0, 2, 4].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(3));
  return `Color(red: ${r}, green: ${g}, blue: ${b})`;
}
/** #3b5bdb -> Color(0xFF3B5BDB) */
function kColor(hex: string): string {
  const h = hex.replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(h)) return 'Color.Transparent';
  return `Color(0xFF${h.toUpperCase()})`;
}
const q = (s: string) => JSON.stringify(s);
const swiftWeight = (w: number) => (w >= 700 ? '.bold' : w >= 600 ? '.semibold' : w >= 500 ? '.medium' : '.regular');
const kWeight = (w: number) => (w >= 700 ? 'FontWeight.Bold' : w >= 600 ? 'FontWeight.SemiBold' : w >= 500 ? 'FontWeight.Medium' : 'FontWeight.Normal');

type Gen = (s: ComponentSpec) => Record<CodeLang, string>;

/* ---- core controls (render keys: button, input, dropdown, toggle, checkbox) ---- */
const hexOr = (c: string, f: string) => (/^#[0-9a-f]{6}$/i.test(c) ? c : f);

const button: Gen = (s) => {
  const label = str(s, 'label', 'Create account');
  const h = num(s, 'height', 40), px = num(s, 'padX', 16), r = num(s, 'radius', 8), fs = num(s, 'fontSize', 14), fw = num(s, 'fontWeight', 600);
  const bg = str(s, 'bg', '#1c1c1a'), fg = str(s, 'fg', '#ffffff');
  const full = bool(s, 'full') || num(s, 'width') > 0;
  const icon = str(s, 'icon'), right = str(s, 'iconPosition') === 'right', kbd = str(s, 'shortcut');
  const sec = str(s, 'secondaryLabel'), sStyle = str(s, 'secondaryStyle', 'outline'), sFg = str(s, 'secondaryFg', '#0f1115');
  const glass = str(s, 'style') === 'glass';
  const lift = str(s, 'shadow') === 'lift';
  const pill = r * 2 >= h;
  const ic = icon && icon !== 'Google' && icon !== 'Apple' ? `<${icon} className="size-[${num(s, 'iconSize', fs + 2)}px]" />` : icon ? `<${icon}Logo className="size-5" />` : '';
  const secReact = sec
    ? `\n<button className="inline-flex ${bool(s, 'stacked') ? 'w-full ' : ''}h-[${h}px] items-center justify-center gap-2 px-[${px}px] rounded-[${r}px] text-[${fs}px] font-medium ${
        sStyle === 'raised' ? 'bg-white shadow-[0_0_0_1px_rgba(16,24,40,.09),0_1px_2px_rgba(16,24,40,.06)] hover:bg-gray-50' : sStyle === 'plain' ? 'bg-transparent' : `border border-[${str(s, 'secondaryBorder', '#d0d5dd')}]`
      }" style={{ color: '${sFg}' }}>${str(s, 'secondaryIcon') ? `\n  <${str(s, 'secondaryIcon')}${['Google', 'Apple'].includes(str(s, 'secondaryIcon')) ? 'Logo' : ''} className="size-4" />` : ''}
  ${sec}
</button>`
    : '';
  const react = `<button
  className="inline-flex items-center justify-center gap-[${num(s, 'iconGap', 8)}px] ${full ? 'w-full ' : ''}h-[${h}px] px-[${px}px] rounded-[${r}px] text-[${fs}px] font-[${fw}] tracking-[-0.006em]${num(s, 'borderWidth') ? ` border border-[${str(s, 'border')}]` : ''}${lift ? ' shadow-[inset_0_1px_0_rgba(255,255,255,.18),0_0_0_1px_rgba(16,24,40,.18),0_1px_2px_rgba(16,24,40,.18)]' : ''}${glass ? ' backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,.55)]' : ''} focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-black/10 disabled:opacity-50"
  style={{ background: '${bg}', color: '${fg}' }}
>${ic && !right ? `\n  ${ic}` : ''}
  ${label}${ic && right ? `\n  ${ic}` : ''}${kbd ? `\n  <kbd className="ml-1 rounded-[5px] bg-white/15 px-1.5 text-[11px] font-medium text-white/80">${kbd}</kbd>` : ''}
</button>${secReact}`;
  const swiftStyle = glass ? '.buttonStyle(.glassProminent)' : pill && str(s, 'frame') === 'sheet' ? '.buttonStyle(.glassProminent)' : '.buttonStyle(.borderedProminent)';
  const swiftui = `${sec && bool(s, 'stacked') ? 'VStack(spacing: ' + num(s, 'groupGap', 8) + ') {\n' : sec ? 'HStack(spacing: ' + num(s, 'groupGap', 8) + ') {\n' : ''}Button {
    // action
} label: {
    ${icon && icon !== 'Google' && icon !== 'Apple' ? `Label(${q(label)}, systemImage: "${icon.toLowerCase() === 'plus' ? 'plus' : 'arrow.right'}")` : `Text(${q(label)})`}
        .font(.system(size: ${fs}, weight: ${swiftWeight(fw)}))
        .frame(${full ? 'maxWidth: .infinity, ' : ''}minHeight: ${h})
}
${swiftStyle}
.tint(${swiftColor(hexOr(bg, '#007aff'))})
.buttonBorderShape(${pill ? '.capsule' : `.roundedRectangle(radius: ${r})`})${
    sec ? `\n\nButton(${q(sec)}) { }\n    ${sStyle === 'glass' ? '.buttonStyle(.glass)' : sStyle === 'plain' ? '.buttonStyle(.borderless)' : '.buttonStyle(.bordered)'}\n    .font(.system(size: ${fs}))\n}` : ''
  }`;
  const kind = str(s, 'frame') === 'fabscreen' ? 'fab' : sStyle;
  const compose =
    kind === 'fab'
      ? `ExtendedFloatingActionButton(
    onClick = { },
    icon = { Icon(Icons.Outlined.Edit, contentDescription = null) },
    text = { Text(${q(label)}) },
    shape = RoundedCornerShape(${r}.dp),
    containerColor = ${kColor(bg)},
    contentColor = ${kColor(fg)},
)`
      : `${sec ? `Row(horizontalArrangement = Arrangement.spacedBy(${num(s, 'groupGap', 8)}.dp)) {\n    ${sStyle === 'tonal' ? 'FilledTonalButton' : 'OutlinedButton'}(onClick = { }, modifier = Modifier.height(${h}.dp)) { Text(${q(sec)}) }\n    ` : ''}Button(
        onClick = { },
        modifier = Modifier${full ? '.fillMaxWidth()' : ''}.height(${h}.dp),
        shape = RoundedCornerShape(${r}.dp), // ${r * 2 >= h ? 'round' : 'square'} shape (M3 Expressive shape contrast)
        contentPadding = PaddingValues(horizontal = ${px}.dp),
        colors = ButtonDefaults.buttonColors(containerColor = ${kColor(hexOr(bg, '#6750a4'))}, contentColor = ${kColor(fg)}),
    ) {${icon ? `\n        Icon(Icons.Outlined.${icon}, contentDescription = null, modifier = Modifier.size(${num(s, 'iconSize', 18)}.dp))\n        Spacer(Modifier.width(${num(s, 'iconGap', 8)}.dp))` : ''}
        Text(${q(label)}, fontSize = ${fs}.sp, fontWeight = ${kWeight(fw)})
    }${sec ? '\n}' : ''}`;
  return { react, swiftui, compose };
};

const input: Gen = (s) => {
  const label = str(s, 'label', 'Email'), ph = str(s, 'placeholder', 'you@company.com'), value = str(s, 'value');
  const h = num(s, 'height', 40), px = num(s, 'padX', 12), r = num(s, 'radius', 8), fs = num(s, 'fontSize', 14);
  const accent = str(s, 'accent', '#3b5bdb'), style = str(s, 'style', 'outlined');
  const err = str(s, 'error'), helper = str(s, 'helper'), prefix = str(s, 'prefix'), icon = str(s, 'icon'), counter = str(s, 'counter');
  const max = counter.includes('/') ? counter.split('/')[1] : '';
  const react = `<label className="flex flex-col gap-[${num(s, 'labelGap', 6)}px]">
  <span className="text-[13px] font-medium tracking-[-0.006em] text-[#2f3540]">${label}</span>
  <div className="flex h-[${h}px] items-center gap-2 overflow-hidden rounded-[${r}px] bg-white shadow-[0_0_0_1px_rgba(16,24,40,.14),inset_0_1px_2px_rgba(16,24,40,.04)] focus-within:shadow-[0_0_0_1px_${accent},0_0_0_4px_${accent}2e]${err ? ` shadow-[0_0_0_1px_#d92d20,0_0_0_4px_#d92d2024]` : ''}">${prefix ? `\n    <span className="flex h-full items-center bg-[#f7f7f8] px-[${px}px] text-[${fs}px] text-[#5f6672] shadow-[inset_-1px_0_0_rgba(16,24,40,.09)]">${prefix}</span>` : ''}${icon ? `\n    <${icon} className="ml-[${px}px] size-4 text-[#99a0aa]" />` : ''}
    <input
      ${value ? `defaultValue=${q(value)}\n      ` : ''}placeholder=${q(ph)}${max ? `\n      maxLength={${max}}` : ''}
      aria-invalid={${err ? 'true' : 'false'}}
      className="h-full flex-1 bg-transparent ${prefix || icon ? '' : `px-[${px}px] `}pr-[${px}px] text-[${fs}px] tracking-[-0.006em] text-[#0f1115] outline-none placeholder:text-[#99a0aa]"
    />${bool(s, 'success') ? '\n    <CircleCheck className="mr-3 size-4 text-[#0f9f6e]" />' : ''}
  </div>${err || helper ? `\n  <span className="flex items-center gap-1.5 text-[12.5px] ${err ? 'text-[#d92d20]' : bool(s, 'success') ? 'text-[#0f9f6e]' : 'text-[#5f6672]'}">
    ${err ? '<CircleAlert className="size-3.5" />' : bool(s, 'success') ? '<CircleCheck className="size-3.5" />' : '<Info className="size-3.5" />'} ${err || helper}${counter ? `\n    <span className="ml-auto tabular-nums text-[#99a0aa]">${counter}</span>` : ''}
  </span>` : ''}
</label>`;
  const swiftui =
    str(s, 'frame') === 'ios-grouped'
      ? `Form {
    Section {
        LabeledContent(${q(label)}) {
            TextField(${q(ph || label)}, text: $value)
                .textContentType(.emailAddress)
                .keyboardType(.emailAddress)
        }
    } header: { Text(${q(str(s, 'header', label))}) } footer: { Text(${q(helper)}) }
}`
      : `VStack(alignment: .leading, spacing: 8) {
    ${style === 'underline' ? `Text(${q(label)}).font(.footnote).foregroundStyle(.secondary)\n    ` : ''}TextField(${q(style === 'underline' ? ph || label : label)}, text: $value)
        .font(.system(size: ${fs}))
        .textContentType(${style === 'underline' ? '.name' : '.emailAddress'})
        .padding(.horizontal, ${px})
        .frame(height: ${h})${style === 'underline' ? `\n        .overlay(alignment: .bottom) { Rectangle().fill(${swiftColor(accent)}).frame(height: 2) }` : `\n        .background(.background, in: RoundedRectangle(cornerRadius: ${r}, style: .continuous))\n        .overlay(RoundedRectangle(cornerRadius: ${r}, style: .continuous).stroke(${swiftColor(accent)}, lineWidth: 1.5))`}
    ${helper || err ? `Text(${q(err || helper)}).font(.footnote).foregroundStyle(${err ? '.red' : '.secondary'})` : ''}
}`;
  const compose = `${style === 'filled' ? 'TextField' : 'OutlinedTextField'}(
    value = value,
    onValueChange = { value = it },
    label = { Text(${q(label)}) },${icon ? `\n    leadingIcon = { Icon(Icons.Outlined.${icon}, contentDescription = null) },` : ''}
    trailingIcon = { ${err ? 'Icon(Icons.Filled.Error, contentDescription = "Error")' : 'IconButton(onClick = { value = "" }) { Icon(Icons.Outlined.Cancel, contentDescription = "Clear") }'} },
    isError = ${err ? 'true' : 'false'},
    supportingText = { Row { Text(${q(err || helper)}, Modifier.weight(1f))${counter ? `; Text("\${value.length}/${max}")` : ''} } },
    shape = RoundedCornerShape(${r}.dp),
    singleLine = true,
    modifier = Modifier.fillMaxWidth(),
)`;
  return { react, swiftui, compose };
};

const dropdown: Gen = (s) => {
  const opts = list(s, 'options'), value = str(s, 'value', opts[0] ?? ''), icons = list(s, 'icons'), keys = list(s, 'shortcuts');
  const r = num(s, 'radius', 8), h = num(s, 'height', 40), label = str(s, 'label', str(s, 'header', 'Select'));
  const react = `<DropdownMenu.Root>
  <DropdownMenu.Trigger className="flex h-[${h}px] items-center gap-2 rounded-[${r}px] bg-white px-[${num(s, 'padX', 12)}px] text-[${num(s, 'fontSize', 14)}px] font-medium shadow-[0_0_0_1px_rgba(16,24,40,.09),0_1px_2px_rgba(16,24,40,.06)] data-[state=open]:shadow-[0_0_0_1px_${str(s, 'accent', '#3b5bdb')},0_0_0_4px_${str(s, 'accent', '#3b5bdb')}2e]">
    ${value}
    <ChevronsUpDown className="ml-auto size-3.5 text-[#99a0aa]" />
  </DropdownMenu.Trigger>
  <DropdownMenu.Content sideOffset={6} className="min-w-[var(--radix-dropdown-menu-trigger-width)] rounded-[${num(s, 'menuRadius', 10)}px] bg-white p-[${num(s, 'menuPad', 4)}px] shadow-[0_0_0_1px_rgba(16,24,40,.08),0_18px_36px_-10px_rgba(16,24,40,.2)]">${str(s, 'search') ? `\n    <input placeholder=${q(str(s, 'search'))} className="h-9 w-full border-b border-black/5 px-3 text-[13px] outline-none" />` : ''}
    <DropdownMenu.RadioGroup value={value} onValueChange={setValue}>
${opts.map((o, i) => `      <DropdownMenu.RadioItem value=${q(o)} className="flex h-[${num(s, 'rowHeight', 32)}px] items-center gap-2.5 rounded-md px-2 text-[13px] outline-none data-[highlighted]:bg-black/5">${icons[i] ? `<${icons[i]} className="size-4" />` : ''}${o}<DropdownMenu.ItemIndicator className="ml-auto"><Check className="size-4" /></DropdownMenu.ItemIndicator>${keys[i] ? `<kbd className="ml-auto text-[11px] text-gray-500">${keys[i]}</kbd>` : ''}</DropdownMenu.RadioItem>`).join('\n')}
    </DropdownMenu.RadioGroup>
  </DropdownMenu.Content>
</DropdownMenu.Root>`;
  const swiftui =
    str(s, 'frame') === 'ios-grouped'
      ? `Form {
    Picker(${q(label)}, selection: $selection) {
${opts.map((o) => `        Text(${q(o)}).tag(${q(o)})`).join('\n')}
    }
    .pickerStyle(.menu)
}`
      : `Menu {
    Picker(${q(label)}, selection: $selection) {
${opts.map((o, i) => `        Label(${q(o)}, systemImage: "${['clock', 'textformat', 'person', 'arrow.up', 'arrow.down', 'star'][i % 6]}").tag(${q(o)})`).join('\n')}
    }
} label: {
    ${str(s, 'style') === 'ios-chip' ? `Label(selection, systemImage: "tray").labelStyle(.titleAndIcon)` : `Image(systemName: "arrow.up.arrow.down")`}
}
${str(s, 'style') === 'ios-chip' ? '.buttonStyle(.glass)' : '.menuOrder(.fixed)'}`;
  const compose =
    str(s, 'style') === 'm3-chip'
      ? `Box {
    FilterChip(
        selected = true,
        onClick = { expanded = true },
        label = { Text(selected) },
        leadingIcon = { Icon(Icons.Filled.Check, null, Modifier.size(FilterChipDefaults.IconSize)) },
        trailingIcon = { Icon(Icons.Filled.ArrowDropDown, null) },
    )
    DropdownMenu(expanded = expanded, onDismissRequest = { expanded = false }) {
${opts.map((o) => `        DropdownMenuItem(text = { Text(${q(o)}) }, onClick = { selected = ${q(o)}; expanded = false })`).join('\n')}
    }
}`
      : `ExposedDropdownMenuBox(expanded = expanded, onExpandedChange = { expanded = it }) {
    ${str(s, 'style') === 'm3-filled' ? 'TextField' : 'OutlinedTextField'}(
        value = selected, onValueChange = {}, readOnly = true,
        label = { Text(${q(label)}) },${str(s, 'leadingIcon') ? `\n        leadingIcon = { Icon(Icons.Outlined.Language, null) },` : ''}
        trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded) },
        modifier = Modifier.menuAnchor(MenuAnchorType.PrimaryNotEditable).fillMaxWidth(),
    )
    ExposedDropdownMenu(expanded = expanded, onDismissRequest = { expanded = false }, shape = RoundedCornerShape(${num(s, 'menuRadius', 4)}.dp)) {
        listOf(${opts.map(q).join(', ')}).forEach { option ->
            DropdownMenuItem(
                text = { Text(option) },
                trailingIcon = { if (option == selected) Icon(Icons.Filled.Check, null) },
                onClick = { selected = option; expanded = false },
            )
        }
    }
}`;
  return { react, swiftui, compose };
};

const toggle: Gen = (s) => {
  const labels = list(s, 'labels');
  const states = list(s, 'states');
  const descs = pipes(s, 'descriptions');
  const on = str(s, 'onColor', '#3b5bdb');
  const w = num(s, 'trackW', 44), h = num(s, 'trackH', 24), inset = num(s, 'thumbInset', 2);
  const react = labels
    .map(
      (l, i) => `<label className="flex items-start justify-between gap-3 py-3.5">
  <span className="flex flex-col gap-0.5">
    <span className="text-[13.5px] font-medium tracking-[-0.008em] text-[#0f1115]">${l}</span>${descs[i] ? `\n    <span className="text-[12.5px] text-[#5f6672]">${descs[i]}</span>` : ''}
  </span>
  <Switch.Root defaultChecked={${states[i] === 'on'}} className="group flex h-[${h}px] w-[${w}px] shrink-0 items-center rounded-full bg-[#e4e4e7] p-[${inset}px] shadow-[inset_0_0_0_1px_rgba(16,24,40,.06)] data-[state=checked]:bg-[${on}] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[${on}]/45">
    <Switch.Thumb className="size-[${h - inset * 2}px] rounded-full bg-white shadow-[0_1px_2px_rgba(16,24,40,.22)] transition-transform data-[state=checked]:translate-x-[${w - h}px]" />
  </Switch.Root>
</label>`,
    )
    .join('\n');
  const swiftui = `Form {
    Section {
${labels.map((l, i) => `        Toggle(isOn: $${['a', 'b', 'c', 'd'][i % 4]}) {\n            ${descs[i] ? `VStack(alignment: .leading) { Text(${q(l)}); Text(${q(descs[i])}).font(.footnote).foregroundStyle(.secondary) }` : `Text(${q(l)})`}\n        }`).join('\n')}
    }
}
.tint(${swiftColor(on)})`;
  const compose = labels
    .map(
      (l, i) => `ListItem(
    headlineContent = { Text(${q(l)}) },${descs[i] ? `\n    supportingContent = { Text(${q(descs[i])}) },` : ''}
    trailingContent = {
        Switch(
            checked = ${['a', 'b', 'c', 'd'][i % 4]},
            onCheckedChange = { ${['a', 'b', 'c', 'd'][i % 4]} = it },${bool(s, 'thumbIcon') ? `\n            thumbContent = { Icon(if (${['a', 'b', 'c', 'd'][i % 4]}) Icons.Filled.Check else Icons.Filled.Close, null, Modifier.size(SwitchDefaults.IconSize)) },` : ''}
            colors = SwitchDefaults.colors(checkedTrackColor = ${kColor(on)}),
        )
    },
)`,
    )
    .join('\n');
  return { react, swiftui, compose };
};

const checkbox: Gen = (s) => {
  const labels = pipes(s, 'labels').map((l) => l.replace(/\[([^\]]+)\]/g, '$1'));
  const states = list(s, 'states');
  const accent = str(s, 'accent', '#3b5bdb');
  const size = num(s, 'size', 18);
  const react = labels
    .map(
      (l, i) => `<label className="flex items-start gap-[${num(s, 'gap', 10)}px] text-[${num(s, 'fontSize', 14)}px] text-[#2f3540]">
  <Checkbox.Root defaultChecked={${states[i] === 'mixed' ? "'indeterminate'" : states[i] === 'on'}} className="mt-0.5 flex size-[${size}px] shrink-0 items-center justify-center rounded-[${num(s, 'radius', 4)}px] bg-white shadow-[inset_0_0_0_1px_rgba(16,24,40,.24)] data-[state=checked]:bg-[${accent}] data-[state=indeterminate]:bg-[${accent}] focus-visible:ring-[3px] focus-visible:ring-[${accent}]/25">
    <Checkbox.Indicator className="text-white">${states[i] === 'mixed' ? '<Minus className="size-3" strokeWidth={3} />' : '<Check className="size-3" strokeWidth={3} />'}</Checkbox.Indicator>
  </Checkbox.Root>
  ${l}
</label>`,
    )
    .join('\n');
  const native = str(s, 'frame') === 'ios-checkmark';
  const swiftui = native
    ? `List {
${labels.map((l, i) => `    Button { toggle(${q(l)}) } label: {\n        HStack { Text(${q(l)}); Spacer(); if selected.contains(${q(l)}) { Image(systemName: "checkmark").foregroundStyle(.tint) } }\n    }${i === 0 ? ' // native multi-select: trailing checkmark, no box' : ''}`).join('\n')}
}`
    : labels
        .map((l, i) => `Toggle(isOn: $${['a', 'b', 'c', 'd', 'e'][i % 5]}) { Text(${q(l)}) }\n    .toggleStyle(CircleCheckStyle(tint: ${swiftColor(accent)})) // custom; iOS has no native checkbox`)
        .join('\n');
  const compose = labels
    .map(
      (l, i) => `Row(Modifier.toggleable(value = ${['a', 'b', 'c', 'd', 'e'][i % 5]}, role = Role.Checkbox, onValueChange = { ${['a', 'b', 'c', 'd', 'e'][i % 5]} = it }).heightIn(min = 48.dp), verticalAlignment = Alignment.CenterVertically) {
    ${states[i] === 'mixed' ? 'TriStateCheckbox(state = ToggleableState.Indeterminate' : `Checkbox(checked = ${['a', 'b', 'c', 'd', 'e'][i % 5]}`}, onCheckedChange = null, colors = CheckboxDefaults.colors(checkedColor = ${kColor(accent)}))
    Spacer(Modifier.width(16.dp))
    Text(${q(l)}${num(s, 'errorIndex', -1) === i ? ', color = MaterialTheme.colorScheme.error' : ''})
}`,
    )
    .join('\n');
  return { react, swiftui, compose };
};

const table: Gen = (s) => {
  const cols = list(s, 'columns');
  return {
    react: `<table className="w-full border-separate border-spacing-0 overflow-hidden rounded-[${num(s, 'radius', 12)}px] border border-[${str(s, 'borderColor', '#eaecf0')}] text-[${num(s, 'fontSize', 13)}px]">
  <thead className="bg-[${str(s, 'headerBg', '#f9fafb')}] text-left text-[#475467]">
    <tr>${cols.map((c) => `<th className="h-[${num(s, 'headerHeight', 44)}px] px-[${num(s, 'cellPadX', 16)}px] font-medium">${c}</th>`).join('')}</tr>
  </thead>
  <tbody>
    {rows.map((r) => (
      <tr key={r.id} className="${bool(s, 'zebra') ? 'even:bg-[#f9fafb] ' : ''}border-t">
        <td className="h-[${num(s, 'rowHeight', 48)}px] px-[${num(s, 'cellPadX', 16)}px]">{r.name}</td>
      </tr>
    ))}
  </tbody>
</table>`,
    swiftui: `Table(rows) {
${cols.map((c) => `    TableColumn(${q(c)}) { Text($0.${c.toLowerCase().replace(/\W/g, '')}) }`).join('\n')}
}
// On iPhone, Table collapses to its first column; prefer a List of rows for compact widths.`,
    compose: `LazyColumn {
    item {
        Row(Modifier.background(${kColor(str(s, 'headerBg', '#f9fafb'))}).height(${num(s, 'headerHeight', 44)}.dp).padding(horizontal = ${num(s, 'cellPadX', 16)}.dp)) {
${cols.map((c) => `            Text(${q(c)}, Modifier.weight(1f), style = MaterialTheme.typography.labelMedium)`).join('\n')}
        }
    }
    items(rows) { row ->
        Row(Modifier.height(${num(s, 'rowHeight', 48)}.dp).padding(horizontal = ${num(s, 'cellPadX', 16)}.dp), verticalAlignment = Alignment.CenterVertically) {
            Text(row.name, Modifier.weight(1f))
        }
        HorizontalDivider()
    }
}`,
  };
};

const card: Gen = (s) => {
  const r = num(s, 'radius', 12), p = num(s, 'padding', 16), img = num(s, 'imageHeight', 140);
  const title = str(s, 'title', 'Card title'), body = str(s, 'body');
  return {
    react: `<article className="flex w-[${num(s, 'width', 300)}px] flex-col overflow-hidden rounded-[${r}px] border border-[#eaecf0] bg-white">
  ${img ? `<img src={src} alt="" className="h-[${img}px] w-full object-cover" />\n  ` : ''}<div className="flex flex-col gap-[${num(s, 'gap', 12)}px] p-[${p}px]">
    <h3 className="text-[${num(s, 'titleSize', 16)}px] font-semibold text-[#101828]">${title}</h3>
    <p className="text-[${num(s, 'bodySize', 14)}px] leading-normal text-[#475467]">${body}</p>
  </div>
</article>`,
    swiftui: `VStack(alignment: .leading, spacing: 0) {
    ${img ? `Image("cover").resizable().aspectRatio(contentMode: .fill).frame(height: ${img}).clipped()\n    ` : ''}VStack(alignment: .leading, spacing: ${num(s, 'gap', 12)}) {
        Text(${q(title)}).font(.system(size: ${num(s, 'titleSize', 16)}, weight: .semibold))
        Text(${q(body)}).font(.system(size: ${num(s, 'bodySize', 14)})).foregroundStyle(.secondary)
    }
    .padding(${p})
}
.background(.background, in: RoundedRectangle(cornerRadius: ${r}, style: .continuous))`,
    compose: `${num(s, 'borderWidth', 1) ? 'OutlinedCard' : 'ElevatedCard'}(shape = RoundedCornerShape(${r}.dp), modifier = Modifier.width(${num(s, 'width', 300)}.dp)) {
    ${img ? `AsyncImage(model = url, contentDescription = null, contentScale = ContentScale.Crop, modifier = Modifier.fillMaxWidth().height(${img}.dp))\n    ` : ''}Column(Modifier.padding(${p}.dp), verticalArrangement = Arrangement.spacedBy(${num(s, 'gap', 12)}.dp)) {
        Text(${q(title)}, style = MaterialTheme.typography.titleMedium)
        Text(${q(body)}, style = MaterialTheme.typography.bodyMedium)
    }
}`,
  };
};

const listRow: Gen = (s) => {
  const t = list(s, 'titles')[0] ?? 'Title', sub = list(s, 'subtitles')[0] ?? '';
  return {
    react: `<li className="flex min-h-[${num(s, 'height', 56)}px] items-center gap-[${num(s, 'gap', 12)}px] px-[${num(s, 'padX', 16)}px]">
  <span className="grid size-[${num(s, 'leadingSize', 32)}px] place-items-center rounded-[${num(s, 'leadingRadius', 8)}px] bg-[#eef1fc] text-[#3b5bdb]"><Icon /></span>
  <span className="flex flex-1 flex-col">
    <span className="text-[${num(s, 'fontSize', 15)}px] font-medium">${t}</span>
    ${sub ? `<span className="text-[13px] text-[#667085]">${sub}</span>` : ''}
  </span>
  <ChevronRight className="size-[18px] text-[#98a2b3]" />
</li>`,
    swiftui: `NavigationLink(value: route) {
    Label {
        VStack(alignment: .leading, spacing: 2) {
            Text(${q(t)})
            ${sub ? `Text(${q(sub)}).font(.footnote).foregroundStyle(.secondary)` : ''}
        }
    } icon: {
        Image(systemName: "bell.fill")
    }
}`,
    compose: `ListItem(
    headlineContent = { Text(${q(t)}) },
    ${sub ? `supportingContent = { Text(${q(sub)}) },\n    ` : ''}leadingContent = { Icon(Icons.Outlined.Notifications, contentDescription = null) },
    trailingContent = { Icon(Icons.AutoMirrored.Outlined.KeyboardArrowRight, contentDescription = null) },
    modifier = Modifier.clickable { },
)`,
  };
};

const modal: Gen = (s) => {
  const title = str(s, 'title', 'Dialog title'), body = str(s, 'body'), primary = str(s, 'primary', 'Confirm'), secondary = str(s, 'secondary', 'Cancel');
  return {
    react: `<div role="dialog" aria-modal="true" className="fixed inset-0 grid place-items-center bg-[#101828]/45 p-4">
  <div className="flex w-[${num(s, 'width', 400)}px] flex-col gap-[${num(s, 'gap', 20)}px] rounded-[${num(s, 'radius', 12)}px] bg-white p-[${num(s, 'padding', 24)}px] shadow-xl">
    <div className="flex flex-col gap-1.5">
      <h2 className="text-[${num(s, 'titleSize', 18)}px] font-semibold">${title}</h2>
      <p className="text-[14px] text-[#475467]">${body}</p>
    </div>
    <div className="flex justify-end gap-3">
      <button className="btn-secondary">${secondary}</button>
      <button className="btn-primary">${primary}</button>
    </div>
  </div>
</div>`,
    swiftui: `.alert(${q(title)}, isPresented: $showAlert) {
    Button(${q(secondary)}, role: .cancel) { }
    Button(${q(primary)}${bool(s, 'danger') ? ', role: .destructive' : ''}) { confirm() }
} message: {
    Text(${q(body)})
}`,
    compose: `AlertDialog(
    onDismissRequest = { open = false },
    title = { Text(${q(title)}) },
    text = { Text(${q(body)}) },
    confirmButton = { TextButton(onClick = { confirm() }) { Text(${q(primary)}) } },
    dismissButton = { TextButton(onClick = { open = false }) { Text(${q(secondary)}) } },
    shape = RoundedCornerShape(${num(s, 'radius', 28)}.dp),
)`,
  };
};

const toast: Gen = (s) => {
  const text = str(s, 'text', 'Changes saved'), action = str(s, 'action');
  return {
    react: `<div role="status" className="fixed bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-[${num(s, 'gap', 12)}px] rounded-[${num(s, 'radius', 10)}px] px-[${num(s, 'padX', 16)}px] py-[${num(s, 'padY', 12)}px] text-[14px] shadow-lg"
  style={{ background: '${str(s, 'bg', '#101828')}', color: '${str(s, 'fg', '#ffffff')}' }}>
  <CircleCheck className="size-5" style={{ color: '${str(s, 'accent', '#12b76a')}' }} />
  <span className="font-medium">${text}</span>
  ${action ? `<button className="font-semibold">${action}</button>` : ''}
</div>`,
    swiftui: `// iOS has no system toast; present a capsule overlay and auto-dismiss.
HStack(spacing: ${num(s, 'gap', 12)}) {
    Image(systemName: "checkmark.circle.fill").foregroundStyle(${swiftColor(str(s, 'accent', '#12b76a'))})
    Text(${q(text)}).font(.subheadline.weight(.medium))
    ${action ? `Spacer()\n    Button(${q(action)}) { undo() }.font(.subheadline.weight(.semibold))` : ''}
}
.padding(.horizontal, ${num(s, 'padX', 16)}).padding(.vertical, ${num(s, 'padY', 12)})
.background(.regularMaterial, in: RoundedRectangle(cornerRadius: ${num(s, 'radius', 14)}, style: .continuous))
.transition(.move(edge: .${str(s, 'position', 'bottom')}).combined(with: .opacity))`,
    compose: `val snackbarHostState = remember { SnackbarHostState() }
Scaffold(snackbarHost = { SnackbarHost(snackbarHostState) }) { /* content */ }

LaunchedEffect(saved) {
    snackbarHostState.showSnackbar(message = ${q(text)}${action ? `, actionLabel = ${q(action)}` : ''})
}`,
  };
};

const sheet: Gen = (s) => {
  const items = list(s, 'items');
  return {
    react: `<div className="fixed inset-x-0 bottom-0 flex flex-col gap-[${num(s, 'gap', 8)}px] rounded-t-[${num(s, 'radius', 16)}px] bg-white px-[${num(s, 'padding', 16)}px] pb-[${num(s, 'padding', 16)}px] pt-2 shadow-xl">
  <div className="mx-auto h-[5px] w-9 rounded-full bg-[#d0d5dd]" />
  <h2 className="py-1 text-[${num(s, 'titleSize', 17)}px] font-semibold">${str(s, 'title')}</h2>
${items.map((i) => `  <button className="flex h-[${num(s, 'rowHeight', 48)}px] items-center gap-3.5 text-[15px]">${i}</button>`).join('\n')}
</div>`,
    swiftui: `.sheet(isPresented: $showSheet) {
    List {
${items.map((i) => `        Button(${q(i)}) { }`).join('\n')}
    }
    .presentationDetents([.medium, .large])
    .presentationDragIndicator(.visible)
    .presentationCornerRadius(${num(s, 'radius', 16)})
}`,
    compose: `ModalBottomSheet(
    onDismissRequest = { show = false },
    shape = RoundedCornerShape(topStart = ${num(s, 'radius', 28)}.dp, topEnd = ${num(s, 'radius', 28)}.dp),
) {
    Text(${q(str(s, 'title'))}, style = MaterialTheme.typography.titleMedium, modifier = Modifier.padding(horizontal = ${num(s, 'padding', 16)}.dp))
${items.map((i) => `    ListItem(headlineContent = { Text(${q(i)}) }, modifier = Modifier.clickable { })`).join('\n')}
}`,
  };
};

const avatar: Gen = (s) => {
  const size = num(s, 'size', 40), rounded = str(s, 'shape') === 'rounded';
  const r = rounded ? num(s, 'radius', size * 0.25) : size / 2;
  return {
    react: `<img src={user.avatarUrl} alt={user.name}
  className="size-[${size}px] object-cover ${rounded ? `rounded-[${r}px]` : 'rounded-full'}${num(s, 'ring') ? ` ring-${num(s, 'ring')} ring-white` : ''}" />`,
    swiftui: `AsyncImage(url: user.avatarURL) { image in
    image.resizable().scaledToFill()
} placeholder: {
    Text(user.initials).font(.system(size: ${Math.round(size * 0.38)}, weight: .semibold))
}
.frame(width: ${size}, height: ${size})
.clipShape(${rounded ? `RoundedRectangle(cornerRadius: ${r}, style: .continuous)` : 'Circle()'})`,
    compose: `AsyncImage(
    model = user.avatarUrl,
    contentDescription = user.name,
    contentScale = ContentScale.Crop,
    modifier = Modifier.size(${size}.dp).clip(${rounded ? `RoundedCornerShape(${r}.dp)` : 'CircleShape'}),
)`,
  };
};

/** `|`-separated values; empty entries keep their position. */
const pipes = (s: ComponentSpec, k: string) => (str(s, k) ? str(s, k).split('|').map((x) => x.trim()) : []);

const accordion: Gen = (s) => {
  const titles = list(s, 'titles'), bodies = pipes(s, 'bodies'), open = num(s, 'open', 0), action = str(s, 'action');
  return {
    react: `const [open, setOpen] = useState(${open});
const items = ${JSON.stringify(titles.map((t, i) => ({ title: t, body: bodies[i] ?? '' })), null, 2)};

<div className="divide-y divide-gray-200 rounded-[${num(s, 'radius', 12)}px] border border-gray-200 bg-white">
  {items.map((item, i) => (
    <div key={item.title} className="px-4">
      <button
        className="flex w-full items-center gap-3 py-4 text-left text-[15px] font-medium"
        aria-expanded={open === i}
        onClick={() => setOpen(open === i ? -1 : i)}
      >
        <span className="flex-1">{item.title}</span>
        <ChevronDown className={\`size-4 text-gray-500 transition-transform \${open === i ? 'rotate-180' : ''}\`} />
      </button>
      {open === i && (
        <div className="pb-4 text-[14px] leading-relaxed text-gray-600">
          {item.body}${action ? `\n          <button className="mt-3 h-10 rounded-full px-5 text-sm font-semibold text-white" style={{ background: '${str(s, 'accent', '#3b5bdb')}' }}>${action}</button>` : ''}
        </div>
      )}
    </div>
  ))}
</div>`,
    swiftui: `@State private var expanded: String? = ${q(titles[open] ?? '')}

List {
${titles.map((t, i) => `    DisclosureGroup(isExpanded: binding(for: ${q(t)})) {
        Text(${q(bodies[i] ?? '')}).foregroundStyle(.secondary)${i === open && action ? `\n        Button(${q(action)}) { }.buttonStyle(.borderedProminent)` : ''}
    } label: {
        Text(${q(t)})
    }`).join('\n')}
}
.listStyle(.insetGrouped)`,
    compose: `var expanded by remember { mutableStateOf(${open}) }

Column {
${titles.map((t, i) => `    ListItem(
        headlineContent = { Text(${q(t)}) },
        trailingContent = { Icon(if (expanded == ${i}) Icons.Default.ExpandLess else Icons.Default.ExpandMore, null) },
        modifier = Modifier.clickable { expanded = if (expanded == ${i}) -1 else ${i} },
    )
    AnimatedVisibility(expanded == ${i}) {
        Text(${q(bodies[i] ?? '')}, modifier = Modifier.padding(horizontal = 16.dp, vertical = 8.dp))
    }`).join('\n')}
}`,
  };
};

const progress: Gen = (s) => {
  const kind = str(s, 'kind', 'segments'), total = num(s, 'total', 5), cur = num(s, 'current', 1), accent = str(s, 'accent', '#3b5bdb');
  const value = num(s, 'value', cur / total);
  const react =
    kind === 'segments'
      ? `<div className="flex gap-1" role="progressbar" aria-valuemin={0} aria-valuemax={${total}} aria-valuenow={${cur}}>
  {Array.from({ length: ${total} }, (_, i) => (
    <span key={i} className="h-[${num(s, 'height', 6)}px] flex-1 rounded-full" style={{ background: i < ${cur} ? '${accent}' : '#eaecf0' }} />
  ))}
</div>`
      : kind === 'stepper'
        ? `<ol className="flex items-start">
  {${JSON.stringify(list(s, 'labels'))}.map((label, i) => (
    <li key={label} className="flex flex-1 flex-col items-center gap-2" aria-current={i === ${cur - 1} ? 'step' : undefined}>
      <span className="grid size-7 place-items-center rounded-full text-[13px] font-semibold"
        style={i <= ${cur - 1} ? { background: '${accent}', color: '#fff' } : { border: '2px solid #eaecf0', color: '#667085' }}>
        {i < ${cur - 1} ? '✓' : i + 1}
      </span>
      <span className="text-xs text-gray-600">{label}</span>
    </li>
  ))}
</ol>`
        : `<div className="flex flex-col gap-2">
  ${kind === 'labelled' ? `<span className="text-[13px] font-semibold">Step ${cur} of ${total}</span>\n  ` : ''}<div className="h-[${num(s, 'height', 6)}px] overflow-hidden rounded-full bg-gray-200" role="progressbar" aria-valuenow={${Math.round(value * 100)}}>
    <div className="h-full rounded-full" style={{ width: '${Math.round(value * 100)}%', background: '${accent}' }} />
  </div>${str(s, 'caption') ? `\n  <span className="text-right text-[13px] font-semibold">${str(s, 'caption')}</span>` : ''}
</div>`;
  return {
    react,
    swiftui:
      kind === 'segments'
        ? `HStack(spacing: 4) {
    ForEach(0..<${total}, id: \\.self) { i in
        Capsule().fill(i < ${cur} ? ${swiftColor(accent)} : Color(.systemGray5)).frame(height: ${num(s, 'height', 6)})
    }
}`
        : `VStack(alignment: .leading, spacing: 8) {
    ${kind === 'labelled' ? `Text("Step ${cur} of ${total}").font(.footnote.weight(.semibold))\n    ` : ''}ProgressView(value: ${value.toFixed(2)})
        .tint(${swiftColor(accent)})
}`,
    compose:
      kind === 'segments'
        ? `Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
    repeat(${total}) { i ->
        Box(Modifier.weight(1f).height(${num(s, 'height', 6)}.dp).clip(CircleShape)
            .background(if (i < ${cur}) ${kColor(accent)} else MaterialTheme.colorScheme.surfaceVariant))
    }
}`
        : `LinearProgressIndicator(
    progress = { ${value.toFixed(2)}f },
    modifier = Modifier.fillMaxWidth(),
    color = ${kColor(accent)},
)`,
  };
};

const checklist: Gen = (s) => {
  const titles = list(s, 'titles'), done = num(s, 'done', 1), action = str(s, 'action', 'Continue');
  return {
    react: `const tasks = ${JSON.stringify(titles)};
const done = ${done}; // tasks before this index are complete

<ul className="flex flex-col gap-2.5">
  {tasks.map((task, i) => (
    <li key={task} className="flex items-start gap-3.5 rounded-[${num(s, 'radius', 14)}px] bg-zinc-100 p-4">
      <span className={\`grid size-8 shrink-0 place-items-center rounded-full \${i < done ? 'bg-zinc-200' : 'bg-white ring-1 ring-gray-200'}\`}>
        {i < done ? <Check className="size-4" /> : null}
      </span>
      <div className="flex flex-col items-start gap-1 pt-1.5">
        <span className={\`text-[15px] \${i < done ? 'text-gray-500' : 'font-semibold'}\`}>{task}</span>
        {i === done && (
          <button className="mt-2 h-10 rounded-full bg-gray-900 px-5 text-sm font-semibold text-white">${action}</button>
        )}
      </div>
    </li>
  ))}
</ul>`,
    swiftui: `ForEach(Array(tasks.enumerated()), id: \\.offset) { i, task in
    HStack(alignment: .top, spacing: 14) {
        Image(systemName: i < done ? "checkmark.circle.fill" : "circle")
            .font(.title2).foregroundStyle(i < done ? .secondary : .primary)
        VStack(alignment: .leading, spacing: 6) {
            Text(task).font(.body.weight(i < done ? .regular : .semibold))
                .foregroundStyle(i < done ? .secondary : .primary)
            if i == done { Button(${q(action)}) { }.buttonStyle(.borderedProminent).buttonBorderShape(.capsule) }
        }
    }
    .padding(16)
    .background(Color(.secondarySystemBackground), in: RoundedRectangle(cornerRadius: ${num(s, 'radius', 14)}, style: .continuous))
}`,
    compose: `tasks.forEachIndexed { i, task ->
    Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainer)) {
        Row(Modifier.padding(16.dp), horizontalArrangement = Arrangement.spacedBy(14.dp)) {
            Icon(if (i < done) Icons.Filled.CheckCircle else Icons.Outlined.Circle, null)
            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text(task, style = MaterialTheme.typography.titleSmall)
                if (i == done) Button(onClick = { }) { Text(${q(action)}) }
            }
        }
    }
}`,
  };
};

const options: Gen = (s) => {
  const titles = list(s, 'titles'), descs = pipes(s, 'descs'), sel = num(s, 'selected', 0), accent = str(s, 'accent', '#3b5bdb');
  return {
    react: `const [value, setValue] = useState(${q(titles[sel] ?? '')});
const options = ${JSON.stringify(titles.map((t, i) => ({ label: t, description: descs[i] ?? '' })), null, 2)};

<div role="radiogroup" className="divide-y divide-gray-200 overflow-hidden rounded-[${num(s, 'radius', 14)}px] border border-gray-200 bg-white">
  {options.map((o) => (
    <label key={o.label} className="flex cursor-pointer items-start gap-3 px-[18px] py-4 has-[:checked]:bg-gray-50">
      <input type="radio" name="option" className="mt-0.5 size-[18px]" style={{ accentColor: '${accent}' }}
        checked={value === o.label} onChange={() => setValue(o.label)} />
      <span className="flex flex-col gap-1">
        <span className="text-[15px] font-medium">{o.label}</span>
        {value === o.label && <span className="text-[13.5px] text-gray-500">{o.description}</span>}
      </span>
    </label>
  ))}
</div>`,
    swiftui: `@State private var selection = ${q(titles[sel] ?? '')}

Picker("Options", selection: $selection) {
${titles.map((t, i) => `    VStack(alignment: .leading) {
        Text(${q(t)})
        Text(${q(descs[i] ?? '')}).font(.footnote).foregroundStyle(.secondary)
    }.tag(${q(t)})`).join('\n')}
}
.pickerStyle(.inline)
.tint(${swiftColor(accent)})`,
    compose: `var selected by remember { mutableStateOf(${sel}) }

Column(Modifier.selectableGroup()) {
${titles.map((t, i) => `    Row(
        Modifier.fillMaxWidth().selectable(selected == ${i}, onClick = { selected = ${i} }, role = Role.RadioButton).padding(16.dp),
        verticalAlignment = Alignment.Top,
    ) {
        RadioButton(selected = selected == ${i}, onClick = null)
        Column(Modifier.padding(start = 12.dp)) {
            Text(${q(t)}, style = MaterialTheme.typography.bodyLarge)
            if (selected == ${i}) Text(${q(descs[i] ?? '')}, style = MaterialTheme.typography.bodyMedium)
        }
    }`).join('\n')}
}`,
  };
};

const segmented: Gen = (s) => {
  const items = list(s, 'items'), sel = num(s, 'selected', 0), style = str(s, 'style', 'segmented');
  const counts = list(s, 'counts');
  const accent = str(s, 'accent', '#3b5bdb');
  const h = num(s, 'height', 32);
  const arr = JSON.stringify(items);
  const react =
    style === 'tabs'
      ? `<div role="tablist" className="flex gap-5 shadow-[inset_0_-1px_0_rgba(16,24,40,.09)]">
  {${JSON.stringify(items.map((t, i) => ({ t, n: counts[i] ?? '' })))}.map(({ t, n }, i) => (
    <button key={t} role="tab" aria-selected={tab === i} onClick={() => setTab(i)}
      className={\`flex h-[${num(s, 'height', 40)}px] items-center gap-1.5 text-[13.5px] tracking-[-0.008em] \${tab === i ? 'font-semibold text-[#0f1115] shadow-[inset_0_-2px_0_${accent}]' : 'font-medium text-[#5f6672]'}\`}>
      {t}
      {n && <span className={\`rounded-full px-1.5 text-[11.5px] font-semibold tabular-nums \${tab === i ? 'bg-[${accent}]/10 text-[${accent}]' : 'bg-black/5 text-[#5f6672]'}\`}>{n}</span>}
    </button>
  ))}
</div>`
      : style === 'pills' || style === 'chips' || style === 'glass-pills'
        ? `<div role="radiogroup" className="flex gap-2 overflow-x-auto">
  {${arr}.map((t, i) => (
    <button key={t} role="radio" aria-checked={sel === i} onClick={() => setSel(i)}
      className={\`h-[${h}px] shrink-0 rounded-full px-3.5 text-[13px] font-medium \${sel === i ? 'bg-[#0f1115] text-white shadow-[inset_0_1px_0_rgba(255,255,255,.18)]' : 'bg-white text-[#2f3540] shadow-[0_0_0_1px_rgba(16,24,40,.09),0_1px_2px_rgba(16,24,40,.06)]'}\`}>
      {t}
    </button>
  ))}
</div>`
        : `<div role="tablist" className="flex h-[${h}px] rounded-[${num(s, 'radius', 8)}px] bg-[#f1f1f3] p-0.5 shadow-[inset_0_0_0_1px_rgba(16,24,40,.09)]">
  {${arr}.map((t, i) => (
    <button key={t} role="tab" aria-selected={tab === i} onClick={() => setTab(i)}
      className={\`flex-1 rounded-[${num(s, 'radius', 8) - 2}px] px-3 text-[13px] \${tab === i ? 'bg-white font-semibold text-[#0f1115] shadow-[0_0_0_1px_rgba(16,24,40,.08),0_1px_2px_rgba(16,24,40,.08)]' : 'font-medium text-[#5f6672]'}\`}>
      {t}
    </button>
  ))}
</div>`;
  const swiftui =
    style === 'glass-pills'
      ? `@State private var scope = ${sel}

ScrollView(.horizontal, showsIndicators: false) {
    HStack(spacing: 8) {
${items.map((t, i) => `        Button(${q(t)}) { scope = ${i} }\n            .buttonStyle(.glass).tint(scope == ${i} ? .primary : nil)`).join('\n')}
    }
}`
      : style === 'tabs'
        ? `@State private var tab = ${sel}

HStack(spacing: 0) {
${items.map((t, i) => `    Button(${q(t)}) { tab = ${i} }\n        .frame(maxWidth: .infinity, minHeight: 44)\n        .overlay(alignment: .bottom) { if tab == ${i} { Rectangle().frame(height: 2) } }`).join('\n')}
}
.font(.subheadline.weight(.semibold))`
        : `@State private var tab = ${sel}

Picker("Range", selection: $tab) {
${items.map((t, i) => `    Text(${q(t)}).tag(${i})`).join('\n')}
}
.pickerStyle(.segmented)`;
  const compose =
    style === 'tabs' || style === 'm3-tabs'
      ? `var tab by remember { mutableIntStateOf(${sel}) }
PrimaryTabRow(selectedTabIndex = tab) {
${items.map((t, i) => `    Tab(selected = tab == ${i}, onClick = { tab = ${i} }, text = { Text(${q(t)}) }${num(s, 'badgeIndex', -1) === i ? `, icon = { BadgedBox(badge = { Badge { Text("${str(s, 'badge', '3')}") } }) { Icon(Icons.Outlined.Circle, null) } }` : list(s, 'icons')[i] ? `, icon = { Icon(Icons.Outlined.${list(s, 'icons')[i]}, null) }` : ''})`).join('\n')}
}`
      : style === 'chips' || style === 'pills'
        ? `var selected by remember { mutableIntStateOf(${sel}) }
Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
${items.map((t, i) => `    FilterChip(selected = selected == ${i}, onClick = { selected = ${i} }, label = { Text(${q(t)}) },\n        leadingIcon = if (selected == ${i}) {{ Icon(Icons.Filled.Check, null, Modifier.size(FilterChipDefaults.IconSize)) }} else null)`).join('\n')}
}`
        : `var selected by remember { mutableIntStateOf(${sel}) }
SingleChoiceSegmentedButtonRow(Modifier.fillMaxWidth()) {
${items.map((t, i) => `    SegmentedButton(
        selected = selected == ${i},
        onClick = { selected = ${i} },
        shape = SegmentedButtonDefaults.itemShape(${i}, ${items.length}),
    ) { Text(${q(t)}) }`).join('\n')}
}`;
  return { react, swiftui, compose };
};

const banner: Gen = (s) => {
  const tone = str(s, 'tone', 'info'), title = str(s, 'title'), body = str(s, 'body'), action = str(s, 'action');
  const c = { info: ['#eff8ff', '#175cd3'], success: ['#ecfdf3', '#067647'], warning: ['#fffaeb', '#b54708'], critical: ['#fef3f2', '#b42318'] }[tone] ?? ['#eff8ff', '#175cd3'];
  return {
    react: `<div role="${tone === 'critical' ? 'alert' : 'status'}" className="flex items-start gap-3 rounded-[${num(s, 'radius', 12)}px] border p-3.5"
  style={{ background: '${c[0]}', color: '${c[1]}', borderColor: '${c[1]}33' }}>
  <Info className="mt-0.5 size-[18px] shrink-0" />
  <div className="flex flex-col gap-1">
    ${title ? `<p className="text-sm font-semibold">${title}</p>\n    ` : ''}<p className="text-[13.5px]">${body}</p>${action ? `\n    <button className="mt-1.5 self-start text-[13.5px] font-semibold">${action}</button>` : ''}
  </div>
</div>`,
    swiftui: `HStack(alignment: .top, spacing: 12) {
    Image(systemName: "${tone === 'success' ? 'checkmark.circle.fill' : tone === 'warning' ? 'exclamationmark.triangle.fill' : tone === 'critical' ? 'exclamationmark.octagon.fill' : 'info.circle.fill'}")
    VStack(alignment: .leading, spacing: 4) {
        ${title ? `Text(${q(title)}).font(.subheadline.weight(.semibold))\n        ` : ''}Text(${q(body)}).font(.subheadline)${action ? `\n        Button(${q(action)}) { }.font(.subheadline.weight(.semibold))` : ''}
    }
}
.foregroundStyle(${swiftColor(c[1])})
.padding(14)
.frame(maxWidth: .infinity, alignment: .leading)
.background(${swiftColor(c[0])}, in: RoundedRectangle(cornerRadius: ${num(s, 'radius', 12)}, style: .continuous))`,
    compose: `Surface(color = ${kColor(c[0])}, contentColor = ${kColor(c[1])}, shape = RoundedCornerShape(${num(s, 'radius', 12)}.dp)) {
    Row(Modifier.padding(14.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        Icon(Icons.Outlined.Info, contentDescription = null)
        Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
            ${title ? `Text(${q(title)}, style = MaterialTheme.typography.titleSmall)\n            ` : ''}Text(${q(body)}, style = MaterialTheme.typography.bodyMedium)${action ? `\n            TextButton(onClick = { }) { Text(${q(action)}) }` : ''}
        }
    }
}`,
  };
};

const search: Gen = (s) => {
  const ph = str(s, 'placeholder', 'Search'), shortcut = str(s, 'shortcut'), style = str(s, 'style', 'field');
  const accent = str(s, 'accent', '#4f46e5');
  const sugg = pipes(s, 'suggestions').filter((x) => !x.startsWith('@')).map((x) => x.split('::')[0]);
  const react =
    style === 'command'
      ? `<Command className="w-[480px] overflow-hidden rounded-[14px] bg-white shadow-[0_0_0_1px_rgba(16,24,40,.08),0_18px_36px_-10px_rgba(16,24,40,.2)]">
  <div className="flex h-[52px] items-center gap-2.5 border-b border-black/[.09] px-4">
    <Search className="size-[17px] text-[#5f6672]" />
    <Command.Input placeholder=${q(ph)} className="flex-1 text-[15px] outline-none" />
    <kbd className="rounded-[5px] bg-[#f4f4f5] px-1.5 text-[11px] text-[#5f6672]">${shortcut || 'esc'}</kbd>
  </div>
  <Command.List className="p-1.5">
    <Command.Group heading="Ask AI">
      <Command.Item className="h-10 rounded-lg px-2.5 data-[selected=true]:bg-black/5"><Sparkles className="size-4" /> Ask Lumen…</Command.Item>
    </Command.Group>
    <Command.Group heading="Jump to">
${sugg.slice(1).map((x) => `      <Command.Item className="h-10 rounded-lg px-2.5 text-[13.5px] data-[selected=true]:bg-black/5">${x}</Command.Item>`).join('\n')}
    </Command.Group>
  </Command.List>
</Command>`
      : `<div className="flex items-center gap-2">
  <label className="flex h-[${num(s, 'height', 40)}px] flex-1 items-center gap-2 rounded-[${num(s, 'radius', 10)}px] bg-white px-3 shadow-[0_0_0_1px_rgba(16,24,40,.14),inset_0_1px_2px_rgba(16,24,40,.04)] focus-within:shadow-[0_0_0_1px_${accent},0_0_0_4px_${accent}2e]">
    <Search className="size-4 text-[#99a0aa]" />
    <input type="search" placeholder=${q(ph)} className="flex-1 bg-transparent text-[14px] outline-none placeholder:text-[#99a0aa]" />${shortcut ? `\n    <kbd className="rounded-[5px] bg-[#f4f4f5] px-1.5 text-[11px] text-[#5f6672]">${shortcut}</kbd>` : ''}
  </label>${bool(s, 'filter') ? `\n  <button className="relative flex h-[${num(s, 'height', 40)}px] items-center gap-1.5 rounded-[${num(s, 'radius', 10)}px] bg-white px-3 text-[13px] font-medium shadow-[0_0_0_1px_rgba(16,24,40,.09),0_1px_2px_rgba(16,24,40,.06)]">\n    <ListFilter className="size-3.5" /> Filter${str(s, 'filterCount') ? `\n    <span className="absolute -right-1.5 -top-1.5 grid size-[18px] place-items-center rounded-full bg-[${accent}] text-[11px] font-semibold text-white">${str(s, 'filterCount')}</span>` : ''}\n  </button>` : ''}
</div>${sugg.length && style !== 'command' ? `\n{/* suggestions: ${sugg.join(' · ')} */}` : ''}`;
  const swiftui = `NavigationStack {
    List(results) { item in Text(item.name) }
        .navigationTitle(${q(str(s, 'title', 'Search'))})
        .searchable(text: $query, prompt: ${q(ph)})${list(s, 'scopes').length ? `\n        .searchScopes($scope) {\n${list(s, 'scopes').map((x, i) => `            Text(${q(x)}).tag(${i})`).join('\n')}\n        }` : ''}${sugg.length ? `\n        .searchSuggestions {\n${sugg.map((x) => `            Text(${q(x)}).searchCompletion(${q(x)})`).join('\n')}\n        }` : ''}${style === 'ios26' ? '\n        // iOS 26: on iPhone the search field sits in the bottom toolbar as Liquid Glass\n        .searchToolbarBehavior(.minimize)' : ''}
}`;
  const compose = `SearchBar(
    inputField = {
        SearchBarDefaults.InputField(
            query = query, onQueryChange = { query = it }, onSearch = { expanded = false },
            expanded = expanded, onExpandedChange = { expanded = it },
            placeholder = { Text(${q(ph)}) },
            leadingIcon = { Icon(${style === 'm3' ? 'Icons.Default.Menu' : 'Icons.Default.Search'}, null) },
            trailingIcon = { ${style === 'm3' ? 'UserAvatar()' : 'Icon(Icons.Outlined.Mic, null)'} },
        )
    },
    expanded = expanded,
    onExpandedChange = { expanded = it },
) {
${(sugg.length ? sugg : ['Recent search']).map((x) => `    ListItem(headlineContent = { Text(${q(x)}) }, leadingContent = { Icon(Icons.Outlined.History, null) }, modifier = Modifier.clickable { query = ${q(x)}; expanded = false })`).join('\n')}
}${bool(s, 'filter') ? `\nFilledTonalIconButton(onClick = { }) { BadgedBox(badge = { Badge { Text("${str(s, 'filterCount', '2')}") } }) { Icon(Icons.Outlined.Tune, null) } }` : ''}`;
  return { react, swiftui, compose };
};

const empty: Gen = (s) => {
  const title = str(s, 'title', 'Nothing here yet'), body = str(s, 'body'), action = str(s, 'action'), icon = str(s, 'icon', 'Inbox');
  return {
    react: `<div className="flex flex-col items-center gap-3.5 rounded-2xl border border-dashed border-gray-300 p-8 text-center">
  <span className="grid size-14 place-items-center rounded-2xl" style={{ background: '${str(s, 'accent', '#3b5bdb')}1a', color: '${str(s, 'accent', '#3b5bdb')}' }}>
    <${icon} className="size-6" />
  </span>
  <h3 className="text-[17px] font-semibold">${title}</h3>
  <p className="max-w-[300px] text-sm text-gray-500">${body}</p>${action ? `\n  <button className="mt-2 h-10 rounded-lg px-4 text-sm font-semibold text-white" style={{ background: '${str(s, 'accent', '#3b5bdb')}' }}>${action}</button>` : ''}
</div>`,
    swiftui: `ContentUnavailableView {
    Label(${q(title)}, systemImage: "tray")
} description: {
    Text(${q(body)})
}${action ? ` actions: {
    Button(${q(action)}) { }.buttonStyle(.borderedProminent)
}` : ''}`,
    compose: `Column(
    Modifier.fillMaxWidth().padding(32.dp),
    horizontalAlignment = Alignment.CenterHorizontally,
    verticalArrangement = Arrangement.spacedBy(12.dp),
) {
    Icon(Icons.Outlined.Inbox, null, Modifier.size(48.dp), tint = MaterialTheme.colorScheme.primary)
    Text(${q(title)}, style = MaterialTheme.typography.titleMedium)
    Text(${q(body)}, style = MaterialTheme.typography.bodyMedium, textAlign = TextAlign.Center)${action ? `\n    Button(onClick = { }) { Text(${q(action)}) }` : ''}
}`,
  };
};

export const CODEGEN: Record<string, Gen> = {
  button,
  input,
  dropdown,
  toggle,
  checkbox,
  table,
  card,
  'list-row': listRow,
  modal,
  toast,
  'bottom-sheet': sheet,
  avatar,
  accordion,
  progress,
  checklist,
  options,
  segmented,
  banner,
  search,
  empty,
};
