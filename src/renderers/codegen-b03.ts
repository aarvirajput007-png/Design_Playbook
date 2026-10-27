/**
 * Code generators for batch 03 (OTP, password, phone, address, combobox, multi-select,
 * file upload, text area, amount, signature). Each returns React + Tailwind, SwiftUI and
 * Jetpack Compose (Material 3) snippets that reflect the variation's spec.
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
const accentOf = (s: ComponentSpec) => {
  const k = str(s, 'kind');
  return str(s, 'accent', k.startsWith('ios') ? '#007aff' : k.startsWith('m3') ? '#6750a4' : '#3b5bdb');
};
/** Swift/Kotlin string literal (JSON escaping is compatible for our copy). */
const lit = q;

/* ---------------- OTP input ---------------- */
const otp: Gen = (s) => {
  const len = num(s, 'length', 6);
  const accent = accentOf(s);
  const title = str(s, 'title', 'Enter verification code');
  const subtitle = str(s, 'subtitle', 'We sent you a code.');
  const timer = str(s, 'timer', '0:30');
  return {
    react: `import { useRef, useState } from 'react';

const LENGTH = ${len};

export function OtpInput({ onComplete }: { onComplete: (code: string) => void }) {
  const [digits, setDigits] = useState<string[]>(Array(LENGTH).fill(''));
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  const set = (i: number, v: string) => {
    const chars = v.replace(/\\D/g, '').split('');
    if (!chars.length) return;
    const next = [...digits];
    chars.slice(0, LENGTH - i).forEach((c, k) => (next[i + k] = c)); // handles paste + SMS autofill
    setDigits(next);
    refs.current[Math.min(i + chars.length, LENGTH - 1)]?.focus();
    if (next.every(Boolean)) onComplete(next.join(''));
  };

  return (
    <fieldset className="flex flex-col items-center gap-4">
      <legend className="text-center">
        <span className="block text-xl font-semibold text-[#101828]">${title}</span>
        <span className="block text-sm text-[#667085]">${subtitle}</span>
      </legend>
      <div className="flex gap-2.5">
        {digits.map((d, i) => (
          <input
            key={i}
            ref={(el) => { refs.current[i] = el; }}
            value={d}
            inputMode="numeric"
            autoComplete={i === 0 ? 'one-time-code' : 'off'}
            aria-label={\`Digit \${i + 1} of \${LENGTH}\`}
            maxLength={LENGTH}
            onChange={(e) => set(i, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Backspace' && !d && i > 0) refs.current[i - 1]?.focus();
            }}
            className="h-[60px] w-[52px] rounded-[10px] border border-[#d0d5dd] text-center text-[28px] font-semibold tabular-nums outline-none focus:border-[${accent}] focus:ring-4 focus:ring-[${accent}]/15"
          />
        ))}
      </div>
      <p className="text-sm text-[#667085]" aria-live="polite">Didn’t get a code? Resend in ${timer}</p>
    </fieldset>
  );
}`,
    swiftui: `struct OTPView: View {
    @State private var code = ""
    @FocusState private var focused: Bool
    private let length = ${len}

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text(${lit(title)}).font(.largeTitle.bold())
            Text(${lit(subtitle)}).foregroundStyle(.secondary)
            ZStack {
                // One hidden field drives the boxes so QuickType "From Messages" fills every digit.
                TextField("", text: $code)
                    .keyboardType(.numberPad)
                    .textContentType(.oneTimeCode)
                    .focused($focused)
                    .opacity(0.01)
                    .onChange(of: code) { _, v in code = String(v.filter(\\.isNumber).prefix(length)) }
                HStack(spacing: 8) {
                    ForEach(0..<length, id: \\.self) { i in
                        let chars = Array(code)
                        Text(i < chars.count ? String(chars[i]) : "")
                            .font(.title.weight(.semibold))
                            .frame(width: 46, height: 56)
                            .background(Color(.tertiarySystemFill), in: .rect(cornerRadius: 12))
                            .overlay {
                                RoundedRectangle(cornerRadius: 12)
                                    .stroke(i == chars.count && focused ? ${swiftColor(accent)} : .clear, lineWidth: 2)
                            }
                    }
                }
                .onTapGesture { focused = true }
            }
            Text("Resend code in ${timer}").foregroundStyle(.secondary)
        }
        .padding()
        .onAppear { focused = true }
    }
}`,
    compose: `@Composable
fun OtpInput(onComplete: (String) -> Unit) {
    var code by remember { mutableStateOf("") }
    val length = ${len}
    Column(Modifier.padding(24.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text(${lit(title)}, style = MaterialTheme.typography.headlineMedium)
        Text(${lit(subtitle)}, color = MaterialTheme.colorScheme.onSurfaceVariant)
        BasicTextField(
            value = code,
            onValueChange = { v ->
                code = v.filter(Char::isDigit).take(length)
                if (code.length == length) onComplete(code)
            },
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.NumberPassword),
            modifier = Modifier.semantics { contentType = ContentType.SmsOtpCode },
            decorationBox = {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    repeat(length) { i ->
                        val active = i == code.length
                        Box(
                            Modifier
                                .size(46.dp, 56.dp)
                                .border(
                                    if (active) 2.dp else 1.dp,
                                    if (active) ${kColor(accent)} else MaterialTheme.colorScheme.outline,
                                    RoundedCornerShape(12.dp),
                                ),
                            contentAlignment = Alignment.Center,
                        ) { Text(code.getOrNull(i)?.toString() ?: "", style = MaterialTheme.typography.headlineSmall) }
                    }
                }
            },
        )
        TextButton(onClick = {}, enabled = false) { Text("Resend code in ${timer}") }
    }
}`,
  };
};

