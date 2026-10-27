/**
 * Batch 06 — data views (renderers in src/renderers/b06.tsx, code in codegen-b06.ts).
 * Every company, ticker, merchant and person is fictional.
 */
import type { LibraryItem } from '../src/types.ts';
import { IOS, M3, WEB, variations } from './seed-helpers.ts';

/* ---------------- shared series ---------------- */
const REV = '31.2 33.8 32.1 35.6 38.9 37.2 40.4 42.8 41.1 44.9 47.3 46.1 49.8 52.4';
const REV_PREV = '28.4 29.1 30.6 29.8 31.4 33.2 32.5 34.1 35.8 34.9 36.2 37.5 38.1 39.4';
const STOCK = '182.4 183.1 182.6 184.2 185.9 185.1 186.8 188.2 187.4 189.6 191.2 190.1 192.8 194.3 193.5 195.9 197.2 196.4 198.8';
const STOCK_DOWN = '412 409.5 410.8 406.2 404.9 407.1 402.6 399.8 401.2 397.4 395.9 398.1 393.6 391.2';
const HR = '62 64 61 63 60 59 61';

const QUOTES =
  'NOVA::Novabright Energy::$194.35::+2.41%::up::182 184 183 186 188 187 190 189 192 194|KSTL::Kestrel Robotics::$58.12::−1.08%::down::61 60.5 61 59.8 60.2 59.1 58.9 59.4 58.5 58.1|ORBT::Orbital Freight::$23.90::+0.62%::up::23.1 23.4 23.2 23.5 23.3 23.6 23.7 23.6 23.8 23.9|MRLN::Merlin Health::$141.07::+4.85%::up::130 131 133 132 135 136 138 137 140 141|HLX::Helix Semiconductor::$412.66::−2.17%::down::425 422 423 419 420 416 417 414 413 412';
const COINS =
  'BTN::Beacon::$71,204.18::+3.2%::up::66 67 66.5 68 69 68.2 70 69.5 71 71.2::#f7931a|LMN::Lumen Chain::$3,418.02::+1.4%::up::33 33.4 33.1 33.8 34.1 33.9 34.3 34 34.2 34.18::#627eea|SOLA::Solara::$162.77::−4.1%::down::171 170 168 169 166 165 166 163 164 162.8::#14b8a6|DRFT::Drift::$0.4821::−0.6%::down::0.49 0.488 0.489 0.486 0.487 0.485 0.484 0.486 0.483 0.482::#ec4899';

/* KPI tiles: label::value::delta::dir::good|bad::series::icon::color */
const BENTO_WEB =
  'Monthly recurring revenue::$84,230::14.2%::up::good::52 55 54 58 61 60 64 67 66 71 75 78 84::CircleDollarSign::#4f46e5|Active subscribers::3,812::6.1%::up::good::30 32 31 34 35 33 36 38::Users::#4f46e5|Churn rate::1.9%::0.4 pts::down::good::2.6 2.5 2.4 2.4 2.2 2.1 2.0 1.9::Repeat::#079455';
const BENTO_M3 =
  'Steps today::9,482::12%::up::good::2 3 5 4 6 7 6 8 9 8 9.4::Footprints::|Heart points::38::5 pts::up::good::3 4 2 5 4 6 5::Heart::#6750a4|Goal::76%::::up::good::::Target::';
const GLASS_TILES =
  'Steps::8,214::9%::up::good::3 4 3 6 5 7 8 7 9::Footprints::#ff375f|Sleep::7h 12m::22m::down::bad::7.8 7.5 7.6 7.2 7.4 7.1 7.2::Moon::#5e5ce6';
const GROUPED_TILES =
  'Resting heart rate::58 bpm::3 bpm::down::good::63 62 62 61 60 60 59 58::HeartPulse::#ff2d55|Walking + running::6.4 km::0.8 km::up::good::4.9 5.2 5.0 5.6 5.9 6.1 6.4::Footprints::#ff9500|Time in daylight::42 min::11 min::down::bad::58 55 53 50 47 44 42::Activity::#34c759|Sleep::7h 21m::14 min::up::good::6.9 7.0 7.1 6.8 7.2 7.3 7.35::Moon::#5e5ce6';

/* donut segments: name::color::value::label::icon */
const SPEND_WEB =
  'Housing::#4f46e5::1850::$1,850.00::House|Groceries::#0ea5e9::642::$642.18::ShoppingCart|Dining out::#f97316::388::$388.40::Utensils|Transport::#14b8a6::214::$214.75::Train|Subscriptions::#a855f7::96::$96.97::Tv';
const SPEND_IOS =
  'Shopping::#ff9500::412::$412.30::ShoppingBag|Food & Drinks::#ff2d55::356::$356.12::Utensils|Travel::#5856d6::298::$298.00::Plane|Transport::#34c759::121::$121.40::Car|Entertainment::#007aff::84::$84.99::Film';
const SPEND_M3 =
  'Groceries::#6750a4::540::€540::ShoppingCart|Rent::#7d5260::1200::€1,200::House|Eating out::#386a20::265::€265::Utensils|Transport::#006a6a::142::€142::Bus|Other::#958da5::98::€98::Ellipsis';

/* transactions: group::merchant::meta::amount::status::icon::color */
const TX_WEB =
  'Today::Bluefin Coffee::Dining · Visa •• 4021::−$6.40::pending::Coffee::#b45309|Today::Payroll — Northwind Labs::Income · ACH::+$4,182.50::::Landmark::#079455|Today::Parcel & Co.::Shopping · Visa •• 4021::−$64.99::::ShoppingBag::#4f46e5|Yesterday::Metro Transit::Transport · Apple Pay::−$2.90::::Train::#0e7490|Yesterday::Streamly Premium::Subscription · Visa •• 4021::−$15.99::declined::Tv::#be123c|Oct 24::Fernwood Market::Groceries · Visa •• 4021::−$82.17::::ShoppingCart::#15803d';
const TX_IOS =
  'Today::Tidewater Grocers::Groceries · 2:41 PM::$48.12::pending::ShoppingCart::#34c759|Today::Rideway::Transport · 9:12 AM::$14.60::::Car::#000000|Today::Daily Cash::Apple Card · 3%::+$1.88::::Sparkles::#ff9500|Yesterday::Kiln Pizza Bar::Food & Drinks::$36.40::::Utensils::#ff3b30|Yesterday::Maya Okafor::Sent to you::+$25.00::::ArrowDownLeft::#007aff';
const TX_M3 =
  'Today::Corner Bakehouse::Food · Contactless::−€4.80::pending::Coffee::#7d5260|Today::Salary · Halden GmbH::Income::+€3,240.00::::Landmark::#386a20|Today::Voltline Energy::Bills · Direct debit::−€71.30::::Zap::#6750a4|Mon 26 Oct::RailGo::Travel · Lisbon → Porto::−€29.90::::Train::#006a6a|Mon 26 Oct::Fitbox Studio::Health · Monthly::−€39.00::::Dumbbell::#b3261e';

