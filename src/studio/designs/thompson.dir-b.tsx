/**
 * Thompson Motor · after-service app + landing · DIRECTION B — "The road ahead" (designer B).
 *
 * Idea: every screen opens on a night road. The top of each screen is a graphite band (the windscreen at dusk),
 * and the one thing that speaks lives there: the kilometres to the next milestone, the booking date, the live
 * job, the fuel you just put in. Below the band the app turns to warm paper and goes quiet. On home the band is a
 * drawn road in true perspective: the next-service milestone stands on its shoulder and the services after it
 * recede to the horizon as smaller stones — your car's life read as a road, not a dashboard.
 *
 * Built on the Thompson system v0.1 (thompson/system.css, tokens.ts, brand.tsx). Additions are the `xb-` classes in
 * XB_CSS below, each marked "ADDITION" with why.
 */
import type { ReactNode } from 'react';
import {
  AlertTriangle, Car, Check, ChevronDown, ChevronRight, Clock, FileText, Fuel, Home, MapPin, Phone, Play, Plus,
  ScanLine, ShieldCheck, Wrench, Gauge, Languages, PhoneCall, Navigation,
} from 'lucide-react';
import type { DesignScreen, FinalDesign } from './types';
import { ensureThompsonCss } from './thompson/tokens';
import { Milestone, Money, ThompsonMark, ThompsonWordmark } from './thompson/brand';

ensureThompsonCss();

const XB_CSS = `
/* ADDITION xb-phone: the 360×800 Android canvas (frame), paper shell. */
.tm.xb-phone{width:360px;height:800px;position:relative;overflow:hidden;background:var(--tm-shell);display:flex;flex-direction:column}
/* ADDITION xb-band: the night band. Why: one dark, quiet surface at the top of every screen holds the one thing that
   speaks, so emphasis comes from place + tone, not from more colour or more cards (L7). Dusk glow sits at the horizon. */
.tm .xb-band{position:relative;background:linear-gradient(180deg,#1d1e23 0%,#141518 100%);color:#fff;border-radius:0 0 28px 28px;flex:none;
  box-shadow:0 18px 30px -22px rgba(20,21,24,.55);overflow:hidden}
.tm .xb-band::before{content:'';position:absolute;inset:0;pointer-events:none;
  background:radial-gradient(70% 34% at 50% var(--hz,62%),rgba(245,184,0,.13),rgba(245,184,0,0) 70%),radial-gradient(120% 60% at 100% 0%,rgba(255,255,255,.05),transparent 60%)}
.tm .xb-band > *{position:relative}
.tm .xb-sbar{height:28px;display:flex;align-items:center;justify-content:space-between;padding:0 20px;font-size:13px;font-weight:600;flex:none}
/* ADDITION xb-appbar on night: same geometry as .tm-appbar (L1: language + SOS at the same x/y everywhere), inverted ink. */
.tm .xb-band .tm-appbar .xb-car{font-size:18px;line-height:24px;font-weight:600;display:flex;align-items:center;gap:4px;color:#fff}
.tm .xb-band .tm-appbar .xb-sub{font-size:13px;line-height:18px;color:#b9b7b0}
.tm[lang='hi'] .xb-band .tm-appbar .xb-sub,.tm[lang='ta'] .xb-band .tm-appbar .xb-sub,.tm[lang='te'] .xb-band .tm-appbar .xb-sub{line-height:20px}
.tm .xb-band .tm-lang{color:#fff;box-shadow:inset 0 0 0 1px rgba(255,255,255,.24)}
/* ADDITION xb-btn-inv: the one filled primary when it sits on night (white on graphite = the ink primary inverted). */
.tm .xb-btn-inv{background:#fff;color:var(--tm-ink);box-shadow:0 10px 24px -12px rgba(0,0,0,.6),inset 0 -1px 0 rgba(23,24,28,.08)}
.tm .xb-btn-quiet-inv{background:rgba(255,255,255,.08);color:#fff;box-shadow:inset 0 0 0 1px rgba(255,255,255,.2)}
.tm .xb-dim{color:#b9b7b0}
.tm .xb-dim2{color:#d9d6cf}
/* ADDITION xb-hero-num: one number per app, 56px (CRED's 803, wall). Display (44) is too small to lead a night band. */
.tm .xb-hero-num{font-size:56px;line-height:60px;font-weight:600;letter-spacing:-0.035em;font-variant-numeric:tabular-nums}
.tm .xb-hero-num small{font-size:24px;font-weight:500;letter-spacing:0;margin-left:6px;color:#d9d6cf}
.tm .xb-body{flex:1;min-height:0;padding:16px 16px 0;display:flex;flex-direction:column;gap:12px}
.tm .xb-grouphead{display:flex;align-items:center;justify-content:space-between;padding:0 4px;min-height:32px}
.tm.xb-phone > .tm-nav{position:absolute;left:0;right:0;bottom:0}
/* ADDITION xb-hstep: the stepper laid along the road (horizontal) for the night band; ✓ / ! / hollow + a word. */
.tm .xb-hstep{display:grid;grid-template-columns:repeat(4,1fr);position:relative}
.tm .xb-hstep::before{content:'';position:absolute;left:12.5%;right:12.5%;top:13px;height:2px;background:linear-gradient(90deg,#4fae7d 0 66.6%,transparent 66.6%),repeating-linear-gradient(90deg,rgba(255,255,255,.35) 0 4px,transparent 4px 9px)}
.tm .xb-hs{display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;position:relative}
.tm .xb-hs .d{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:#141518}
.tm .xb-hs.done .d{background:var(--tm-ok-50);color:var(--tm-ok-ink)}
.tm .xb-hs.now .d{background:var(--tm-due-50);color:var(--tm-due-ink);box-shadow:0 0 0 5px rgba(252,239,225,.16);font-weight:800;font-size:15px}
.tm .xb-hs.next .d{box-shadow:inset 0 0 0 2px rgba(255,255,255,.4)}
.tm .xb-hs .l{font-size:13px;line-height:17px;font-weight:600;color:#fff}
.tm .xb-hs .t{font-size:13px;line-height:17px;color:#b9b7b0}
/* ADDITION xb-entry: the fuel amount field on night — one number, 48px, yellow caret (focus is a brand moment). */
.tm .xb-entry{display:flex;align-items:center;gap:6px;min-height:84px;padding:0 14px 0 18px;border-radius:20px;background:rgba(255,255,255,.06);
  box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.7),0 0 0 3px rgba(245,184,0,.28)}
.tm .xb-entry .cur{font-size:28px;font-weight:500;color:#d9d6cf}
.tm .xb-entry .v{font-size:48px;line-height:56px;font-weight:600;letter-spacing:-0.03em;font-variant-numeric:tabular-nums}
.tm .xb-entry .caret{width:2.5px;height:42px;background:var(--tm-cap);border-radius:2px;margin-left:1px}
.tm .xb-seg{display:inline-grid;grid-auto-flow:column;padding:3px;border-radius:12px;background:rgba(255,255,255,.08)}
.tm .xb-seg span{min-height:36px;padding:6px 12px;border-radius:9px;font-size:14px;line-height:24px;font-weight:600;color:#d9d6cf;text-align:center}
.tm .xb-seg span.on{background:#fff;color:var(--tm-ink)}
/* ADDITION xb-day: 56px day chips (cut §2), weekday above the date so Indic weekday names never squeeze the number. */
.tm .xb-days{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}
.tm .xb-day{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;min-height:72px;border-radius:16px;background:var(--tm-sheet);box-shadow:inset 0 0 0 1px var(--tm-line)}
.tm .xb-day .w{font-size:13px;line-height:22px;color:var(--tm-muted);font-weight:500}
.tm .xb-day .n{font-size:22px;line-height:28px;font-weight:600;font-variant-numeric:tabular-nums}
.tm .xb-day.on{background:var(--tm-ink);color:#fff;box-shadow:0 8px 16px -10px rgba(23,24,28,.6)}
.tm .xb-day.on .w{color:#d9d6cf}
.tm .xb-day.off{background:transparent;box-shadow:inset 0 0 0 1px var(--tm-hair)}
.tm .xb-day.off .n,.tm .xb-day.off .w{color:var(--tm-faint)}
/* ADDITION xb-edit: an editable line (Ather pattern, wall): label, value, "Change" ghost. */
.tm .xb-edit{display:flex;align-items:center;gap:12px;min-height:64px;padding:8px 8px 8px 16px}
.tm .xb-edit + .xb-edit{border-top:1px solid var(--tm-hair)}
/* ADDITION xb-dock: the sticky decision bar above the nav: the price you agree to + the one primary. */
.tm .xb-dock{position:absolute;left:0;right:0;bottom:72px;padding:12px 16px 14px;background:rgba(255,255,255,.96);border-radius:24px 24px 0 0;
  box-shadow:0 -1px 0 var(--tm-hair),0 -18px 30px -24px rgba(23,24,28,.35);backdrop-filter:blur(10px)}
.tm .xb-photo{position:relative;height:132px;border-radius:16px;overflow:hidden;background:#2a2b30}
.tm .xb-tag{position:absolute;display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;background:rgba(20,21,24,.72);color:#fff;font-size:13px;line-height:18px;font-weight:600;backdrop-filter:blur(6px)}
/* ADDITION xb-lang-row: 64px language rows, each in its own script (cut §5). */
.tm .xb-lrow{display:flex;align-items:center;gap:14px;min-height:64px;padding:6px 16px;border-radius:16px}
.tm .xb-lrow.on{background:var(--tm-tray);box-shadow:inset 0 0 0 1.5px var(--tm-ink)}
.tm .xb-radio{width:24px;height:24px;border-radius:50%;box-shadow:inset 0 0 0 2px var(--tm-faint);display:grid;place-items:center;flex:none;margin-left:auto}
.tm .xb-lrow.on .xb-radio{background:var(--tm-ink);box-shadow:none;color:#fff}
.tm .xb-bar{display:flex;align-items:flex-end;gap:10px;height:76px}
.tm .xb-bar span{flex:1;border-radius:6px 6px 3px 3px;background:rgba(23,24,28,.14)}
.tm .xb-bar span.last{background:var(--tm-ink)}
`;

