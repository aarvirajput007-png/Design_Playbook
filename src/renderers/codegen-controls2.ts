import type { ComponentSpec } from '../types';
import { bool, list, num, str } from './util';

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
const accentOf = (s: ComponentSpec, web = '#3b5bdb') => str(s, 'accent', web);
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/* ---------------- colour picker ---------------- */
const colorPicker: Gen = (s) => {
  const colors = list(s, 'colors').filter((c) => c !== 'none');
  const names = pipes(s, 'names');
  const sel = num(s, 'selected', 0);
  const value = str(s, 'value', colors[sel] ?? '#5e6ad2');
  const title = str(s, 'title', 'Label colour');
  return {
    react: `const COLORS = ${JSON.stringify(colors)};

export function ColorSwatchPicker({ value = ${q(value)}, onChange }: { value?: string; onChange: (hex: string) => void }) {
  return (
    <fieldset className="flex w-[300px] flex-col gap-3.5 rounded-xl bg-white p-4 shadow-lg ring-1 ring-[#eaecf0]">
      <legend className="sr-only">${title}</legend>
      <p className="text-sm font-semibold text-[#101828]" aria-hidden>${title}</p>
      <div role="radiogroup" aria-label=${q(title)} className="grid grid-cols-8 gap-2.5">
        {COLORS.map((c) => (
          <button
            key={c}
            role="radio"
            aria-checked={c === value}
            aria-label={c}
            onClick={() => onChange(c)}
            className="size-[26px] rounded-full ring-offset-2 focus-visible:outline-none focus-visible:ring-2 aria-checked:ring-2"
            style={{ background: c, ['--tw-ring-color' as string]: c }}
          />
        ))}
      </div>
      <label className="flex h-9 items-center gap-2 rounded-lg border border-[#d0d5dd] px-2.5 focus-within:border-[#5e6ad2] focus-within:ring-4 focus-within:ring-[#5e6ad2]/15">
        <span className="size-[18px] rounded" style={{ background: value }} />
        <span className="text-sm text-[#667085]">#</span>
        <input
          aria-label="Hex colour"
          defaultValue={value.slice(1).toUpperCase()}
          maxLength={6}
          pattern="[0-9A-Fa-f]{6}"
          onBlur={(e) => /^[0-9a-f]{6}$/i.test(e.target.value) && onChange('#' + e.target.value)}
          className="flex-1 bg-transparent text-sm font-medium uppercase tabular-nums outline-none"
        />
      </label>
    </fieldset>
  );
}`,
    swiftui: `struct LabelColourView: View {
    @State private var colour = ${swiftColor(value)}
    @State private var showPicker = false

    var body: some View {
        Form {
            Section {
                // Native well: opens UIColorPickerViewController (Grid / Spectrum / Sliders + opacity)
                ColorPicker(${q(names[0] ?? title)}, selection: $colour, supportsOpacity: true)
            } footer: {
                Text("Used for events and widgets.")
            }
        }
        // Presenting the full sheet directly:
        .sheet(isPresented: $showPicker) {
            ColorPickerSheet(selection: $colour) // wraps UIColorPickerViewController
                .presentationDetents([.medium, .large])
        }
    }
}`,
    compose: `private val Swatches = listOf(${colors.map(kColor).join(', ')})

@Composable
fun ColourChoice(selected: Color, onSelect: (Color) -> Unit) {
    Column(
        Modifier.selectableGroup().padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Text(${q(title)}, style = MaterialTheme.typography.titleMedium)
        FlowRow(horizontalArrangement = Arrangement.spacedBy(12.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Swatches.forEach { c ->
                val isSel = c == selected
                Box(
                    Modifier
                        .size(48.dp) // 48dp touch target
                        .border(if (isSel) 2.dp else 0.dp, if (isSel) c else Color.Transparent, CircleShape)
                        .padding(6.dp)
                        .clip(CircleShape)
                        .background(c)
                        .selectable(selected = isSel, role = Role.RadioButton, onClick = { onSelect(c) }),
                    contentAlignment = Alignment.Center,
                ) {
                    if (isSel) Icon(Icons.Filled.Check, contentDescription = null, tint = Color.White)
                }
            }
        }
    }
}`,
  };
};