/* budgets: name::icon::color::spent::limit */
const BUDGET_WEB =
  'Groceries::ShoppingCart::#16a34a::418::600|Dining out::Utensils::#f97316::286::250|Transport::Train::#0ea5e9::96::180|Shopping::ShoppingBag::#a855f7::212::300|Entertainment::Film::#ec4899::58::120';
const BUDGET_IOS =
  'Food & Drinks::Utensils::#ff2d55::362::400|Shopping::ShoppingBag::#ff9500::488::450|Transport::Car::#34c759::84::200|Health::HeartPulse::#5856d6::45::120';
const BUDGET_M3 =
  'Groceries::ShoppingCart::#6750a4::312::450|Eating out::Utensils::#7d5260::248::220|Transport::Bus::#006a6a::64::120|Fun::Gamepad2::#386a20::90::150';

/* leaderboard: rank::name::score::change::you::color::meta */
const LB_WEB =
  '1::Priya Raman::12,480::0::::#7c3aed::Design Systems|2::Diego Alvarez::11,920::2::::#0ea5e9::Growth|3::Hana Sato::11,305::-1::::#f97316::Platform|4::Marcus Bell::10,870::1::::#10b981::Payments|5::Amara Nwosu::10,412::-2::::#ec4899::Mobile|6::Leo Fischer::9,986::0::::#6366f1::Infra|7::Kai Morgan::9,540::3::you::#3b5bdb::Data|8::Sofia Lindqvist::9,102::-1::::#eab308::Support';
const LB_IOS =
  '1::Noor Haddad::2,140::1::::#ff9500::|2::Ethan Cole::1,985::-1::::#5856d6::|3::Mei Lin::1,872::2::::#34c759::|4::Kai Morgan::1,640::3::you::#007aff::|5::Lucas Ferreira::1,522::-1::::#ff2d55::|6::Ava Brooks::1,410::0::::#af52de::|7::Tomás Ruiz::1,288::-2::::#5ac8fa::';
const LB_M3 =
  '1::Aditi Kulkarni::48.2 km::0::::#6750a4::12 runs|2::Jonas Weber::44.9 km::1::::#7d5260::10 runs|3::Chloé Martin::41.3 km::-1::::#006a6a::11 runs|4::Kai Morgan::38.7 km::2::you::#386a20::9 runs|5::Ravi Menon::36.1 km::-1::::#b3261e::8 runs|6::Sara Kim::33.4 km::0::::#958da5::8 runs';