const ic = (C: typeof Check, s = 18, w = 2) => <C size={s} strokeWidth={w} />;

/* ============================================================== the road (signature, drawn in true perspective) */
/** A road seen from the driver's seat: x = vx + X·s/z, y = hy + (h−hy)/z. Near plane z = 1. Stones stand on the
 *  right shoulder at depths `stones` (z). Returns an absolutely-positioned SVG. */
function Road({ w, h, hy, vx, s, stones = [], lane = true, opacity = 1 }: { w: number; h: number; hy: number; vx: number; s: number; stones?: number[]; lane?: boolean; opacity?: number }) {
  const Y = (z: number) => hy + (h - hy) / z;
  const X = (x: number, z: number) => vx + (x * s) / z;
  const zf = 80;
  const poly = (pts: [number, number][]) => pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ');
  const road = poly([[X(-1, 1), Y(1)], [X(1, 1), Y(1)], [X(1, zf), Y(zf)], [X(-1, zf), Y(zf)]]);
  const edge = (x: number) => poly([[X(x - 0.025, 1), Y(1)], [X(x + 0.025, 1), Y(1)], [X(x + 0.025, zf), Y(zf)], [X(x - 0.025, zf), Y(zf)]]);
  const dashes: string[] = [];
  if (lane) for (let z = 0.62; z < 40; z = z * 1.0 + 1.25) {
    const z2 = z + 0.6;
    dashes.push(poly([[X(-0.022, z), Y(z)], [X(0.022, z), Y(z)], [X(0.022, z2), Y(z2)], [X(-0.022, z2), Y(z2)]]));
  }
  const id = `rd${w}${h}${hy}`;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: 'absolute', left: 0, top: 0, opacity }} aria-hidden>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a3b40" />
          <stop offset="1" stopColor="#24252a" />
        </linearGradient>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.35" />
        </linearGradient>
        <linearGradient id={`${id}h`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#f5b800" stopOpacity="0" />
          <stop offset=".5" stopColor="#ffd34d" stopOpacity=".55" />
          <stop offset="1" stopColor="#f5b800" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* ground: a hair lighter than the sky, so the horizon is a tone change, not a line */}
      <rect x="0" y={hy} width={w} height={h - hy} fill="#17181b" />
      <rect x={Math.max(0, vx - 220)} y={hy - 0.5} width={Math.min(440, w)} height="1" fill={`url(#${id}h)`} />
      <polygon points={road} fill={`url(#${id}g)`} />
      <polygon points={edge(-0.94)} fill={`url(#${id}f)`} />
      <polygon points={edge(0.94)} fill={`url(#${id}f)`} />
      {dashes.map((d, i) => <polygon key={i} points={d} fill="#f5b800" opacity={0.95} />)}
      {/* the services after the next one: smaller stones receding along the shoulder */}
      {stones.map((z) => {
        const bw = 64 / z, x = X(1.32, z), y = Y(z);
        const bh = bw * 1.28;
        return (
          <g key={z}>
            <ellipse cx={x} cy={y} rx={bw * 0.6} ry={bw * 0.08} fill="#000" opacity=".35" />
            <path d={`M${x - bw / 2} ${y}V${y - bh + bw / 2}a${bw / 2} ${bw / 2} 0 0 1 ${bw} 0V${y}Z`} fill="#e9e5dc" />
            <path d={`M${x - bw / 2} ${y - bh + bw / 2}a${bw / 2} ${bw / 2} 0 0 1 ${bw} 0v${bw * 0.06}h-${bw}Z`} fill="#f5b800" />
          </g>
        );
      })}
    </svg>
  );
}

/* ============================================================== chrome (identical on every screen — L1) */
function SBar() {
  return (
    <div className="xb-sbar">
      <span className="tm-num">9:41</span>
      <span style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
        <svg width="15" height="11" viewBox="0 0 15 11"><path d="M1 10h2V7H1zM5 10h2V5H5zM9 10h2V3H9zM13 10h2V1h-2z" fill="#fff" /></svg>
        <svg width="22" height="11" viewBox="0 0 22 11"><rect x=".5" y=".5" width="19" height="10" rx="2.5" fill="none" stroke="#fff" opacity=".5" /><rect x="2" y="2" width="13" height="7" rx="1.5" fill="#fff" /><rect x="20.5" y="3.5" width="1.5" height="4" rx=".7" fill="#fff" opacity=".5" /></svg>
      </span>
    </div>
  );
}
function AppBar({ glyph, sub, car = 'Aira 1.2 Petrol', brand }: { glyph: string; sub?: ReactNode; car?: string; brand?: boolean }) {
  return (
    <div className="tm-appbar" data-name="App bar">
      <div style={{ flex: 1, minWidth: 0 }} data-name="Car switcher">
        {brand ? (
          <ThompsonWordmark size={19} color="#fff" sub="#b9b7b0" />
        ) : (
          <>
            <div className="xb-car">{car} {ic(ChevronDown, 18)}</div>
            <div className="xb-sub">{sub}</div>
          </>
        )}
      </div>
      <span className="tm-iconbtn tm-lang" aria-label="Language" data-name="Button · Language">{glyph}</span>
      <span className="tm-sos" data-name="SOS">{ic(Phone, 15, 2.4)}SOS</span>
    </div>
  );
}
const NAV_ICONS = [Home, Wrench, Fuel, Car];
function Nav({ on, labels }: { on: number; labels: string[] }) {
  const names = ['Home', 'Service', 'Fuel', 'My car'];
  return (
    <div className="tm-nav" data-name="Bottom nav">
      {labels.map((l, i) => {
        const I = NAV_ICONS[i];
        return (
          <span key={i} className={`tm-nav-item${i === on ? ' tm-is-on' : ''}`} data-name={`Nav · ${names[i]}`}>
            {ic(I, 22, i === on ? 2.2 : 1.8)}
            {l}
          </span>
        );
      })}
    </div>
  );
}
function Phone360({ lang, name, children }: { lang: string; name: string; children: ReactNode }) {
  return (
    <div className="tm xb-phone" lang={lang} data-name={name}>
      <style>{XB_CSS}</style>
      {children}
    </div>
  );
}