/* ---------------- date picker ---------------- */
const datePicker: Gen = (s) => {
  const y = num(s, 'year', 2026), m = num(s, 'month', 9), d = num(s, 'selected', 27);
  const start = num(s, 'start', 0), end = num(s, 'end', 0);
  const range = start > 0 && end > 0;
  const accent = accentOf(s, '#222222');
  const kind = str(s, 'kind', 'range');
  const iosStyle = kind === 'ios-compact' ? '.compact' : '.graphical';
  return {
    react: range
      ? `// react-day-picker v9
import { DayPicker, type DateRange } from 'react-day-picker';

export function StayDates() {
  const [range, setRange] = useState<DateRange | undefined>({
    from: new Date(${y}, ${m}, ${start}),
    to: new Date(${y}, ${m}, ${end}),
  });
  const nights = range?.from && range?.to ? differenceInCalendarDays(range.to, range.from) : 0;
  return (
    <section aria-labelledby="dates-title" className="w-[384px] rounded-3xl bg-white p-6 shadow-xl ring-1 ring-[#ebebeb]">
      <h2 id="dates-title" className="text-[22px] font-semibold text-[#222]">{nights} nights</h2>
      <DayPicker
        mode="range"
        selected={range}
        onSelect={setRange}
        defaultMonth={new Date(${y}, ${m})}
        disabled={{ before: new Date() }}
        classNames={{
          day: 'size-12 text-sm font-semibold',
          range_start: 'rounded-l-full bg-[#f2f2f2] [&>button]:bg-[${accent}] [&>button]:text-white',
          range_end: 'rounded-r-full bg-[#f2f2f2] [&>button]:bg-[${accent}] [&>button]:text-white',
          range_middle: 'bg-[#f2f2f2]',
          disabled: 'text-[#c4c4c4] line-through',
        }}
      />
      <div className="mt-4 flex justify-between">
        <button onClick={() => setRange(undefined)} className="text-sm font-semibold underline">Clear dates</button>
        <button className="h-12 rounded-lg bg-[#222] px-6 font-semibold text-white">Close</button>
      </div>
    </section>
  );
}`
      : `import { DayPicker } from 'react-day-picker';
import * as Popover from '@radix-ui/react-popover';

export function DueDate() {
  const [date, setDate] = useState<Date | undefined>(new Date(${y}, ${m}, ${d}));
  return (
    <Popover.Root>
      <label className="flex flex-col gap-2 text-sm font-medium text-[#344054]">
        Due date
        <Popover.Trigger className="flex h-10 items-center gap-2 rounded-lg border border-[#d0d5dd] px-3 text-left text-sm text-[#101828] focus-visible:border-[${accent}] focus-visible:ring-4 focus-visible:ring-[${accent}]/15">
          {date ? format(date, 'MMM d, yyyy') : 'Pick a date'}
        </Popover.Trigger>
      </label>
      <Popover.Content align="start" sideOffset={8} className="rounded-xl bg-white p-3 shadow-lg ring-1 ring-[#eaecf0]">
        <DayPicker mode="single" selected={date} onSelect={setDate} defaultMonth={date} />
      </Popover.Content>
    </Popover.Root>
  );
}`,
    swiftui:
      kind === 'ios-compact'
        ? `struct EventTimesView: View {
    @State private var allDay = false
    @State private var starts = Calendar.current.date(from: DateComponents(year: ${y}, month: ${m + 1}, day: ${d}, hour: 9))!
    @State private var ends = Calendar.current.date(from: DateComponents(year: ${y}, month: ${m + 1}, day: ${d}, hour: 10))!

    var body: some View {
        Form {
            Section {
                Toggle("All-day", isOn: $allDay)
                DatePicker("Starts", selection: $starts, displayedComponents: allDay ? .date : [.date, .hourAndMinute])
                DatePicker("Ends", selection: $ends, in: starts..., displayedComponents: allDay ? .date : [.date, .hourAndMinute])
            }
        }
        .datePickerStyle(.compact)
    }
}`
        : `struct PickDateView: View {
    @State private var date = Calendar.current.date(from: DateComponents(year: ${y}, month: ${m + 1}, day: ${d}))!

    var body: some View {
        DatePicker(
            "Date",
            selection: $date,
            displayedComponents: ${bool(s, 'time') ? '[.date, .hourAndMinute]' : '.date'}
        )
        .datePickerStyle(${iosStyle})
        .tint(${swiftColor(str(s, 'accent', '#007aff'))})
        .padding()
        .background(.background, in: RoundedRectangle(cornerRadius: 13))
    }
}`,
    compose: range
      ? `@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SelectDates(onDismiss: () -> Unit, onSave: (Long?, Long?) -> Unit) {
    val state = rememberDateRangePickerState(
        initialSelectedStartDateMillis = utcMillis(${y}, ${m + 1}, ${start}),
        initialSelectedEndDateMillis = utcMillis(${y}, ${m + 1}, ${end}),
        initialDisplayedMonthMillis = utcMillis(${y}, ${m + 1}, 1),
    )
    Scaffold(topBar = {
        TopAppBar(
            title = {},
            navigationIcon = { IconButton(onClick = onDismiss) { Icon(Icons.Filled.Close, "Close") } },
            actions = { TextButton(onClick = { onSave(state.selectedStartDateMillis, state.selectedEndDateMillis) }) { Text("Save") } },
        )
    }) { padding ->
        DateRangePicker(state = state, modifier = Modifier.padding(padding), title = { Text("Select dates", Modifier.padding(start = 64.dp)) })
    }
}`
      : `@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun PickDateDialog(onDismiss: () -> Unit, onConfirm: (Long?) -> Unit) {
    val state = rememberDatePickerState(
        initialSelectedDateMillis = utcMillis(${y}, ${m + 1}, ${d}), // ${MONTHS[m]} ${d}, ${y}
    )
    DatePickerDialog(
        onDismissRequest = onDismiss,
        confirmButton = { TextButton(onClick = { onConfirm(state.selectedDateMillis) }) { Text("OK") } },
        dismissButton = { TextButton(onClick = onDismiss) { Text("Cancel") } },
    ) {
        ${kind === 'm3-docked' ? '// Docked variant: render DatePicker(state, showModeToggle = false) in a Popup under the OutlinedTextField\n        ' : ''}DatePicker(state = state)
    }
}`,
  };
};