/* ---------------- Password field ---------------- */
const password: Gen = (s) => {
  const accent = accentOf(s);
  const label = str(s, 'label', 'Password');
  const reqs = pipes(s, 'reqs').length ? pipes(s, 'reqs') : ['At least 12 characters', 'One uppercase letter', 'One number or symbol'];
  const tests = reqs.map((r) => {
    const l = r.toLowerCase();
    const n = l.match(/(\d+)/)?.[1];
    if (n && /char/.test(l)) return `(v: string) => v.length >= ${n}`;
    if (/upper/.test(l) && /lower/.test(l)) return '(v: string) => /[a-z]/.test(v) && /[A-Z]/.test(v)';
    if (/upper/.test(l)) return '(v: string) => /[A-Z]/.test(v)';
    if (/symbol/.test(l) && /number/.test(l)) return '(v: string) => /[\\d\\W]/.test(v)';
    if (/number/.test(l)) return '(v: string) => /\\d/.test(v)';
    if (/symbol/.test(l)) return '(v: string) => /\\W/.test(v)';
    return '(v: string) => v.length > 0';
  });
  return {
    react: `import { useState } from 'react';

const RULES: [string, (v: string) => boolean][] = [
${reqs.map((r, i) => `  [${q(r)}, ${tests[i]}],`).join('\n')}
];
const LABELS = ['Weak', 'Fair', 'Good', 'Strong'];
const TONES = ['#f04438', '#f79009', '#eaaa08', '#17b26a'];

export function PasswordField() {
  const [value, setValue] = useState('');
  const [show, setShow] = useState(false);
  const [caps, setCaps] = useState(false);
  const score = RULES.filter(([, t]) => t(value)).length;
  const level = Math.max(0, Math.round((score / RULES.length) * 4) - 1);

  return (
    <div className="flex w-[340px] flex-col gap-2">
      <label htmlFor="pw" className="text-sm font-medium text-[#344054]">${label}</label>
      <div className="flex h-11 items-center rounded-lg border border-[#d0d5dd] pl-3.5 pr-1.5 focus-within:border-[${accent}] focus-within:ring-4 focus-within:ring-[${accent}]/15">
        <input
          id="pw"
          type={show ? 'text' : 'password'}
          autoComplete="new-password"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyUp={(e) => setCaps(e.getModifierState('CapsLock'))}
          aria-describedby="pw-rules pw-caps"
          className="flex-1 bg-transparent text-[15px] outline-none"
        />
        <button type="button" onClick={() => setShow(!show)} aria-pressed={show} className="rounded-md px-2 py-1 text-[13px] font-semibold text-[#667085]">
          {show ? 'Hide' : 'Show'}
        </button>
      </div>
      {caps && <p id="pw-caps" role="status" className="text-[13px] text-[#b54708]">Caps Lock is on</p>}
      <div className="flex gap-1.5" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="h-1 flex-1 rounded-full" style={{ background: value && i <= level ? TONES[level] : '#eaecf0' }} />
        ))}
      </div>
      <p className="text-[13px] text-[#667085]" aria-live="polite">Strength: {value ? LABELS[level] : '—'}</p>
      <ul id="pw-rules" className="flex flex-col gap-1.5">
        {RULES.map(([r, t]) => (
          <li key={r} className={\`text-sm \${t(value) ? 'text-[#079455]' : 'text-[#667085]'}\`}>
            {t(value) ? '✓' : '–'} {r}<span className="sr-only">{t(value) ? ' (met)' : ' (not met)'}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}`,
    swiftui: `struct PasswordField: View {
    @State private var password = ""
    @State private var show = false
    private let rules: [(String, (String) -> Bool)] = [
${reqs.map((r, i) => `        (${lit(r)}, ${swiftRule(r, i)}),`).join('\n')}
    ]

    var body: some View {
        Form {
            Section {
                HStack {
                    Group {
                        if show { TextField(${lit(label)}, text: $password) }
                        else { SecureField(${lit(label)}, text: $password) }
                    }
                    .textContentType(.newPassword)
                    .autocorrectionDisabled()
                    .textInputAutocapitalization(.never)
                    Button { show.toggle() } label: { Image(systemName: show ? "eye.slash" : "eye") }
                        .buttonStyle(.plain).foregroundStyle(.secondary)
                        .accessibilityLabel(show ? "Hide password" : "Show password")
                }
            } footer: {
                VStack(alignment: .leading, spacing: 6) {
                    ProgressView(value: Double(rules.filter { $0.1(password) }.count), total: Double(rules.count))
                        .tint(${swiftColor(accent)})
                    ForEach(rules, id: \\.0) { rule in
                        Label(rule.0, systemImage: rule.1(password) ? "checkmark.circle.fill" : "circle")
                            .foregroundStyle(rule.1(password) ? .green : .secondary)
                    }
                }
            }
        }
    }
}`,
    compose: `@Composable
fun PasswordField() {
    var value by rememberSaveable { mutableStateOf("") }
    var visible by rememberSaveable { mutableStateOf(false) }
    val rules = listOf<Pair<String, (String) -> Boolean>>(
${reqs.map((r, i) => `        ${lit(r)} to ${kotlinRule(r, i)},`).join('\n')}
    )
    val met = rules.count { it.second(value) }
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        OutlinedTextField(
            value = value,
            onValueChange = { value = it },
            label = { Text(${lit(label)}) },
            singleLine = true,
            visualTransformation = if (visible) VisualTransformation.None else PasswordVisualTransformation(),
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password),
            trailingIcon = {
                IconButton(onClick = { visible = !visible }) {
                    Icon(
                        if (visible) Icons.Outlined.VisibilityOff else Icons.Outlined.Visibility,
                        contentDescription = if (visible) "Hide password" else "Show password",
                    )
                }
            },
        )
        LinearProgressIndicator(progress = { met / rules.size.toFloat() }, color = ${kColor(accent)}, modifier = Modifier.fillMaxWidth())
        rules.forEach { (label, test) ->
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Icon(
                    if (test(value)) Icons.Filled.CheckCircle else Icons.Outlined.Circle,
                    contentDescription = null,
                    tint = if (test(value)) ${kColor(accent)} else MaterialTheme.colorScheme.outline,
                )
                Text(label, style = MaterialTheme.typography.bodyMedium)
            }
        }
    }
}`,
  };
};
function swiftRule(r: string, _i: number): string {
  const l = r.toLowerCase();
  const n = l.match(/(\d+)/)?.[1];
  if (n && /char/.test(l)) return `{ $0.count >= ${n} }`;
  if (/upper/.test(l) && /lower/.test(l)) return '{ $0.contains(where: \\.isUppercase) && $0.contains(where: \\.isLowercase) }';
  if (/upper/.test(l)) return '{ $0.contains(where: \\.isUppercase) }';
  if (/number/.test(l) && /symbol/.test(l)) return '{ $0.contains(where: { $0.isNumber || $0.isPunctuation || $0.isSymbol }) }';
  if (/number/.test(l)) return '{ $0.contains(where: \\.isNumber) }';
  if (/symbol/.test(l)) return '{ $0.contains(where: { $0.isPunctuation || $0.isSymbol }) }';
  return '{ !$0.isEmpty }';
}
function kotlinRule(r: string, _i: number): string {
  const l = r.toLowerCase();
  const n = l.match(/(\d+)/)?.[1];
  if (n && /char/.test(l)) return `{ it.length >= ${n} }`;
  if (/upper/.test(l) && /lower/.test(l)) return '{ it.any(Char::isUpperCase) && it.any(Char::isLowerCase) }';
  if (/upper/.test(l)) return '{ it.any(Char::isUpperCase) }';
  if (/number/.test(l) && /symbol/.test(l)) return '{ it.any { c -> !c.isLetter() } }';
  if (/number/.test(l)) return '{ it.any(Char::isDigit) }';
  if (/symbol/.test(l)) return '{ it.any { c -> !c.isLetterOrDigit() } }';
  return '{ it.isNotEmpty() }';
}