/* ============================================================== 01 · daily home (strings for EN and TE) */
type HomeStr = {
  lang: string; glyph: string; sub: string; ok: string; next: string; by: string; book: string; est: string;
  month: string; log: string; kml: string; kmlSub: string; petrol: string; petrolSub: string; docs: string; docsSub: string; nav: string[];
};
const HOME_EN: HomeStr = {
  lang: 'en', glyph: 'A', sub: 'MH 12 RT 4521 · updated 9:38 AM', ok: 'All good today', next: 'Next service in', by: 'or by 14 Dec',
  book: 'Book service', est: 'Estimate shown before you confirm', month: 'This month', log: 'Log fuel', kml: '17.8 km/l', kmlSub: '₹5.88 per km · up 0.4 on Oct',
  petrol: 'Petrol today', petrolSub: 'HP, Baner Road · 1.2 km', docs: 'PUC, insurance, RC', docsSub: 'All valid · PUC till 18 Mar', nav: ['Home', 'Service', 'Fuel', 'My car'],
};
const HOME_TE: HomeStr = {
  lang: 'te', glyph: 'తె', sub: 'MH 12 RT 4521 · అప్‌డేట్ 9:38 AM', ok: 'ఈరోజు అంతా బాగుంది', next: 'తదుపరి సర్వీస్‌కు', by: 'లేదా 14 డిసెంబర్ లోపు',
  book: 'సర్వీస్ బుక్ చేయండి', est: 'నిర్ధారించే ముందే అంచనా ధర', month: 'ఈ నెల', log: 'ఇంధనం నమోదు', kml: '17.8 km/l', kmlSub: '₹5.88 / km · అక్టోబర్ కంటే 0.4 ఎక్కువ',
  petrol: 'ఈరోజు పెట్రోల్', petrolSub: 'HP, బానేర్ రోడ్ · 1.2 km', docs: 'PUC, ఇన్సూరెన్స్, RC', docsSub: 'అన్నీ చెల్లుతాయి · PUC 18 మార్చి వరకు', nav: ['హోమ్', 'సర్వీస్', 'ఇంధనం', 'నా కారు'],
};
function HomeScreen({ t = HOME_EN }: { t?: HomeStr }) {
  const long = t.lang !== 'en';
  return (
    <Phone360 lang={t.lang} name={`Home · ${t.lang}`}>
      <div className="xb-band" style={{ height: 470, ['--hz' as string]: '58%' }} data-name="Night band · next service">
        <Road w={360} h={470} hy={286} vx={150} s={250} stones={[4.6, 9, 18]} />
        <SBar />
        <AppBar glyph={t.glyph} sub={t.sub} />
        <div style={{ padding: '6px 20px 0' }} data-pin={1}>
          <span className="tm-pill tm-pill-ok">{ic(Check, 15, 2.6)}{t.ok}</span>
          <div className="tm-t-lg xb-dim2" style={{ marginTop: 14 }}>{t.next}</div>
          <div className="xb-hero-num" data-name="Hero number">1,240<small>km</small></div>
          <div className="tm-t-label xb-dim" style={{ marginTop: long ? 0 : 2, maxWidth: 190 }}>{t.by}</div>
        </div>
        {/* the next-service stone, standing on the right shoulder at z≈1.5 */}
        <div style={{ position: 'absolute', left: 250, top: 262 }} data-name="Milestone · next service">
          <Milestone w={84} cap="Service" value="30,000" unit="km" />
        </div>
        <div style={{ position: 'absolute', left: 16, right: 16, bottom: 18 }}>
          <button className="tm-btn tm-btn-block xb-btn-inv" data-name="Button · Book service" style={long ? { fontStretch: 'var(--tm-stretch-long)' } : undefined}>{t.book}</button>
        </div>
      </div>
      <div className="xb-body" style={{ paddingTop: 14, gap: 6 }}>
        <div className="xb-grouphead">
          <span className="tm-t-label tm-t-strong" style={{ color: 'var(--tm-ink-2)' }}>{t.month}</span>
          <span className="tm-btn-ghost" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: 0, minHeight: 32 }} data-name="Ghost · Log fuel">{ic(Plus, 16, 2.4)}{t.log}</span>
        </div>
        <div className="tm-card" style={{ padding: 0 }}>
          <div className="tm-row">
            <span className="tm-ico">{ic(Gauge, 20, 1.8)}</span>
            <div className="tm-main">
              <div className="tm-ttl tm-num">{t.kml}</div>
              <div className="tm-sub">{t.kmlSub}</div>
            </div>
            <svg width="52" height="24" viewBox="0 0 52 24" aria-label="Mileage, last 6 fills"><path d="M2 18 L11 16 L20 17 L30 12 L39 11 L48 7" fill="none" stroke="#17181C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><circle cx="48" cy="7" r="3" fill="#17181C" /></svg>
          </div>
          <div className="tm-row">
            <span className="tm-ico">{ic(MapPin, 20, 1.8)}</span>
            <div className="tm-main">
              <div className="tm-ttl">{t.petrol}</div>
              <div className="tm-sub">{t.petrolSub}</div>
            </div>
            <div className="tm-end tm-t-lg"><Money n={104.62} decimals={2} /></div>
          </div>
          <div className="tm-row">
            <span className="tm-ico">{ic(FileText, 20, 1.8)}</span>
            <div className="tm-main">
              <div className="tm-ttl">{t.docs}</div>
              <div className="tm-sub">{t.docsSub}</div>
            </div>
            {ic(ChevronRight, 20, 1.8)}
          </div>
        </div>
      </div>
      <Nav on={0} labels={t.nav} />
    </Phone360>
  );
}