/* ---------------- FAB ---------------- */
const fab: Gen = (s) => {
  const label = str(s, 'label', 'Compose');
  const accent = accentOf(s);
  const container = str(s, 'container', '#eaddff');
  return {
    react: `export function ChatLauncher({ unread = 1, open, onToggle }: { unread?: number; open: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-label={unread ? \`Open chat, \${unread} unread message\` : 'Open chat'}
      className="fixed bottom-5 right-5 grid size-[60px] place-items-center rounded-full text-white shadow-[0_8px_24px_rgba(16,24,40,0.24)] transition hover:scale-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[${accent}]/30"
      style={{ background: '${accent}' }}
    >
      <MessageCircle className="size-7" fill="currentColor" aria-hidden />
      {unread > 0 && (
        <span className="absolute -right-0.5 -top-0.5 grid size-5 place-items-center rounded-full border-2 border-white bg-[#f04438] text-[11px] font-bold">
          {unread}
        </span>
      )}
    </button>
  );
}

// Extended (Gmail web): a labelled 56px button is clearer than an icon-only circle on desktop
<button className="inline-flex h-14 items-center gap-3.5 rounded-2xl bg-[#c2e7ff] pl-[18px] pr-6 text-sm font-medium text-[#001d35] shadow-sm">
  <Pencil className="size-5" aria-hidden /> ${label}
</button>`,
    swiftui: `// iOS has no FAB. Put the primary action in the toolbar (Mail) or a bottom toolbar button (Reminders).
struct InboxView: View {
    var body: some View {
        NavigationStack {
            List(messages) { MessageRow(message: $0) }
                .navigationTitle("Inbox")
                .toolbar {
                    ToolbarItem(placement: .bottomBar) {
                        Button { } label: { Label("Filter", systemImage: "line.3.horizontal.decrease.circle") }
                    }
                    ToolbarItem(placement: .status) {
                        Text("Updated Just Now").font(.caption2)
                    }
                    ToolbarItem(placement: .bottomBar) {
                        Button { compose() } label: { Label("New Message", systemImage: "square.and.pencil") }
                    }
                }
        }
    }
}

// Reminders-style:
// ToolbarItem(placement: .bottomBar) {
//     Button { add() } label: { Label("New Reminder", systemImage: "plus.circle.fill").labelStyle(.titleAndIcon) }
//         .fontWeight(.semibold)
// }`,
    compose: `Scaffold(
    floatingActionButton = {
        // Collapses to a 56dp FAB while scrolling
        ExtendedFloatingActionButton(
            onClick = { /* compose */ },
            expanded = !listState.isScrollInProgress,
            icon = { Icon(Icons.Outlined.Edit, contentDescription = null) },
            text = { Text(${q(label)}) },
            containerColor = ${kColor(container)},
            contentColor = ${kColor(str(s, 'onContainer', '#21005d'))},
        )
    },
) { padding -> MailList(listState, Modifier.padding(padding)) }

// Sizes: SmallFloatingActionButton (40dp, 12dp corners) · FloatingActionButton (56dp, 16dp) · LargeFloatingActionButton (96dp, 28dp)
LargeFloatingActionButton(onClick = { }) {
    Icon(Icons.Outlined.Edit, contentDescription = ${q(label)}, Modifier.size(FloatingActionButtonDefaults.LargeIconSize))
}`,
  };
};