/* ---------------- Phone input ---------------- */
const phone: Gen = (s) => {
  const accent = accentOf(s);
  const flags = pipes(s, 'flags');
  const names = pipes(s, 'names');
  const dials = pipes(s, 'dials');
  const countries = names.length
    ? names.map((n, i) => [flags[i] ?? '', n, dials[i] ?? ''])
    : [[str(s, 'flag', '🇺🇸'), str(s, 'country', 'United States'), str(s, 'dial', '+1')], ['🇬🇧', 'United Kingdom', '+44'], ['🇩🇪', 'Germany', '+49']];
  const number = str(s, 'number', '(415) 555-0132');
  const helper = str(s, 'helper', 'We’ll text you a code to confirm.');
  return {
    react: `import { useState } from 'react';

const COUNTRIES = ${JSON.stringify(countries.map(([flag, name, dial]) => ({ flag, name, dial })))};

export function PhoneInput() {
  const [country, setCountry] = useState(COUNTRIES[0]);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [number, setNumber] = useState(${q(number)});
  const results = COUNTRIES.filter((c) => c.name.toLowerCase().includes(query.toLowerCase()) || c.dial.includes(query));

  return (
    <div className="relative flex w-[340px] flex-col gap-1.5">
      <label htmlFor="tel" className="text-sm font-medium text-[#344054]">Phone number</label>
      <div className="flex h-11 rounded-lg border border-[#d0d5dd] focus-within:border-[${accent}] focus-within:ring-4 focus-within:ring-[${accent}]/15">
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-label={\`Country: \${country.name} \${country.dial}\`}
          onClick={() => setOpen(!open)}
          className="flex items-center gap-1.5 border-r border-[#d0d5dd] px-3 text-[15px]"
        >
          <span aria-hidden>{country.flag}</span>{country.dial} ▾
        </button>
        <input id="tel" type="tel" autoComplete="tel-national" inputMode="tel" value={number} onChange={(e) => setNumber(e.target.value)} className="flex-1 px-3 text-[15px] tabular-nums outline-none" />
      </div>
      <p className="text-[13px] text-[#667085]">${helper}</p>
      {open && (
        <div className="absolute top-[74px] z-10 w-[300px] rounded-xl bg-white shadow-lg ring-1 ring-[#eaecf0]">
          <input autoFocus placeholder="Search countries" aria-label="Search countries" value={query} onChange={(e) => setQuery(e.target.value)} className="h-11 w-full border-b border-[#eaecf0] px-3 text-sm outline-none" />
          <ul role="listbox" className="max-h-64 overflow-auto p-1">
            {results.map((c) => (
              <li key={c.name} role="option" aria-selected={c === country} onClick={() => { setCountry(c); setOpen(false); }} className="flex h-10 cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-sm hover:bg-[#f2f4f7]">
                <span aria-hidden>{c.flag}</span><span className="flex-1">{c.name}</span><span className="text-[#667085]">{c.dial}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}`,
    swiftui: `struct Country: Identifiable, Hashable { let flag: String; let name: String; let dial: String; var id: String { name } }

struct PhoneNumberView: View {
    private let countries = [
${countries.map(([f, n, d]) => `        Country(flag: ${lit(f)}, name: ${lit(n)}, dial: ${lit(d)}),`).join('\n')}
    ]
    @State private var country: Country? = nil
    @State private var number = ${lit(number)}
    @State private var picking = false
    @State private var query = ""

    var body: some View {
        let current = country ?? countries[0]
        Form {
            Section {
                Button { picking = true } label: {
                    LabeledContent("Country/Region", value: "\\(current.flag) \\(current.name)")
                }
                HStack {
                    Text(current.dial).monospacedDigit()
                    Divider()
                    TextField("Phone number", text: $number)
                        .keyboardType(.phonePad)
                        .textContentType(.telephoneNumber)
                }
            } footer: { Text(${lit(helper)}) }
        }
        .tint(${swiftColor(accent)})
        .sheet(isPresented: $picking) {
            NavigationStack {
                List(countries.filter { query.isEmpty || $0.name.localizedCaseInsensitiveContains(query) }) { c in
                    Button { country = c; picking = false } label: {
                        HStack {
                            Text(c.flag); Text(c.name).foregroundStyle(.primary)
                            Spacer(); Text(c.dial).foregroundStyle(.secondary)
                            if c == current { Image(systemName: "checkmark") }
                        }
                    }
                }
                .searchable(text: $query)
                .navigationTitle("Country/Region")
                .navigationBarTitleDisplayMode(.inline)
            }
        }
    }
}`,
    compose: `data class Country(val flag: String, val name: String, val dial: String)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun PhoneInput() {
    val countries = listOf(
${countries.map(([f, n, d]) => `        Country(${lit(f)}, ${lit(n)}, ${lit(d)}),`).join('\n')}
    )
    var country by remember { mutableStateOf(countries.first()) }
    var expanded by remember { mutableStateOf(false) }
    var number by rememberSaveable { mutableStateOf(${lit(number)}) }
    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        ExposedDropdownMenuBox(expanded = expanded, onExpandedChange = { expanded = it }, modifier = Modifier.width(120.dp)) {
            OutlinedTextField(
                value = "\${country.flag} \${country.dial}",
                onValueChange = {},
                readOnly = true,
                label = { Text("Country") },
                trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded) },
                modifier = Modifier.menuAnchor(MenuAnchorType.PrimaryNotEditable),
            )
            ExposedDropdownMenu(expanded = expanded, onDismissRequest = { expanded = false }) {
                countries.forEach { c ->
                    DropdownMenuItem(
                        text = { Text("\${c.flag}  \${c.name}") },
                        trailingIcon = { Text(c.dial) },
                        onClick = { country = c; expanded = false },
                    )
                }
            }
        }
        OutlinedTextField(
            value = number,
            onValueChange = { number = it },
            label = { Text("Phone number") },
            supportingText = { Text(${lit(helper)}) },
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Phone),
            colors = OutlinedTextFieldDefaults.colors(focusedBorderColor = ${kColor(accent)}),
            singleLine = true,
            modifier = Modifier.weight(1f),
        )
    }
}`,
  };
};

/* ---------------- Address autocomplete ---------------- */
const address: Gen = (s) => {
  const accent = accentOf(s);
  const sugg = pipes(s, 'sugg').length ? pipes(s, 'sugg') : [str(s, 'address', '350 Mission Street')];
  const subs = pipes(s, 'subs').length ? pipes(s, 'subs') : [str(s, 'city', 'San Francisco, CA 94105')];
  const label = str(s, 'label', 'Delivery address');
  const query = str(s, 'query', sugg[0].slice(0, 6));
  const manual = str(s, 'manual', 'Enter address manually');
  const items = sugg.map((m, i) => ({ main: m, sub: subs[i] ?? '' }));
  return {
    react: `import { useId, useState } from 'react';

type Place = { main: string; sub: string };
// Replace with your geocoder's autocomplete endpoint (debounce ~200ms).
const fetchSuggestions = async (q: string): Promise<Place[]> =>
  ${JSON.stringify(items)}.filter((p) => p.main.toLowerCase().includes(q.toLowerCase()));

function Bold({ text, q }: { text: string; q: string }) {
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0 || !q) return <>{text}</>;
  return <>{text.slice(0, i)}<b className="font-semibold">{text.slice(i, i + q.length)}</b>{text.slice(i + q.length)}</>;
}

export function AddressAutocomplete({ onSelect, onManual }: { onSelect: (p: Place) => void; onManual: () => void }) {
  const id = useId();
  const [q, setQ] = useState(${q(query)});
  const [items, setItems] = useState<Place[]>([]);
  const [active, setActive] = useState(0);

  return (
    <div className="flex w-[360px] flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-[#344054]">${label}</label>
      <input
        id={id}
        role="combobox"
        aria-expanded={items.length > 0}
        aria-controls={id + '-list'}
        {...(items.length ? { 'aria-activedescendant': \`\${id}-\${active}\` } : {})}
        autoComplete="street-address"
        value={q}
        onChange={async (e) => { setQ(e.target.value); setItems(await fetchSuggestions(e.target.value)); setActive(0); }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') setActive((a) => Math.min(a + 1, items.length - 1));
          if (e.key === 'ArrowUp') setActive((a) => Math.max(a - 1, 0));
          if (e.key === 'Enter' && items[active]) onSelect(items[active]);
        }}
        className="h-11 rounded-lg border border-[#d0d5dd] px-3 text-[15px] outline-none focus:border-[${accent}] focus:ring-4 focus:ring-[${accent}]/15"
      />
      {items.length > 0 && (
        <div className="rounded-xl bg-white shadow-lg ring-1 ring-[#eaecf0]">
          <ul id={id + '-list'} role="listbox" className="p-1">
            {items.map((p, i) => (
              <li key={p.main} id={\`\${id}-\${i}\`} role="option" aria-selected={i === active} onMouseDown={() => onSelect(p)} className="flex flex-col rounded-lg px-3 py-2 aria-selected:bg-[${accent}]/10">
                <span className="text-sm text-[#101828]"><Bold text={p.main} q={q} /></span>
                <span className="text-[13px] text-[#667085]">{p.sub}</span>
              </li>
            ))}
          </ul>
          <button type="button" onClick={onManual} className="w-full border-t border-[#eaecf0] px-3.5 py-2.5 text-left text-[13px] font-semibold text-[${accent}]">${manual}</button>
        </div>
      )}
    </div>
  );
}`,
    swiftui: `import MapKit

@Observable final class AddressCompleter: NSObject, MKLocalSearchCompleterDelegate {
    var results: [MKLocalSearchCompletion] = []
    private let completer = MKLocalSearchCompleter()
    var query = "" { didSet { completer.queryFragment = query } }
    override init() { super.init(); completer.delegate = self; completer.resultTypes = .address }
    func completerDidUpdateResults(_ c: MKLocalSearchCompleter) { results = c.results }
}

struct AddressSearchView: View {
    @State private var model = AddressCompleter()
    @Environment(\\.dismiss) private var dismiss

    var body: some View {
        NavigationStack {
            List {
                ForEach(model.results, id: \\.self) { r in
                    Button { dismiss() } label: {
                        VStack(alignment: .leading) {
                            Text(highlighted(r.title, ranges: r.titleHighlightRanges))
                            Text(r.subtitle).font(.subheadline).foregroundStyle(.secondary)
                        }
                    }
                    .tint(.primary)
                }
                Button(${lit(manual)}) {}
            }
            .searchable(text: $model.query, prompt: ${lit(label)})
            .onAppear { model.query = ${lit(query)} }
            .navigationTitle(${lit(label)})
            .navigationBarTitleDisplayMode(.inline)
        }
        .tint(${swiftColor(accent)})
    }

    private func highlighted(_ text: String, ranges: [NSValue]) -> AttributedString {
        var a = AttributedString(text)
        for v in ranges {
            if let r = Range(v.rangeValue, in: text), let ar = Range(r, in: a) { a[ar].font = .body.bold() }
        }
        return a
    }
}`,
    compose: `data class Place(val main: String, val sub: String)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AddressAutocomplete(onSelect: (Place) -> Unit, onManual: () -> Unit) {
    val all = listOf(
${items.map((p) => `        Place(${lit(p.main)}, ${lit(p.sub)}),`).join('\n')}
    )
    var query by rememberSaveable { mutableStateOf(${lit(query)}) }
    var expanded by remember { mutableStateOf(true) }
    val results = all.filter { it.main.contains(query, ignoreCase = true) }
    ExposedDropdownMenuBox(expanded = expanded && results.isNotEmpty(), onExpandedChange = { expanded = it }) {
        OutlinedTextField(
            value = query,
            onValueChange = { query = it; expanded = true },
            label = { Text(${lit(label)}) },
            leadingIcon = { Icon(Icons.Outlined.Place, contentDescription = null) },
            singleLine = true,
            colors = OutlinedTextFieldDefaults.colors(focusedBorderColor = ${kColor(accent)}),
            modifier = Modifier.menuAnchor(MenuAnchorType.PrimaryEditable).fillMaxWidth(),
        )
        ExposedDropdownMenu(expanded = expanded && results.isNotEmpty(), onDismissRequest = { expanded = false }) {
            results.forEach { p ->
                val start = p.main.indexOf(query, ignoreCase = true)
                DropdownMenuItem(
                    text = {
                        Column {
                            Text(buildAnnotatedString {
                                append(p.main)
                                if (start >= 0) addStyle(SpanStyle(fontWeight = FontWeight.Bold), start, start + query.length)
                            })
                            Text(p.sub, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                    },
                    onClick = { query = p.main; expanded = false; onSelect(p) },
                )
            }
            HorizontalDivider()
            DropdownMenuItem(
                text = { Text(${lit(manual)}, color = ${kColor(accent)}) },
                leadingIcon = { Icon(Icons.Outlined.Edit, contentDescription = null) },
                onClick = onManual,
            )
        }
    }
}`,
  };
};