/* ============================================================== 02 · book a service (Hindi) */
function BookScreen() {
  const days: [string, string, string?][] = [['मंगल', '12', 'on'], ['बुध', '13'], ['गुरु', '14'], ['शुक्र', '15'], ['शनि', '16', 'off']];
  return (
    <Phone360 lang="hi" name="Book a service · Hindi">
      <div className="xb-band" style={{ height: 196, ['--hz' as string]: '120%' }} data-name="Night band · booking">
        <SBar />
        <AppBar glyph="हि" sub={<>MH 12 RT 4521 · अपडेट 9:38 AM</>} />
        <div style={{ padding: '2px 20px 0' }}>
          <div className="tm-t-1">सर्विस बुक करें</div>
          <div className="tm-t-label xb-dim" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>पीरियॉडिक सर्विस · <span className="tm-num">30,000</span> km · <span style={{ color: '#fff', textDecoration: 'underline', textDecorationColor: 'var(--tm-cap)', textUnderlineOffset: 4, textDecorationThickness: 2 }}>क्या शामिल है</span></div>
        </div>
      </div>
      <div className="xb-body" style={{ gap: 12 }}>
        <div className="tm-card-hero" style={{ padding: '14px 14px 16px' }} data-name="Date and time" data-pin={1}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '0 2px 8px' }}>
            <span className="tm-t-lg tm-t-strong">दिन चुनें</span>
            <span className="tm-t-label tm-t-muted">नवंबर</span>
          </div>
          <div className="xb-days">
            {days.map(([w, n, st]) => (
              <span key={n} className={`xb-day${st ? ` ${st}` : ''}`}><span className="w">{w}</span><span className="n">{n}</span></span>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginTop: 10 }}>
            <span className="tm-chip" style={{ padding: '8px 6px' }}>सुबह 9:00</span>
            <span className="tm-chip tm-is-on" style={{ padding: '8px 6px' }}>सुबह 10:00</span>
            <span className="tm-chip" style={{ padding: '8px 6px' }}>दोपहर 2:00</span>
          </div>
        </div>
        <div className="tm-card" style={{ padding: 0 }} data-name="Pickup and centre">
          <div className="xb-edit">
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="tm-t-label tm-t-muted">पिकअप और ड्रॉप</div>
              <div className="tm-t-body tm-t-strong">घर · बानेर रोड, पुणे</div>
            </div>
            <span className="tm-btn-ghost">बदलें</span>
          </div>
          <div className="xb-edit">
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="tm-t-label tm-t-muted">सर्विस सेंटर</div>
              <div className="tm-t-body tm-t-strong">Thompson सर्विस, बानेर</div>
            </div>
            <span className="tm-btn-ghost">बदलें</span>
          </div>
        </div>
      </div>
      <div className="xb-dock" data-name="Estimate dock" data-pin={2}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 }}>
          <div style={{ minWidth: 0 }}>
            <div className="tm-t-label tm-t-strong">अनुमानित खर्च</div>
            <div className="tm-t-micro tm-t-muted">GST सहित · अतिरिक्त काम आपकी मंज़ूरी से</div>
          </div>
          <span className="tm-t-2"><Money n={6840} /></span>
        </div>
        <button className="tm-btn tm-btn-primary tm-btn-block" style={{ marginTop: 10 }} data-name="Button · Confirm booking">बुकिंग पक्की करें</button>
      </div>
      <Nav on={1} labels={['होम', 'सर्विस', 'फ़्यूल', 'मेरी कार']} />
    </Phone360>
  );
}