/* ---------------- radio ---------------- */
const radio: Gen = (s) => {
  const titles = pipes(s, 'titles');
  const descs = pipes(s, 'descs');
  const meta = pipes(s, 'meta');
  const sel = num(s, 'selected', 0);
  const title = str(s, 'title', str(s, 'navTitle', 'Options'));
  const accent = accentOf(s);
  const opts = titles.map((t, i) => ({ value: t.toLowerCase().replace(/[^a-z0-9]+/g, '-'), label: t, description: descs[i] ?? '', price: meta[i] ?? '' }));
  return {
    react: `const OPTIONS = ${JSON.stringify(opts, null, 2)};

export function ${title.replace(/[^A-Za-z]/g, '') || 'Option'}Group() {
  const [value, setValue] = useState(OPTIONS[${sel}].value);
  return (
    <fieldset className="flex w-[400px] flex-col gap-2.5">
      <legend className="mb-2 text-[15px] font-semibold text-[#101828]">${title}</legend>
      {OPTIONS.map((o) => (
        <label
          key={o.value}
          className="flex cursor-pointer items-start gap-3 rounded-xl bg-white px-4 py-3.5 ring-1 ring-[#eaecf0] has-[:checked]:bg-[${accent}]/5 has-[:checked]:ring-2 has-[:checked]:ring-[${accent}]"
        >
          <input
            type="radio"
            name="${opts[0]?.value ?? 'option'}-group"
            value={o.value}
            checked={value === o.value}
            onChange={() => setValue(o.value)}
            className="mt-0.5 size-5 accent-[${accent}]"
          />
          <span className="flex flex-1 flex-col gap-0.5">
            <span className="text-[15px] font-semibold text-[#101828]">{o.label}</span>
            {o.description && <span className="text-sm text-[#667085]">{o.description}</span>}
          </span>
          {o.price && <span className="text-[15px] font-semibold text-[#101828]">{o.price}</span>}
        </label>
      ))}
    </fieldset>
  );
}`,
    swiftui: `// iOS idiom: a checkmark list (or an inline Picker), not radio circles.
struct ${title.replace(/[^A-Za-z]/g, '') || 'Option'}View: View {
    @State private var selection = ${q(titles[sel] ?? '')}
    private let options = [${titles.map(q).join(', ')}]

    var body: some View {
        Form {
            Picker(${q(title)}, selection: $selection) {
                ForEach(options, id: \\.self) { Text($0) }
            }
            .pickerStyle(.inline)   // renders as rows with a trailing checkmark
            .labelsHidden()
        }
        .navigationTitle(${q(title)})
        .navigationBarTitleDisplayMode(.inline)
    }
}

// In a pull-down: Menu { Picker("Sort By", selection: $sort) { … } } label: { Label("Sort", systemImage: "arrow.up.arrow.down") }`,
    compose: `@Composable
fun ${title.replace(/[^A-Za-z]/g, '') || 'Option'}Group() {
    val options = listOf(${titles.map(q).join(', ')})
    var selected by remember { mutableStateOf(options[${sel}]) }
    Column(Modifier.selectableGroup()) {
        options.forEach { text ->
            Row(
                Modifier
                    .fillMaxWidth()
                    .height(56.dp)
                    .selectable(selected = text == selected, onClick = { selected = text }, role = Role.RadioButton)
                    .padding(horizontal = 16.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                RadioButton(selected = text == selected, onClick = null) // row handles the 48dp touch target
                Text(text, style = MaterialTheme.typography.bodyLarge, modifier = Modifier.padding(start = 16.dp))
            }
        }
    }
}`,
  };
};

/* ---------------- rating ---------------- */
const rating: Gen = (s) => {
  const kind = str(s, 'kind', 'nps');
  const value = num(s, 'value', 4);
  const title = str(s, 'title', 'Rate this app');
  const accent = accentOf(s);
  const labels = pipes(s, 'labels');
  const react =
    kind === 'nps'
      ? `export function NpsQuestion({ value, onChange }: { value: number | null; onChange: (n: number) => void }) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-base font-semibold text-[#101828]">${title}</legend>
      <div role="radiogroup" aria-label="Score from 0 to 10" className="flex gap-1">
        {Array.from({ length: 11 }, (_, n) => (
          <button
            key={n}
            role="radio"
            aria-checked={value === n}
            onClick={() => onChange(n)}
            className="h-10 flex-1 rounded-lg text-sm font-semibold text-[#344054] ring-1 ring-inset ring-[#d0d5dd] aria-checked:bg-[${accent}] aria-checked:text-white aria-checked:ring-0"
          >
            {n}
          </button>
        ))}
      </div>
      <div className="flex justify-between text-[13px] text-[#667085]" aria-hidden>
        <span>${labels[0] ?? 'Not likely'}</span><span>${labels[1] ?? 'Extremely likely'}</span>
      </div>
    </fieldset>
  );
}`
      : `const LABELS = ${JSON.stringify(labels.length ? labels : ['Terrible', 'Poor', 'Okay', 'Good', 'Great'])};

export function StarRating({ value = ${value}, onChange }: { value?: number; onChange: (n: number) => void }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <div className="flex items-center gap-3.5">
      <div role="radiogroup" aria-label=${q(title)} className="flex gap-1.5" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} role="radio" aria-checked={value === n} aria-label={\`\${n} star\${n > 1 ? 's' : ''}, \${LABELS[n - 1]}\`} onMouseEnter={() => setHover(n)} onClick={() => onChange(n)}>
            <Star className="size-8" strokeWidth={0} fill={n <= shown ? '#f59e0b' : '#eaecf0'} />
          </button>
        ))}
      </div>
      <span aria-live="polite" className="text-[15px] font-semibold text-[#101828]">{LABELS[shown - 1]}</span>
    </div>
  );
}`;
  return {
    react,
    swiftui: `struct TapToRate: View {
    @Binding var rating: Int   // ${value}

    var body: some View {
        HStack(spacing: 8) {
            Text("Tap to Rate:").foregroundStyle(.secondary)
            Spacer()
            ForEach(1...5, id: \\.self) { n in
                Button { rating = n } label: {
                    Image(systemName: n <= rating ? "star.fill" : "star")
                        .font(.system(size: 24))
                }
                .accessibilityLabel("\\(n) star\\(n > 1 ? "s" : "")")
            }
        }
        .foregroundStyle(${swiftColor(str(s, 'accent', '#007aff'))})
        .accessibilityElement(children: .contain)
        .accessibilityAdjustableAction { dir in
            rating = dir == .increment ? min(5, rating + 1) : max(1, rating - 1)
        }
    }
}

// For your own app, prefer the system prompt: @Environment(\\.requestReview) var requestReview`,
    compose: `@Composable
fun RateThisApp(rating: Int, onRate: (Int) -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text(${q(title)}, style = MaterialTheme.typography.titleLarge)
        Text("Tell others what you think", style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
        Row(Modifier.selectableGroup().fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
            (1..5).forEach { n ->
                IconToggleButton(
                    checked = n <= rating,
                    onCheckedChange = { onRate(n) },
                    modifier = Modifier.size(48.dp).semantics { contentDescription = "$n stars" },
                ) {
                    Icon(
                        if (n <= rating) Icons.Filled.Star else Icons.Outlined.StarOutline,
                        contentDescription = null,
                        tint = if (n <= rating) ${kColor(str(s, 'accent', '#01875f'))} else MaterialTheme.colorScheme.onSurfaceVariant,
                        modifier = Modifier.size(36.dp),
                    )
                }
            }
        }
        TextButton(onClick = { }) { Text("Write a review") }
    }
}`,
  };
};

