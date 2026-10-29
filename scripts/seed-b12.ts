/**
 * Batch 12 — India news & markets patterns (renderer in src/renderers/b12.tsx, code in codegen-b12.ts).
 * Grounded in docs/research/research-network18.md: NIFTY/SENSEX ▲/▼ conventions, lakh/crore digit
 * grouping, IST market hours, 12 app languages in native scripts, breaking/live-blog TV DNA.
 * All products, headlines, parties and values are fictional; formats are the real conventions.
 */
import type { LibraryItem } from '../src/types.ts';
import { variations } from './seed-helpers.ts';

const INDICES = 'NIFTY 50::26,142.65::+109.70::+0.42%::up|SENSEX::85,910.20::+322.40::+0.38%::up|NIFTY BANK::58,340.15::−121.30::−0.21%::down|INDIA VIX::12.84::−0.42::−3.17%::down|GIFT NIFTY::26,210.50::+68.00::+0.26%::up';
const LANGS12 =
  'English::English::latin|हिंदी::Hindi::deva|বাংলা::Bengali::beng|मराठी::Marathi::deva|ગુજરાતી::Gujarati::gujr|ಕನ್ನಡ::Kannada::knda|தமிழ்::Tamil::taml|മലയാളം::Malayalam::mlym|తెలుగు::Telugu::telu|ਪੰਜਾਬੀ::Punjabi::guru|অসমীয়া::Assamese::beng|ଓଡ଼ିଆ::Odia::orya';