/* ============================================================== 03 · live service status + approval (English) */
function BrakePhoto() {
  return (
    <svg width="100%" height="132" viewBox="0 0 328 132" preserveAspectRatio="xMidYMid slice" aria-label="Photo: front-left brake pad, worn to 2 mm">
      <defs>
        <radialGradient id="xbp1" cx=".35" cy=".3" r=".9"><stop offset="0" stopColor="#5e6168" /><stop offset=".6" stopColor="#2c2e33" /><stop offset="1" stopColor="#17181b" /></radialGradient>
        <radialGradient id="xbp2" cx=".4" cy=".35" r=".7"><stop offset="0" stopColor="#d9d6cf" /><stop offset=".55" stopColor="#9a968d" /><stop offset="1" stopColor="#5d5a54" /></radialGradient>
        <linearGradient id="xbp3" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#b5622a" /><stop offset="1" stopColor="#6b3414" /></linearGradient>
      </defs>
      <rect width="328" height="132" fill="url(#xbp1)" />
      <circle cx="196" cy="88" r="104" fill="url(#xbp2)" />
      {Array.from({ length: 36 }).map((_, i) => {
        const a = (i / 36) * Math.PI * 2;
        return <line key={i} x1={196 + Math.cos(a) * 46} y1={88 + Math.sin(a) * 46} x2={196 + Math.cos(a) * 98} y2={88 + Math.sin(a) * 98} stroke="#6f6b64" strokeWidth=".6" opacity=".45" />;
      })}
      <circle cx="196" cy="88" r="40" fill="#3a3c41" />
      <circle cx="196" cy="88" r="14" fill="#1e1f23" />
      <path d="M96 8 C150 -6 236 -6 290 10 L282 34 C232 22 154 22 104 32 Z" fill="url(#xbp3)" />
      <path d="M104 32 C154 22 232 22 282 34 L280 40 C232 29 156 29 106 38 Z" fill="#2a1a10" />
      <rect x="0" y="0" width="328" height="132" fill="url(#xbp1)" opacity=".18" />
      {/* the measurement callout, the evidence */}
      <path d="M232 26 L232 50" stroke="#fff" strokeWidth="1.5" />
      <path d="M226 26 h12 M226 50 h12" stroke="#fff" strokeWidth="1.5" />
    </svg>
  );
}
function StatusScreen() {
  return (
    <Phone360 lang="en" name="Service status · English">
      <div className="xb-band" style={{ height: 236, ['--hz' as string]: '120%' }} data-name="Night band · live job">
        <SBar />
        <AppBar glyph="A" sub={<>Job #4471 · updated 11:05 AM</>} />
        <div style={{ padding: '4px 20px 0' }}>
          <div className="tm-t-2">Ready by 5:30 PM</div>
          <div className="tm-t-label xb-dim">Thompson Service, Baner · Ravi Kumar, <span style={{ color: '#fff', textDecoration: 'underline', textDecorationColor: 'var(--tm-cap)', textUnderlineOffset: 4, textDecorationThickness: 2 }}>call</span></div>
        </div>
        <div className="xb-hstep" style={{ margin: '14px 8px 0' }} data-name="Status stepper">
          <div className="xb-hs done"><span className="d">{ic(Check, 15, 3)}</span><span className="l">Received</span><span className="t">9:12</span></div>
          <div className="xb-hs done"><span className="d">{ic(Check, 15, 3)}</span><span className="l">Inspected</span><span className="t">10:40</span></div>
          <div className="xb-hs now"><span className="d">!</span><span className="l">Needs you</span><span className="t">now</span></div>
          <div className="xb-hs next"><span className="d" /><span className="l" style={{ color: '#d9d6cf', fontWeight: 500 }}>Work, wash</span><span className="t">then ready</span></div>
        </div>
      </div>
      <div className="xb-body" style={{ paddingTop: 12 }}>
        <div className="tm-card-hero" style={{ padding: 12 }} data-name="Estimate approval" data-pin={1}>
          <div className="xb-photo">
            <BrakePhoto />
            <span className="xb-tag" style={{ left: 10, top: 10 }}>1 of 2 added</span>
            <span className="xb-tag" style={{ left: 10, bottom: 10 }}>{ic(Play, 13, 2.6)}0:12 · from Ravi</span>
          </div>
          <div style={{ padding: '10px 4px 0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
              <span className="tm-t-lg tm-t-strong">Front brake pads</span>
              <span className="tm-pill tm-pill-due">{ic(Clock, 15, 2.4)}Needs your OK</span>
            </div>
            <div className="tm-t-label tm-t-muted">Worn to 2 mm · safe limit is 3 mm</div>
            <div className="tm-ledger" style={{ marginTop: 6 }}>
              <div className="tm-li"><span className="tm-t-muted">Part</span><Money n={1450} /></div>
              <div className="tm-li"><span className="tm-t-muted">Labour</span><Money n={550} /></div>
              <div className="tm-li"><span className="tm-t-muted">GST 18%</span><Money n={360} /></div>
              <div className="tm-li tm-total"><span>Total</span><Money n={2360} /></div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.3fr', gap: 10, marginTop: 8 }}>
              <button className="tm-btn tm-btn-secondary" data-name="Button · Not needed">Not needed</button>
              <button className="tm-btn tm-btn-primary" data-name="Button · Approve">Approve</button>
            </div>
            <div className="tm-t-label tm-t-muted" style={{ textAlign: 'center', marginTop: 8 }}>New bill <Money n={9200} className="tm-t-strong" /> · was <Money n={6840} /></div>
          </div>
        </div>
      </div>
      <Nav on={1} labels={['Home', 'Service', 'Fuel', 'My car']} />
    </Phone360>
  );
}

/* ============================================================== 04 · fuel log & mileage (Tamil) */
function FuelScreen() {
  const bars = [48, 40, 58, 46, 66, 54, 72, 86];
  return (
    <Phone360 lang="ta" name="Fuel log · Tamil">
      <div className="xb-band" style={{ height: 380, ['--hz' as string]: '120%' }} data-name="Night band · fuel entry">
        <SBar />
        <AppBar glyph="த" sub={<>MH 12 RT 4521 · புதுப்பிப்பு 9:38</>} />
        <div style={{ padding: '0 16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '0 4px 10px' }}>
            <span className="tm-t-2" style={{ fontStretch: 'var(--tm-stretch-long)' }}>எவ்வளவு எரிபொருள்?</span>
          </div>
          <div className="xb-entry" data-name="Fuel amount field" data-pin={1}>
            <span className="cur">₹</span>
            <span className="v">2,000</span>
            <span className="caret" />
            <span style={{ marginLeft: 'auto' }} className="tm-iconbtn" aria-label="ரசீதை ஸ்கேன் செய்">{ic(ScanLine, 22, 1.8)}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 12 }}>
            <span className="xb-seg"><span className="on">₹ தொகை</span><span>லிட்டர்</span></span>
            <span className="tm-t-micro xb-dim" style={{ textAlign: 'right' }}>≈ 19.1 லி · <Money n={104.62} decimals={2} />/லி</span>
          </div>
          <div className="tm-t-micro xb-dim" style={{ marginTop: 8, display: 'flex', gap: 6, alignItems: 'center' }}>{ic(Navigation, 13, 2)}ஓடோமீட்டர் <span className="tm-num" style={{ color: '#fff' }}>28,760 km</span> · HP, பானேர் சாலை</div>
          <button className="tm-btn tm-btn-block xb-btn-inv" style={{ marginTop: 12 }} data-name="Button · Save">சேமி</button>
        </div>
      </div>
      <div className="xb-body" style={{ paddingTop: 14, gap: 8 }}>
        <div className="tm-card" style={{ padding: '14px 16px' }} data-name="Mileage result">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
            <span className="tm-t-label tm-t-muted">மைலேஜ் · கடைசி 8 நிரப்பல்கள்</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 2 }}>
            <span className="tm-t-2 tm-num">17.8 km/l</span>
            <span className="tm-t-label tm-t-strong" style={{ color: 'var(--tm-ink-2)' }}>▲ 0.4 அதிகம்</span>
          </div>
          <div className="tm-t-label tm-t-muted"><Money n={5.88} decimals={2} /> / km</div>
          <div className="xb-bar" style={{ marginTop: 10, height: 52 }} aria-label="km/l, last 8 fills">
            {bars.map((b, i) => <span key={i} className={i === bars.length - 1 ? 'last' : ''} style={{ height: `${b}%` }} />)}
          </div>
        </div>
        <div className="tm-card" style={{ padding: 0 }}>
          <div className="tm-row" style={{ minHeight: 60 }}>
            <span className="tm-ico">{ic(Fuel, 20, 1.8)}</span>
            <div className="tm-main">
              <div className="tm-ttl"><Money n={3390} /> · 32.4 லி</div>
              <div className="tm-sub">4 நவம்பர் · 18.1 km/l</div>
            </div>
          </div>
          <div className="tm-row" style={{ minHeight: 60 }}>
            <span className="tm-ico">{ic(Fuel, 20, 1.8)}</span>
            <div className="tm-main">
              <div className="tm-ttl"><Money n={2000} /> · 19.2 லி</div>
              <div className="tm-sub">29 அக்டோபர் · 17.4 km/l</div>
            </div>
          </div>
        </div>
      </div>
      <Nav on={2} labels={['முகப்பு', 'சர்வீஸ்', 'எரிபொருள்', 'என் கார்']} />
    </Phone360>
  );
}

/* ============================================================== 05 · language & onboarding */
function LanguageScreen() {
  const langs: [string, string, string][] = [
    ['en', 'English', 'English'], ['hi', 'हिन्दी', 'Hindi'], ['ta', 'தமிழ்', 'Tamil'], ['te', 'తెలుగు', 'Telugu'], ['mr', 'मराठी', 'Marathi'], ['bn', 'বাংলা', 'Bengali'],
  ];
  return (
    <Phone360 lang="hi" name="Language · onboarding">
      <div className="xb-band" style={{ height: 330, borderRadius: 0, ['--hz' as string]: '50%' }} data-name="Night band · splash">
        <Road w={360} h={300} hy={150} vx={150} s={230} stones={[1.25, 2.6, 5.4, 11, 22]} />
        <SBar />
        <AppBar glyph="हि" brand />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 262, bottom: 0, background: 'var(--tm-sheet)', borderRadius: '28px 28px 0 0', boxShadow: 'var(--tm-e3)', padding: '10px 12px 16px', display: 'flex', flexDirection: 'column' }} data-name="Language sheet">
        <div style={{ width: 40, height: 4, borderRadius: 4, background: 'var(--tm-line)', margin: '0 auto 8px' }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }} data-pin={1}>
          {langs.map(([l, n, e]) => (
            <div key={l} className={`xb-lrow${l === 'hi' ? ' on' : ''}`} data-name={`Language · ${e}`}>
              <span lang={l} className="tm-t-2" style={{ fontWeight: l === 'hi' ? 600 : 500 }}>{n}</span>
              {l !== 'en' ? <span lang="en" className="tm-t-label tm-t-muted">{e}</span> : null}
              <span className="xb-radio">{l === 'hi' ? ic(Check, 14, 3) : null}</span>
            </div>
          ))}
        </div>
        <button className="tm-btn tm-btn-primary tm-btn-block" style={{ marginTop: 'auto' }} data-name="Button · Continue">आगे बढ़ें</button>
        <div className="tm-t-label tm-t-muted" style={{ textAlign: 'center', marginTop: 8 }}>भाषा ऊपर से कभी भी बदलें</div>
      </div>
    </Phone360>
  );
}