/* ---------------- slider ---------------- */
const slider: Gen = (s) => {
  const kind = str(s, 'kind', 'range');
  const lo = num(s, 'low', 0.2), hi = num(s, 'high', 0.7), v = num(s, 'value', 0.5);
  const title = str(s, 'title', 'Price range');
  const accent = accentOf(s, '#222222');
  const range = kind === 'range' || kind === 'm3-range';
  const steps = num(s, 'steps', 0);
  return {
    react: range
      ? `// Radix Slider with two thumbs + numeric inputs kept in sync
import * as Slider from '@radix-ui/react-slider';

export function PriceRange({ min = 0, max = 500 }) {
  const [value, setValue] = useState([${Math.round(lo * 500)}, ${Math.round(hi * 500)}]);
  return (
    <section aria-labelledby="price-title" className="flex w-[400px] flex-col gap-4">
      <h3 id="price-title" className="text-[22px] font-semibold">${title}</h3>
      <Slider.Root value={value} onValueChange={setValue} min={min} max={max} step={5} minStepsBetweenThumbs={1} className="relative flex h-7 items-center">
        <Slider.Track className="relative h-0.5 grow bg-[#ddd]">
          <Slider.Range className="absolute h-full bg-[${accent}]" />
        </Slider.Track>
        <Slider.Thumb aria-label="Minimum price" className="block size-7 rounded-full border border-[#b0b0b0] bg-white shadow focus-visible:ring-4 focus-visible:ring-black/10" />
        <Slider.Thumb aria-label="Maximum price" className="block size-7 rounded-full border border-[#b0b0b0] bg-white shadow focus-visible:ring-4 focus-visible:ring-black/10" />
      </Slider.Root>
      <div className="flex gap-4">
        {(['Minimum', 'Maximum'] as const).map((l, i) => (
          <label key={l} className="flex flex-1 flex-col items-center text-xs text-[#6a6a6a]">
            {l}
            <input
              inputMode="numeric"
              value={'$' + value[i]}
              onChange={(e) => { const n = +e.target.value.replace(/\\D/g, ''); setValue((v) => (i ? [v[0], n] : [n, v[1]])); }}
              className="mt-1 h-12 w-full rounded-full border border-[#b0b0b0] text-center text-base"
            />
          </label>
        ))}
      </div>
    </section>
  );
}`
      : `<label className="flex w-[400px] flex-col gap-2">
  <span className="flex justify-between text-[15px] font-semibold text-[#101828]">${title} <output>{format(value)}</output></span>
  <input
    type="range"
    min={0}
    max={100}
    step={${steps ? Math.round(100 / steps) : 1}}
    value={value}
    onChange={(e) => setValue(+e.target.value)}
    aria-valuetext={format(value)}
    className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[#eaecf0] accent-[${accentOf(s)}]"
  />
</label>`,
    swiftui: `struct VolumeRow: View {
    @State private var value = ${v.toFixed(2)}

    var body: some View {
        Slider(value: $value, in: 0...1${kind === 'ios-settings' ? '' : ''}) {
            Text(${q(title || 'Volume')})
        } minimumValueLabel: {
            Image(systemName: ${q(kind === 'ios-settings' ? 'sun.min' : 'speaker.fill')})
        } maximumValueLabel: {
            Image(systemName: ${q(kind === 'ios-settings' ? 'sun.max' : 'speaker.wave.3.fill')})
        }
        .tint(${swiftColor(str(s, 'accent', '#007aff'))})
        .foregroundStyle(.secondary)
    }
}

// Discrete (Text Size): Slider(value: $size, in: 0...6, step: 1)
// System volume: use MPVolumeView via UIViewRepresentable, never a custom slider.`,
    compose: range
      ? `@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun PriceRange() {
    var range by remember { mutableStateOf(${lo.toFixed(2)}f..${hi.toFixed(2)}f) }
    Column {
        Text(${q(title)}, style = MaterialTheme.typography.bodyLarge)
        RangeSlider(
            value = range,
            onValueChange = { range = it },
            colors = SliderDefaults.colors(activeTrackColor = ${kColor(str(s, 'accent', '#6750a4'))}),
        )
    }
}`
      : `@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ${(title || 'Value').replace(/[^A-Za-z]/g, '') || 'Value'}Slider() {
    var value by remember { mutableFloatStateOf(${v.toFixed(2)}f) }
    val interaction = remember { MutableInteractionSource() }
    Slider(
        value = value,
        onValueChange = { value = it },
        steps = ${steps > 0 ? steps - 1 : 0}, // stop indicators between the ends
        interactionSource = interaction,
        thumb = { SliderDefaults.Thumb(interactionSource = interaction, thumbSize = DpSize(4.dp, 44.dp)) },
        track = { SliderDefaults.Track(sliderState = it, modifier = Modifier.height(16.dp)) }, // M3 Expressive 16dp track
    )
}`,
  };
};