export const SEED_B12: LibraryItem[] = [
  {
    id: 'ticker-ribbon',
    name: 'Market ticker ribbon',
    category: 'views',
    description:
      'The index ribbon of Indian markets apps and business TV: NIFTY/SENSEX values with ▲/▼ and % change in green-up/red-down, a market-status chip tied to IST hours (pre-open 9:00–9:15, live 9:15–15:30), live-TV lower-third overlays and compact app header ribbons.',
    useCases: ['dashboard', 'reports', 'media', 'time'],
    industries: ['news-media'],
    variations: variations('ticker-ribbon', 'ticker-ribbon', {
      web: [
        [
          'Index strip (market live)',
          'Moneycontrol-style 44px strip: 13px/600 tabular-nums values, ▲/▼ at 9px with green #079455 / red #d92d20, hairline #eaecf0 separators and a LIVE chip with IST clock. The right chevron owns overflow — the track clips, never wraps.',
          { kind: 'web-strip', width: 480, status: 'LIVE::14:22 IST', items: INDICES },
        ],
        [
          'Live-TV overlay ribbon',
          'Business-TV lower third mirrored in-product: a red CLOSING BELL band over a 34px rgba(7,14,26,0.88) ticker with stock LTPs — the broadcast graphic Indian markets viewers already parse. Trend: glassy dark mode — the band blurs the video behind it (8px backdrop blur).',
          {
            kind: 'web-tv',
            width: 480,
            bug: 'BHARAT BIZ',
            headline: 'Nifty ends above 26,100 as IT stocks rally; rupee steady at 86.40',
            stocks: 'RELIANCE::2,984.60::+34.10::+1.16%::up|TCS::4,412.30::+61.80::+1.42%::up|HDFCBANK::1,748.95::−6.40::−0.37%::down|INFY::1,982.10::+27.95::+1.43%::up',
          },
        ],
        [
          'Market closed strip',
          'The closed state freezes last close at 60% ink with the ▲/▼ arrows dropped, a moon chip announcing "Reopens Mon 9:15 IST", and GIFT Nifty still ticking in a green-tinted 7% cell — traders watch it overnight as the pre-open signal.',
          {
            kind: 'web-closed',
            width: 480,
            items: 'NIFTY 50::26,142.65::+109.70::+0.42%::up|SENSEX::85,910.20::+322.40::+0.38%::up|NIFTY BANK::58,340.15::−121.30::−0.21%::down',
            gift: 'GIFT NIFTY::26,210.50::+68.00::+0.26%::up',
          },
        ],
      ],
      ios: [
        [
          'Liquid Glass header ribbon',
          'Trend: iOS 26 Liquid Glass — a floating 22pt-radius capsule at 58% white with blur(20px) saturate(180%) and a specular inset highlight carries the index chips over an aurora wash; 14pt/700 values, 11pt labels at 55% ink.',
          { kind: 'ios-glass', width: 375, items: 'NIFTY 50::26,142.65::+109.70::+0.42%::up|SENSEX::85,910.20::+322.40::+0.38%::up|BANKNIFTY::58,340.15::−121.30::−0.21%::down' },
        ],
        [
          'Compact app header ribbon',
          'Under a 44pt nav bar, index chips ride a horizontally clipped rail: 10pt-radius capsules tinted 10% in the change colour (green up / red down), 13pt SF values with tabular figures — the scannable "is the market OK" glance before the feed.',
          { kind: 'ios-header', width: 375, items: INDICES },
        ],
        [
          'Pre-open strip (9:07 IST)',
          'The 9:00–9:15 IST pre-open session on #0d1522: a blue PRE-OPEN capsule (not green — price discovery, not trading), GIFT Nifty leading the track, and 14pt values at 600 against 50%-alpha labels.',
          {
            kind: 'ios-preopen',
            width: 375,
            items: 'GIFT NIFTY::26,210.50::+68.00::+0.26%::up|NIFTY FUT::26,188.00::+45.50::+0.17%::up|SENSEX::85,910.20::—::pre-open::flat',
          },
        ],
      ],
      android: [
        [
          'M3 top bar ticker',
          'A 56dp top app bar over a chip ribbon: 32dp outlined chips (1dp #cac4d0) with 12.5sp tabular values, plus a tonal secondary-container LIVE chip. Chips clip at the edge to signal horizontal scroll — M3 carousel convention.',
          { kind: 'm3-bar', width: 360, items: INDICES },
        ],
        [
          'Expressive index pills',
          'Trend: M3 Expressive shape contrast — the lead NIFTY card gets a 28dp corner and secondary-container tint against its 16dp sibling, 20sp/700 values, filled sparklines, and fully round 32dp pills for the minor indices below.',
          {
            kind: 'm3-pills',
            width: 360,
            big: 'NIFTY 50::26,142.65::+109.70::+0.42%::up::4,5,4,6,7,6,8,9,11|SENSEX::85,910.20::+322.40::+0.38%::up::5,6,5,7,6,8,9,10',
            items: 'BANKNIFTY::58,340.15::−121.30::−0.21%::down|INDIA VIX::12.84::−0.42::−3.17%::down|GIFT NIFTY::26,210.50::+68.00::+0.26%::up',
          },
        ],
        [
          'Live TV + ticker band',
          'The in-app live-TV surface: a 202dp player with a LIVE TV badge, 32dp burned-in ticker band at rgba(7,14,26,0.86) under the video, and a PiP tonal chip in the show row — the News18-app pattern of 15+ channels with picture-in-picture.',
          {
            kind: 'm3-tv',
            width: 360,
            show: 'Closing Bell with the markets desk',
            showSub: 'Live · English · up to 1080p',
            stocks: 'NIFTY 50::26,142.65::+109.70::+0.42%::up|SENSEX::85,910.20::+322.40::+0.38%::up|SBIN::912.40::−3.15::−0.34%::down',
          },
        ],
      ],
    }),
  },
  {
    id: 'stock-row',
    name: 'Stock & watchlist rows',
    category: 'views',
    description:
      'Watchlist, F&O and portfolio rows for Indian markets apps: LTP with day change in green-up/red-down, NSE/BSE exchange tags, sparklines, open-interest and volume in lakh/crore units, holdings with Indian digit grouping (₹1,23,456), and the market-closed stale state.',
    useCases: ['dashboard', 'reports', 'search', 'notifications'],
    industries: ['news-media'],
    variations: variations('stock-row', 'stock-row', {
      web: [
        [
          'Watchlist rows + sparkline',
          'Terminal-grade rows at 13.5px/600 tabular-nums: symbol with a 9.5px NSE tag, truncating company name, 56×22 sparkline in the change colour and a right-aligned price column fixed at 92px so green/red deltas line up down the list.',
          {
            kind: 'web-watchlist',
            width: 420,
            rows:
              'RELIANCE::NSE::Reliance Industries::2,984.60::+34.10::+1.16%::up::4,5,4,6,7,8,9|TCS::NSE::Tata Consultancy Svcs::4,412.30::+61.80::+1.42%::up::5,4,6,7,6,8,9|HDFCBANK::NSE::HDFC Bank::1,748.95::−6.40::−0.37%::down::8,7,7,6,6,5,5::hover|ZOMATO::NSE::Eternal (Zomato)::284.75::+9.60::+3.49%::up::3,4,6,5,8,9,12',
          },
        ],
        [
          'F&O row details',
          'Derivatives rows add the two numbers F&O traders scan first: OI change (green build-up / red unwind) and volume in Indian units (84.6L, 1.02Cr). Column captions at 10.5px/600 +0.04em; contract names carry the NSE expiry format (RELIANCE 28 NOV FUT).',
          {
            kind: 'web-fo',
            width: 440,
            rows:
              'RELIANCE 28 NOV FUT::Futures · lot 250::2,996.10::+1.21%::+4.2%::84.6L::up|NIFTY 28 NOV 26200 CE::Options · 50-pt strikes::142.60::+18.4%::+11.8%::2.31Cr::up|NIFTY 28 NOV 26000 PE::Options · 50-pt strikes::96.25::−22.1%::−8.6%::1.87Cr::down|BANKNIFTY 28 NOV FUT::Futures · lot 15::58,412.00::−0.18%::+2.1%::22.4L::down',
          },
        ],
        [
          'Portfolio holdings (dark glass)',
          'Trend: glassy dark mode for the trader desk — holdings on a #121a28→#0d1420 gradient with rgba-white hairlines, lakh/crore grouping throughout (₹5,10,482 current, ₹4,52,300 invested) and P&L pills tinted 14% green. Privacy "Hide" sits beside the balance.',
          {
            kind: 'web-portfolio',
            width: 440,
            current: '₹5,10,482',
            invested: '₹4,52,300',
            overall: '+₹58,182 (+12.86%)',
            day: '+₹4,218 (+0.83%)',
            rows:
              'RELIANCE::NSE::40 shares · avg ₹2,612::₹1,19,384::+₹14,902::+14.3%::up|TCS::NSE::18 shares · avg ₹3,890::₹79,421::+₹9,406::+13.4%::up|IRCTC::NSE::90 shares · avg ₹842::₹71,235::−₹4,545::−6.0%::down|SBIN::NSE::120 shares · avg ₹768::₹1,09,488::+₹17,328::+18.8%::up',
          },
        ],
      ],
      ios: [
        [
          'Watchlist rows (Stocks-style pills)',
          'Apple Stocks grammar with Indian semantics: 52pt rows, 16pt SF symbols, and a right-aligned change pill (68pt min-width, 6pt radius) filled solid green/red so direction reads before the number. Footer states the real feed rule: NSE real-time, BSE delayed 15 min.',
          {
            kind: 'ios-watchlist',
            width: 375,
            rows:
              'RELIANCE::NSE::Reliance Industries::2,984.60::+34.10::+1.16%::up::4,5,4,6,7,8,9|TATAMOTORS::NSE::Tata Motors::1,082.40::−12.25::−1.12%::down::9,8,8,7,6,6,5|INFY::NSE::Infosys::1,982.10::+27.95::+1.43%::up::5,5,6,7,8,8,9|ITC::NSE::ITC::512.85::+1.20::+0.23%::up::6,6,6,7,6,7,7',
          },
        ],
        [
          'Market-closed stale rows',
          'The stale state at 15:30 IST: pills drop to grey rgba(120,120,128,0.16) with secondary-label text, symbols dim to 75% ink, sparklines disappear, and a clock footnote pins the data moment — "As of 24 Oct, 3:30 PM IST". Never show stale numbers in live green/red.',
          {
            kind: 'ios-closed',
            width: 375,
            asof: 'As of 24 Oct, 3:30 PM IST · reopens Mon 9:15 AM',
            rows:
              'RELIANCE::NSE::Reliance Industries::2,984.60::+34.10::+1.16%::up|TCS::NSE::Tata Consultancy Svcs::4,412.30::+61.80::+1.42%::up|HDFCBANK::NSE::HDFC Bank::1,748.95::−6.40::−0.37%::down|ADANIENT::NSE::Adani Enterprises::2,418.30::−21.10::−0.86%::down',
          },
        ],
        [
          'Holdings + Liquid Glass summary',
          'Trend: iOS 26 Liquid Glass — the portfolio summary floats as a 60%-white blurred card (18pt radius, specular top highlight) over a pastel wash, holdings beneath in a 55% glass group. Lakh/crore grouping: ₹12,48,360 current on ₹10,61,940 invested.',
          {
            kind: 'ios-holding',
            width: 375,
            current: '₹12,48,360',
            invested: '₹10,61,940',
            overall: '+₹1,86,420 (+17.5%)',
            day: '+₹9,804',
            rows:
              'RELIANCE::NSE::65 shares · avg ₹2,544::₹1,94,000::+₹28,639::+17.3%::up|HDFCBANK::NSE::110 shares · avg ₹1,689::₹1,92,384::+₹6,545::+3.5%::up|TATAMOTORS::NSE::150 shares · avg ₹1,151::₹1,62,360::−₹10,290::−6.0%::down',
          },
        ],
      ],
      android: [
        [
          'M3 watchlist rows',
          '64dp two-line rows: 14sp/600 symbol with an outlined NSE tag, truncating company line at 12sp on-surface-variant, 52×22 sparkline and a tonal change chip tinted 10% in the direction colour — M3 list grammar carrying Indian green-up/red-down.',
          {
            kind: 'm3-watchlist',
            width: 360,
            rows:
              'RELIANCE::NSE::Reliance Industries::2,984.60::+34.10::+1.16%::up::4,5,4,6,7,8,9|SBIN::NSE::State Bank of India::912.40::−3.15::−0.34%::down::8,7,7,6,7,6,5|ADANIENT::NSE::Adani Enterprises::2,418.30::+41.20::+1.73%::up::4,5,6,6,8,9,10|IRCTC::NSE::IRCTC::791.55::+6.80::+0.87%::up::5,6,5,7,7,8,8',
          },
        ],
        [
          'F&O + volume rows',
          '68dp rows put OI change and volume on the secondary line in Indian units (OI +4.2%, Vol 84.6L) with a footnote decoding L/Cr (1,00,000 / 1,00,00,000) — the lakh/crore literacy generic libraries skip. LTP column right-aligned, 14sp tabular.',
          {
            kind: 'm3-fo',
            width: 360,
            rows:
              'RELIANCE 28 NOV FUT::f::2,996.10::+1.21%::+4.2%::84.6L::up|NIFTY 28 NOV 26200 CE::o::142.60::+18.4%::+11.8%::2.31Cr::up|NIFTY 28 NOV 26000 PE::o::96.25::−22.1%::−8.6%::1.87Cr::down|BANKNIFTY 28 NOV FUT::f::58,412.00::−0.18%::+2.1%::22.4L::down',
          },
        ],
        [
          'Portfolio holding rows (Expressive)',
          'Trend: M3 Expressive — a 28dp-corner secondary-container summary card (24sp/700 balance, white P&L pill) over flat 60dp holding rows, with the privacy eye-off in the card header. Values keep Indian grouping: ₹8,74,512 current, +₹1,02,330 overall.',
          {
            kind: 'm3-portfolio',
            width: 360,
            current: '₹8,74,512',
            overall: '+₹1,02,330 (+13.2%)',
            day: '+0.9%',
            rows:
              'INFY::NSE::70 shares · avg ₹1,702::₹1,38,747::+₹19,607::+16.5%::up|ITC::NSE::400 shares · avg ₹478::₹2,05,140::+₹13,940::+7.3%::up|ZOMATO::NSE::600 shares · avg ₹318::₹1,70,850::−₹19,950::−10.5%::down',
          },
        ],
      ],
    }),
  },
  {
    id: 'breaking-strip',
    name: 'Breaking-news strip',
    category: 'views',
    description:
      'The breaking-news band Indian news apps inherit from TV: a red auto-rotating ticker with BREAKING/बड़ी खबर prefix, a live-event chip strip for concurrent running stories, and a developing-story banner with update timestamps — plus the "ad-dense done tolerably" rule of reserved, labelled ad slots.',
    useCases: ['notifications', 'media', 'navigation', 'time'],
    industries: ['news-media'],
    variations: variations('breaking-strip', 'breaking-strip', {
      web: [
        [
          'Breaking ticker (rotating)',
          'TV DNA in 44px: a BREAKING label cell on rgba(0,0,0,0.22) against the #e02a2f→#b7181d band, one truncating 13.5px/600 headline at a time with a 2/5 rotation counter and pause control — WCAG 2.2.2 requires rotation to be pausable.',
          { kind: 'web-breaking', width: 480, index: '2/5', headline: 'Cabinet clears new metro corridor for Pune; work to begin next year' },
        ],
        [
          'Live-event chip strip',
          'Concurrent running stories as 30px capsules: live ones tinted 7% red with a pulsing dot and a metric (287/4, Day 2), ended ones grey with a clock. Trend: monochrome + one vivid accent — red is reserved for live, everything else stays neutral.',
          {
            kind: 'web-chips',
            width: 480,
            chips: 'Budget 2026::live::FM speech|IND vs AUS 3rd Test::live::287/4|Monsoon tracker::live::Orange alert|Metro corridor vote::ended::Passed',
          },
        ],
        [
          'Developing banner + reserved ad',
          'The ad-dense lesson done tolerably: the story block ends before a fixed 64px slot labelled ADVERTISEMENT in 9.5px caps — reserved height means zero layout shift, and the ad never sits between the headline and its lede. 3px red left rule marks DEVELOPING.',
          {
            kind: 'web-developing',
            width: 460,
            headline: 'Orange alert for Mumbai as monsoon intensifies; schools shut in three districts',
            dek: 'IMD warns of extremely heavy rainfall across the Konkan belt through Thursday. Harbour line locals delayed 10–15 minutes.',
          },
        ],
      ],
      ios: [
        [
          'Breaking banner — बड़ी खबर (Hindi)',
          'The Hindi-edition banner sets बड़ी खबर and the headline in a Devanagari-capable stack (Noto Sans Devanagari → Devanagari Sangam MN) at 1.55 line-height — +20% over Latin so the shirorekha and matras clear. Red band keeps 4.5:1 white text.',
          {
            kind: 'ios-breaking',
            width: 375,
            time: 'अभी · 2:36 PM',
            headline: 'दिल्ली-एनसीआर में बदलेगा मौसम, IMD ने जारी किया अलर्ट; कल से तेज़ हवाओं के आसार',
          },
        ],
        [
          'Liquid Glass live chips',
          'Trend: iOS 26 Liquid Glass — 34pt event capsules at 14% white with blur(20px) saturate(180%), 1px rgba-white borders and inset specular highlight floating over an aurora gradient; the live dot pulses red #ff5c54 against the glass.',
          {
            kind: 'ios-chips',
            width: 375,
            chips: 'Budget 2026::live::LIVE|IND vs AUS::live::287/4|Monsoon alert::ended::Updated',
          },
        ],
        [
          'Developing story card',
          'An inset-grouped 14pt-radius card: amber DEVELOPING chip (never red — red means breaking/live), "Updated 2:36 PM IST", refresh count, then a hairline before the Follow row — the iOS pattern for stories that will keep moving all day.',
          {
            kind: 'ios-developing',
            width: 375,
            headline: 'Metro corridor clears cabinet: 23 stations, ₹18,400 crore outlay, 2031 target',
            updates: '6 updates in the last hour',
          },
        ],
      ],
      android: [
        [
          'M3 breaking strip',
          'The red band as a 12dp-radius M3 container with a darkened label cell, truncating 13sp/600 headline and a visible rotation rule ("2 of 5 · auto-rotates every 6s") — stating the cadence builds trust that stories return.',
          { kind: 'm3-breaking', width: 360, index: '2 of 5', headline: 'Nifty ends above 26,100 as IT stocks rally; Sensex adds 412 points' },
        ],
        [
          'Live-event chips (Expressive)',
          'Trend: M3 Expressive shape contrast — live events are fully round 34dp error-container chips with the pulse dot, ended ones square off to 10dp outlined surface chips; the count chip ("3 LIVE") anchors the row header.',
          {
            kind: 'm3-chips',
            width: 360,
            chips: 'Budget 2026::live::FM speech|IND vs AUS::live::287/4|Bypoll counting::live::4 seats|Metro vote::ended::Passed',
          },
        ],
        [
          'Developing banner + ad slot',
          'Surface-container banner with an error-container DEVELOPING chip, filled Follow pill and outlined Alerts button, then a 56dp dashed slot labelled ADVERTISEMENT — fixed-height reservation keeps the feed from jumping when the creative loads.',
          {
            kind: 'm3-developing',
            width: 360,
            headline: 'Monsoon live: IMD issues orange alert for Mumbai, schools shut in three districts',
          },
        ],
      ],
    }),
  },
  {
    id: 'live-blog',
    name: 'Live blog timeline',
    category: 'views',
    description:
      'Reverse-chron live coverage with HH:MM IST timestamps, a red LIVE pulse, pinned key moments and an auto-refresh pill — the workhorse of Indian news for budget day, elections, cricket and breaking stories. Election variant adds a seat tally with majority mark; cricket adds a score chip and over-by-over ball badges.',
    useCases: ['media', 'time', 'reports', 'notifications'],
    industries: ['news-media'],
    variations: variations('live-blog', 'live-blog', {
      web: [
        [
          'Live blog + AI recap',
          'Timeline grammar: 46px HH:MM IST rail, 2px connector line, 10px red-ringed dots for key events pinned in a 5%-red card. Trend: AI-native — an AI RECAP block summarises 28 updates in two bullets with a "Generated by AI" disclosure (News18 ships this layer).',
          {
            kind: 'web-live',
            width: 440,
            title: 'Monsoon Live Updates: orange alert for Mumbai, schools shut in three districts',
            updated: 'Updated 2 min ago',
            fresh: '3 new updates',
            recapCount: '28',
            recap: 'Orange alert for Mumbai through Thursday; Konkan belt on red|Schools shut in Thane, Palghar and Raigad; locals delayed 10–15 min',
            entries:
              '14:36::key::IMD upgrades Mumbai to an orange alert through Thursday; Konkan belt moves to red|14:28::::Harbour line locals running 10–15 minutes late; 12 bus routes diverted via Sion|14:12::::Civic control room now 24×7; schools in three districts shut tomorrow|13:58::::High tide crosses the Marine Drive promenade at 13:40, visuals show',
            more: 'Show earlier updates',
          },
        ],
        [
          'Election night + mini tally',
          'The tally strip convention: party-coloured segments on a 14px bar with a black majority tick at 272/543, legend rows pairing seats won with "leading" counts — won is final, leading is live, and the two must never be summed silently. Parties here are fictional.',
          {
            kind: 'web-election',
            width: 440,
            title: 'Election Results LIVE: NJM crosses the halfway mark in seats won plus leads',
            updated: 'Updated 30 sec ago',
            fresh: '12 updates',
            seats: 543,
            majority: 272,
            tally: 'NJM::224::46::#e8771e|SDF::158::31::#2563eb|JVP::74::9::#1a9b4b|OTH::28::6::#98a2b3',
            entries:
              '18:42::key::NJM touches 270 with leads — one short of the 272 majority mark|18:30::::SDF concedes two bellwether urban seats; recount sought in Nandpur East|18:14::::Counting enters round 14 of 18; postal ballots done in 489 of 543 seats',
            more: 'Show earlier updates',
          },
        ],
        [
          'Cricket over-by-over',
          'The text live blog cricket fans actually read: a navy score chip (IND 287/4, overs, CRR, batters on strike) over ball-by-ball entries badged 4/6/W/· in 22px circles — the over.ball number takes the timestamp rail (42.3, not 14:42).',
          {
            kind: 'web-cricket',
            width: 440,
            title: 'IND vs AUS, 3rd Test Day 2: Sharma closes in on a hundred at Wankhede',
            updated: 'Updated just now',
            fresh: '2 new balls',
            match: '3RD TEST · DAY 2',
            score: 'IND 287/4',
            overs: '42.3 ov',
            crr: '6.78',
            batters: 'Sharma 84* (96) · Rao 41* (52) · AUS 1st inns 312',
            entries:
              "42.3::4::FOUR! Sharma leans into a cover drive and pierces the gap — moves to 84*|42.1::W::Mitchell strikes! Rao edges to first slip, a sharp low catch. IND 281/4|41.6::.::Dot to close the over — seven off it, drinks on the field|41.4::6::SIX! Short and sat up, Rao swivels and pulls it over deep square",
            more: 'Earlier overs',
          },
        ],
      ],
      ios: [
        [
          'Budget day live blog',
          'Trend: iOS 26 Liquid Glass — the "3 new updates" pill floats in 60% glass with a specular inset while the timeline stays inset-grouped white; 11pt tabular timestamps, 13pt/1.5 body, pinned key moment in a red-tinted 10pt-radius card.',
          {
            kind: 'ios-live',
            width: 360,
            title: 'Budget 2026 LIVE: FM tables the Finance Bill in the Lok Sabha',
            updated: 'Updated 1 min ago',
            fresh: '3 new updates',
            entries:
              '11:04::key::Income-tax slabs unchanged; standard deduction raised to ₹85,000|10:52::::Capex outlay up 11% to ₹13.4 lakh crore for FY28|10:41::::Markets check: Nifty adds 0.4% as the speech begins|10:30::::FM rises; the speech is expected to run 95 minutes',
            more: 'Show earlier updates',
          },
        ],
        [
          'Assembly results tally',
          'Election mode on iOS: the tally card uses grouped-background #f9fafb with the majority tick at 146/290 and 12.5pt legend rows; key timeline moments pin in red. Fictional parties keep the shared saffron/blue/green colour vocabulary.',
          {
            kind: 'ios-election',
            width: 360,
            title: 'Assembly Results LIVE: hung house in play as leads seesaw',
            updated: 'Updated 45 sec ago',
            fresh: '8 updates',
            seats: 290,
            majority: 146,
            tally: 'NJM::118::14::#e8771e|SDF::102::19::#2563eb|JVP::31::3::#1a9b4b|OTH::9::2::#98a2b3',
            entries:
              '17:20::key::NJM+allies cross 130 with leads; magic figure is 146|17:02::::SDF leads flip in four coastal seats on round 11|16:48::::Turnout-adjusted projections tighten to ±8 seats',
            more: 'Show earlier updates',
          },
        ],
        [
          'Cricket commentary',
          'Over-by-over on iOS: navy score chip with 20pt/800 score and CRR, ball badges at 22pt, 0.5px separator hairlines; the refresh pill reads "2 new balls" — cricket cadence, not minutes.',
          {
            kind: 'ios-cricket',
            width: 360,
            title: 'IND vs AUS, 3rd Test: Sharma and Rao rebuild after lunch',
            updated: 'Updated just now',
            fresh: '2 new balls',
            match: '3RD TEST · DAY 2',
            score: 'IND 287/4',
            overs: '42.3 ov',
            crr: '6.78',
            batters: 'Sharma 84* (96) · Rao 41* (52) · AUS 1st inns 312',
            entries:
              "42.3::4::FOUR! Driven on the up through extra cover, no chase|42.1::W::Edged and taken! Rao goes for 41, Mitchell's third|41.4::6::Pulled flat over deep square — the fifty stand is up",
            more: 'Earlier overs',
          },
        ],
      ],
      android: [
        [
          'Live blog timeline (M3)',
          'M3 tonal take: pinned key events in an error-container card, 11sp tabular timestamps on a 46dp rail, refresh chip tinted 10% primary, body at 13sp/1.5 on-surface — in a 16dp outlined card on surface.',
          {
            kind: 'm3-live',
            width: 360,
            title: 'Cyclone Vayra LIVE: landfall expected near Paradip tonight',
            updated: 'Updated 4 min ago',
            fresh: '5 new updates',
            entries:
              '20:12::key::Landfall window narrows to 11 pm–1 am near Paradip; winds 110–120 km/h|19:58::::Odisha moves 2.1 lakh people to shelters across six districts|19:40::::East Coast Railway cancels 14 trains; NDRF teams pre-positioned',
            more: 'Show earlier updates',
          },
        ],
        [
          'Election night tally (M3)',
          'Trend: M3 Expressive tonal surfaces — the tally sits in a surface-container card with party segments and a majority tick at 272/543; legend aligns won (700 weight) against live "leading" counts. Key moments pin in error-container.',
          {
            kind: 'm3-election',
            width: 360,
            title: 'Results LIVE: NJM set for a third term, SDF ahead in the south',
            updated: 'Updated 20 sec ago',
            fresh: '15 updates',
            seats: 543,
            majority: 272,
            tally: 'NJM::231::41::#e8771e|SDF::149::28::#2563eb|JVP::70::11::#1a9b4b|OTH::25::4::#98a2b3',
            entries:
              '19:05::key::NJM crosses 272 with seats plus leads — majority mark breached|18:48::::Victory margins trending narrower than exit-poll bands in the south|18:26::::EC: counting complete in 61% of segments',
            more: 'Show earlier updates',
          },
        ],
        [
          'Cricket over-by-over (M3)',
          'Ball badges recoloured for M3 (W in error red, boundaries in blue/purple 12% tints), navy score chip retained for broadcast continuity; entries at 13sp/1.5 with the over.ball rail — pinned 50-stand moment in error-container.',
          {
            kind: 'm3-cricket',
            width: 360,
            title: 'IND vs AUS, 3rd Test: India push towards 350 before tea',
            updated: 'Updated just now',
            fresh: '1 new ball',
            match: '3RD TEST · DAY 2',
            score: 'IND 287/4',
            overs: '42.3 ov',
            crr: '6.78',
            batters: 'Sharma 84* (96) · Rao 41* (52) · AUS 1st inns 312',
            entries:
              "42.3::4::FOUR! Sharma threads cover and point — 84 off 96|42.1::W::Gone! Rao nicks off for 41; the stand ends at 87|41.1::key::Fifty partnership up between Sharma and Rao — 52 balls",
            more: 'Earlier overs',
          },
        ],
      ],
    }),
  },
  {
    id: 'language-picker',
    name: 'Script-aware language picker',
    category: 'controls',
    description:
      'Language selection for 12-language Indian news apps with every label set in its own script (हिंदी, বাংলা, தமிழ்…) through script-capable font stacks — never a Latin font’s tofu fallback — plus +15–25% line-height for Indic scripts, a compact in-app switcher and an article-level AI-translate bar.',
    useCases: ['onboarding', 'settings', 'search', 'media'],
    industries: ['news-media'],
    variations: variations('language-picker', 'language-picker', {
      web: [
        [
          'Onboarding grid — 12 languages',
          'The verified 12-app-language list, each tile’s native label in its own script stack (Noto Sans per script → *Sangam MN) at 16px with 1.6 line-height for Indic; selected tile gets a 1.5px red ring + corner check. Reassurance line and Skip keep language ≠ login.',
          { kind: 'web-grid', width: 460, accent: '#e02a2f', selected: 'हिंदी', langs: LANGS12 },
        ],
        [
          'Compact edition switcher',
          'A 340px popover: 40px rows pairing the native label with its Latin name at 11.5px grey, check on the current edition, and a footer warning that stories reload — switching edition is a content change, not a UI preference.',
          {
            kind: 'web-switcher',
            width: 340,
            selected: 'हिंदी',
            langs: 'English::English::latin|हिंदी::Hindi::deva::Largest edition|বাংলা::Bengali::beng|मराठी::Marathi::deva|ગુજરાતી::Gujarati::gujr|தமிழ்::Tamil::taml|తెలుగు::Telugu::telu',
          },
        ],
        [
          'Article translate bar',
          'Trend: AI-native — a tinted bar under the byline offers the story in other scripts via AI with the mandatory disclosure ("Translated by AI from English"); chips set each language in its own script, selected chip filled in the accent.',
          {
            kind: 'web-translate',
            width: 460,
            accent: '#3b5bdb',
            kicker: 'EXCLUSIVE',
            headline: 'Inside the village that votes before sunrise — and why the Election Commission lets it',
            byline: 'Ground report · 29 Oct 2026, 14:36 IST',
            chips: 'हिंदी::Hindi::deva::on|বাংলা::Bengali::beng|தமிழ்::Tamil::taml|मराठी::Marathi::deva',
          },
        ],
      ],
      ios: [
        [
          'Onboarding grid + glass Continue',
          'Trend: iOS 26 Liquid Glass — the Continue capsule is 50pt blurred blue glass with a specular highlight over the grouped background; tiles are 12pt-radius white cards, selected gets a blue 10% tint + ring. Native scripts render through per-script stacks.',
          { kind: 'ios-grid', width: 375, selected: 'English', langs: LANGS12 },
        ],
        [
          'App language (inset grouped)',
          'Settings grammar: 44pt inset-grouped rows, native label leading at 16pt (1.6 line-height for Indic), Latin name trailing in secondary colour, blue check on the active row; footer notes that breaking alerts follow this language — a verified News18 behaviour.',
          {
            kind: 'ios-switcher',
            width: 375,
            selected: 'हिंदी',
            langs: 'English::English::latin|हिंदी::Hindi::deva|मराठी::Marathi::deva|বাংলা::Bengali::beng|ગુજરાતી::Gujarati::gujr|ਪੰਜਾਬੀ::Punjabi::guru',
          },
        ],
        [
          'Translate this story',
          'The article-level variant: kicker + headline card with a translate bar offering two scripts and "+7 more"; the AI badge and "may differ" disclosure stay visible — translation provenance is a trust feature, not a footnote.',
          {
            kind: 'ios-translate',
            width: 375,
            kicker: 'GROUND REPORT',
            headline: 'The last hand-pulled ferry on the Hooghly makes its final crossing',
            byline: 'Kolkata · 29 Oct 2026, 11:20 IST',
            chips: 'বাংলা::Bengali::beng::on|हिंदी::Hindi::deva|ଓଡ଼ିଆ::Odia::orya',
          },
        ],
      ],
      android: [
        [
          'Onboarding grid (Expressive)',
          'Trend: M3 Expressive shape morphing — unselected tiles sit at 12dp corners on surface-container-low, the selected tile rounds to 24dp in secondary-container with a primary check dot; 48dp full-round Continue pill. Scripts render via per-script stacks.',
          { kind: 'm3-grid', width: 360, selected: 'ಕನ್ನಡ', langs: LANGS12 },
        ],
        [
          'Edition dialog (radio list)',
          'An M3 dialog on surface-container-high (28dp corners): 48dp radio rows, selected row washed in secondary-container and rounded to 24dp, native label at 15sp with the Latin name trailing; Cancel/Apply text buttons close the choice.',
          {
            kind: 'm3-switcher',
            width: 340,
            selected: 'ಕನ್ನಡ',
            langs: 'English::English::latin|हिंदी::Hindi::deva|ಕನ್ನಡ::Kannada::knda|தமிழ்::Tamil::taml|తెలుగు::Telugu::telu|മലയാളം::Malayalam::mlym',
          },
        ],
        [
          'Translate chip bar',
          'Story-level translate with M3 chips: the active language is a round 16dp secondary-container chip with a check, candidates stay 8dp outlined; the AI-translation disclosure sits at 10.5sp on-surface-variant under the chips.',
          {
            kind: 'm3-translate',
            width: 360,
            kicker: 'EXPLAINER',
            headline: 'What the new chip export rules mean for India’s fab ambitions',
            byline: 'Tech desk · 29 Oct 2026, 09:12 IST',
            chips: 'తెలుగు::Telugu::telu::on|हिंदी::Hindi::deva|ಕನ್ನಡ::Kannada::knda',
          },
        ],
      ],
    }),
  },
];