export const SEED_B06: LibraryItem[] = [
  /* ------------------------------------------------------------ */
  {
    id: 'kpi-card',
    name: 'KPI card',
    category: 'views',
    description: 'One headline metric with its change against a comparison period, a delta pill and a sparkline for shape.',
    useCases: ['dashboard', 'reports', 'admin'],
    variations: variations('kpi-card', 'kpi-card', {
      web: [
        ['Metric + sparkline', 'Stripe-style: 13px label, 30px tabular value, tinted delta pill and a 72px area sparkline with the comparison period spelled out. Colour the delta by good/bad, not by direction.', { kind: 'web-stripe', label: 'Gross volume', value: '$48,290.12', delta: '12.4%', dir: 'up', compare: 'vs $42,961.40 last month', period: 'Last 30 days', data: REV, from: 'Sep 28', to: 'Oct 27', accent: WEB, width: 360 }],
        ['Bento dashboard', 'Trend: bento grid. A 2-column hero tile holds MRR and its curve; smaller tiles carry secondary KPIs. Churn going down is drawn green via an explicit "good" flag, Linear/Vercel-dashboard style.', { kind: 'web-bento', tiles: BENTO_WEB, compare: '$10,412 more than September', accent: '#4f46e5', width: 440 }],
        ['Glassy dark, one accent', 'Trend: glassy dark mode + monochrome UI with one vivid accent. rgba(22,24,32,0.55) card, blur(24px), white type and a lime sparkline; the solid delta pill is the only other colour.', { kind: 'web-glassdark', mode: 'glassdark', label: 'API requests', value: '18.4M', delta: '31%', dir: 'up', compare: 'Peak 1.2M/h on Oct 24', period: '7 days', data: '9 10 9.5 11 12 11.4 13 14.2 13.8 15.1 16.4 18.4', from: 'Oct 21', to: 'Oct 27', accent: '#a3e635', width: 380 }],
      ],
      ios: [
        ['Health summary card', 'Apple Health pattern: coloured category title with SF Symbol, timestamp + chevron, 34pt bold value with a unit, and hourly mini-bars that dim after "now". Highlights card below explains the change in plain words.', { kind: 'ios-health', label: 'Active Energy', value: '642', unit: 'kcal', time: '2:41 PM', icon: 'Flame', hour: 14, data: '0 0 0 0 0 0 4 18 22 9 6 12 26 31 14 0 0 0 0 0 0 0 0 0', delta: '18% more', dir: 'up', compare: 'active energy than your daily average this week.', accent: '#ff2d55', width: 360 }],
        ['Liquid Glass widgets', 'Trend: iOS 26 Liquid Glass. Two square widgets with white 58% fill, blur(20px) saturate(180%) and an inset specular highlight over the wallpaper; the tinted category label carries the colour.', { kind: 'ios-glass', mode: 'glass', tiles: GLASS_TILES, width: 360 }],
        ['Inset grouped highlights', 'Inset grouped list (10pt radius, 0.5pt separators) of 64pt rows: 30pt tinted icon tile, metric, and a sparkline with ▲/▼ change. Good for "Trends" screens with 3–5 metrics.', { kind: 'ios-grouped', label: 'Trends', tiles: GROUPED_TILES, compare: 'Compared with your 30-day average.', width: 360 }],
      ],
      android: [
        ['Tonal metric card', 'M3 filled card on surface-container (#f3edf7), 24dp corners, 36sp regular display value and a 2.5dp primary sparkline. Delta uses a tonal pill rather than a red/green block.', { kind: 'm3-card', label: 'Store revenue', icon: 'ShoppingBag', value: '€12,846', delta: '8.3%', dir: 'up', compare: 'vs €11,861 last week', period: 'This week', data: '8.2 9.1 8.7 10.2 10.9 10.4 11.6 12.1 12.8', from: 'Mon', to: 'Sun', accent: M3, width: 360 }],
        ['Expressive bento', 'Trend: M3 Expressive — shape contrast between a 28dp hero, a fully round progress tile and tonal containers; the hero number jumps to 52sp. Google Fit-style daily summary.', { kind: 'm3-expressive', tiles: BENTO_M3, compare: '1,018 steps more than yesterday', accent: M3, width: 360 }],
        ['Dark tonal card', 'Trend: glassy dark mode, M3 dark scheme — surface-container #211f26, primary #d0bcff line. A bad change (latency up) gets the error tone even though the arrow points up.', { kind: 'm3-dark', mode: 'dark', label: 'p95 latency', icon: 'Zap', value: '284 ms', delta: '12%', dir: 'up', good: 'bad', compare: 'vs 253 ms yesterday', period: '24 h', data: '240 238 251 249 262 258 270 276 268 284', from: '00:00', to: 'Now', width: 360 }],
      ],
    }),
  },
  /* ------------------------------------------------------------ */
  {
    id: 'line-chart',
    name: 'Line chart',
    category: 'views',
    description: 'A time series with gridlines, a hover crosshair and tooltip, range tabs and an optional comparison series.',
    useCases: ['dashboard', 'reports', 'time'],
    variations: variations('line-chart', 'line-chart', {
      web: [
        ['Revenue vs last period', 'Stripe dashboard pattern: solid current line with 20% area fill, dashed grey prior period, 4 "nice" y ticks and a crosshair tooltip showing both values. Keep gridlines at #f2f4f7 so data wins.', { kind: 'web-revenue', title: 'Net revenue', value: '$52,410', delta: '18.6%', dir: 'up', sub: 'Oct 14 – Oct 27', data: REV, data2: REV_PREV, labels: 'Oct 14|Oct 18|Oct 22|Oct 27', ranges: '7D|30D|90D', selected: 1, hover: 9, tipTitle: 'Thu, Oct 23', tipValue: '$44,900', tipValue2: '$34,900 prev.', prefix: '$', suffix: 'k', s1: 'This period', s2: 'Previous period', accent: '#635bff', width: 460 }],
        ['Scrub chart, dark', 'Trend: glassy dark mode. Robinhood-style scrub: the line after the cursor drops to 30% opacity and the header would follow the cursor. Range tabs are pills tinted with the gain colour.', { kind: 'web-stocks', mode: 'dark', title: 'Novabright Energy · NOVA', value: '$198.80', delta: '+$16.40 (8.99%)', dir: 'up', data: STOCK, labels: 'Sep 29|Oct 8|Oct 17|Oct 27', ranges: '1D|1W|1M|1Y', selected: 2, hover: 13, tipTitle: 'Oct 21, 4:00 PM', tipValue: '$192.80', axis: 'right', prefix: '$', baseline: 182.4, width: 460 }],
        ['Two series + legend', 'Two coloured series (never more than 4) with a legend above the plot and a shared tooltip. Lines at 2px, no area under the second series so the overlap stays readable.', { kind: 'web-multi', title: 'Weekly active users', value: '24.8k', delta: '6.2%', dir: 'up', data: '18.2 19.1 19.6 20.4 21.1 21.9 22.6 23.4 24.1 24.8', data2: '9.4 9.8 10.6 11.2 11.9 12.1 12.8 13.6 14.4 15.2', color2: '#f79009', s1: 'Web', s2: 'Mobile', labels: 'Aug 25|Sep 15|Oct 6|Oct 27', ranges: '3M|6M|1Y', selected: 0, hover: 7, tipTitle: 'Week of Oct 13', tipValue: 'Web 23.4k', tipValue2: 'Mobile 13.6k', noArea: true, suffix: 'k', accent: '#3b5bdb', width: 460 }],
      ],
      ios: [
        ['Stocks app', 'Apple Stocks layout on true black: ticker + company, price and change, text range picker, right-hand axis and a dotted previous-close line. Scrubbing dims the future segment and pins the date under the header.', { kind: 'ios-stocks', mode: 'dark', title: 'HLX', sub: 'Helix Semiconductor', value: '391.20', delta: '−20.80 (−5.05%)', dir: 'down', tipTitle: 'Oct 22, 2:30 PM', data: STOCK_DOWN, ranges: '1D|1W|1M|3M|6M|YTD|1Y', selected: 2, hover: 9, baseline: 412, labels: 'Oct 1|Oct 14|Oct 27', width: 360 }],
        ['Health trend', 'Health detail chart: D/W/M/6M/Y segmented control on top, uppercase average label, 28pt value with unit, dotted gridlines and point markers for each day (7 points never need smoothing tricks).', { kind: 'ios-health', title: 'Average', value: '61', unit: 'BPM', sub: 'Oct 21–27, 2026', data: HR, ranges: 'D|W|M|6M|Y', selected: 1, labels: 'Wed|Thu|Fri|Sat|Sun|Mon|Tue', axis: 'right', color: '#ff2d55', height: 170, width: 360 }],
        ['Liquid Glass widget', 'Trend: iOS 26 Liquid Glass. A translucent 22pt-radius card on an aurora wallpaper with a floating capsule range control (white selected thumb, 44pt targets) under the plot.', { kind: 'ios-glass', mode: 'glass', title: 'Portfolio', value: '$24,318.52', delta: '3.1%', dir: 'up', data: '21.2 21.8 21.5 22.4 22.9 22.6 23.4 23.1 23.9 24.3', ranges: '1W|1M|1Y|All', selected: 1, axis: 'none', height: 140, accent: '#5e5ce6', width: 360 }],
      ],
      android: [
        ['Finance chart', 'M3 card with a 2.5dp line in the gain colour, scrub dimming, and filled-tonal range pills below the plot (thumb reach on phones). Tooltip uses a 12dp rounded surface.', { kind: 'm3-finance', title: 'Kestrel Robotics', value: '€58.12', delta: '−1.08%', dir: 'down', data: '61 60.5 61.2 60.1 60.4 59.6 59.9 59.1 58.6 58.9 58.4 58.12', labels: '09:00|12:00|15:00|17:30', ranges: '1D|5D|1M|1Y|Max', selected: 0, hover: 6, tipTitle: '13:30', tipValue: '€59.90', axis: 'right', prefix: '€', accent: M3, width: 360 }],
        ['Expressive weight trend', 'Trend: M3 Expressive — 44sp emphasised value, a heavy 3.5dp line and connected segmented buttons with a check on the selected range (M3 segmented button spec, 40dp tall).', { kind: 'm3-expressive', title: 'Weight', value: '72.4 kg', delta: '1.8 kg', dir: 'down', sub: 'Down since September', data: '74.2 74.0 73.8 73.9 73.5 73.2 73.3 72.9 72.7 72.4', labels: 'Sep|Oct', ranges: 'Week|Month|Year', selected: 1, axis: 'none', height: 150, accent: M3, width: 360 }],
        ['Dark energy usage', 'Trend: glassy dark mode, M3 dark scheme. Area fill at 32% on #211f26 reads like a glow; the y-axis is in kWh with an explicit unit suffix so the tooltip can be terse.', { kind: 'm3-dark', mode: 'dark', title: 'Energy used today', value: '14.6 kWh', delta: '9%', dir: 'down', data: '0.3 0.2 0.2 0.2 0.4 0.9 1.4 1.1 0.8 0.7 0.9 1.2 1.6 1.3', labels: '00:00|06:00|12:00|Now', hover: 12, tipTitle: '12:00 – 13:00', tipValue: '1.6 kWh', axis: 'left', ranges: 'Day|Week|Month', selected: 0, accent: '#d0bcff', width: 360 }],
      ],
    }),
  },
  /* ------------------------------------------------------------ */
  {
    id: 'bar-chart',
    name: 'Bar chart',
    category: 'views',
    description: 'Compare values across categories or time with grouped or stacked bars, a highlighted bar and a legend.',
    useCases: ['dashboard', 'reports', 'time'],
    variations: variations('bar-chart', 'bar-chart', {
      web: [
        ['Grouped: this year vs last', 'Two series per month, 3px gap inside a group and ~28% gutter between groups. Prior year in a 40% tint of the accent so the current series leads.', { kind: 'web-grouped', title: 'Orders', value: '18,240', delta: '22%', dir: 'up', sub: 'Jun – Oct 2026', layout: 'grouped', series: '2026::#3b5bdb::2.8 3.1 3.6 4.0 4.7|2025::#a3b8f8::2.4 2.5 2.9 3.2 3.6', labels: 'Jun|Jul|Aug|Sep|Oct', suffix: 'k', ranges: 'Q|Y', selected: 0, width: 440 }],
        ['Stacked by plan', 'Stacked revenue by plan with 1.5px white separators and only the top segment rounded. Order stacks largest-at-bottom and keep the legend in the same order.', { kind: 'web-stacked', title: 'Revenue by plan', value: '$128.6k', delta: '9.4%', dir: 'up', layout: 'stacked', series: 'Enterprise::#4f46e5::14 15 16 18 19 21 22|Team::#818cf8::5 5.4 6.1 6.4 7 7.6 8.1|Starter::#c7d2fe::2 2.1 2.3 2.2 2.5 2.6 2.8', labels: 'Apr|May|Jun|Jul|Aug|Sep|Oct', prefix: '$', suffix: 'k', width: 440 }],
        ['Monochrome + one highlight', 'Trend: monochrome UI with one vivid accent. Every bar is #eaecf0 except the selected one, which gets the accent and a dark value tag — the eye lands on the answer first.', { kind: 'web-highlight', title: 'Deploys per day', value: '146', sub: 'Peak on Thursday', layout: 'single', series: 'Deploys::#7c3aed::18 24 21 31 26 9 6', muted: '#eaecf0', highlight: 3, hiLabel: '31', labels: 'Mon|Tue|Wed|Thu|Fri|Sat|Sun', axis: 'none', radius: 6, footer: 'Thursday deploys are 41% above your weekly average.', footerIcon: 'Sparkles', accent: '#7c3aed', width: 420 }],
      ],
      ios: [
        ['Health weekly steps', 'Health Steps chart: D/W/M/6M/Y control, uppercase "DAILY AVERAGE", right-hand axis, and a green dashed average line labelled on the right — the Health convention for averages.', { kind: 'ios-activity', title: 'Daily average', value: '8,412', unit: 'steps', sub: 'Oct 21–27, 2026', layout: 'single', series: 'Steps::#ff9500::6120 9840 7310 11250 8890 4380 11100', avg: 8412, avgLabel: 'avg', labels: 'W|T|F|S|S|M|T', ranges: 'D|W|M|6M|Y', selected: 1, radius: 4, width: 360 }],
        ['Screen Time stacked', 'Screen Time pattern: stacked categories (Social, Productivity, Entertainment) in system colours, rounded top, legend under the header and a dotted daily goal line.', { kind: 'ios-stacked', title: 'Daily average', value: '3h 42m', sub: '18 min less than last week', layout: 'stacked', series: 'Social::#007aff::1.4 1.2 1.6 1.1 1.3 2.1 1.9|Productivity::#5ac8fa::1.1 1.6 1.4 1.8 1.2 0.3 0.2|Entertainment::#ff9500::0.6 0.5 0.9 0.7 1.4 1.8 1.6', goal: 4, labels: 'M|T|W|T|F|S|S', suffix: 'h', width: 360 }],
        ['Liquid Glass sleep', 'Trend: iOS 26 Liquid Glass. A translucent card over a dusk gradient; indigo bars with the latest night highlighted and labelled, axis hidden for a calm widget read.', { kind: 'ios-glass', mode: 'glass', bg: 'radial-gradient(100% 80% at 0% 0%, #a5b4fc 0%, transparent 60%), radial-gradient(90% 70% at 100% 100%, #f0abfc 0%, transparent 60%), #e0e7ff', title: 'Time asleep', value: '7h 18m', sub: 'Last night', layout: 'single', series: 'Sleep::#5e5ce6::6.8 7.2 6.1 7.6 7.0 8.2 7.3', highlight: 6, hiLabel: '7h 18m', muted: 'rgba(94,92,230,0.3)', labels: 'W|T|F|S|S|M|T', axis: 'none', radius: 8, width: 360 }],
      ],
      android: [
        ['Fit weekly goal', 'Google Fit pattern: one primary bar series with a dotted daily-goal line at 10,000; today is highlighted and the rest muted to secondary-container.', { kind: 'm3-weekly', title: 'Steps this week', value: '61,240', delta: '7%', dir: 'up', layout: 'single', series: 'Steps::#6750a4::7200 10400 8800 12100 9600 5400 7740', muted: '#e8def8', highlight: 6, hiLabel: '7,740', goal: 10000, labels: 'W|T|F|S|S|M|T', axis: 'none', radius: 8, ranges: 'Week|Month|Year', selected: 0, width: 360 }],
        ['Grouped income vs spend', 'Two M3 tonal colours (primary #6750a4, tertiary #7d5260) per month with 6dp rounded tops and a pill legend. Left axis uses compact € labels.', { kind: 'm3-grouped', title: 'Cash flow', value: '+€1,284', sub: 'Saved over 6 months', layout: 'grouped', series: 'Income::#6750a4::3.2 3.2 3.4 3.2 3.6 3.24|Spend::#7d5260::2.9 3.0 3.1 2.7 3.4 2.8', labels: 'May|Jun|Jul|Aug|Sep|Oct', prefix: '€', suffix: 'k', accent: M3, width: 360 }],
        ['Expressive pill bars', 'Trend: M3 Expressive — fully round pill bars (16dp wide) for strong shape language, a 44sp value and connected segmented buttons. Highlight tag is a 9.5dp pill.', { kind: 'm3-expressive', title: 'Focus time', value: '18.5', unit: 'hours', sub: 'Best week this month', layout: 'single', series: 'Focus::#6750a4::2.5 3.4 4.1 3.2 2.8 1.2 1.3', muted: '#e8def8', highlight: 2, hiLabel: '4.1 h', labels: 'M|T|W|T|F|S|S', axis: 'none', barWidth: 16, ranges: 'Week|Month', selected: 0, width: 360 }],
      ],
    }),
  },
  /* ------------------------------------------------------------ */
  {
    id: 'donut-chart',
    name: 'Donut chart',
    category: 'views',
    description: 'Parts of a whole — spending by category, storage or goals — with a center total and a legend list.',
    useCases: ['dashboard', 'reports', 'checkout'],
    variations: variations('donut-chart', 'donut-chart', {
      web: [
        ['Spending + legend table', 'Copilot/Monarch pattern: donut with total in the hole and a legend table (icon, name, %, amount) below. Cap at 5–6 slices; fold the rest into "Other". 2px gaps between segments.', { kind: 'web-spend', title: 'Spending by category', sub: '$3,191.30 across 84 transactions', total: '$3,191', centerLabel: 'October', segments: SPEND_WEB, period: 'October', size: 180, stroke: 24, width: 400 }],
        ['Bento tile', 'Trend: bento. A compact horizontal tile — 120px donut, legend beside it and a proportional strip bar underneath as a second encoding for dashboards with many tiles.', { kind: 'web-bento', title: 'Storage', sub: '82 of 100 GB', total: '82 GB', centerLabel: 'Used', segments: 'Video::#4f46e5::38::38 GB|Photos::#0ea5e9::24::24 GB|Docs::#14b8a6::12::12 GB|Backups::#f59e0b::8::8 GB|Free::#eaecf0::18::18 GB', size: 120, stroke: 16, width: 400 }],
        ['Glassy dark, selected slice', 'Trend: glassy dark mode. Hovered slice grows 6px and the others drop to 45%; the centre switches from the total to the slice name, value and share — no separate tooltip needed.', { kind: 'web-glassdark', mode: 'glassdark', title: 'Cloud spend', sub: 'Month to date', total: '$18,420', segments: 'Compute::#818cf8::9200::$9,200|Storage::#f472b6::3800::$3,800|Network::#2dd4bf::2900::$2,900|Database::#fbbf24::2520::$2,520', active: 0, size: 180, stroke: 22, width: 400 }],
      ],
      ios: [
        ['Activity rings', 'Apple Fitness rings: Move/Exercise/Stand in #fa114f, #a6ff00, #00f5ea on black, 18pt strokes with 3pt gaps and round caps; legend shows value/goal in the ring colour.', { kind: 'ios-rings', mode: 'dark', title: 'Activity', segments: 'Move::#fa114f::78::468/600 kcal|Exercise::#a6ff00::90::27/30 min|Stand::#00f5ea::67::8/12 hrs', size: 150, stroke: 18, width: 360 }],
        ['Wallet spending', 'Wallet-style weekly spending: donut with total centred, list rows with 32pt tinted icon tiles and 0.5pt separators in an inset card.', { kind: 'ios-spend', title: 'Spending', sub: 'This month', total: '$1,271.81', centerLabel: 'Total', segments: SPEND_IOS, period: 'Month', size: 170, stroke: 22, width: 360 }],
        ['Liquid Glass storage', 'Trend: iOS 26 Liquid Glass. Rounded-cap segments with gaps (Apple’s newer chart style) inside a translucent card over the wallpaper; legend sits beside the ring.', { kind: 'ios-glass', mode: 'glass', title: 'iPhone Storage', sub: '214 of 256 GB', total: '214 GB', centerLabel: 'Used', segments: 'Photos::#ff9500::96::96 GB|Apps::#007aff::58::58 GB|Messages::#34c759::34::34 GB|System::#8e8e93::26::26 GB', size: 130, stroke: 16, width: 360 }],
      ],
      android: [
        ['Tonal spend breakdown', 'M3 card with M3-palette segments (primary, tertiary, green, teal), 40dp round icon avatars and an outlined period selector. No track behind the ring keeps it light.', { kind: 'm3-spend', title: 'Where your money went', sub: '€2,245 this month', total: '€2,245', centerLabel: 'October', segments: SPEND_M3, period: 'Oct', size: 180, stroke: 24, accent: M3, width: 360 }],
        ['Expressive rounded segments', 'Trend: M3 Expressive — thick 28dp ring with fully rounded, separated segments (the Expressive progress language) and a bold centre total.', { kind: 'm3-rings', title: 'Screen time', sub: 'Today', total: '4h 12m', centerLabel: 'Today', segments: 'Social::#6750a4::92::1h 32m::MessageCircle|Video::#7d5260::71::1h 11m::Film|Work::#006a6a::54::54m::Briefcase|Other::#958da5::35::35m::Ellipsis', size: 190, stroke: 28, width: 360 }],
        ['Dark portfolio mix', 'Trend: glassy dark mode on the M3 dark scheme. Allocation donut with percentage column; light tonal colours (#d0bcff, #efb8c8, #a6d396) keep 3:1 contrast on #211f26.', { kind: 'm3-dark', mode: 'dark', title: 'Portfolio allocation', sub: '€48,920 invested', total: '€48.9k', centerLabel: 'Total', segments: 'Global equity::#d0bcff::26400::€26,400::Landmark|Bonds::#efb8c8::11200::€11,200::Shield|Real estate::#a6d396::6800::€6,800::Building2|Cash::#cac4d0::4520::€4,520::Wallet', size: 170, stroke: 22, width: 360 }],
      ],
    }),
  },
  /* ------------------------------------------------------------ */
  {
    id: 'sparkline-row',
    name: 'Sparkline row',
    category: 'views',
    description: 'A watchlist row: symbol and name, a mini sparkline for the period, price and change.',
    useCases: ['dashboard', 'search', 'reports'],
    variations: variations('sparkline-row', 'sparkline-row', {
      web: [
        ['Watchlist table', 'Columns Symbol / 7D / Price / Change with a #f9fafb header row. Sparklines are 72×28, no fill, coloured by period change; prices are right-aligned tabular numbers.', { kind: 'web-watchlist', title: 'Watchlist', sub: 'Updated 4:00 PM', rows: QUOTES, width: 440 }],
        ['Crypto, glassy dark', 'Trend: glassy dark mode. Round coin monograms, tinted change pills and translucent rows over a dark aurora — Coinbase/Kraken-style market list.', { kind: 'web-glassdark', mode: 'glassdark', title: 'Top movers', sub: '24h', rows: COINS, primary: 'name', width: 420 }],
        ['Compact sidebar list', 'Trend: monochrome UI with one vivid accent. 44px rows for a sidebar, ticker only, 48px sparkline; the selected row gets an 8% accent tint.', { kind: 'web-compact', title: 'Holdings', rows: QUOTES, selectFirst: true, accent: '#7c3aed', width: 320 }],
      ],
      ios: [
        ['Stocks app list', 'Apple Stocks: black background, 17pt bold ticker over 13pt name, sparkline with dotted open baseline, and a 68pt rounded change badge in green/red.', { kind: 'ios-stocks', mode: 'dark', title: 'Stocks', sub: 'October 27', rows: QUOTES, width: 360 }],
        ['Light inset watchlist', 'Inset grouped card (12pt radius) in light mode, 68pt rows, area-filled sparklines for a softer look; badges keep #34c759 / #ff3b30.', { kind: 'ios-light', rows: QUOTES, width: 360 }],
        ['Liquid Glass widget', 'Trend: iOS 26 Liquid Glass. A medium widget with 58% white glass, round monograms and stacked price/change — looks right on any wallpaper.', { kind: 'ios-glass', mode: 'glass', title: 'Watchlist', sub: 'Live', rows: COINS, primary: 'name', width: 360 }],
      ],
      android: [
        ['M3 list', 'M3 two-line list items at 72dp: 40dp round avatar, 16sp headline, 14sp supporting text, trailing sparkline and value. No dividers inside the tonal container.', { kind: 'm3-list', title: 'Your stocks', rows: QUOTES, accent: M3, width: 360 }],
        ['Expressive cards', 'Trend: M3 Expressive. The top holding gets a 28dp primary-container hero with a 36sp price and heavy sparkline; others sit in 20dp tiles — shape contrast signals priority.', { kind: 'm3-cards', title: 'Markets', rows: COINS, accent: M3, width: 360 }],
        ['Dark watchlist', 'Trend: glassy dark mode on M3 dark (#211f26). Gains in #7dd99a and losses in #f2b8b5 are the light tonal variants that stay legible on dark surfaces.', { kind: 'm3-dark', mode: 'dark', title: 'Watchlist', sub: 'NYSE · Closed', rows: QUOTES, width: 360 }],
      ],
    }),
  },
  /* ------------------------------------------------------------ */
  {
    id: 'transaction-row',
    name: 'Transaction row',
    category: 'views',
    description: 'A ledger entry: merchant tile, category and method, signed amount and status, grouped under date headers.',
    useCases: ['dashboard', 'reports', 'checkout'],
    variations: variations('transaction-row', 'transaction-row', {
      web: [
        ['Grouped feed with totals', 'Mercury/Monzo pattern: date headers with the day’s net on the right, 36px merchant tiles, credits in green with an explicit "+", debits in ink. Pending gets a clock badge on the tile.', { kind: 'web-feed', title: 'Recent activity', rows: TX_WEB, totals: '+$4,111.11|−$18.89|−$82.17', width: 420 }],
        ['Ledger table', 'Status as a dot badge (Settled / Pending / Declined) in its own column; declined amounts are struck through and greyed so they never read as spent.', { kind: 'web-table', title: 'Transactions', rows: TX_WEB, width: 440 }],
        ['Glassy dark feed', 'Trend: glassy dark mode. Each date group is its own translucent card (blur 24px, 12% border) over a dark aurora; round tiles soften the dense list.', { kind: 'web-glassdark', mode: 'glassdark', title: 'Activity', rows: TX_WEB, totals: '+$4,111.11|−$18.89|−$82.17', width: 420 }],
      ],
      ios: [
        ['Wallet list', 'Apple Wallet/Card pattern: a single list with 60pt rows, 17pt semibold merchant, 13pt secondary line ("Pending ·" in orange), chevron, and Daily Cash credits in green.', { kind: 'ios-wallet', title: 'Latest Transactions', rows: TX_IOS, width: 360 }],
        ['Inset grouped by date', 'Inset grouped sections with uppercase 13pt date headers and per-day totals; 0.5pt separators inset past the tile.', { kind: 'ios-grouped', rows: TX_IOS, totals: '$61.84|+$25.00 · $36.40', width: 360 }],
        ['Liquid Glass sheet', 'Trend: iOS 26 Liquid Glass. Group cards are translucent glass over a soft aurora so a card art or map behind still shows through.', { kind: 'ios-glass', mode: 'glass', rows: TX_IOS, width: 360 }],
      ],
      android: [
        ['M3 list + date headers', 'M3 list on surface: 72dp two-line items, 40dp round leading tiles, date headers in primary (title-small, 14sp medium) as in Material banking apps.', { kind: 'm3-list', title: 'Transactions', rows: TX_M3, totals: '+€3,163.90|−€68.90', accent: M3, width: 360 }],
        ['Expressive grouped', 'Trend: M3 Expressive — each day is a stack of tonal rows with 24dp outer and 6dp inner corners (segmented list), a 2dp gap between items.', { kind: 'm3-expressive', title: 'Activity', rows: TX_M3, totals: '+€3,163.90|−€68.90', accent: M3, width: 360 }],
        ['Dark list', 'Trend: glassy dark mode on M3 dark. Credits in #7dd99a, debits in on-surface; the pending clock badge borders the tile in the surface colour so it reads as cut-out.', { kind: 'm3-dark', mode: 'dark', title: 'Transactions', rows: TX_M3, width: 360 }],
      ],
    }),
  },
  /* ------------------------------------------------------------ */
  {
    id: 'balance-card',
    name: 'Balance card',
    category: 'views',
    description: 'The account balance hero with hide/show, period change and quick actions such as Send, Request and Top up.',
    useCases: ['dashboard', 'checkout', 'security'],
    variations: variations('balance-card', 'balance-card', {
      web: [
        ['Balance + actions', 'Wise/Mercury pattern: 36px balance with de-emphasised cents (55% size, 55% opacity), an eye toggle, account switcher and three 40px actions — primary filled, rest outlined.', { kind: 'web-hero', label: 'Total balance', value: '$12,480.55', delta: '$1,240.10', dir: 'up', deltaNote: 'this month', account: 'USD account', actions: 'Send::Send|Request::ArrowDownLeft|Top up::Plus', accent: '#101828', width: 400 }],
        ['Aurora hero', 'Trend: soft aurora/mesh gradient. Indigo-pink-teal radial mesh on #0f172a, white display type and glass secondary buttons (14% white fill + blur).', { kind: 'web-aurora', label: 'Net worth', value: '$248,912.40', delta: '4.6%', dir: 'up', deltaNote: 'past 30 days', actions: 'Deposit::Plus|Transfer::ArrowLeftRight|Invest::TrendingUp', width: 400 }],
        ['Glassy dark + card', 'Trend: glassy dark mode. Translucent card over a dark aurora with the debit card visual inline, so balance and card live in one hero.', { kind: 'web-glassdark', mode: 'glassdark', label: 'Available', value: '€3,906.18', delta: '€212.40', dir: 'down', deltaNote: 'spent today', account: 'Main', showCard: true, cardFrom: '#0f172a', cardTo: '#6366f1', cardName: 'Northwind', last4: '8830', brand: 'VELA', holder: 'Theo Laurent', actions: 'Send::Send|Request::ArrowDownLeft|Top up::Plus', accent: '#6366f1', width: 400 }],
      ],
      ios: [
        ['Wallet card + actions', 'Apple Cash pattern: card visual on top (1.586:1 ratio), centred 44pt balance, and 52pt round action buttons with 13pt labels — the iOS money-app grammar.', { kind: 'ios-wallet', label: 'Balance', value: '$2,318.40', delta: '$184.20', dir: 'up', deltaNote: 'this week', cardFrom: '#111827', cardTo: '#2563eb', cardName: 'Tidewater', last4: '4021', brand: 'VELA', holder: 'Maya Okafor', actions: 'Send::ArrowUp|Request::ArrowDown|Top up::Plus|Card::CreditCard', width: 360 }],
        ['Liquid Glass + capsule', 'Trend: iOS 26 Liquid Glass. Glass card over the wallpaper plus a floating capsule of actions (44pt, primary thumb filled) that hovers like the iOS 26 tab bar.', { kind: 'ios-glass', mode: 'glass', label: 'Balance', value: '$8,640.12', delta: '2.4%', dir: 'up', deltaNote: 'this month', cardFrom: '#4c1d95', cardTo: '#db2777', cardName: 'Aurora', last4: '7712', brand: 'VELA', holder: 'Jonas Weber', actions: 'Send::Send|Request::ArrowDownLeft|Top up::Plus', width: 360 }],
        ['Hidden balance, dark', 'Trend: glassy dark mode. Privacy mode replaces digits with dots and swaps the change line for "Tap to reveal"; actions stay usable. Revolut/Cash App pattern for public places.', { kind: 'ios-hidden', mode: 'dark', label: 'Balance', value: '$5,204.77', hidden: true, delta: '$90', dir: 'up', cardFrom: '#18181b', cardTo: '#52525b', cardName: 'Onyx', last4: '0094', brand: 'VELA', holder: 'Ava Brooks', actions: 'Send::ArrowUp|Request::ArrowDown|Top up::Plus', width: 360 }],
      ],
      android: [
        ['Primary-container hero', 'M3 primary container (#eaddff on #21005d) with 44sp value, white tonal action squircles (16dp) and a filled primary first action — Google Wallet-adjacent.', { kind: 'm3-tonal', label: 'Total balance', value: '€6,412.90', delta: '€318.40', dir: 'up', deltaNote: 'vs last month', account: 'EUR', actions: 'Send::Send|Request::ArrowDownLeft|Top up::Plus|More::Ellipsis', accent: M3, width: 360 }],
        ['Expressive oversized', 'Trend: M3 Expressive — 57sp display-large balance, a 32dp container and shape contrast in the actions: the primary morphs into a wide pill while the rest stay 16dp squircles.', { kind: 'm3-expressive', label: 'Savings', value: '€21,780.00', delta: '3.1%', dir: 'up', deltaNote: 'interest this year', actions: 'Add::Plus|Move::ArrowLeftRight|Goals::Target', accent: M3, width: 360 }],
        ['Dark with card', 'Trend: glassy dark mode on M3 dark. Balance, card visual and actions in one #211f26 surface; primary action uses #d0bcff on #381e72.', { kind: 'm3-dark', mode: 'dark', label: 'Current account', value: '€1,084.36', delta: '€46.20', dir: 'down', deltaNote: 'today', showCard: true, cardFrom: '#381e72', cardTo: '#7d5260', cardName: 'Halden', last4: '5531', brand: 'VELA', holder: 'Aditi Kulkarni', actions: 'Send::Send|Request::ArrowDownLeft|Top up::Plus', width: 360 }],
      ],
    }),
  },
  /* ------------------------------------------------------------ */
  {
    id: 'budget-progress',
    name: 'Budget progress',
    category: 'views',
    description: 'Category budgets as progress bars with amount left, over-budget states and days remaining in the period.',
    useCases: ['dashboard', 'reports', 'settings'],
    variations: variations('budget-progress', 'budget-progress', {
      web: [
        ['Category rows + pace', 'YNAB/Copilot pattern: overall bar with a "today’s pace" marker, then per-category rows with spent / limit and amount left. Over-budget bars turn red with hatching and an alert line — never colour alone.', { kind: 'web-list', title: 'October budget', daysLeft: '4 days left', pace: 0.87, rows: BUDGET_WEB, accent: '#16a34a', width: 400 }],
        ['One segmented bar', 'Trend: bento-style summary. A single 12px stacked bar shows where the budget went; the 2-column legend flags over-spent categories with "+$36".', { kind: 'web-segmented', title: 'Monthly budget', daysLeft: '4 days left', rows: BUDGET_WEB, width: 400 }],
        ['Glassy dark', 'Trend: glassy dark mode. Same row anatomy over a dark aurora; track at 10% white, the pace marker in white at 55% so it doesn’t fight the fills.', { kind: 'web-glassdark', mode: 'glassdark', title: 'Team spend · Q4', daysLeft: '65 days left', pace: 0.29, rows: 'Cloud::CircleDollarSign::#818cf8::12400::30000|Software::Code::#f472b6::6100::8000|Travel::Plane::#2dd4bf::9800::9000|Hardware::Smartphone::#fbbf24::2200::12000', currency: '$', accent: '#818cf8', width: 400 }],
      ],
      ios: [
        ['Inset grouped', 'Summary card then an inset grouped list: 36pt filled icon tiles in system colours, 17pt label, 6pt capsule bars and a 12pt status line.', { kind: 'ios-grouped', title: 'October', daysLeft: '4 days left', pace: 0.87, rows: BUDGET_IOS, accent: IOS, width: 360 }],
        ['Liquid Glass tiles', 'Trend: iOS 26 Liquid Glass. Category tiles in a 2-column grid of glass cards over the wallpaper; over-budget tiles add a warning triangle and red copy.', { kind: 'ios-glass', mode: 'glass', title: 'This month', daysLeft: '4 days left', rows: BUDGET_IOS, accent: IOS, width: 360 }],
        ['Dark summary', 'Trend: glassy dark mode. Dark grouped list on true black with #0a84ff overall bar; red #ff453a for over budget keeps 4.5:1 on #1c1c1e.', { kind: 'ios-dark', mode: 'dark', title: 'Groceries & more', daysLeft: '12 days left', pace: 0.6, rows: 'Groceries::ShoppingCart::#30d158::286::500|Coffee::Coffee::#ff9f0a::74::60|Takeaway::Utensils::#ff375f::112::150', width: 360 }],
      ],
      android: [
        ['M3 list', 'M3 surface-container cards: summary with linear progress (8dp track, rounded), then 36dp round tonal icons and 6dp bars per category.', { kind: 'm3-list', title: 'October budget', daysLeft: '4 days left', pace: 0.87, rows: BUDGET_M3, currency: '€', accent: M3, width: 360 }],
        ['Expressive thick bars', 'Trend: M3 Expressive progress — 12–16dp thick bars with a 4dp gap between fill and track and a stop indicator dot at the end of the track.', { kind: 'm3-expressive', title: 'Monthly budget', daysLeft: '4 days left', rows: BUDGET_M3, currency: '€', accent: M3, width: 360 }],
        ['Tonal tiles', 'Two-column tonal tiles with 20dp corners; an over-budget tile switches to error-container (#f9dedc) — state shown by surface, icon and text, not just bar colour.', { kind: 'm3-cards', title: 'Budgets', daysLeft: '4 days left', rows: BUDGET_M3, currency: '€', accent: M3, width: 360 }],
      ],
    }),
  },
  /* ------------------------------------------------------------ */
  {
    id: 'activity-heatmap',
    name: 'Activity heatmap',
    category: 'views',
    description: 'A calendar heatmap of daily activity — contribution grid or month view — with a 5-step legend and current streak.',
    useCases: ['dashboard', 'profile', 'time'],
    variations: variations('activity-heatmap', 'activity-heatmap', {
      web: [
        ['Contribution grid', 'GitHub pattern: 26 weeks × 7 days, columns are weeks, Mon/Wed/Fri labels, month headers and a Less→More legend with 5 steps. Hovered cell gets a 1.5px ring and a dark tooltip.', { kind: 'web-github', title: '1,284 contributions', total: 'in the last 6 months', streak: 12, weeks: 26, seed: 7, months: 'May|Jun|Jul|Aug|Sep|Oct', hover: 150, tip: '9 contributions on Oct 11', footnote: 'Learn how we count', width: 460 }],
        ['Month habit calendar', 'Habit-tracker month view: 7-column calendar, intensity as fill, future days dashed, today ringed. Streak chip uses an orange flame (Duolingo convention).', { kind: 'web-calendar', title: 'Meditation · 10 min goal', month: 'October 2026', total: '22 of 27 days', streak: 9, seed: 3, days: 31, startDow: 4, today: 27, scale: '#f2f4f7|#d9d6fe|#bdb4fe|#9b8afb|#7a5af8', width: 400 }],
        ['Glassy dark + stats', 'Trend: glassy dark mode + bento stats. GitHub dark palette (#0e4429→#39d353) on a translucent card, with a 3-up stat strip for total, best day and longest streak.', { kind: 'web-glassdark', mode: 'glassdark', title: 'Deploy activity', total: '612 deploys since May', streak: 21, weeks: 26, seed: 11, months: 'May|Jun|Jul|Aug|Sep|Oct', footnote: 'Production only', stats: '612::Deploys|14::Best day|38 days::Longest streak', width: 460 }],
      ],
      ios: [
        ['Fitness month', 'Fitness-style month: circular day cells (fully round), single-letter weekdays, 20pt bold month title and streak chip. Workout minutes map to 5 red tints.', { kind: 'ios-month', title: 'Workout minutes', month: 'October', total: '19 workouts', streak: 6, seed: 5, days: 31, startDow: 4, today: 27, scale: 'rgba(120,120,128,0.12)|#ffc2cc|#ff8fa3|#ff4d6d|#e01e4b', width: 360 }],
        ['Compact year grid', '20-week grid with 28% rounded cells and no day labels for a calm iOS read; green system palette and legend bottom-right.', { kind: 'ios-year', title: 'Reading streak', total: '142 days this year', streak: 15, weeks: 20, seed: 9, gap: 3, scale: 'rgba(120,120,128,0.12)|#b8f0c8|#7ee29a|#34c759|#248a3d', width: 360 }],
        ['Liquid Glass widget', 'Trend: iOS 26 Liquid Glass. Medium widget with a 16-week grid in blue tints on a 58% white glass card; streak chip doubles as the headline.', { kind: 'ios-glass', mode: 'glass', title: 'Language practice', total: 'Spanish · 30 XP goal', streak: 34, weeks: 16, seed: 4, gap: 4, scale: 'rgba(255,255,255,0.6)|#bfdbfe|#93c5fd|#3b82f6|#1d4ed8', width: 360 }],
      ],
      android: [
        ['M3 contribution grid', 'M3 card with 30%-rounded cells (soft squircles), day labels and tonal primary palette from #f3edf7 to #4f378b. Legend cells share the shape.', { kind: 'm3-github', title: 'Study sessions', total: '186 sessions since May', streak: 8, weeks: 20, seed: 13, scale: '#e6e0e9|#e8def8|#cbb8f5|#9a82db|#4f378b', months: 'Jun|Jul|Aug|Sep|Oct', footnote: 'Tap a day for details', stats: '186::Sessions|4.2 h::Best day|17::Longest streak', width: 360 }],
        ['Expressive month', 'Trend: M3 Expressive shape contrast — normal days are 12dp squircles, peak days morph to full circles; 22sp month title and tonal streak chip.', { kind: 'm3-month', title: 'Steps goal reached', month: 'October 2026', total: '17 goal days', streak: 5, seed: 8, days: 31, startDow: 4, today: 27, scale: '#f3edf7|#e8def8|#cbb8f5|#9a82db|#6750a4', width: 360 }],
        ['Dark grid', 'Trend: glassy dark mode on M3 dark. Green tonal steps that stay distinct on #211f26; a tooltip anchors to the hovered cell.', { kind: 'm3-dark', mode: 'dark', title: 'Commits', total: '934 in 20 weeks', streak: 3, weeks: 20, seed: 21, months: 'Jun|Jul|Aug|Sep|Oct', hover: 120, tip: '7 commits · Oct 6', footnote: 'All repositories', width: 360 }],
      ],
    }),
  },
  /* ------------------------------------------------------------ */
  {
    id: 'leaderboard',
    name: 'Leaderboard',
    category: 'views',
    description: 'A ranked list with a podium for the top three, rank-change arrows and the current user highlighted.',
    useCases: ['dashboard', 'profile', 'collaboration'],
    variations: variations('leaderboard', 'leaderboard', {
      web: [
        ['Podium + pinned you', 'Podium in 2-1-3 order (heights 68/92/52, gold/silver/bronze rings), then the ranked list. Your row is pinned to the bottom with a tinted fill so you never scroll to find yourself.', { kind: 'web-podium', title: 'Sales leaderboard', sub: 'Ends in 3 days', badge: 'October', rows: LB_WEB, unit: 'pts', pinYou: true, accent: WEB, width: 400 }],
        ['Dense table', 'Table with # / Name / Score header, medal chips for top 3 and a ▲▼ rank-change column (green up, red down, dash for no change).', { kind: 'web-table', title: 'Top contributors', sub: 'Last 30 days', rows: LB_WEB, scoreLabel: 'Points', accent: WEB, width: 420 }],
        ['Glassy dark podium', 'Trend: glassy dark mode. Medal-tinted gradient pillars fade into a translucent card on a dark aurora; crown on #1 is the only ornament.', { kind: 'web-glassdark', mode: 'glassdark', title: 'Hackathon finals', sub: 'Voting closes 6 PM', rows: LB_WEB, unit: 'votes', accent: '#818cf8', width: 400 }],
      ],
      ios: [
        ['League with promotion zone', 'Duolingo-style league: top 3 promote, marked by a green "Promotion zone" divider; your row tinted with the accent and labelled "You". Countdown under the title.', { kind: 'ios-league', title: 'Sapphire League', sub: '2 days left', rows: LB_IOS, unit: 'XP', promote: 3, accent: IOS, width: 360 }],
        ['Inset list with medals', 'Inset grouped list: gold/silver/bronze rank discs for the top three, 34pt avatars, 17pt names and trailing score + rank change.', { kind: 'ios-list', title: 'Friends', sub: 'This week', rows: LB_IOS, unit: 'XP', accent: IOS, width: 360 }],
        ['Liquid Glass podium', 'Trend: iOS 26 Liquid Glass. Glass pillars (55% white, inset specular highlight) on a translucent card over the wallpaper — celebratory without heavy colour.', { kind: 'ios-glass', mode: 'glass', title: 'Move challenge', sub: 'Ends Sunday', rows: LB_IOS, unit: 'kcal', accent: '#5e5ce6', width: 360 }],
      ],
      android: [
        ['M3 podium', 'M3 card with 20dp-topped pillars, 40dp avatars and 64dp list rows; your row gets a 16dp rounded secondary-container highlight.', { kind: 'm3-podium', title: 'Running club', sub: 'October · 4 days left', rows: LB_M3, accent: M3, width: 360 }],
        ['M3 list', 'Plain M3 list on surface-container with medal discs, supporting text (runs) and trailing distance; rank arrows use the tonal success/error colours.', { kind: 'm3-list', title: 'Weekly distance', sub: 'Resets Monday', rows: LB_M3, accent: M3, width: 360 }],
        ['Expressive ranks', 'Trend: M3 Expressive — rank badges change shape (top 3 fully round in medal colours, others 12dp squircles), each row a 20dp tonal card with 4dp gaps.', { kind: 'm3-expressive', title: 'Top runners', sub: 'This month', rows: LB_M3, accent: M3, width: 360 }],
      ],
    }),
  },
];