/* ---------------- stepper ---------------- */
const stepper: Gen = (s) => {
  const titles = pipes(s, 'titles');
  const descs = pipes(s, 'descs');
  const values = nums(s, 'values');
  const v = num(s, 'value', values[0] ?? 1);
  const label = titles[0] ?? str(s, 'title', 'Quantity');
  return {
    react: `function Counter({ label, description, value, min = 0, max = 16, onChange }: {
  label: string; description?: string; value: number; min?: number; max?: number; onChange: (n: number) => void;
}) {
  const id = useId();
  return (
    <div className="flex items-center gap-3 py-4">
      <div className="flex flex-1 flex-col">
        <span id={id} className="text-base font-semibold text-[#222]">{label}</span>
        {description && <span className="text-sm text-[#6a6a6a]">{description}</span>}
      </div>
      <div role="group" aria-labelledby={id} className="flex items-center">
        <button aria-label={\`Decrease \${label}\`} disabled={value <= min} onClick={() => onChange(value - 1)}
          className="grid size-8 place-items-center rounded-full border border-[#b0b0b0] text-[#6a6a6a] disabled:border-[#ebebeb] disabled:text-[#ebebeb]">
          <Minus className="size-3.5" />
        </button>
        <span aria-live="polite" className="w-9 text-center tabular-nums">{value}</span>
        <button aria-label={\`Increase \${label}\`} disabled={value >= max} onClick={() => onChange(value + 1)}
          className="grid size-8 place-items-center rounded-full border border-[#b0b0b0] text-[#6a6a6a] disabled:border-[#ebebeb] disabled:text-[#ebebeb]">
          <Plus className="size-3.5" />
        </button>
      </div>
    </div>
  );
}

// ${titles.map((t, i) => `${t}: ${values[i] ?? 0}`).join(' · ')}
<Counter label=${q(label)} description=${q(descs[0] ?? '')} value={${v}} min={1} onChange={setAdults} />`,
    swiftui: `struct ${label.replace(/[^A-Za-z]/g, '') || 'Quantity'}Row: View {
    @State private var value = ${v}

    var body: some View {
        // Native UIStepper: 94×32pt, − | + segments
        Stepper(value: $value, in: 1...99) {
            Text("\\(value) ${label.toLowerCase().includes('cop') ? 'Copies' : label}")
        }
        .accessibilityValue("\\(value)")
    }
}`,
    compose: `@Composable
fun QuantityRow(label: String = ${q(label)}, value: Int = ${v}, onChange: (Int) -> Unit) {
    Row(
        Modifier.fillMaxWidth().heightIn(min = 64.dp).padding(horizontal = 24.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(label, style = MaterialTheme.typography.bodyLarge, modifier = Modifier.weight(1f))
        OutlinedIconButton(onClick = { onChange(value - 1) }, enabled = value > 1) {
            Icon(Icons.Filled.Remove, contentDescription = "Decrease $label")
        }
        Text(
            "$value",
            Modifier.width(28.dp).semantics { liveRegion = LiveRegionMode.Polite },
            textAlign = TextAlign.Center,
            style = MaterialTheme.typography.titleMedium,
        )
        OutlinedIconButton(onClick = { onChange(value + 1) }) {
            Icon(Icons.Filled.Add, contentDescription = "Increase $label")
        }
    }
}`,
  };
};