/* ---------------- Combobox ---------------- */
const combobox: Gen = (s) => {
  const accent = accentOf(s);
  const options = pipes(s, 'options').length ? pipes(s, 'options') : ['Design', 'Engineering', 'Marketing'];
  const label = str(s, 'label', 'Project');
  const query = str(s, 'query');
  const create = str(s, 'create', 'Create');
  const empty = str(s, 'kind').includes('empty');
  return {
    react: `import { useId, useState } from 'react';

export function Combobox({ options = ${JSON.stringify(empty ? [] : options)}, onCreate }: { options?: string[]; onCreate: (v: string) => void }) {
  const id = useId();
  const [query, setQuery] = useState(${q(query)});
  const [value, setValue] = useState<string | null>(null);
  const [active, setActive] = useState(0);
  const matches = options.filter((o) => o.toLowerCase().includes(query.toLowerCase()));
  const exact = options.some((o) => o.toLowerCase() === query.trim().toLowerCase());
  const rows = [...matches, ...(query && !exact ? ['__create'] : [])];
  const pick = (r: string) => (r === '__create' ? onCreate(query.trim()) : (setValue(r), setQuery(r)));

  return (
    <div className="flex w-[340px] flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-[#344054]">${label}</label>
      <input
        id={id}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded="true"
        aria-controls={id + '-lb'}
        {...(rows.length ? { 'aria-activedescendant': \`\${id}-\${active}\` } : {})}
        value={query}
        onChange={(e) => { setQuery(e.target.value); setActive(0); }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, rows.length - 1)); }
          if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
          if (e.key === 'Enter' && rows[active]) pick(rows[active]);
        }}
        className="h-11 rounded-lg border border-[#d0d5dd] px-3 text-[15px] outline-none focus:border-[${accent}] focus:ring-4 focus:ring-[${accent}]/15"
      />
      <ul id={id + '-lb'} role="listbox" className="rounded-xl bg-white p-1 shadow-lg ring-1 ring-[#eaecf0]">
        {rows.length === 0 && <li className="px-3 py-6 text-center text-sm text-[#667085]">No results</li>}
        {rows.map((r, i) => (
          <li
            key={r}
            id={\`\${id}-\${i}\`}
            role="option"
            aria-selected={r === value}
            onMouseDown={() => pick(r)}
            className={\`flex h-10 items-center justify-between rounded-md px-3 text-sm \${i === active ? 'bg-[#f2f4f7]' : ''} \${r === '__create' ? 'font-semibold text-[${accent}]' : 'text-[#101828]'}\`}
          >
            {r === '__create' ? \`+ ${create} “\${query.trim()}”\` : r}
            {r === value && <span aria-hidden>✓</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}`,
    swiftui: `struct ComboboxSheet: View {
    @State private var items: [String] = ${JSON.stringify(empty ? [] : options)}
    @State private var selection: String?
    @State private var query = ${lit(query)}

    private var matches: [String] { query.isEmpty ? items : items.filter { $0.localizedCaseInsensitiveContains(query) } }

    var body: some View {
        NavigationStack {
            List {
                ForEach(matches, id: \\.self) { item in
                    Button { selection = item } label: {
                        HStack {
                            Text(item).foregroundStyle(.primary)
                            Spacer()
                            if item == selection { Image(systemName: "checkmark").foregroundStyle(.tint) }
                        }
                    }
                }
                if !query.isEmpty && !items.contains(where: { $0.caseInsensitiveCompare(query) == .orderedSame }) {
                    Button { items.append(query); selection = query } label: {
                        Label("${create} “\\(query)”", systemImage: "plus.circle")
                    }
                }
            }
            .overlay {
                if matches.isEmpty && query.isEmpty == false && items.isEmpty {
                    ContentUnavailableView.search(text: query)
                }
            }
            .searchable(text: $query)
            .navigationTitle(${lit(label)})
            .navigationBarTitleDisplayMode(.inline)
        }
        .tint(${swiftColor(accent)})
    }
}`,
    compose: `@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun Combobox(onCreate: (String) -> Unit) {
    val options = remember { mutableStateListOf(${(empty ? [] : options).map(lit).join(', ')}) }
    var query by rememberSaveable { mutableStateOf(${lit(query)}) }
    var expanded by remember { mutableStateOf(true) }
    val matches = options.filter { it.contains(query, ignoreCase = true) }
    val canCreate = query.isNotBlank() && options.none { it.equals(query.trim(), ignoreCase = true) }

    ExposedDropdownMenuBox(expanded = expanded, onExpandedChange = { expanded = it }) {
        OutlinedTextField(
            value = query,
            onValueChange = { query = it; expanded = true },
            label = { Text(${lit(label)}) },
            trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded) },
            singleLine = true,
            colors = OutlinedTextFieldDefaults.colors(focusedBorderColor = ${kColor(accent)}),
            modifier = Modifier.menuAnchor(MenuAnchorType.PrimaryEditable).fillMaxWidth(),
        )
        ExposedDropdownMenu(expanded = expanded, onDismissRequest = { expanded = false }) {
            if (matches.isEmpty()) {
                DropdownMenuItem(text = { Text("No matches", color = MaterialTheme.colorScheme.onSurfaceVariant) }, onClick = {}, enabled = false)
            }
            matches.forEach { option ->
                DropdownMenuItem(text = { Text(option) }, onClick = { query = option; expanded = false })
            }
            if (canCreate) {
                HorizontalDivider()
                DropdownMenuItem(
                    text = { Text("${create} “\${query.trim()}”", color = ${kColor(accent)}) },
                    leadingIcon = { Icon(Icons.Filled.Add, contentDescription = null, tint = ${kColor(accent)}) },
                    onClick = { options.add(query.trim()); onCreate(query.trim()); expanded = false },
                )
            }
        }
    }
}`,
  };
};