/* ============================================================== landing page (1440) */
const LP_CSS = `
.tm.xb-lp{width:1440px;background:var(--tm-shell);position:relative;overflow:hidden}
.xb-lp .lp-hero{position:relative;height:900px;background:linear-gradient(180deg,#1d1e23 0%,#141518 70%);color:#fff;overflow:hidden}
.xb-lp .lp-hero::before{content:'';position:absolute;inset:0;background:radial-gradient(46% 26% at 56% 56%,rgba(245,184,0,.16),rgba(245,184,0,0) 70%);z-index:1;pointer-events:none}
.xb-lp .lp-nav{position:absolute;left:80px;right:80px;top:28px;display:flex;align-items:center;gap:40px;z-index:5;font-size:17px;font-weight:500}
.xb-lp .lp-nav a{color:#d9d6cf}
.xb-lp .lp-kicker{font-size:15px;line-height:20px;font-weight:600;letter-spacing:.02em;color:var(--tm-muted)}
.xb-lp .lp-h2{font-size:56px;line-height:60px;font-weight:600;letter-spacing:-0.03em}
.xb-lp .lp-dev{border-radius:44px;background:#0e0f11;padding:9px;box-shadow:0 50px 80px -40px rgba(20,21,24,.55),0 0 0 1px rgba(255,255,255,.06) inset}
.xb-lp .lp-dev > div{border-radius:36px;overflow:hidden;position:relative}
.xb-lp .lp-lang{display:inline-flex;align-items:center;gap:8px;padding:6px 14px;border-radius:999px;background:var(--tm-sheet);box-shadow:var(--tm-e1);font-size:15px;line-height:24px;font-weight:600}
.xb-lp .lp-stat{display:flex;flex-direction:column;gap:6px;padding:0 32px;border-left:1px solid var(--tm-hair)}
.xb-lp .lp-stat:first-child{border-left:0;padding-left:0}
.xb-lp .lp-stat b{font-size:44px;line-height:50px;font-weight:600;letter-spacing:-0.03em;font-variant-numeric:tabular-nums}
`;
function Device({ scale, children }: { scale: number; children: ReactNode }) {
  return (
    <div className="lp-dev" style={{ width: 360 * scale + 18 }}>
      <div style={{ width: 360 * scale, height: 800 * scale }}>
        <div style={{ width: 360, height: 800, transform: `scale(${scale})`, transformOrigin: '0 0' }}>{children}</div>
      </div>
    </div>
  );
}
function PlayBtn({ inv }: { inv?: boolean }) {
  return (
    <span className={`tm-btn ${inv ? 'xb-btn-inv' : 'tm-btn-primary'}`} style={{ fontSize: 19, minHeight: 60, padding: '0 28px', gap: 12 }} data-name="Button · Get it on Google Play">
      <svg width="22" height="24" viewBox="0 0 22 24" aria-hidden><path d="M1.5 1.2 12.6 12 1.5 22.8c-.3-.2-.5-.6-.5-1.1V2.3c0-.5.2-.9.5-1.1Z" fill={inv ? '#17181C' : '#fff'} /><path d="m12.6 12 3.4-3.3 4.1 2.3c.9.5.9 1.6 0 2.1L16 15.3Z" fill={inv ? '#17181C' : '#fff'} opacity=".7" /><path d="M1.5 1.2c.3-.2.8-.2 1.3.1L16 8.7 12.6 12Z" fill={inv ? '#17181C' : '#fff'} opacity=".85" /><path d="M1.5 22.8 12.6 12l3.4 3.3-13.2 7.4c-.5.3-1 .3-1.3.1Z" fill={inv ? '#17181C' : '#fff'} opacity=".55" /></svg>
      Get it on Google Play
    </span>
  );
}
function Landing() {
  const phones: [string, string, string, ReactNode][] = [
    ['हिन्दी', 'Book in one go', 'Pick a day and a pickup, and see the price before you say yes.', <BookScreen />],
    ['English', 'Approve every rupee', 'Added work comes with a photo, the part, labour and GST. Nothing starts without your OK.', <StatusScreen />],
    ['தமிழ்', 'Know your real mileage', 'Log a fill in ten seconds. See km/l and ₹ per km move over the month.', <FuelScreen />],
    ['తెలుగు', 'One glance a day', 'Is the car OK, and what is due? One answer, every morning.', <HomeScreen t={HOME_TE} />],
  ];
  return (
    <div className="tm xb-lp" lang="en" data-name="Landing page">
      <style>{XB_CSS + LP_CSS}</style>
      {/* ---------------- hero */}
      <section className="lp-hero" data-name="Hero">
        <div style={{ position: 'absolute', inset: 0 }}>
          <Road w={1440} h={900} hy={520} vx={860} s={900} stones={[3.4, 7, 14, 28]} />
        </div>
        <div className="lp-nav">
          <ThompsonWordmark size={24} color="#fff" sub="#b9b7b0" />
          <span style={{ display: 'flex', gap: 32, marginLeft: 24 }}><a>Service</a><a>Fuel log</a><a>Roadside SOS</a><a>Languages</a></span>
          <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }} data-name="Language switch">{ic(Languages, 18, 2)}English · <span lang="hi">हिन्दी</span> · <span lang="ta">தமிழ்</span> {ic(ChevronDown, 18)}</span>
        </div>
        <div style={{ position: 'absolute', left: 80, top: 168, width: 640, zIndex: 3 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, fontSize: 15, fontWeight: 600, color: '#d9d6cf', padding: '6px 14px 6px 8px', borderRadius: 999, boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.18)' }}>
            <ThompsonMark size={16} ink="#3b3d44" />The Thompson owner app
          </div>
          <div style={{ fontSize: 92, lineHeight: '92px', fontWeight: 600, letterSpacing: '-0.045em', marginTop: 24, fontStretch: '94%' }}>Every kilometre,<br />looked after.</div>
          <div lang="hi" style={{ fontSize: 32, lineHeight: '52px', fontWeight: 500, color: '#d9d6cf', marginTop: 16 }}>हर किलोमीटर की देखभाल, आपकी भाषा में।</div>
          <div style={{ fontSize: 20, lineHeight: '30px', color: '#b9b7b0', marginTop: 12, width: 520 }}>Book a service, approve every rupee before it’s spent, and know your real mileage.</div>
          <div style={{ display: 'flex', gap: 14, marginTop: 32 }}>
            <PlayBtn inv />
            <span className="tm-btn xb-btn-quiet-inv" style={{ fontSize: 19, minHeight: 60, padding: '0 26px' }} data-name="Button · Call back">{ic(PhoneCall, 20, 2)}Request a call back</span>
          </div>
        </div>
        {/* the giant milestone on the road's shoulder + the approval card from the app */}
        <div style={{ position: 'absolute', left: 1130, top: 334, zIndex: 2 }}>
          <Milestone w={250} cap="NH 48 · Service" value="30,000" unit="km" />
        </div>
        <div className="tm-card" style={{ position: 'absolute', left: 800, top: 600, width: 340, zIndex: 3, color: 'var(--tm-ink)', boxShadow: '0 40px 70px -30px rgba(0,0,0,.7)', borderRadius: 24, padding: 22 }} data-name="Approval card">
          <span className="tm-pill tm-pill-due">{ic(Clock, 15, 2.4)}Needs your OK</span>
          <div className="tm-t-lg tm-t-strong" style={{ marginTop: 12 }}>Front brake pads</div>
          <div className="tm-t-label tm-t-muted">Part <Money n={1450} /> · labour <Money n={550} /> · GST <Money n={360} /></div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 14 }}>
            <span className="tm-t-1"><Money n={2360} /></span>
            <span className="tm-btn tm-btn-primary" style={{ minHeight: 48, padding: '0 20px' }}>Approve</span>
          </div>
        </div>
      </section>

      {/* ---------------- one app, your language: four real screens */}
      <section style={{ padding: '120px 80px 110px' }} data-name="Four jobs">
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <div>
            <div className="lp-kicker">Six languages, the whole app</div>
            <div className="lp-h2" style={{ marginTop: 10 }}>One app. Your language.</div>
          </div>
          <div style={{ fontSize: 19, lineHeight: '30px', color: 'var(--tm-muted)', width: 440 }}>Not just the menu. Prices, approvals and reminders read in Hindi, Tamil, Telugu, Marathi, Bengali or English, and you can switch from any screen.</div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 32, marginTop: 64 }}>
          {phones.map(([l, h, p, s], i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
              <Device scale={0.72}>{s}</Device>
              <span className="lp-lang" style={{ marginTop: 28 }}>{l}</span>
              <div style={{ fontSize: 24, lineHeight: '30px', fontWeight: 600, letterSpacing: '-0.015em', marginTop: 14 }}>{h}</div>
              <div style={{ fontSize: 17, lineHeight: '26px', color: 'var(--tm-muted)', marginTop: 6 }}>{p}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ---------------- proof */}
      <section style={{ margin: '0 80px', padding: '44px 48px', background: 'var(--tm-sheet)', borderRadius: 28, boxShadow: 'var(--tm-e1)', display: 'grid', gridTemplateColumns: '1.3fr 1fr 1fr 1fr', alignItems: 'start' }} data-name="Proof">
        <div className="lp-stat" style={{ paddingRight: 32 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 24, lineHeight: '32px', fontWeight: 600 }}>{ic(ShieldCheck, 26, 2)}The honest-bill pledge</span>
          <span style={{ fontSize: 17, lineHeight: '26px', color: 'var(--tm-muted)' }}>No work starts and no rupee is added without your OK in the app. If it isn’t approved, it isn’t on the bill.</span>
        </div>
        <div className="lp-stat"><b>500+</b><span className="tm-t-body tm-t-muted">Thompson service centres, pickup and drop in 140 cities</span></div>
        <div className="lp-stat"><b>6</b><span className="tm-t-body tm-t-muted">Indian languages, chosen on the first screen</span></div>
        <div className="lp-stat"><b>24×7</b><span className="tm-t-body tm-t-muted">roadside help, on the highway or at home</span></div>
      </section>

      {/* ---------------- SOS */}
      <section style={{ margin: '110px 80px 0', height: 520, borderRadius: 32, background: 'linear-gradient(180deg,#1d1e23,#141518)', color: '#fff', position: 'relative', overflow: 'hidden' }} data-name="SOS">
        <Road w={1280} h={520} hy={250} vx={940} s={720} stones={[2.6, 6, 13]} lane opacity={0.95} />
        <div style={{ position: 'absolute', left: 64, top: 72, width: 520 }}>
          <span className="tm-sos" style={{ height: 52, padding: '0 22px 0 18px', fontSize: 20, margin: 0 }}>{ic(Phone, 20, 2.4)}SOS</span>
          <div className="lp-h2" style={{ marginTop: 28 }}>Stuck on the highway? One tap.</div>
          <div style={{ fontSize: 19, lineHeight: '30px', color: '#b9b7b0', marginTop: 16 }}>SOS sits at the top right of every screen. It shares where you are, works on a weak network, and places a call when data fails.</div>
          <div lang="ta" style={{ fontSize: 20, lineHeight: '34px', color: '#d9d6cf', marginTop: 16 }}>நெடுஞ்சாலையில் நின்றுவிட்டீர்களா? ஒரே தொடுதல்.</div>
        </div>
        <div style={{ position: 'absolute', right: 64, bottom: 56, background: 'rgba(20,21,24,.7)', backdropFilter: 'blur(10px)', borderRadius: 20, padding: '18px 22px', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.12)', width: 330 }}>
          <div className="tm-t-label xb-dim">If the app can’t reach us</div>
          <div style={{ fontSize: 30, lineHeight: '38px', fontWeight: 600, letterSpacing: '-0.01em' }} className="tm-num">1800 209 4521</div>
          <div className="tm-t-label xb-dim">Toll free · works on any phone</div>
        </div>
      </section>

      {/* ---------------- download */}
      <section style={{ padding: '120px 80px 64px', display: 'grid', gridTemplateColumns: '1fr auto', alignItems: 'end', gap: 48 }} data-name="Download">
        <div>
          <div className="lp-h2" style={{ fontSize: 64, lineHeight: '68px' }}>Your next 10,000 km<br />start here.</div>
          <div lang="hi" style={{ fontSize: 26, lineHeight: '42px', color: 'var(--tm-ink-2)', marginTop: 12 }}>आपके अगले 10,000 km यहीं से शुरू।</div>
          <div style={{ display: 'flex', gap: 14, marginTop: 32, alignItems: 'center' }}>
            <PlayBtn />
            <span className="tm-t-body tm-t-muted">Free · Android 8 and above · 4.8 MB</span>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, background: 'var(--tm-sheet)', padding: 18, borderRadius: 24, boxShadow: 'var(--tm-e1)' }}>
          <svg width="112" height="112" viewBox="0 0 29 29" aria-label="QR code to the Play Store">
            <rect width="29" height="29" fill="#fff" />
            {Array.from({ length: 29 * 29 }).map((_, i) => {
              const x = i % 29, y = Math.floor(i / 29);
              const fin = (a: number, b: number) => x >= a && x < a + 7 && y >= b && y < b + 7;
              if (fin(0, 0) || fin(22, 0) || fin(0, 22)) {
                const lx = x % 22 === x ? x : x - 22, ly = y % 22 === y ? y : y - 22;
                const r = Math.max(Math.abs(lx - 3), Math.abs(ly - 3));
                return r === 3 || r <= 1 ? <rect key={i} x={x} y={y} width="1" height="1" fill="#17181C" /> : null;
              }
              return ((x * 7 + y * 13 + x * y) % 5 < 2) ? <rect key={i} x={x} y={y} width="1" height="1" fill="#17181C" /> : null;
            })}
          </svg>
          <div className="tm-t-label tm-t-muted" style={{ width: 120 }}>Scan with your phone camera</div>
        </div>
      </section>
      <footer style={{ margin: '0 80px', padding: '28px 0 40px', borderTop: '1px solid var(--tm-hair)', display: 'flex', alignItems: 'center', gap: 32, fontSize: 15, color: 'var(--tm-muted)' }}>
        <ThompsonWordmark size={18} />
        <span style={{ marginLeft: 'auto' }}>Service centres</span><span>Roadside help</span><span>Privacy</span><span>© 2026 Thompson Motor</span>
      </footer>
    </div>
  );
}