/* ---------------- tabs ---------------- */
const tabs: Gen = (s) => {
  const items = pipes(s, 'items');
  const counts = pipes(s, 'counts');
  const sel = num(s, 'selected', 0);
  const accent = accentOf(s, '#fd8c73');
  const kind = str(s, 'kind', 'underline');
  const tabsData = items.map((t, i) => ({ id: t.toLowerCase().replace(/[^a-z0-9]+/g, '-'), label: t, count: counts[i] ? counts[i] : undefined }));
  return {
    react: `import * as Tabs from '@radix-ui/react-tabs';

const TABS = ${JSON.stringify(tabsData, null, 2)};

export function RepoTabs() {
  return (
    <Tabs.Root defaultValue={TABS[${sel}].id}>
      <Tabs.List aria-label="Sections" className="flex gap-1 border-b border-[#d1d9e0] px-2">
        {TABS.map((t) => (
          <Tabs.Trigger
            key={t.id}
            value={t.id}
            className="relative flex h-12 items-center gap-2 px-2 text-sm text-[#1f2328] data-[state=active]:font-semibold data-[state=active]:after:absolute data-[state=active]:after:inset-x-0 data-[state=active]:after:-bottom-px data-[state=active]:after:h-0.5 data-[state=active]:after:rounded-full data-[state=active]:after:bg-[${accent}]"
          >
            {t.label}
            {t.count && <span className="rounded-full bg-[#818b98]/20 px-1.5 text-xs font-medium">{t.count}</span>}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {TABS.map((t) => <Tabs.Content key={t.id} value={t.id} />)}
    </Tabs.Root>
  );
}`,
    swiftui:
      kind === 'ios-segmented'
        ? `@State private var range = ${q(items[sel] ?? '')}

Picker("Range", selection: $range) {
    ${items.map((t) => `Text(${q(t)}).tag(${q(t)})`).join('\n    ')}
}
.pickerStyle(.segmented)`
        : `// iOS has no top tab bar component; use a scrolling row of capsule chips (Music, App Store).
struct LibraryChips: View {
    @State private var selection = ${q(items[sel] ?? '')}
    private let chips = [${items.map(q).join(', ')}]

    var body: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 8) {
                ForEach(chips, id: \\.self) { chip in
                    Button(chip) { selection = chip }
                        .font(.subheadline.weight(chip == selection ? .semibold : .medium))
                        .padding(.horizontal, 14).frame(height: 34)
                        .foregroundStyle(chip == selection ? .white : .primary)
                        .background(chip == selection ? AnyShapeStyle(${swiftColor(str(s, 'accent', '#fa2d48'))}) : AnyShapeStyle(.fill.tertiary), in: Capsule())
                        .accessibilityAddTraits(chip == selection ? [.isSelected] : [])
                }
            }
            .padding(.horizontal, 16)
        }
    }
}`,
    compose: `@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SectionTabs() {
    val tabs = listOf(${items.map(q).join(', ')})
    var selected by rememberSaveable { mutableIntStateOf(${sel}) }
    ${kind === 'm3-secondary' ? 'SecondaryTabRow' : kind === 'm3-scroll' ? 'PrimaryScrollableTabRow' : 'PrimaryTabRow'}(selectedTabIndex = selected${kind === 'm3-scroll' ? ', edgePadding = 52.dp' : ''}) {
        tabs.forEachIndexed { i, title ->
            Tab(
                selected = selected == i,
                onClick = { selected = i },
                text = { Text(title, maxLines = 1) },${kind === 'm3-primary' ? '\n                icon = { Icon(tabIcons[i], contentDescription = null) },' : ''}
            )
        }
    }
}`,
  };
};

/* ---------------- tile ---------------- */
const tile: Gen = (s) => {
  const titles = pipes(s, 'titles');
  const subs = pipes(s, 'subs');
  const on = nums(s, 'on');
  const accent = accentOf(s, '#635bff');
  const items = titles.map((t, i) => ({ title: t, subtitle: subs[i] ?? '', on: on.includes(i) }));
  return {
    react: `const TILES = ${JSON.stringify(items, null, 2)};

export function QuickActions() {
  return (
    <ul className="grid w-[420px] grid-cols-2 gap-2.5">
      {TILES.map((t) => (
        <li key={t.title}>
          <a
            href="#"
            className="flex h-full flex-col gap-3 rounded-[14px] bg-white p-4 shadow-sm ring-1 ring-[#eaecf0] transition hover:ring-[${accent}]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[${accent}]"
          >
            <span className="grid size-10 place-items-center rounded-[10px] bg-[${accent}]/10 text-[${accent}]">
              <Sparkles className="size-5" aria-hidden />
            </span>
            <span className="text-[14.5px] font-semibold text-[#101828]">{t.title}</span>
            <span className="text-[13px] text-[#667085]">{t.subtitle}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
// Selectable variant: render each tile as <button role="checkbox" aria-checked={t.on}> with a check badge.`,
    swiftui: `struct ShortcutTile: View {
    let title: String
    let symbol: String
    let gradient: [Color]
    var isOn = false

    var body: some View {
        Button { } label: {
            VStack(alignment: .leading) {
                HStack(alignment: .top) {
                    Image(systemName: symbol).font(.title2)
                    Spacer()
                    Image(systemName: "ellipsis.circle.fill").symbolRenderingMode(.hierarchical)
                }
                Spacer()
                Text(title).font(.subheadline.weight(.semibold)).multilineTextAlignment(.leading)
            }
            .padding(14)
            .frame(height: 110)
            .foregroundStyle(.white)
            .background(LinearGradient(colors: gradient, startPoint: .top, endPoint: .bottom), in: RoundedRectangle(cornerRadius: 20, style: .continuous))
        }
        .buttonStyle(.plain)
        .accessibilityAddTraits(isOn ? [.isSelected] : [])
    }
}

LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 12) {
    ${titles.slice(0, 4).map((t) => `ShortcutTile(title: ${q(t)}, symbol: "bolt.fill", gradient: [.orange, .pink])`).join('\n    ')}
}`,
    compose: `@Composable
fun QsTile(label: String, subtitle: String, icon: ImageVector, on: Boolean, onToggle: () -> Unit) {
    val colors = MaterialTheme.colorScheme
    Surface(
        onClick = onToggle,
        shape = RoundedCornerShape(36.dp),
        color = if (on) colors.primary else colors.surfaceContainerHigh,
        contentColor = if (on) colors.onPrimary else colors.onSurface,
        modifier = Modifier.height(72.dp).semantics { role = Role.Switch; stateDescription = if (on) "On" else "Off" },
    ) {
        Row(Modifier.padding(horizontal = 12.dp), verticalAlignment = Alignment.CenterVertically) {
            Icon(icon, contentDescription = null, Modifier.size(40.dp).padding(10.dp))
            Column(Modifier.padding(start = 10.dp)) {
                Text(label, style = MaterialTheme.typography.titleSmall, maxLines = 1)
                Text(subtitle, style = MaterialTheme.typography.bodySmall, maxLines = 1)
            }
        }
    }
}

// ${items.map((t) => `${t.title} (${t.on ? 'on' : 'off'})`).join(', ')}`,
  };
};