/* ---------------- Multi-select ---------------- */
const multiSelect: Gen = (s) => {
  const accent = accentOf(s);
  const label = str(s, 'label', 'Labels');
  const tags = pipes(s, 'tags');
  const raw = pipes(s, 'options');
  const groups: { head: string; items: string[] }[] = [];
  raw.forEach((o) => {
    if (o.startsWith('#')) groups.push({ head: o.replace(/^#✦?\s*/, ''), items: [] });
    else {
      if (!groups.length) groups.push({ head: 'Options', items: [] });
      groups[groups.length - 1].items.push(o.split('—')[0].trim());
    }
  });
  if (!groups.length) groups.push({ head: 'Options', items: ['Design', 'Engineering'] });
  return {
    react: `import { useState } from 'react';

const GROUPS = ${JSON.stringify(groups)};

export function MultiSelect() {
  const [selected, setSelected] = useState<string[]>(${JSON.stringify(tags)});
  const [query, setQuery] = useState('');
  const toggle = (v: string) => setSelected((s) => (s.includes(v) ? s.filter((x) => x !== v) : [...s, v]));

  return (
    <div className="flex w-[360px] flex-col gap-1.5">
      <span id="ms-label" className="text-sm font-medium text-[#344054]">${label}</span>
      <div className="flex min-h-11 flex-wrap items-center gap-1.5 rounded-lg border border-[#d0d5dd] p-1.5 focus-within:border-[${accent}] focus-within:ring-4 focus-within:ring-[${accent}]/15">
        {selected.map((v) => (
          <span key={v} className="flex h-7 items-center gap-1.5 rounded-md bg-[#f2f4f7] pl-2.5 pr-1.5 text-[13.5px] font-medium text-[#344054]">
            {v}
            <button type="button" aria-label={\`Remove \${v}\`} onClick={() => toggle(v)} className="text-[#98a2b3]">×</button>
          </span>
        ))}
        <input
          aria-labelledby="ms-label"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Backspace' && !query && setSelected((s) => s.slice(0, -1))}
          className="min-w-[60px] flex-1 px-1 text-sm outline-none"
        />
      </div>
      <div role="listbox" aria-multiselectable="true" aria-labelledby="ms-label" className="rounded-xl bg-white p-1 shadow-lg ring-1 ring-[#eaecf0]">
        {GROUPS.map((g) => (
          <div key={g.head} role="group" aria-label={g.head}>
            <div className="px-2.5 pb-1 pt-2 text-xs font-semibold uppercase tracking-wide text-[#667085]">{g.head}</div>
            {g.items.filter((o) => o.toLowerCase().includes(query.toLowerCase())).map((o) => (
              <div key={o} role="option" aria-selected={selected.includes(o)} onClick={() => toggle(o)} className="flex h-9 cursor-pointer items-center gap-2.5 rounded-md px-2.5 text-sm hover:bg-[#f2f4f7]">
                <input type="checkbox" readOnly tabIndex={-1} checked={selected.includes(o)} className="accent-[${accent}]" />
                {o}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}`,
    swiftui: `struct MultiSelectView: View {
    private let groups: [(String, [String])] = [
${groups.map((g) => `        (${lit(g.head)}, [${g.items.map(lit).join(', ')}]),`).join('\n')}
    ]
    @State private var selection: Set<String> = [${tags.map(lit).join(', ')}]

    var body: some View {
        NavigationStack {
            List {
                if !selection.isEmpty {
                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack {
                            ForEach(selection.sorted(), id: \\.self) { tag in
                                Button { selection.remove(tag) } label: {
                                    Label(tag, systemImage: "xmark.circle.fill").labelStyle(.titleAndIcon)
                                }
                                .buttonStyle(.bordered).buttonBorderShape(.capsule)
                            }
                        }
                    }
                    .listRowBackground(Color.clear)
                }
                ForEach(groups, id: \\.0) { group in
                    Section(group.0) {
                        ForEach(group.1, id: \\.self) { item in
                            Button {
                                if selection.contains(item) { selection.remove(item) } else { selection.insert(item) }
                            } label: {
                                HStack {
                                    Text(item).foregroundStyle(.primary)
                                    Spacer()
                                    if selection.contains(item) { Image(systemName: "checkmark").fontWeight(.semibold) }
                                }
                            }
                            .accessibilityAddTraits(selection.contains(item) ? .isSelected : [])
                        }
                    }
                }
            }
            .navigationTitle(${lit(label)})
            .navigationBarTitleDisplayMode(.inline)
        }
        .tint(${swiftColor(accent)})
    }
}`,
    compose: `@OptIn(ExperimentalLayoutApi::class)
@Composable
fun MultiSelect() {
    val groups = listOf(
${groups.map((g) => `        ${lit(g.head)} to listOf(${g.items.map(lit).join(', ')}),`).join('\n')}
    )
    val selected = remember { mutableStateListOf(${tags.map(lit).join(', ')}) }
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text(${lit(label)}, style = MaterialTheme.typography.titleMedium)
        FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            selected.forEach { tag ->
                InputChip(
                    selected = true,
                    onClick = { selected.remove(tag) },
                    label = { Text(tag) },
                    trailingIcon = { Icon(Icons.Filled.Close, contentDescription = "Remove $tag", Modifier.size(InputChipDefaults.IconSize)) },
                )
            }
        }
        groups.forEach { (head, items) ->
            Text(head, style = MaterialTheme.typography.labelLarge, color = ${kColor(accent)}, modifier = Modifier.padding(top = 8.dp))
            items.forEach { item ->
                val checked = item in selected
                Row(
                    Modifier
                        .fillMaxWidth()
                        .toggleable(value = checked, role = Role.Checkbox, onValueChange = { if (it) selected.add(item) else selected.remove(item) })
                        .heightIn(min = 48.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Checkbox(checked = checked, onCheckedChange = null, colors = CheckboxDefaults.colors(checkedColor = ${kColor(accent)}))
                    Spacer(Modifier.width(16.dp))
                    Text(item)
                }
            }
        }
    }
}`,
  };
};

/* ---------------- File upload ---------------- */
const fileUpload: Gen = (s) => {
  const accent = accentOf(s);
  const title = str(s, 'title', 'Upload files');
  const hint = str(s, 'hint', 'PDF, PNG or JPG · up to 25 MB');
  const mb = Number(hint.match(/(\d+)\s*(MB|GB)/i)?.[1] ?? 25) * (/GB/i.test(hint) ? 1024 : 1);
  const accept = /image|jpg|png|heic|photo/i.test(hint) && !/pdf/i.test(hint) ? 'image/*' : '.pdf,.png,.jpg,.jpeg,.heic';
  return {
    react: `import { useRef, useState } from 'react';

type Item = { file: File; progress: number; error?: string };
const MAX_MB = ${mb};

export function FileUpload({ upload }: { upload: (f: File, onProgress: (p: number) => void) => Promise<void> }) {
  const [items, setItems] = useState<Item[]>([]);
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const add = (files: FileList | null) => {
    Array.from(files ?? []).forEach((file) => {
      if (file.size > MAX_MB * 1024 * 1024) {
        setItems((it) => [...it, { file, progress: 0, error: \`File is over \${MAX_MB} MB\` }]);
        return;
      }
      setItems((it) => [...it, { file, progress: 0 }]);
      const update = (patch: Partial<Item>) => setItems((it) => it.map((x) => (x.file === file ? { ...x, ...patch } : x)));
      upload(file, (p) => update({ progress: p })).then(() => update({ progress: 100 }), () => update({ error: 'Upload failed' }));
    });
  };

  return (
    <section className="flex w-[400px] flex-col gap-3" aria-label=${q(title)}>
      <h3 className="text-base font-semibold text-[#101828]">${title}</h3>
      <div
        role="button"
        tabIndex={0}
        onClick={() => input.current?.click()}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && input.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }}
        className={\`flex flex-col items-center gap-2 rounded-xl border-dashed px-4 py-6 text-center \${over ? 'border-2 border-[${accent}] bg-[${accent}]/5' : 'border-[1.5px] border-[#d0d5dd]'}\`}
      >
        <p className="text-sm text-[#667085]"><span className="font-semibold text-[${accent}]">Click to upload</span> or drag and drop</p>
        <p className="text-xs text-[#98a2b3]">${hint}</p>
        <input ref={input} type="file" multiple accept="${accept}" hidden onChange={(e) => add(e.target.files)} />
      </div>
      <ul className="flex flex-col gap-2" aria-live="polite">
        {items.map(({ file, progress, error }) => (
          <li key={file.name} className={\`rounded-xl border p-3 \${error ? 'border-[#fda29b] bg-[#fffbfa]' : 'border-[#eaecf0]'}\`}>
            <p className="truncate text-sm font-medium text-[#344054]">{file.name}</p>
            <p className={\`text-[13px] \${error ? 'text-[#d92d20]' : 'text-[#667085]'}\`}>
              {error ?? \`\${(file.size / 1048576).toFixed(1)} MB · \${progress < 100 ? progress + '%' : 'Uploaded'}\`}
            </p>
            {!error && progress < 100 && (
              <div role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label={\`Uploading \${file.name}\`} className="mt-2 h-1.5 rounded-full bg-[#eaecf0]">
                <div className="h-full rounded-full bg-[${accent}]" style={{ width: \`\${progress}%\` }} />
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}`,
    swiftui: `import PhotosUI
import UniformTypeIdentifiers

struct UploadItem: Identifiable { let id = UUID(); let name: String; var progress: Double; var failed = false }

struct FileUploadView: View {
    @State private var items: [UploadItem] = []
    @State private var photos: [PhotosPickerItem] = []
    @State private var importing = false

    var body: some View {
        Form {
            Section(${lit(title)}) {
                ForEach(items) { item in
                    HStack {
                        VStack(alignment: .leading) {
                            Text(item.name)
                            Text(item.failed ? "Couldn’t upload · Tap to retry" : item.progress < 1 ? "Uploading…" : "Uploaded")
                                .font(.footnote).foregroundStyle(item.failed ? .red : .secondary)
                        }
                        Spacer()
                        if item.failed { Image(systemName: "exclamationmark.circle").foregroundStyle(.red) }
                        else if item.progress < 1 { ProgressView(value: item.progress).progressViewStyle(.circular) }
                        else { Image(systemName: "checkmark.circle.fill").foregroundStyle(.green) }
                    }
                }
                Menu {
                    PhotosPicker(selection: $photos, matching: .images) { Label("Photo Library", systemImage: "photo.on.rectangle") }
                    Button { importing = true } label: { Label("Choose File", systemImage: "folder") }
                } label: { Label("Add Attachment", systemImage: "paperclip") }
            } footer: { Text(${lit(hint)}) }
        }
        .tint(${swiftColor(accent)})
        .fileImporter(isPresented: $importing, allowedContentTypes: [.pdf, .image], allowsMultipleSelection: true) { result in
            if case .success(let urls) = result {
                items += urls.map { UploadItem(name: $0.lastPathComponent, progress: 0) }
            }
        }
    }
}`,
    compose: `data class UploadItem(val name: String, val progress: Float, val error: String? = null)

@Composable
fun FileUpload(items: List<UploadItem>, onPicked: (List<Uri>) -> Unit, onRetry: (UploadItem) -> Unit) {
    val picker = rememberLauncherForActivityResult(ActivityResultContracts.GetMultipleContents()) { onPicked(it) }
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text(${lit(title)}, style = MaterialTheme.typography.titleLarge)
        OutlinedButton(onClick = { picker.launch("*/*") }, modifier = Modifier.fillMaxWidth()) {
            Icon(Icons.Outlined.Upload, contentDescription = null)
            Spacer(Modifier.width(8.dp))
            Text("Choose files")
        }
        items.forEach { item ->
            val isError = item.error != null
            Surface(
                shape = RoundedCornerShape(12.dp),
                color = if (isError) MaterialTheme.colorScheme.errorContainer else MaterialTheme.colorScheme.surfaceContainer,
            ) {
                Column(Modifier.padding(16.dp).fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Column(Modifier.weight(1f)) {
                            Text(item.name, maxLines = 1, overflow = TextOverflow.Ellipsis)
                            Text(
                                item.error ?: if (item.progress < 1f) "\${(item.progress * 100).toInt()}%" else "Done",
                                style = MaterialTheme.typography.bodySmall,
                                color = if (isError) MaterialTheme.colorScheme.error else MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }
                        if (isError) TextButton(onClick = { onRetry(item) }) { Text("Retry") }
                    }
                    if (!isError && item.progress < 1f) {
                        LinearProgressIndicator(progress = { item.progress }, color = ${kColor(accent)}, modifier = Modifier.fillMaxWidth())
                    }
                }
            }
        }
        Text(${lit(hint)}, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}`,
  };
};

/* ---------------- Text area ---------------- */
const textarea: Gen = (s) => {
  const accent = accentOf(s);
  const label = str(s, 'label', 'Feedback');
  const max = num(s, 'max', 500);
  const helper = str(s, 'helper', 'Optional');
  const placeholder = str(s, 'placeholder', 'Tell us more…');
  const errorText = str(s, 'errorText', `Keep it under ${max} characters`);
  return {
    react: `import { useId, useState } from 'react';

const MAX = ${max};

export function TextArea() {
  const id = useId();
  const [value, setValue] = useState('');
  const over = value.length > MAX;

  return (
    <div className="flex w-[400px] flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-[#344054]">${label}</label>
      <textarea
        id={id}
        rows={5}
        value={value}
        placeholder=${q(placeholder)}
        onChange={(e) => setValue(e.target.value)}
        aria-invalid={over}
        aria-describedby={\`\${id}-help \${id}-count\`}
        className={\`min-h-[120px] resize-y rounded-lg border px-3.5 py-2.5 text-[15px] leading-normal outline-none [field-sizing:content] \${over ? 'border-[#fda29b] focus:ring-4 focus:ring-[#d92d20]/10' : 'border-[#d0d5dd] focus:border-[${accent}] focus:ring-4 focus:ring-[${accent}]/15'}\`}
      />
      <div className="flex justify-between gap-3 text-[13px]">
        <p id={\`\${id}-help\`} className={over ? 'text-[#d92d20]' : 'text-[#667085]'}>{over ? ${q(errorText)} : ${q(helper)}}</p>
        <p id={\`\${id}-count\`} aria-live="polite" className={\`tabular-nums \${over ? 'font-semibold text-[#d92d20]' : 'text-[#667085]'}\`}>
          {value.length}/{MAX}
        </p>
      </div>
    </div>
  );
}`,
    swiftui: `struct TextAreaView: View {
    @State private var text = ""
    private let limit = ${max}

    var body: some View {
        Form {
            Section {
                TextField(${lit(placeholder)}, text: $text, axis: .vertical)
                    .lineLimit(5...12)
            } header: {
                Text(${lit(label)})
            } footer: {
                HStack(alignment: .top) {
                    Text(text.count > limit ? ${lit(errorText)} : ${lit(helper)})
                    Spacer()
                    Text("\\(limit - text.count)")
                        .monospacedDigit()
                        .foregroundStyle(text.count > limit ? .red : .secondary)
                        .accessibilityLabel("\\(limit - text.count) characters remaining")
                }
            }
        }
        .tint(${swiftColor(accent)})
    }
}`,
    compose: `@Composable
fun TextArea() {
    var text by rememberSaveable { mutableStateOf("") }
    val max = ${max}
    val isError = text.length > max
    OutlinedTextField(
        value = text,
        onValueChange = { text = it },
        label = { Text(${lit(label)}) },
        placeholder = { Text(${lit(placeholder)}) },
        minLines = 4,
        maxLines = 10,
        isError = isError,
        supportingText = {
            Row(Modifier.fillMaxWidth()) {
                Text(if (isError) ${lit(errorText)} else ${lit(helper)}, Modifier.weight(1f))
                Text("\${text.length} / $max")
            }
        },
        colors = OutlinedTextFieldDefaults.colors(focusedBorderColor = ${kColor(accent)}, focusedLabelColor = ${kColor(accent)}),
        modifier = Modifier.fillMaxWidth(),
    )
}`,
  };
};

/* ---------------- Amount input ---------------- */
const amount: Gen = (s) => {
  const accent = accentOf(s);
  const symbol = str(s, 'symbol', '$');
  const code = str(s, 'code', 'USD');
  const value = str(s, 'amount', '0').replace(/,/g, '');
  const quick = pipes(s, 'quick');
  const balance = str(s, 'balance', '');
  const cta = str(s, 'cta', 'Continue');
  const quickNums = quick.map((x) => Number(x.replace(/[^\d.]/g, ''))).filter((n) => n > 0);
  return {
    react: `import { useState } from 'react';

const QUICK = ${JSON.stringify(quickNums)};
const fmt = new Intl.NumberFormat('en-US', { style: 'currency', currency: ${q(code)}, maximumFractionDigits: 2 });

export function AmountInput({ balance = 2480.16, onSubmit }: { balance?: number; onSubmit: (v: number) => void }) {
  const [raw, setRaw] = useState(${q(value)});
  const value = Number(raw || 0);
  const over = value > balance;

  return (
    <div className="flex w-[360px] flex-col items-center gap-4">
      <label className="flex items-start text-[#101828]">
        <span className="mt-2 text-3xl font-semibold text-[#667085]" aria-hidden>${symbol}</span>
        <input
          inputMode="decimal"
          aria-label="Amount in ${code}"
          aria-invalid={over}
          aria-describedby="amt-hint"
          value={raw}
          onChange={(e) => /^\\d*\\.?\\d{0,2}$/.test(e.target.value) && setRaw(e.target.value)}
          style={{ width: \`\${Math.max(raw.length, 1)}ch\` }}
          className={\`bg-transparent text-6xl font-bold tracking-tight tabular-nums outline-none \${over ? 'text-[#d92d20]' : ''}\`}
        />
      </label>
      <p id="amt-hint" className={\`text-sm \${over ? 'text-[#d92d20]' : 'text-[#667085]'}\`}>
        {over ? 'Exceeds your available balance' : ${q(balance)} || \`Balance \${fmt.format(balance)}\`}
      </p>
      <div className="grid w-full grid-cols-${Math.max(quickNums.length, 1)} gap-2">
        {QUICK.map((q) => (
          <button key={q} type="button" onClick={() => setRaw(String(q))} aria-pressed={value === q} className="h-10 rounded-lg text-sm font-semibold ring-1 ring-[#d0d5dd] aria-pressed:bg-[${accent}]/10 aria-pressed:text-[${accent}]">
            {fmt.format(q)}
          </button>
        ))}
      </div>
      <button type="button" disabled={!value || over} onClick={() => onSubmit(value)} className="h-12 w-full rounded-xl bg-[${accent}] font-semibold text-white disabled:opacity-40">${cta}</button>
    </div>
  );
}`,
    swiftui: `struct AmountEntryView: View {
    @State private var amount: Decimal = ${value || '0'}
    @FocusState private var focused: Bool
    private let quick: [Decimal] = [${quickNums.join(', ')}]

    var body: some View {
        VStack(spacing: 16) {
            Spacer()
            TextField("0", value: $amount, format: .currency(code: ${lit(code)}))
                .font(.system(size: 72, weight: .bold, design: .rounded))
                .multilineTextAlignment(.center)
                .keyboardType(.decimalPad)
                .focused($focused)
                .minimumScaleFactor(0.5)
                .contentTransition(.numericText())
            Text(${lit(balance || 'Available balance')}).foregroundStyle(.secondary)
            HStack {
                ForEach(quick, id: \\.self) { q in
                    Button(q.formatted(.currency(code: ${lit(code)}).precision(.fractionLength(0)))) {
                        withAnimation(.snappy) { amount = q }
                    }
                    .buttonStyle(.bordered).buttonBorderShape(.capsule)
                }
            }
            Spacer()
            Button(${lit(cta)}) {}
                .buttonStyle(.borderedProminent).controlSize(.large)
                .disabled(amount == 0)
        }
        .padding()
        .tint(${swiftColor(accent)})
        .onAppear { focused = true }
    }
}`,
    compose: `@OptIn(ExperimentalLayoutApi::class)
@Composable
fun AmountInput(onContinue: (String) -> Unit) {
    var amount by rememberSaveable { mutableStateOf(${lit(value)}) }
    val quick = listOf(${quickNums.map((n) => lit(String(n))).join(', ')})
    Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(16.dp), modifier = Modifier.padding(24.dp)) {
        Row(verticalAlignment = Alignment.Top) {
            Text(${lit(symbol)}, style = MaterialTheme.typography.headlineLarge, color = MaterialTheme.colorScheme.onSurfaceVariant)
            BasicTextField(
                value = amount,
                onValueChange = { v -> if (v.matches(Regex("^\\\\d*\\\\.?\\\\d{0,2}$"))) amount = v },
                textStyle = MaterialTheme.typography.displayLarge.copy(fontWeight = FontWeight.SemiBold),
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                singleLine = true,
                modifier = Modifier.width(IntrinsicSize.Min).semantics { contentDescription = "Amount in ${code}" },
            )
        }
        Text(${lit(balance || 'Available balance')}, color = MaterialTheme.colorScheme.onSurfaceVariant)
        FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            quick.forEach { q ->
                FilterChip(selected = amount == q, onClick = { amount = q }, label = { Text(${lit(symbol)} + q) })
            }
        }
        Button(
            onClick = { onContinue(amount) },
            enabled = amount.isNotEmpty() && amount != "0",
            colors = ButtonDefaults.buttonColors(containerColor = ${kColor(accent)}),
            modifier = Modifier.fillMaxWidth().height(56.dp),
        ) { Text(${lit(cta)}) }
    }
}`,
  };
};

/* ---------------- Signature pad ---------------- */
const signature: Gen = (s) => {
  const accent = accentOf(s);
  const ink = str(s, 'ink', '#1d3a8a');
  const name = str(s, 'name', 'Amara Okafor');
  const consent = str(s, 'consent', 'I agree that this electronic signature is the legal equivalent of my handwritten signature.');
  const doc = str(s, 'doc', 'Agreement');
  return {
    react: `import { useRef, useState } from 'react';

type Pt = { x: number; y: number };

export function SignaturePad({ onAdopt }: { onAdopt: (svgPath: string) => void }) {
  const [strokes, setStrokes] = useState<Pt[][]>([]);
  const [agreed, setAgreed] = useState(false);
  const drawing = useRef(false);
  const toPt = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const d = strokes.map((s) => s.map((p, i) => \`\${i ? 'L' : 'M'}\${p.x.toFixed(1)} \${p.y.toFixed(1)}\`).join(' ')).join(' ');

  return (
    <div className="flex w-[420px] flex-col gap-3">
      <p className="text-sm text-[#667085]">${doc}</p>
      <div className="relative">
        <svg
          role="img"
          aria-label={strokes.length ? 'Your signature' : 'Signature area, draw with mouse, pen or finger'}
          className="h-[170px] w-full touch-none rounded-xl border border-[#d0d5dd] bg-white"
          onPointerDown={(e) => { drawing.current = true; e.currentTarget.setPointerCapture(e.pointerId); setStrokes((s) => [...s, [toPt(e)]]); }}
          onPointerMove={(e) => drawing.current && setStrokes((s) => [...s.slice(0, -1), [...s[s.length - 1], toPt(e)]])}
          onPointerUp={() => (drawing.current = false)}
        >
          <line x1="20" x2="400" y1="140" y2="140" stroke="#d0d5dd" />
          <path d={d} fill="none" stroke="${ink}" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div className="absolute right-2 top-2 flex gap-1">
          <button type="button" onClick={() => setStrokes((s) => s.slice(0, -1))} disabled={!strokes.length} className="rounded-md bg-[#f2f4f7] px-2.5 py-1 text-[13px] font-medium">Undo</button>
          <button type="button" onClick={() => setStrokes([])} disabled={!strokes.length} className="rounded-md bg-[#f2f4f7] px-2.5 py-1 text-[13px] font-medium">Clear</button>
        </div>
      </div>
      <label className="flex items-start gap-2.5 text-[13px] text-[#667085]">
        <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-0.5 accent-[${accent}]" />
        ${consent}
      </label>
      <div className="flex items-center justify-between">
        <button type="button" className="text-sm font-semibold text-[${accent}]">Type instead</button>
        <button type="button" disabled={!strokes.length || !agreed} onClick={() => onAdopt(d)} className="h-10 rounded-lg bg-[${accent}] px-4 text-sm font-semibold text-white disabled:opacity-40">Adopt and Sign</button>
      </div>
    </div>
  );
}`,
    swiftui: `import PencilKit

struct SignatureCanvas: UIViewRepresentable {
    @Binding var drawing: PKDrawing
    func makeUIView(context: Context) -> PKCanvasView {
        let v = PKCanvasView()
        v.drawingPolicy = .anyInput
        v.tool = PKInkingTool(.pen, color: UIColor(${swiftColor(ink)}), width: 3)
        v.backgroundColor = .white
        v.delegate = context.coordinator
        return v
    }
    func updateUIView(_ v: PKCanvasView, context: Context) { if v.drawing != drawing { v.drawing = drawing } }
    func makeCoordinator() -> Coordinator { Coordinator(self) }
    final class Coordinator: NSObject, PKCanvasViewDelegate {
        let parent: SignatureCanvas
        init(_ p: SignatureCanvas) { parent = p }
        func canvasViewDrawingDidChange(_ v: PKCanvasView) { parent.drawing = v.drawing }
    }
}

struct SignatureSheet: View {
    @State private var drawing = PKDrawing()
    @State private var typed = false
    @State private var name = ${lit(name)}
    @Environment(\\.dismiss) private var dismiss

    var body: some View {
        NavigationStack {
            VStack(alignment: .leading, spacing: 12) {
                if typed {
                    TextField("Full name", text: $name).textFieldStyle(.roundedBorder)
                    Text(name).font(.custom("Snell Roundhand", size: 40)).foregroundStyle(${swiftColor(ink)})
                } else {
                    SignatureCanvas(drawing: $drawing)
                        .frame(height: 220)
                        .clipShape(.rect(cornerRadius: 12))
                        .overlay(alignment: .bottom) { Divider().padding(.horizontal, 20).padding(.bottom, 30) }
                        .accessibilityLabel("Signature area")
                }
                HStack {
                    Button(typed ? "Draw Instead" : "Type Instead") { typed.toggle() }
                    Spacer()
                    Button("Clear") { drawing = PKDrawing() }.disabled(drawing.strokes.isEmpty)
                }
                Text(${lit(consent)}).font(.footnote).foregroundStyle(.secondary)
            }
            .padding()
            .background(Color(.systemGroupedBackground))
            .navigationTitle("Signature")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Cancel") { dismiss() } }
                ToolbarItem(placement: .confirmationAction) { Button("Done") { dismiss() }.disabled(!typed && drawing.strokes.isEmpty) }
            }
        }
        .tint(${swiftColor(accent)})
    }
}`,
    compose: `@Composable
fun SignaturePad(onDone: (List<List<Offset>>) -> Unit) {
    val strokes = remember { mutableStateListOf<SnapshotStateList<Offset>>() }
    var agreed by remember { mutableStateOf(false) }
    val ink = ${kColor(ink)}
    Column(verticalArrangement = Arrangement.spacedBy(12.dp), modifier = Modifier.padding(24.dp)) {
        Text(${lit(doc)}, color = MaterialTheme.colorScheme.onSurfaceVariant)
        Canvas(
            Modifier
                .fillMaxWidth()
                .height(220.dp)
                .clip(RoundedCornerShape(16.dp))
                .background(MaterialTheme.colorScheme.surfaceContainer)
                .semantics { contentDescription = "Signature area" }
                .pointerInput(Unit) {
                    detectDragGestures(
                        onDragStart = { strokes.add(mutableStateListOf(it)) },
                        onDrag = { change, _ -> strokes.last().add(change.position) },
                    )
                },
        ) {
            drawLine(Color.Gray.copy(alpha = 0.4f), Offset(24f, size.height - 48f), Offset(size.width - 24f, size.height - 48f))
            strokes.forEach { s ->
                val path = Path().apply { s.forEachIndexed { i, p -> if (i == 0) moveTo(p.x, p.y) else lineTo(p.x, p.y) } }
                drawPath(path, ink, style = Stroke(width = 3.dp.toPx(), cap = StrokeCap.Round, join = StrokeJoin.Round))
            }
        }
        Row(verticalAlignment = Alignment.CenterVertically) {
            TextButton(onClick = {}) { Text("Type instead") }
            Spacer(Modifier.weight(1f))
            IconButton(onClick = { strokes.removeLastOrNull() }) { Icon(Icons.AutoMirrored.Filled.Undo, contentDescription = "Undo") }
            IconButton(onClick = { strokes.clear() }) { Icon(Icons.Outlined.Delete, contentDescription = "Clear") }
        }
        Row(Modifier.toggleable(agreed, role = Role.Checkbox) { agreed = it }, verticalAlignment = Alignment.Top) {
            Checkbox(checked = agreed, onCheckedChange = null)
            Spacer(Modifier.width(12.dp))
            Text(${lit(consent)}, style = MaterialTheme.typography.bodyMedium)
        }
        Button(
            onClick = { onDone(strokes.map { it.toList() }) },
            enabled = strokes.isNotEmpty() && agreed,
            colors = ButtonDefaults.buttonColors(containerColor = ${kColor(accent)}),
            modifier = Modifier.fillMaxWidth().height(56.dp),
        ) { Text("Sign as ${name.replace(/"/g, '')}") }
    }
}`,
  };
};

export const CODEGEN_B03: Record<string, (s: ComponentSpec) => Record<'react' | 'swiftui' | 'compose', string>> = {
  'otp-input': otp,
  'password-field': password,
  'phone-input': phone,
  'address-input': address,
  combobox,
  'multi-select': multiSelect,
  'file-upload': fileUpload,
  textarea,
  'amount-input': amount,
  'signature-pad': signature,
};