/* ============================================================== exports */
const MOBILE: DesignScreen[] = [
  {
    id: 'home', name: '01 · Daily home · English · the road ahead speaks', short: 'Home', C: () => <HomeScreen />,
    pins: [
      { n: 1, tech: 'scale-contrast', what: 'One 56px number on the night band — 1,240 km to the next service — with the next-service stone on the road’s shoulder and later services receding as smaller stones.', why: 'The owner’s only daily question gets one answer, and the road makes “how far until” something you see, not read.', against: 'A drawn road is decorative weight; it must stay this quiet (no animation loops, no second illustration).' },
    ],
  },
  {
    id: 'book', name: '02 · Book a service · हिन्दी · the day speaks, the price waits at the dock', short: 'Book', C: () => <BookScreen />,
    pins: [
      { n: 1, tech: 'chunking', what: 'Five 72px day chips (weekday above date) and three time chips in one raised card.', why: 'The date is the decision; Hindi weekday names sit above the number so they never squeeze it.', against: 'Five days only; more dates are one swipe away, not shown.' },
      { n: 2, tech: 'one-primary', what: 'The estimate total with GST sits in a dock right above the one primary, “बुकिंग पक्की करें”.', why: 'The price is seen in the same glance as the yes — booking is one screen plus confirm, under the 3-step bar.', against: 'The dock covers the bottom of the scroll; content gets bottom padding equal to it.' },
    ],
  },
  {
    id: 'status', name: '03 · Live service status · English · the approval speaks', short: 'Status', C: () => <StatusScreen />,
    pins: [
      { n: 1, tech: 'progressive-disclosure', what: 'One added item at a time (“1 of 2 added”): the photo with a 2 mm measure, part / labour / GST / total, Not needed beside Approve, new bill against old.', why: 'Surprise bills are the core fear (Kai); evidence, price and both choices fit in one thumb’s reach.', against: 'Two items need two decisions; the running total keeps the second honest.' },
    ],
  },
  {
    id: 'fuel', name: '04 · Fuel log & mileage · தமிழ் · the number you type speaks', short: 'Fuel', C: () => <FuelScreen />,
    pins: [
      { n: 1, tech: 'isolation', what: 'One 48px field on the night band with a yellow caret; ₹/litre toggle, odometer and pump pre-filled, scan as an icon inside the field.', why: 'Logging is 1 number + Save: 3 taps from home, under the 10-second bar.', against: 'Pre-filled odometer is an estimate; it is shown so it can be corrected, not hidden.' },
    ],
  },
  {
    id: 'language', name: '05 · Language & onboarding · each language in its own script', short: 'Language', C: () => <LanguageScreen />,
    pins: [
      { n: 1, tech: 'familiar-convention', what: 'Six 64px rows, each in its own script at title-2, the phone’s locale (Hindi) preselected; the road and stones as the splash.', why: 'Zero words before the first action; nobody has to read English to find their language.', against: 'The plate step comes next and is not drawn in this round.' },
    ],
  },
];