/* ---------------- time picker ---------------- */
const timePicker: Gen = (s) => {
  const kind = str(s, 'kind', 'slots');
  const hour = num(s, 'hour', 7), minute = num(s, 'minute', 30), pm = bool(s, 'pm');
  const slots = pipes(s, 'slots');
  const sel = num(s, 'selected', 0);
  const accent = accentOf(s, '#0069ff');
  const h24 = kind === 'm3-24' ? hour : (hour % 12) + (pm ? 12 : 0);
  return {
    react:
      kind === 'dropdown'
        ? `// Listbox of 15-minute increments with duration hints (Google Calendar end time)
<Listbox value={end} onChange={setEnd}>
  <Listbox.Button className="rounded px-2.5 py-2 text-sm ring-2 ring-[${accent}]">{end.label}</Listbox.Button>
  <Listbox.Options className="max-h-[268px] w-[200px] overflow-auto rounded bg-white py-2 shadow-lg">
    {${JSON.stringify(slots)}.map((t) => (
      <Listbox.Option key={t} value={t} className="flex h-8 items-center px-4 text-sm ui-active:bg-[#e8f0fe] ui-selected:font-medium">
        {t}
      </Listbox.Option>
    ))}
  </Listbox.Options>
</Listbox>`
        : `const SLOTS = ${JSON.stringify(slots)};

export function TimeSlots({ unavailable = [] as string[] }) {
  const [time, setTime] = useState(SLOTS[${sel}]);
  return (
    <div role="radiogroup" aria-label="Available times" className="grid grid-cols-3 gap-2">
      {SLOTS.map((t) => (
        <button
          key={t}
          role="radio"
          aria-checked={time === t}
          disabled={unavailable.includes(t)}
          onClick={() => setTime(t)}
          className="h-11 rounded-lg text-[14.5px] font-bold text-[${accent}] ring-1 ring-inset ring-[${accent}]/50 hover:ring-2 aria-checked:bg-[${accent}] aria-checked:text-white disabled:bg-[#f5f7fa] disabled:text-[#a3b3c5] disabled:line-through disabled:ring-0"
        >
          {t}
        </button>
      ))}
    </div>
  );
}`,
    swiftui: `struct ${kind === 'ios-alarm' ? 'AddAlarm' : 'ReminderTime'}View: View {
    @State private var time = Calendar.current.date(from: DateComponents(hour: ${h24}, minute: ${minute}))!

    var body: some View {
        DatePicker("Time", selection: $time, displayedComponents: .hourAndMinute)
            .datePickerStyle(${kind === 'ios-compact' ? '.compact' : '.wheel'})
            ${kind === 'ios-compact' ? '' : '.labelsHidden()\n            '}.tint(${swiftColor(str(s, 'accent', kind === 'ios-alarm' ? '#ff9f0a' : '#007aff'))})
    }
}`,
    compose: `@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SelectTimeDialog(onDismiss: () -> Unit, onConfirm: (Int, Int) -> Unit) {
    val state = rememberTimePickerState(initialHour = ${h24}, initialMinute = ${minute}, is24Hour = ${kind === 'm3-24'})
    AlertDialog(
        onDismissRequest = onDismiss,
        confirmButton = { TextButton(onClick = { onConfirm(state.hour, state.minute) }) { Text("OK") } },
        dismissButton = { TextButton(onClick = onDismiss) { Text("Cancel") } },
        text = { ${kind === 'm3-input' ? 'TimeInput(state = state)' : 'TimePicker(state = state)'} },
    )
}`,
  };
};

export const CODEGEN_CONTROLS2: Record<string, (s: ComponentSpec) => Record<'react' | 'swiftui' | 'compose', string>> = {
  'color-picker': colorPicker,
  'date-picker': datePicker,
  fab,
  radio,
  rating,
  slider,
  stepper,
  tabs,
  tile,
  'time-picker': timePicker,
};