export const THOMPSON_DIR_B: FinalDesign = {
  kit: '',
  frame: { w: 360, h: 800 },
  direction: 'B',
  by: 'jules',
  intents: [
    { op: 'differentiate', text: 'The night band at the top holds the one thing that speaks on each screen; paper below stays quiet.' },
    { op: 'infer', text: 'The road with receding milestones makes distance to the next service understood without a chart.' },
    { op: 'sequence', text: 'Price before yes: the estimate sits beside the confirm; the approval shows evidence before the buttons.' },
    { op: 'group', text: 'Language and SOS fixed top right on every screen; four tabs below.' },
  ],
  iris: [
    { op: 'differentiate', technique: 'scale-contrast', why: 'One 56px number per app (km to service).', example: 'cred-one-number (wall)' },
    { op: 'differentiate', technique: 'colour-blocking', why: 'Night band vs paper separates the speaking zone from the quiet one without lines.', example: 'tesla-home-vehicle, mybmw-home-all-good (wall)' },
    { op: 'sequence', technique: 'one-primary', why: 'One filled button per screen (white on night, ink on paper).', example: 'ather-service-book-and-track (wall)' },
    { op: 'differentiate', technique: 'status-colour', why: 'Steps carry ✓ / ! / hollow and a word, never hue alone.', example: 'toyota-iconnect-service-status (wall)' },
  ],
  screens: MOBILE,
  handover: {
    served: [
      'Five screens at 360×800: home (EN), book (HI), status + approval (EN), fuel log (TA), language picker. A Telugu home is drawn for the landing page.',
      'Language + SOS at the same x/y on every screen (shared AppBar), 4-tab nav on the four app screens.',
    ],
    open: [
      'Plate entry + OTP step after the language picker is not drawn.',
      'Hindi, Tamil and Telugu strings need a native-speaker pass.',
      'Hindi Book and Tamil Fuel need their English twins for criterion 1.',
    ],
  },
  components: [
    { component: 'night band (xb-band)', verdict: 'new', reason: 'Holds the one speaking element at the top of each screen.' },
    { component: 'road (perspective SVG)', verdict: 'new', reason: 'The brand signature extended from a single stone to a road of stones.' },
    { component: 'milestone', verdict: 'reuse', reason: 'System signature, one per screen.' },
    { component: 'horizontal stepper (xb-hstep)', verdict: 'adapt', reason: 'Stepper laid along the band to leave the paper to the approval.' },
    { component: 'estimate dock (xb-dock)', verdict: 'new', reason: 'Price + confirm in one glance.' },
  ],
  prototype: {
    start: 'language',
    flowName: 'First run → home → book → service day → approve',
    links: [
      { from: { screen: 'language', layer: 'Button · Continue' }, action: 'navigate', to: 'home', animation: { type: 'dissolve', ms: 320, easing: 'ease-out' }, why: 'Moves: the sheet fades into home. Still: the night band and the top bar, which share their place.' },
      { from: { screen: 'home', layer: 'Button · Book service' }, action: 'navigate', to: 'book', animation: { type: 'push', from: 'right', ms: 300, easing: 'ease-out' }, why: 'A task opens to the right of home; the bar and SOS stay put.' },
      { from: { screen: 'home', layer: 'Ghost · Log fuel' }, action: 'navigate', to: 'fuel', animation: { type: 'dissolve', ms: 220, easing: 'ease-out' }, why: 'Fuel is a tab; tabs swap in place.' },
      { from: { screen: 'home', layer: 'Nav · Fuel' }, action: 'navigate', to: 'fuel', animation: { type: 'instant', ms: 0, easing: 'linear' }, why: 'Tab switch.' },
      { from: { screen: 'home', layer: 'Nav · Service' }, action: 'navigate', to: 'status', animation: { type: 'instant', ms: 0, easing: 'linear' }, why: 'Tab switch to the live job.' },
      { from: { screen: 'book', layer: 'Button · Confirm booking' }, action: 'navigate', to: 'status', animation: { type: 'dissolve', ms: 320, easing: 'ease-out' }, why: 'Jumps to the service day: the band keeps its place while the job takes over.' },
      { from: { screen: 'book', layer: 'Nav · Home' }, action: 'navigate', to: 'home', animation: { type: 'instant', ms: 0, easing: 'linear' }, why: 'Tab switch.' },
      { from: { screen: 'status', layer: 'Button · Approve' }, action: 'navigate', to: 'home', animation: { type: 'dissolve', ms: 320, easing: 'ease-out' }, why: 'Approved: back to the calm home.' },
      { from: { screen: 'status', layer: 'Nav · Home' }, action: 'navigate', to: 'home', animation: { type: 'instant', ms: 0, easing: 'linear' }, why: 'Tab switch.' },
      { from: { screen: 'fuel', layer: 'Button · Save' }, action: 'navigate', to: 'home', animation: { type: 'dissolve', ms: 220, easing: 'ease-out' }, why: 'Saved: home shows the new km/l.' },
      { from: { screen: 'fuel', layer: 'Nav · Home' }, action: 'navigate', to: 'home', animation: { type: 'instant', ms: 0, easing: 'linear' }, why: 'Tab switch.' },
    ],
    static: [
      { layer: 'SOS', why: 'The SOS flow is deferred by name; the entry point is drawn.' },
      { layer: 'Button · Language', why: 'Opens the same language sheet as 05; not wired twice.' },
    ],
    by: 'elena',
  },
};

export const THOMPSON_DIR_B_LANDING: FinalDesign = {
  kit: '',
  frame: { w: 1440, h: 3460 },
  direction: 'B',
  by: 'jules',
  intents: [
    { op: 'differentiate', text: 'The hero is the road at dusk with a giant service milestone; one approval card floats in front.' },
    { op: 'infer', text: 'Four real app screens in four languages show “your language” instead of claiming it.' },
  ],
  screens: [{ id: 'landing', name: 'Landing · 1440 · the road ahead', short: 'Landing', C: () => <Landing />, pins: [] }],
  handover: { served: ['Landing at 1440: hero with Google Play above the fold, four real screens (HI, EN, TA, TE), proof, SOS, download.'], open: ['375 layout not drawn in this round.'] },
  components: [{ component: 'road (perspective SVG)', verdict: 'new', reason: 'Same signature as the app.' }],
};
