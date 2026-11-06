/**
 * Thompson Motor · Direction C · "The road ahead" (designer C).
 *
 * Idea: the owner's car lives on one road. Every screen that carries a kilometre fact draws it as the road the
 * car is actually on: home shows the car between its last service stone and the next milestone at dusk; the
 * onboarding opens on that road at night at 0 km; the landing page is the same road at full width. Everything
 * else is the Thompson system, quiet on warm paper.
 *
 * Built on src/studio/designs/thompson/ (system.css, tokens.ts, brand.tsx). Additions are marked x- classes
 * in XC_CSS below, each with why.
 */
import type { ReactNode } from 'react';
import { Camera, Car, Check, ChevronDown, ChevronLeft, ChevronRight, Delete, FileText, Fuel, Gauge, Home, MapPin, Phone, Play, Plus, Wrench } from 'lucide-react';
import type { DesignScreen, FinalDesign } from './types';
import { ensureThompsonCss } from './thompson/tokens';
import { Milestone, Money, ThompsonMark, ThompsonWordmark } from './thompson/brand';

ensureThompsonCss();

/* ==========================================================================
   x- ADDITIONS (Direction C). Each one adds depth or life the floor lacks (L8).
   ========================================================================== */
const XC_CSS = `
/* x-phone: the 360×800 Android viewport */
.tm.x-phone{width:360px;height:800px;background:var(--tm-shell);position:relative;overflow:hidden;display:flex;flex-direction:column}
.tm .x-sbar{height:28px;display:flex;align-items:center;justify-content:space-between;padding:0 20px;font-size:13px;font-weight:600;flex:none}
.tm .x-body{flex:1;min-height:0;padding:4px 16px 0;display:flex;flex-direction:column}
.tm.x-phone > .tm-nav{position:absolute;left:0;right:0;bottom:0}
/* x-dawn: the one hero surface gets a faint warm light from the top-right, so the white card is lit, not flat */
.tm .x-dawn{background:radial-gradient(120% 70% at 100% 0%,#fff8e6 0%,rgba(255,248,230,0) 55%),var(--tm-sheet)}
/* x-road: the signature scene. Night asphalt, the car where it really is, the next milestone at the roadside */
.tm .x-road{position:relative;height:150px;border-radius:16px;overflow:hidden;background:#17181c;box-shadow:inset 0 0 0 1px rgba(255,255,255,.04)}
.tm .x-road svg{position:absolute;inset:0}
.tm .x-road .x-tag{position:absolute;font-size:13px;line-height:18px;font-weight:600;color:#fff;font-variant-numeric:tabular-nums;white-space:nowrap}
.tm .x-road .x-tag.x-q{color:#a9a69e;font-weight:500}
/* x-gh: quiet group header with a ghost link */
.tm .x-gh{display:flex;align-items:center;justify-content:space-between;padding:0 4px;min-height:40px}
/* x-day: the 56px date chips; the selected day wears the milestone cap, same grammar as the active tab */
.tm .x-days{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}
.tm .x-day{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:76px;border-radius:16px;background:var(--tm-sheet);box-shadow:inset 0 0 0 1px var(--tm-line)}
.tm .x-day .x-dw{font-size:14px;line-height:var(--tm-lh-label);color:var(--tm-muted);font-weight:500}
.tm .x-day .x-dn{font-size:24px;line-height:30px;font-weight:600;font-variant-numeric:tabular-nums}
.tm .x-day.tm-is-on{background:var(--tm-ink);color:#fff;box-shadow:0 10px 20px -12px rgba(23,24,28,.6)}
.tm .x-day.tm-is-on .x-dw{color:#d8d6cf}
.tm .x-day.tm-is-on::before{content:'';position:absolute;top:0;left:50%;width:22px;height:5px;margin-left:-11px;border-radius:0 0 4px 4px;background:var(--tm-cap)}
.tm .x-times{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}
.tm .x-times .tm-chip{padding:8px 4px}
/* x-dock: a docked decision bar above the nav; the price is visible before any yes */
.tm .x-dock{position:absolute;left:0;right:0;bottom:72px;padding:14px 16px 14px;background:var(--tm-sheet);box-shadow:0 -1px 0 var(--tm-hair),0 -18px 30px -24px rgba(23,24,28,.35);display:flex;align-items:center;gap:14px}
/* x-photo: approval evidence is a real photo panel, big enough to believe */
.tm .x-photo{position:relative;height:112px;border-radius:16px;overflow:hidden;background:#1c1d21}
.tm .x-photo svg{position:absolute;inset:0}
.tm .x-photo .x-ov{position:absolute;display:inline-flex;align-items:center;gap:4px;padding:3px 9px;border-radius:999px;background:rgba(10,10,12,.62);color:#fff;font-size:13px;line-height:18px;font-weight:600;backdrop-filter:blur(6px)}
/* x-sheet: the fuel entry rises over the fuel page (L1: covers, never rebuilds) */
.tm .x-sheet{position:absolute;left:0;right:0;bottom:0;background:var(--tm-sheet);border-radius:28px 28px 0 0;box-shadow:0 -1px 0 var(--tm-hair),0 -30px 60px -30px rgba(23,24,28,.45);padding:10px 16px 12px}
.tm .x-grab{width:40px;height:4px;border-radius:4px;background:rgba(23,24,28,.18);margin:0 auto 10px}
.tm .x-seg{display:inline-flex;padding:3px;border-radius:12px;background:var(--tm-tray);box-shadow:inset 0 0 0 1px var(--tm-hair)}
.tm .x-seg span{min-height:34px;min-width:58px;padding:0 12px;display:grid;place-items:center;border-radius:9px;font-size:14px;font-weight:600;color:var(--tm-muted)}
.tm .x-seg span.tm-is-on{background:var(--tm-sheet);color:var(--tm-ink);box-shadow:var(--tm-e1)}
.tm .x-bigfield{display:flex;align-items:center;gap:10px;min-height:76px;padding:0 10px 0 18px;border-radius:18px;background:var(--tm-sheet);box-shadow:inset 0 0 0 1.5px var(--tm-ink),var(--tm-ring)}
.tm .x-caret{width:2px;height:40px;background:var(--tm-ink);border-radius:2px;margin-left:2px}
.tm .x-keys{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.tm .x-key{min-height:48px;border-radius:12px;background:var(--tm-tray);display:grid;place-items:center;font-size:22px;font-weight:500;font-variant-numeric:tabular-nums}
.tm .x-bars{display:flex;align-items:flex-end;gap:8px;height:70px}
.tm .x-bars i{flex:1;border-radius:5px 5px 2px 2px;background:#d9d5cb;display:block}
.tm .x-bars i.x-last{background:var(--tm-ink)}
/* x-night: onboarding opens on the road at night (brand moment, splash only) */
.tm .x-night{position:relative;height:278px;flex:none;background:#141518;color:#fff;overflow:hidden}
.tm .x-night .tm-lang{color:#fff;box-shadow:inset 0 0 0 1px rgba(255,255,255,.22)}
.tm .x-langrow{display:flex;align-items:center;gap:14px;min-height:64px;padding:0 16px;position:relative}
.tm .x-langrow + .x-langrow::before{content:'';position:absolute;top:0;left:16px;right:16px;height:1px;background:var(--tm-hair)}
.tm .x-radio{width:24px;height:24px;border-radius:50%;box-shadow:inset 0 0 0 2px var(--tm-faint);flex:none;display:grid;place-items:center}
.tm .x-radio.tm-is-on{box-shadow:inset 0 0 0 7px var(--tm-ink)}
.tm .x-langrow.tm-is-on{background:var(--tm-tray);border-radius:14px}
.tm .x-langrow.tm-is-on::before,.tm .x-langrow.tm-is-on + .x-langrow::before{display:none}
`;

const ic = (C: typeof Check, s = 18, w = 2) => <C size={s} strokeWidth={w} />;

/* ---------------------------------------------------------------- shared chrome (fixed x/y on every screen, L1) */
function StatusBar({ dark }: { dark?: boolean }) {
  const c = dark ? '#fff' : '#17181C';
  return (
    <div className="x-sbar" style={{ color: c }}>
      <span className="tm-num">9:41</span>
      <span style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
        <svg width="15" height="11" viewBox="0 0 15 11"><path d="M1 10h2V7H1zM5 10h2V5H5zM9 10h2V3H9zM13 10h2V1h-2z" fill={c} /></svg>
        <svg width="22" height="11" viewBox="0 0 22 11"><rect x=".5" y=".5" width="19" height="10" rx="2.5" fill="none" stroke={c} opacity=".4" /><rect x="2" y="2" width="13" height="7" rx="1.5" fill={c} /><rect x="20.5" y="3.5" width="1.5" height="4" rx=".7" fill={c} opacity=".4" /></svg>
      </span>
    </div>
  );
}
function LangSos({ lang, label }: { lang: string; label: string }) {
  return (
    <>
      <span className="tm-iconbtn tm-lang" aria-label={label} data-name="Button · Language">{lang}</span>
      <span className="tm-sos" data-name="Button · SOS">{ic(Phone, 15, 2.4)}SOS</span>
    </>
  );
}
function AppBar({ lang, langLabel, sub }: { lang: string; langLabel: string; sub: ReactNode }) {
  return (
    <div className="tm-appbar" data-name="App bar">
      <div style={{ flex: 1, minWidth: 0 }} data-name="Car switcher">
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 18, lineHeight: '24px', fontWeight: 600 }} lang="en">Aira 1.2 Petrol {ic(ChevronDown, 18)}</div>
        <div className="tm-t-micro tm-t-muted">{sub}</div>
      </div>
      <LangSos lang={lang} label={langLabel} />
    </div>
  );
}
const NAV = { en: ['Home', 'Service', 'Fuel', 'My car'], hi: ['होम', 'सर्विस', 'फ़्यूल', 'मेरी कार'], ta: ['முகப்பு', 'சர்வீஸ்', 'எரிபொருள்', 'என் கார்'] };
function Nav({ on, labels }: { on: number; labels: string[] }) {
  const icons = [Home, Wrench, Fuel, Car];
  const names = ['Home', 'Service', 'Fuel', 'My car'];
  return (
    <div className="tm-nav" data-name="Bottom nav">
      {labels.map((l, i) => {
        const I = icons[i];
        return (
          <span key={l} className={`tm-nav-item${i === on ? ' tm-is-on' : ''}`} data-name={`Nav · ${names[i]}`}>
            {ic(I, 22, i === on ? 2.2 : 1.8)}
            {l}
          </span>
        );
      })}
    </div>
  );
}
function Phone360({ lang, name, children, dark }: { lang: string; name: string; children: ReactNode; dark?: boolean }) {
  return (
    <div className="tm x-phone" lang={lang} data-name={name} style={dark ? { background: '#141518' } : undefined}>
      <style>{XC_CSS}</style>
      {children}
    </div>
  );
}

/* ---------------------------------------------------------------- the road (signature scene) */
function CarSide({ x, y, w = 50, fill = '#F2F0EB' }: { x: number; y: number; w?: number; fill?: string }) {
  const s = w / 54;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M1 15.5 3 10.6c.8-1.6 2.6-2.6 5.4-3L16.6 3.4C18.3 2.5 20.3 2 23 2h10.8c3.4 0 6 .9 8.2 3.2l3.6 3.6c3.9.5 6.5 1.4 7.5 3.1l.6 3.6Z" fill={fill} />
      <path d="M18.5 5.2c1.4-.8 3-1.2 5-1.2h3.6v4.4H13.6Zm10.6-1.2h4.6c2.6 0 4.6.7 6.2 2.3l2 2.1H29.1Z" fill="#2a2c31" />
      <circle cx="13" cy="15.5" r="4.2" fill="#0d0e10" /><circle cx="13" cy="15.5" r="1.8" fill="#8c9098" />
      <circle cx="42" cy="15.5" r="4.2" fill="#0d0e10" /><circle cx="42" cy="15.5" r="1.8" fill="#8c9098" />
      <rect x="49.5" y="10.4" width="3.4" height="1.8" rx=".9" fill="#fff6d6" />
    </g>
  );
}
/** The road strip: last service stone → car at its real odometer → the next milestone. Progress = 8,760 / 10,000. */
function Road({ w = 296, odo = '28,760 km', last = '20,000', next = '30,000', capLabel = 'Service', pct = 0.876, night = false }: { w?: number; odo?: string; last?: string; next?: string; capLabel?: string; pct?: number; night?: boolean }) {
  const H = 150;
  const roadTop = 100;
  const x0 = 34;
  const x1 = w - 74;
  const cx = x0 + (x1 - x0) * pct - 34;
  const ticks = Array.from({ length: 11 }, (_, i) => x0 + ((x1 - x0) * i) / 10);
  const id = night ? 'n' : 'd';
  return (
    <div className="x-road" style={{ width: w }} data-name="Road · next milestone">
      <svg width={w} height={H} viewBox={`0 0 ${w} ${H}`} aria-hidden>
        <defs>
          <linearGradient id={`sky-${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1b1c21" /><stop offset="1" stopColor={night ? '#22232a' : '#3a3229'} /></linearGradient>
          <radialGradient id={`glow-${id}`} cx="0.86" cy="0.62" r="0.6"><stop offset="0" stopColor="#f5b800" stopOpacity={night ? 0.12 : 0.26} /><stop offset="1" stopColor="#f5b800" stopOpacity="0" /></radialGradient>
          <linearGradient id={`beam-${id}`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff6d6" stopOpacity=".42" /><stop offset="1" stopColor="#fff6d6" stopOpacity="0" /></linearGradient>
          <pattern id={`grain-${id}`} width="4" height="4" patternUnits="userSpaceOnUse"><rect width="1" height="1" fill="#fff" opacity=".035" /><rect x="2" y="2" width="1" height="1" fill="#000" opacity=".12" /></pattern>
        </defs>
        <rect width={w} height={H} fill={`url(#sky-${id})`} />
        <rect width={w} height={H} fill={`url(#glow-${id})`} />
        {/* far hills: depth */}
        <path d={`M0 ${roadTop - 14} C ${w * 0.18} ${roadTop - 30}, ${w * 0.32} ${roadTop - 8}, ${w * 0.5} ${roadTop - 20} S ${w * 0.82} ${roadTop - 34}, ${w} ${roadTop - 16} V ${roadTop} H0Z`} fill="#24252b" />
        <path d={`M0 ${roadTop - 6} C ${w * 0.25} ${roadTop - 16}, ${w * 0.45} ${roadTop - 2}, ${w * 0.66} ${roadTop - 12} S ${w * 0.9} ${roadTop - 4}, ${w} ${roadTop - 9} V ${roadTop} H0Z`} fill="#1e1f24" />
        {/* asphalt */}
        <rect y={roadTop} width={w} height={H - roadTop} fill="#2b2d32" />
        <rect y={roadTop} width={w} height={H - roadTop} fill={`url(#grain-${id})`} />
        <rect y={roadTop} width={w} height="1.5" fill="#fff" opacity=".22" />
        {/* centre line: travelled = solid, ahead = dashed */}
        <rect x="0" y={roadTop + 21} width={cx + 30} height="2" rx="1" fill="#fff" opacity=".5" />
        {Array.from({ length: 14 }, (_, i) => cx + 40 + i * 16).filter((x) => x < w).map((x) => <rect key={x} x={x} y={roadTop + 21} width="9" height="2" rx="1" fill="#fff" opacity=".42" />)}
        {/* kilometre ruler: one tick per 1,000 km since the last service */}
        {ticks.map((t, i) => <rect key={i} x={t} y={roadTop + 30} width="1.5" height={i % 5 === 0 ? 8 : 4} fill="#fff" opacity={i % 5 === 0 ? 0.45 : 0.22} />)}
        {/* headlight beam toward the milestone */}
        <path d={`M${cx + 58} ${roadTop - 4} L${x1 + 10} ${roadTop - 8} L${x1 + 10} ${roadTop + 16} Z`} fill={`url(#beam-${id})`} />
        {/* last-service stone, small and quiet */}
        <g transform={`translate(${x0 - 12} ${roadTop - 26})`} opacity=".7">
          <path d="M0 26V10C0 4.5 5.4 0 12 0s12 4.5 12 10v16Z" fill="#cfcac0" />
          <path d="M0 10C0 4.5 5.4 0 12 0s12 4.5 12 10v1H0Z" fill="#8c9098" />
        </g>
        <CarSide x={cx} y={roadTop - 19} w={60} />
      </svg>
      <span className="x-tag x-q" style={{ left: x0 - 18, top: roadTop - 50 }}>{last}</span>
      <span className="x-tag" style={{ left: Math.max(8, cx - 76), top: roadTop - 22, textAlign: 'right', width: 70 }}>{odo}</span>
      <div style={{ position: 'absolute', right: 14, top: roadTop - 86 }}>
        <Milestone w={68} cap={capLabel} value={next} unit="km" />
      </div>
    </div>
  );
}

/* ================================================================ 1 · DAILY HOME (English) */
function S1Home() {
  return (
    <Phone360 lang="en" name="Home · English">
      <StatusBar />
      <AppBar lang="अ" langLabel="Language: English. Change" sub={<>MH 12 RT 4521 · updated 9:38 AM</>} />
      <div className="x-body" style={{ gap: 8 }}>
        <div className="tm-card-hero x-dawn" data-name="Next service card" style={{ padding: 16 }} data-pin={1}>
          <span className="tm-pill tm-pill-ok">{ic(Check, 15, 2.6)}All good today</span>
          <div style={{ marginTop: 10, padding: '0 2px' }}>
            <div className="tm-t-lg tm-t-muted" style={{ fontWeight: 500 }}>Next service in</div>
            <div className="tm-t-display tm-num">1,240 km</div>
            <div className="tm-t-body tm-t-muted" style={{ marginTop: 2 }}>or by 14 Dec, whichever comes first</div>
          </div>
          <div style={{ marginTop: 14 }} data-pin={2}><Road /></div>
          <button className="tm-btn tm-btn-primary tm-btn-block" style={{ marginTop: 14 }} data-name="Button · Book service">Book service</button>
        </div>

        <div data-name="This month">
          <div className="x-gh">
            <span className="tm-t-label tm-t-strong" style={{ color: 'var(--tm-ink-2)' }}>This month</span>
            <span className="tm-btn-ghost" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: 0, minHeight: 40 }} data-name="Link · Log fuel">{ic(Plus, 16, 2.4)}Log fuel</span>
          </div>
          <div className="tm-card" style={{ padding: 0 }}>
            <div className="tm-row">
              <span className="tm-ico">{ic(Fuel, 20, 1.8)}</span>
              <div className="tm-main">
                <div className="tm-ttl"><span className="tm-num">17.8</span> km/l</div>
                <div className="tm-sub"><span className="tm-num">₹5.88</span> per km · ▲ 0.4 on Oct</div>
              </div>
              <svg width="56" height="24" viewBox="0 0 56 24" aria-label="Mileage trend, last 8 fills"><path d="M2 18 L9 16 L16 17 L23 13 L30 14 L37 11 L44 10 L53 7" fill="none" stroke="#17181C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><circle cx="53" cy="7" r="3" fill="#17181C" /></svg>
            </div>
            <div className="tm-row">
              <span className="tm-ico">{ic(MapPin, 20, 1.8)}</span>
              <div className="tm-main">
                <div className="tm-ttl">Petrol today</div>
                <div className="tm-sub">HP, Baner Road · 1.2 km</div>
              </div>
              <div className="tm-end tm-t-lg"><Money n={104.62} decimals={2} /></div>
            </div>
            <div className="tm-row">
              <span className="tm-ico">{ic(FileText, 20, 1.8)}</span>
              <div className="tm-main">
                <div className="tm-ttl">PUC, insurance, RC</div>
                <div className="tm-sub">All valid · PUC till 18 Mar</div>
              </div>
              {ic(ChevronRight, 20, 1.8)}
            </div>
          </div>
        </div>
      </div>
      <Nav on={0} labels={NAV.en} />
    </Phone360>
  );
}

/* ================================================================ 2 · BOOK A SERVICE (Hindi), step 1 of 3 */
function S2Book() {
  const days = [['मंगल', '12'], ['बुध', '13'], ['गुरु', '14'], ['शुक्र', '15'], ['शनि', '16']];
  const times = ['9:00', '10:00', '11:30', '2:00', '4:30'];
  return (
    <Phone360 lang="hi" name="Book a service · Hindi">
      <StatusBar />
      <AppBar lang="A" langLabel="भाषा: हिन्दी। बदलें" sub={<>MH 12 RT 4521 · अपडेट 9:38</>} />
      <div className="x-body" style={{ gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '0 0 0 0' }}>
          <span className="tm-iconbtn" style={{ marginLeft: -12 }} data-name="Icon button · Back">{ic(ChevronLeft, 24, 2)}</span>
          <div className="tm-t-2" style={{ flex: 1 }}>सर्विस बुक करें</div>
          <span className="tm-t-label tm-t-muted tm-num">1 / 3</span>
        </div>

        <div data-name="Date row" data-pin={1}>
          <div className="tm-t-label tm-t-strong" style={{ color: 'var(--tm-ink-2)', margin: '0 2px 8px' }}>नवंबर</div>
          <div className="x-days">
            {days.map(([d, n], i) => (
              <span key={n} className={`x-day${i === 0 ? ' tm-is-on' : ''}`} data-name={`Day chip · ${n}`}>
                <span className="x-dw">{d}</span>
                <span className="x-dn">{n}</span>
              </span>
            ))}
          </div>
          <div className="x-times" style={{ marginTop: 10 }}>
            {times.map((t, i) => (
              <span key={t} className={`tm-chip tm-num${i === 1 ? ' tm-is-on' : ''}`} >{t}</span>
            ))}
          </div>
        </div>

        <div className="tm-card" style={{ padding: 0 }} data-name="Pickup and centre" data-pin={2}>
          <div className="tm-row">
            <span className="tm-ico">{ic(Home, 20, 1.8)}</span>
            <div className="tm-main">
              <div className="tm-ttl">पिकअप और ड्रॉप: घर</div>
              <div className="tm-sub">बानेर, पुणे · मुफ़्त</div>
            </div>
            <span className="tm-btn-ghost" style={{ padding: 0, marginRight: 2 }}>बदलें</span>
          </div>
          <div className="tm-row">
            <span className="tm-ico">{ic(Wrench, 20, 1.8)}</span>
            <div className="tm-main">
              <div className="tm-ttl">सेंटर: Thompson बानेर</div>
              <div className="tm-sub tm-num">2.4 km · 4.6 ★ (1,820)</div>
            </div>
            <span className="tm-btn-ghost" style={{ padding: 0, marginRight: 2 }}>बदलें</span>
          </div>
          <div className="tm-row">
            <span className="tm-ico">{ic(FileText, 20, 1.8)}</span>
            <div className="tm-main">
              <div className="tm-ttl">पीरियॉडिक सर्विस · <span className="tm-num">30,000</span> km</div>
              <div className="tm-sub">क्या-क्या शामिल है</div>
            </div>
            {ic(ChevronRight, 20, 1.8)}
          </div>
        </div>
      </div>

      <div className="x-dock" data-name="Estimate dock" data-pin={3}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="tm-t-label tm-t-muted">अनुमानित खर्च</div>
          <div className="tm-t-lg" style={{ fontWeight: 600 }}><Money n={4850} /> – <Money n={5300} /></div>
        </div>
        <button className="tm-btn tm-btn-primary" style={{ minWidth: 132 }} data-name="Button · Continue">आगे बढ़ें</button>
      </div>
      <Nav on={1} labels={NAV.hi} />
    </Phone360>
  );
}

/* ================================================================ 3 · LIVE STATUS + APPROVAL (Tamil) */
function BrakePhoto() {
  return (
    <svg width="296" height="132" viewBox="0 0 296 132" aria-label="Photo: front brake pad, 2 mm left">
      <defs>
        <radialGradient id="ph-bg" cx=".3" cy=".3" r=".9"><stop offset="0" stopColor="#4a4b50" /><stop offset=".6" stopColor="#25262a" /><stop offset="1" stopColor="#141517" /></radialGradient>
        <radialGradient id="ph-disc" cx=".42" cy=".38" r=".7"><stop offset="0" stopColor="#d9d6cf" /><stop offset=".55" stopColor="#8f8c86" /><stop offset="1" stopColor="#4d4c4a" /></radialGradient>
        <linearGradient id="ph-cal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3b3d43" /><stop offset="1" stopColor="#1d1e22" /></linearGradient>
        <linearGradient id="ph-sheen" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".35" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
      </defs>
      <rect width="296" height="132" fill="url(#ph-bg)" />
      {/* disc */}
      <circle cx="112" cy="104" r="96" fill="url(#ph-disc)" />
      {Array.from({ length: 28 }, (_, i) => {
        const a = (Math.PI * (i + 0.5)) / 28 + Math.PI;
        return <line key={i} x1={112 + Math.cos(a) * 62} y1={104 + Math.sin(a) * 62} x2={112 + Math.cos(a) * 92} y2={104 + Math.sin(a) * 92} stroke="#3a3936" strokeWidth="1" opacity=".35" />;
      })}
      <path d="M30 70 A 92 92 0 0 1 190 40" stroke="url(#ph-sheen)" strokeWidth="10" fill="none" opacity=".6" />
      <circle cx="112" cy="104" r="44" fill="#2a2a2b" />
      <circle cx="112" cy="104" r="36" fill="#3e3d3b" />
      {[0, 1, 2, 3, 4].map((i) => { const a = Math.PI + (Math.PI * (i + 0.5)) / 5; return <circle key={i} cx={112 + Math.cos(a) * 24} cy={104 + Math.sin(a) * 24} r="4" fill="#1a1a1b" />; })}
      {/* caliper + worn pad */}
      <path d="M176 10 h70 a14 14 0 0 1 14 14 v62 a14 14 0 0 1 -14 14 h-56 a14 14 0 0 1 -14 -14 Z" fill="url(#ph-cal)" />
      <rect x="168" y="22" width="9" height="66" rx="2" fill="#9b8e78" />
      <rect x="177" y="22" width="3" height="66" fill="#5a5247" />
      <text x="216" y="60" fill="#c9c4b8" fontSize="12" fontWeight="700" fontFamily="Anek Latin" letterSpacing=".1em">TM</text>
      {/* measurement callout */}
      <line x1="166" y1="98" x2="166" y2="112" stroke="#fff" strokeWidth="1.5" />
      <line x1="181" y1="98" x2="181" y2="112" stroke="#fff" strokeWidth="1.5" />
      <line x1="166" y1="106" x2="181" y2="106" stroke="#fff" strokeWidth="1.5" />
      <rect x="188" y="97" width="44" height="20" rx="10" fill="#fff" />
      <text x="210" y="111" textAnchor="middle" fill="#17181c" fontSize="13" fontWeight="700" fontFamily="Anek Latin">2 mm</text>
    </svg>
  );
}
function S3Status() {
  return (
    <Phone360 lang="ta" name="Service status · Tamil">
      <StatusBar />
      <AppBar lang="A" langLabel="மொழி: தமிழ். மாற்று" sub={<>ஜாப் கார்டு #4471 · 11:05</>} />
      <div className="x-body" style={{ gap: 10 }}>
        <div style={{ padding: '0 2px' }} data-name="ETA">
          <div className="tm-t-2" style={{ fontStretch: 'var(--tm-stretch-long)' }}>மாலை 5:30க்குள் தயார்</div>
          <div className="tm-t-label tm-t-muted">அண்ணா நகர் · ஆலோசகர் ரவி குமார் · <span style={{ color: 'var(--tm-ink)', fontWeight: 600, textDecoration: 'underline', textDecorationColor: 'var(--tm-cap)', textDecorationThickness: 2, textUnderlineOffset: 4 }}>அழை</span></div>
        </div>

        <div className="tm-steps" style={{ padding: '0 2px' }} data-name="Status stepper" data-pin={2}>
          <div className="tm-step tm-is-done" style={{ paddingBottom: 6 }}><span className="tm-dot">{ic(Check, 15, 3)}</span><span className="tm-lbl">சோதனை முடிந்தது</span><span className="tm-at tm-num">10:40</span></div>
          <div className="tm-step tm-is-now" style={{ paddingBottom: 6 }}><span className="tm-dot" style={{ fontWeight: 700, fontSize: 15 }}>!</span><span className="tm-lbl tm-t-strong" style={{ color: 'var(--tm-due-ink)' }}>உங்கள் ஒப்புதல் தேவை</span><span className="tm-at">இப்போது</span></div>
          <div className="tm-step tm-is-next" style={{ paddingBottom: 0 }}><span className="tm-dot" /><span className="tm-lbl">வேலை, கழுவுதல், டெலிவரி</span><span className="tm-at" /></div>
        </div>

        <div className="tm-card-hero" data-name="Estimate approval" style={{ padding: 14 }} data-pin={1}>
          <div className="x-photo">
            <BrakePhoto />
            <span className="x-ov" style={{ left: 10, bottom: 10 }}>{ic(Play, 12, 2.6)}0:12</span>
            <span className="x-ov tm-num" style={{ right: 10, top: 10 }}>3-ல் 1</span>
          </div>
          <div style={{ marginTop: 10 }}>
            <div className="tm-t-lg tm-t-strong">முன் பிரேக் பேட்கள்</div>
            <div className="tm-t-label tm-t-muted">தேய்ந்துவிட்டன · 2 mm மட்டுமே மீதம்</div>
          </div>
          <div className="tm-ledger" style={{ marginTop: 6 }}>
            <div className="tm-li"><span className="tm-t-muted">பாகம்</span><Money n={1450} /></div>
            <div className="tm-li"><span className="tm-t-muted">கூலி</span><Money n={550} /></div>
            <div className="tm-li"><span className="tm-t-muted">GST 18%</span><Money n={360} /></div>
            <div className="tm-li tm-total"><span>மொத்தம்</span><Money n={2360} /></div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1.3fr)', gap: 10, marginTop: 8 }}>
            <button className="tm-btn tm-btn-secondary" style={{ fontStretch: 'var(--tm-stretch-long)' }} data-name="Button · Not needed">வேண்டாம்</button>
            <button className="tm-btn tm-btn-primary" style={{ fontStretch: 'var(--tm-stretch-long)' }} data-name="Button · Approve">சரி, செய்யுங்கள்</button>
          </div>
          <div className="tm-t-label tm-t-muted" style={{ textAlign: 'center', marginTop: 6 }}>புதிய பில் <Money n={9200} className="tm-t-strong" /> · முன்பு <Money n={6840} /></div>
        </div>
      </div>
      <Nav on={1} labels={NAV.ta} />
    </Phone360>
  );
}

/* ================================================================ 4 · FUEL LOG (English), entry sheet up */
function S4Fuel() {
  const bars = [15.9, 16.4, 16.1, 17.0, 16.6, 17.2, 17.4, 17.8];
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0'];
  return (
    <Phone360 lang="en" name="Fuel log · English">
      <StatusBar />
      <AppBar lang="अ" langLabel="Language: English. Change" sub={<>MH 12 RT 4521 · updated 9:38 AM</>} />
      <div className="x-body" style={{ gap: 8 }} data-name="Fuel page">
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', padding: '0 2px' }}>
          <span className="tm-t-label tm-t-strong" style={{ color: 'var(--tm-ink-2)' }}>Last 8 fills</span>
          <span className="tm-t-label tm-t-muted"><b className="tm-num" style={{ color: 'var(--tm-ink)' }}>17.8</b> km/l · <span className="tm-num">₹5.88</span>/km</span>
        </div>
        <div className="x-bars" aria-label="Mileage of the last 8 fills, 15.9 to 17.8 km/l" style={{ padding: '0 2px' }}>
          {bars.map((b, i) => <i key={i} className={i === bars.length - 1 ? 'x-last' : ''} style={{ height: `${((b - 14.5) / 3.5) * 100}%` }} />)}
        </div>
      </div>

      <div className="x-sheet" data-name="Sheet · Log fuel" style={{ top: 214 }}>
        <div className="x-grab" />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div className="tm-t-2">How much fuel?</div>
          <span className="x-seg" data-name="Toggle · Unit"><span className="tm-is-on">Litres</span><span>₹</span></span>
        </div>
        <div className="x-bigfield" style={{ marginTop: 12 }} data-name="Field · Litres" data-pin={1}>
          <span className="tm-t-display tm-num" style={{ lineHeight: '50px' }}>32.4</span>
          <span className="x-caret" />
          <span className="tm-t-lg tm-t-muted" style={{ marginLeft: 6, alignSelf: 'center', paddingTop: 8 }}>litres</span>
          <span className="tm-iconbtn" style={{ marginLeft: 'auto', color: 'var(--tm-ink-2)' }} aria-label="Scan pump receipt" data-name="Icon button · Scan receipt">{ic(Camera, 22, 1.8)}</span>
        </div>
        <div className="tm-t-label tm-t-muted" style={{ margin: '8px 4px 0' }}>= <Money n={3389.69} decimals={2} className="tm-t-strong" /> at <span className="tm-num">₹104.62</span>/l</div>
        <div className="tm-tray" style={{ marginTop: 10, padding: '2px 12px' }} data-name="Prefilled">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minHeight: 44 }}>
            {ic(Gauge, 18, 1.8)}<span className="tm-t-label" style={{ flex: 1 }}>Odometer <b className="tm-num">28,760 km</b></span><span className="tm-t-label tm-t-muted">estimated</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minHeight: 44, borderTop: '1px solid var(--tm-hair)' }}>
            {ic(MapPin, 18, 1.8)}<span className="tm-t-label" style={{ flex: 1 }}>HP, Baner Road</span><span className="tm-t-label tm-t-muted">nearby</span>
          </div>
        </div>
        <button className="tm-btn tm-btn-primary tm-btn-block" style={{ marginTop: 10 }} data-name="Button · Save">Save fill</button>
        <div className="x-keys" style={{ marginTop: 10 }} data-name="Keypad">
          {keys.map((k) => <span key={k} className="x-key">{k}</span>)}
          <span className="x-key" aria-label="Delete">{ic(Delete, 22, 1.8)}</span>
        </div>
      </div>
    </Phone360>
  );
}

/* ================================================================ 5 · LANGUAGE (onboarding) */
function S5Lang() {
  const langs: [string, string, string][] = [
    ['English', 'en', ''],
    ['हिन्दी', 'hi', 'Hindi'],
    ['தமிழ்', 'ta', 'Tamil'],
    ['తెలుగు', 'te', 'Telugu'],
    ['मराठी', 'mr', 'Marathi'],
    ['বাংলা', 'bn', 'Bengali'],
  ];
  return (
    <Phone360 lang="hi" name="Language · onboarding">
      <div className="x-night" data-name="Night road">
        <svg width="360" height="278" viewBox="0 0 360 278" style={{ position: 'absolute', inset: 0 }} aria-hidden>
          <defs>
            <radialGradient id="ob-glow" cx=".78" cy=".72" r=".55"><stop offset="0" stopColor="#f5b800" stopOpacity=".16" /><stop offset="1" stopColor="#f5b800" stopOpacity="0" /></radialGradient>
            <linearGradient id="ob-road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2b2d32" /><stop offset="1" stopColor="#202125" /></linearGradient>
          </defs>
          <rect width="360" height="278" fill="url(#ob-glow)" />
          {/* road in perspective to the horizon */}
          <path d="M164 196 L196 196 L316 278 L20 278 Z" fill="url(#ob-road)" />
          <path d="M164 196 L20 278" stroke="#fff" strokeOpacity=".22" strokeWidth="1.5" />
          <path d="M196 196 L316 278" stroke="#fff" strokeOpacity=".22" strokeWidth="1.5" />
          <path d="M196 196 L316 278 L360 278 L360 196Z" fill="#18191d" />
          <g transform="translate(214 186)" opacity=".55"><path d="M0 10V4C0 1.8 2 0 4.5 0S9 1.8 9 4v6Z" fill="#cfcac0" /><path d="M0 4C0 1.8 2 0 4.5 0S9 1.8 9 4H0Z" fill="#f5b800" /></g>
          {[[200, 1, 2], [208, 2, 3.5], [222, 3, 6], [244, 4, 9.5]].map(([y, i, h]) => <rect key={i} x={180 - h / 3} y={y} width={(h * 2) / 3} height={h} rx="1" fill="#fff" opacity=".45" />)}
          <path d="M0 196 C 60 176, 110 188, 150 196 Z M210 196 C 260 180, 320 174, 360 190 V196 Z" fill="#1d1e23" />
          <rect y="195.5" width="360" height="1" fill="#fff" opacity=".08" />
        </svg>
        <StatusBar dark />
        <div className="tm-appbar" data-name="App bar" style={{ position: 'relative' }}>
          <div style={{ flex: 1 }}><ThompsonWordmark size={18} color="#fff" sub="#b9b7b0" /></div>
          <LangSos lang="A" label="भाषा" />
        </div>
        <div style={{ position: 'absolute', left: 268, top: 136 }}>
          <Milestone w={70} cap="NH 48" value="0" unit="km" />
        </div>
      </div>
      <div style={{ position: 'relative', marginTop: -26, flex: 1, background: 'var(--tm-shell)', borderRadius: '26px 26px 0 0', padding: '14px 12px 0', display: 'flex', flexDirection: 'column' }} data-name="Language list" data-pin={1}>
        <div className="tm-card" style={{ padding: 4 }}>
          {langs.map(([n, l, en], i) => (
            <div key={l} className={`x-langrow${i === 1 ? ' tm-is-on' : ''}`} lang={l} data-name={`Language · ${en || 'English'}`}>
              <span className="tm-t-2" style={{ flex: 1, fontWeight: i === 1 ? 600 : 500 }}>{n}</span>
              {en ? <span className="tm-t-label tm-t-muted" lang="en">{en}</span> : null}
              <span className={`x-radio${i === 1 ? ' tm-is-on' : ''}`} />
            </div>
          ))}
        </div>
        <button className="tm-btn tm-btn-primary tm-btn-block" style={{ marginTop: 12 }} data-name="Button · Continue">आगे बढ़ें</button>
        <div className="tm-t-micro tm-t-muted" style={{ textAlign: 'center', marginTop: 6 }}>फ़ोन की भाषा चुनी गई है · बाद में ऊपर <b style={{ color: 'var(--tm-ink)' }}>A</b> से बदलें</div>
      </div>
    </Phone360>
  );
}

/* ================================================================ LANDING (1440) */
const LP_CSS = `
.tm.x-lp{width:1440px;background:var(--tm-shell);position:relative;overflow:hidden}
.x-lp .x-wrap{width:1248px;margin:0 auto;position:relative}
.x-lp .x-lnav{height:80px;display:flex;align-items:center;gap:36px}
.x-lp .x-lnav a{font-size:16px;font-weight:500;color:var(--tm-ink-2)}
.x-lp .x-hero{position:relative;height:760px;background:#141518;color:#fff;overflow:hidden}
.x-lp .x-h1{font-size:96px;line-height:96px;font-weight:600;letter-spacing:-0.035em;font-stretch:92%}
.x-lp .x-hi{font-size:36px;line-height:56px;font-weight:500;color:#e9e7e1}
.x-lp .x-lead{font-size:20px;line-height:30px;color:#b9b7b0;max-width:520px}
.x-lp .x-play{display:inline-flex;align-items:center;gap:12px;height:60px;padding:0 26px 0 20px;border-radius:16px;background:#fff;color:var(--tm-ink);font-size:18px;font-weight:600;box-shadow:0 16px 30px -18px rgba(0,0,0,.8)}
.x-lp .x-call{display:inline-flex;align-items:center;gap:10px;height:60px;padding:0 22px;border-radius:16px;color:#fff;font-size:18px;font-weight:600;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.28)}
.x-lp .x-eyebrow{display:inline-flex;align-items:center;gap:10px;font-size:15px;line-height:20px;font-weight:600;color:var(--tm-ink-2)}
.x-lp .x-eyebrow i{width:22px;height:6px;border-radius:6px 6px 2px 2px;background:var(--tm-cap);display:block}
.x-lp .x-sec{display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:64px;padding:72px 0 0}
.x-lp .x-h2{font-size:56px;line-height:62px;font-weight:600;letter-spacing:-0.025em;margin-top:16px}
.x-lp .x-p{font-size:20px;line-height:32px;color:var(--tm-ink-2);margin-top:18px;max-width:500px}
.x-lp .x-fact{display:flex;gap:40px;margin-top:36px;padding-top:24px;border-top:1px solid var(--tm-line)}
.x-lp .x-fact b{display:block;font-size:34px;line-height:40px;font-weight:600;letter-spacing:-0.02em;font-variant-numeric:tabular-nums}
.x-lp .x-fact span{font-size:15px;line-height:22px;color:var(--tm-muted)}
.x-lp .x-stage{position:relative;height:600px;border-radius:36px;background:radial-gradient(90% 80% at 70% 20%,#fffaf0 0%,#ece8de 100%);box-shadow:inset 0 0 0 1px var(--tm-hair);display:grid;place-items:center;overflow:hidden}
.x-lp .x-dbox{width:252px;height:560px;position:relative}
.x-lp .x-device{position:absolute;left:0;top:0;width:360px;height:800px;transform:scale(.7);transform-origin:0 0;border-radius:40px;overflow:hidden;box-shadow:0 0 0 8px #17181c,0 0 0 9px #3a3d44,0 60px 80px -40px rgba(23,24,28,.55)}
.x-lp .x-langtag{position:absolute;left:28px;top:28px;display:inline-flex;align-items:center;gap:8px;height:36px;padding:0 14px;border-radius:999px;background:#fff;box-shadow:var(--tm-e1);font-size:15px;font-weight:600}
.x-lp .x-proof{display:flex;flex-direction:column;padding-top:8px}
.x-lp .x-proof > div{display:grid;grid-template-columns:200px 1fr;align-items:baseline;gap:24px;padding:22px 0;border-top:1px solid rgba(255,255,255,.12)}
.x-lp .x-proof b{font-size:44px;line-height:52px;font-weight:600;letter-spacing:-0.02em;color:#fff}
.x-lp .x-proof span{font-size:17px;line-height:26px;color:#b9b7b0}
.x-lp .x-end{margin-top:72px;height:480px;background:#141518;color:#fff;position:relative;overflow:hidden}
`;
function LandingRoad() {
  /* the hero road: one-point perspective at dusk, the milestone at the roadside */
  return (
    <svg width="1440" height="820" viewBox="0 0 1440 820" style={{ position: 'absolute', inset: 0 }} aria-hidden>
      <defs>
        <linearGradient id="lp-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#121316" /><stop offset=".62" stopColor="#24221f" /><stop offset="1" stopColor="#141518" /></linearGradient>
        <radialGradient id="lp-sun" cx=".72" cy=".6" r=".45"><stop offset="0" stopColor="#f5b800" stopOpacity=".28" /><stop offset=".5" stopColor="#d69a00" stopOpacity=".08" /><stop offset="1" stopColor="#d69a00" stopOpacity="0" /></radialGradient>
        <linearGradient id="lp-road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a3a3c" /><stop offset="1" stopColor="#1b1c20" /></linearGradient>
        <linearGradient id="lp-ground" x1="0" y1="0" x2="1" y2="0"><stop offset=".4" stopColor="#161619" stopOpacity="0" /><stop offset=".6" stopColor="#161619" stopOpacity="1" /></linearGradient>
        <linearGradient id="lp-beam" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#fff6d6" stopOpacity=".16" /><stop offset="1" stopColor="#fff6d6" stopOpacity="0" /></linearGradient>
      </defs>
      <rect width="1440" height="820" fill="url(#lp-sky)" />
      <rect width="1440" height="820" fill="url(#lp-sun)" />
      <path d="M560 500 C 700 470, 820 486, 960 470 S 1260 456, 1440 480 V500 H560Z" fill="#1f1f22" />
      <path d="M560 500 C 760 488, 900 498, 1060 486 S 1320 484, 1440 494 V500 H560Z" fill="#19191c" />
      <rect x="0" y="500" width="1440" height="320" fill="url(#lp-ground)" />
      {/* road to the horizon */}
      <path d="M1010 500 L1050 500 L1250 820 L640 820 Z" fill="url(#lp-road)" />
      <path d="M1010 500 L640 820" stroke="#fff" strokeOpacity=".22" strokeWidth="2" />
      <path d="M1050 500 L1250 820" stroke="#fff" strokeOpacity=".22" strokeWidth="2" />
      <g transform="translate(1086 478)" opacity=".5"><path d="M0 22V8C0 3.6 3.6 0 8 0s8 3.6 8 8v14Z" fill="#cfcac0" /><path d="M0 8C0 3.6 3.6 0 8 0s8 3.6 8 8v1H0Z" fill="#f5b800" /></g>
      {[[506, 2, 3], [520, 4, 6], [546, 6, 11], [592, 9, 19], [672, 13, 33], [800, 18, 56]].map(([y, w, h]) => <path key={y} d={`M${1030 - (y - 500) * 0.06 - w / 2} ${y} h${w} l${w * 0.35} ${h} h-${w * 1.7} Z`} fill="#fff" opacity=".5" />)}
      <path d="M1010 500 L860 820 L1200 820 L1050 500Z" fill="url(#lp-beam)" />
      <rect y="499" x="560" width="880" height="1" fill="#fff" opacity=".06" />
    </svg>
  );
}
function MiniCard() {
  return (
    <div className="tm-card-hero" style={{ width: 360, padding: 18, color: 'var(--tm-ink)', boxShadow: '0 40px 70px -30px rgba(0,0,0,.7), 0 0 0 1px rgba(255,255,255,.05)' }} lang="hi">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="tm-pill tm-pill-due"><b style={{ fontSize: 14 }}>!</b>आपकी मंज़ूरी चाहिए</span>
        <span className="tm-t-micro tm-t-muted tm-num">11:05</span>
      </div>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 12 }}>
        <div style={{ width: 64, height: 64, borderRadius: 14, overflow: 'hidden', flex: 'none', position: 'relative' }}><div style={{ transform: 'scale(.6)', transformOrigin: '0 0', position: 'absolute', left: -40, top: -2 }}><BrakePhoto /></div></div>
        <div>
          <div className="tm-t-lg tm-t-strong">आगे के ब्रेक पैड</div>
          <div className="tm-t-label tm-t-muted">पार्ट + लेबर + GST</div>
        </div>
        <div className="tm-t-lg" style={{ marginLeft: 'auto' }}><Money n={2360} /></div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.3fr', gap: 10, marginTop: 14 }}>
        <span className="tm-btn tm-btn-secondary">नहीं चाहिए</span>
        <span className="tm-btn tm-btn-primary">मंज़ूर करें</span>
      </div>
    </div>
  );
}
function TeluguSos() {
  return (
    <Phone360 lang="te" name="SOS · Telugu">
      <StatusBar />
      <AppBar lang="A" langLabel="భాష: తెలుగు" sub={<>TS 09 EK 2210 · 8:12 PM నవీకరణ</>} />
      <div className="x-body" style={{ gap: 14 }}>
        <div className="tm-card-hero" style={{ padding: 18 }}>
          <span className="tm-pill tm-pill-act">{ic(Phone, 14, 2.6)}SOS పంపబడింది</span>
          <div className="tm-t-1" style={{ marginTop: 12 }}>సహాయం 18 నిమిషాల్లో</div>
          <div className="tm-t-body tm-t-muted" style={{ marginTop: 4 }}>మెకానిక్ సురేష్ · టో ట్రక్ TS 07 UB 4410</div>
          <div style={{ marginTop: 14, height: 180, borderRadius: 16, background: 'linear-gradient(160deg,#ecebe6,#dcd9d0)', position: 'relative', overflow: 'hidden' }}>
            <svg width="292" height="180" viewBox="0 0 292 180" style={{ position: 'absolute', inset: 0 }}>
              <path d="M-10 140 C 60 120, 110 150, 170 110 S 260 40, 310 50" stroke="#fff" strokeWidth="14" fill="none" />
              <path d="M40 -10 C 60 60, 90 110, 120 200" stroke="#fff" strokeWidth="10" fill="none" />
              <path d="M70 128 C 110 140, 150 120, 200 82" stroke="#17181c" strokeWidth="3" strokeDasharray="6 6" fill="none" />
              <circle cx="70" cy="128" r="9" fill="#17181c" /><circle cx="70" cy="128" r="3.5" fill="#fff" />
              <circle cx="200" cy="82" r="16" fill="#c42b1c" opacity=".18" /><circle cx="200" cy="82" r="8" fill="#c42b1c" />
            </svg>
          </div>
          <button className="tm-btn tm-btn-primary tm-btn-block" style={{ marginTop: 14 }}>{ic(Phone, 18, 2.2)}మెకానిక్‌కు కాల్ చేయండి</button>
          <div className="tm-t-label tm-t-muted" style={{ textAlign: 'center', marginTop: 8 }}>నెట్‌వర్క్ లేకపోతే SMS ద్వారా లొకేషన్</div>
        </div>
      </div>
      <Nav on={0} labels={['హోమ్', 'సర్వీస్', 'ఇంధనం', 'నా కారు']} />
    </Phone360>
  );
}
function Section({ n, eyebrow, title, body, facts, lang, langName, phone, flip }: { n: string; eyebrow: string; title: ReactNode; body: ReactNode; facts: [string, string][]; lang: string; langName: string; phone: ReactNode; flip?: boolean }) {
  const text = (
    <div>
      <span className="x-eyebrow"><i />{n} · {eyebrow}</span>
      <div className="x-h2">{title}</div>
      <div className="x-p">{body}</div>
      <div className="x-fact">{facts.map(([b, s]) => <div key={s}><b>{b}</b><span>{s}</span></div>)}</div>
    </div>
  );
  const stage = (
    <div className="x-stage">
      <span className="x-langtag" lang={lang}>{langName}</span>
      <div className="x-dbox"><div className="x-device">{phone}</div></div>
    </div>
  );
  return <div className="x-sec">{flip ? <>{stage}{text}</> : <>{text}{stage}</>}</div>;
}
function Landing() {
  return (
    <div className="tm x-lp" lang="en" data-name="Landing">
      <style>{XC_CSS + LP_CSS}</style>
      <div className="x-hero" data-name="Hero" data-pin={1}>
        <LandingRoad />
        <div className="x-wrap">
          <div className="x-lnav" data-name="Site nav">
            <div style={{ flex: 1 }}><ThompsonWordmark size={22} color="#fff" sub="#b9b7b0" /></div>
            <a style={{ color: '#d8d6cf' }}>Book</a><a style={{ color: '#d8d6cf' }}>Track</a><a style={{ color: '#d8d6cf' }}>Running cost</a><a style={{ color: '#d8d6cf' }}>SOS</a>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 40, padding: '0 14px', borderRadius: 999, boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.22)', fontSize: 15, fontWeight: 600 }} data-name="Language switch">English / हिन्दी {ic(ChevronDown, 16)}</span>
          </div>
          <div style={{ paddingTop: 96, maxWidth: 640 }}>
            <div className="x-h1">Every kilometre, looked after.</div>
            <div className="x-hi" lang="hi" style={{ marginTop: 18 }}>हर किलोमीटर की देखभाल, आपकी भाषा में।</div>
            <div className="x-lead" style={{ marginTop: 14 }}>Book a service, approve every rupee before it’s spent, and know your real mileage. In six Indian languages.</div>
            <div style={{ display: 'flex', gap: 14, marginTop: 40 }}>
              <span className="x-play" data-name="Button · Google Play">
                <svg width="22" height="24" viewBox="0 0 22 24"><path d="M1 1.5 13 12 1 22.5c-.4-.3-.6-.8-.6-1.4V2.9c0-.6.2-1.1.6-1.4Z" fill="#17181c" /><path d="M13 12 16.6 8.6 20.4 10.8c1.1.6 1.1 1.8 0 2.4L16.6 15.4Z" fill="#3a3d44" /><path d="M1 1.5c.5-.4 1.2-.4 1.9 0L16.6 8.6 13 12Z" fill="#575b63" /><path d="M1 22.5 13 12l3.6 3.4L2.9 22.5c-.7.4-1.4.4-1.9 0Z" fill="#3a3d44" /></svg>
                Get it on Google Play
              </span>
              <span className="x-call" data-name="Button · Call back">{ic(Phone, 18, 2.2)}Request a call back</span>
            </div>
          </div>
        </div>
        <div style={{ position: 'absolute', left: 1196, top: 372 }}><Milestone w={170} cap="NH 48" value="30,000" unit="km" /></div>
        <div style={{ position: 'absolute', left: 720, top: 520, transform: 'rotate(-2deg)' }}><MiniCard /></div>
      </div>

      <div className="x-wrap" style={{ paddingBottom: 0 }}>
        <Section n="01" eyebrow="Book" title={<>A slot, a pickup,<br />a price. Then yes.</>} body="Pick a day and we collect the car from home. You see the estimate before you confirm, and a named advisor calls you back." facts={[['3 steps', 'from home to booked'], ['₹0', 'pickup and drop']]} lang="hi" langName="हिन्दी" phone={<S2Book />} />
        <Section flip n="02" eyebrow="Track" title={<>No surprise bills.<br />Ever.</>} body="Follow your car through the workshop. If anything extra is needed, you get a photo, the part, the labour and the GST, and you decide." facts={[['Photo + price', 'for every added job'], ['Live', 'with the time of each update']]} lang="ta" langName="தமிழ்" phone={<S3Status />} />
        <Section n="03" eyebrow="Running cost" title={<>Your real mileage,<br />in ten seconds.</>} body="Type one number at the pump. Thompson fills in the odometer and the station, and shows km per litre and rupees per km." facts={[['10 s', 'to log a fill'], ['₹/km', 'every month']]} lang="en" langName="English" phone={<S4Fuel />} />
        <Section flip n="04" eyebrow="SOS" title={<>One tap.<br />Even on one bar.</>} body="SOS sits in the same corner of every screen. It shares your location and calls a mechanic, and falls back to SMS when data fails." facts={[['24 × 7', 'roadside help'], ['Same place', 'on every screen']]} lang="te" langName="తెలుగు" phone={<TeluguSos />} />
      </div>

      <div className="x-end" data-name="Closing">
        <svg width="1440" height="480" viewBox="0 0 1440 480" style={{ position: 'absolute', inset: 0 }} aria-hidden>
          <defs><radialGradient id="end-g" cx=".22" cy="1" r=".55"><stop offset="0" stopColor="#f5b800" stopOpacity=".16" /><stop offset="1" stopColor="#f5b800" stopOpacity="0" /></radialGradient></defs>
          <rect width="1440" height="480" fill="url(#end-g)" />
        </svg>
        <div className="x-wrap" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 64, paddingTop: 72 }}>
          <div>
            <ThompsonMark size={40} ink="#2e3036" />
            <div className="x-h2" style={{ color: '#fff', marginTop: 20 }}>The next kilometre<br />starts here.</div>
            <div className="x-lead" style={{ marginTop: 14 }}>Free on Android. Add your car by its number plate in under a minute.</div>
            <div style={{ marginTop: 28 }}><span className="x-play">Get it on Google Play</span></div>
          </div>
          <div className="x-proof" data-name="Proof strip">
            <div><b>500+</b><span>Thompson service centres, from Leh to Kanyakumari</span></div>
            <div><b>₹0</b><span>added to your bill without your yes. That’s our pledge.</span></div>
            <div><b lang="hi">6 भाषाएँ</b><span>English, हिन्दी, தமிழ், తెలుగు, मराठी, বাংলা</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================================================================ design records */
const screens: DesignScreen[] = [
  {
    id: 'home', page: 'home', name: '01 · Daily home · English · the road to the next milestone', short: 'Home', C: S1Home,
    pins: [
      { n: 1, tech: 'focal-point', what: 'One raised card: verdict, “1,240 km” at display size, the road, Book service.', why: 'Answers “is my car OK, what do I do today” before anything else.', against: 'When PUC or insurance is more urgent, that alert takes this card and the road drops to a row.' },
      { n: 2, tech: 'metaphor', what: 'The car drawn at its real odometer between the last service stone and the 30,000 km milestone.', why: 'Distance to service becomes a place on a road, which every Indian driver reads at a glance.', against: 'Odometer is estimated without connected hardware; the tag says the km, the app bar says when it was updated.' },
    ],
  },
  {
    id: 'book', page: 'book', name: '02 · Book a service · हिन्दी · step 1 of 3', short: 'Book', C: S2Book,
    pins: [
      { n: 1, tech: 'focal-point', what: '76px day chips; the selected day wears the milestone cap, like the active tab.', why: 'The date is the only decision on this step.', against: 'Five days visible; more scroll sideways with the sixth chip peeking.' },
      { n: 2, tech: 'progressive-disclosure', what: 'Pickup, centre and package as editable rows with बदलें.', why: 'Ather’s pattern: defaults are right for most; change is one tap.', against: 'A map is behind “बदलें”, never on this step.' },
      { n: 3, tech: 'feedforward', what: 'The estimate range is docked beside Continue.', why: 'Price is visible before any yes, from step 1.', against: 'Range narrows to an exact total on step 3, before confirm.' },
    ],
  },
  {
    id: 'status', page: 'status', name: '03 · Live service status · தமிழ் · approval speaks', short: 'Status', C: S3Status,
    pins: [
      { n: 1, tech: 'evidence', what: 'A real photo panel with the 2 mm measurement, video length and “1 of 3”, then the ledger and the new bill against the old.', why: 'The surprise bill is the core fear; the owner sees the part before the price.', against: 'Three added jobs are one card at a time, never stacked.' },
      { n: 2, tech: 'chunking', what: 'Done steps fold into one ✓ line with a time; future steps into one hollow line.', why: 'Leaves the screen to the decision.', against: 'Tapping the stepper expands every step with its time.' },
    ],
  },
  {
    id: 'fuel', page: 'fuel', name: '04 · Fuel log · English · one number, keypad up', short: 'Fuel', C: S4Fuel,
    pins: [
      { n: 1, tech: 'smart-default', what: 'One number at display size; odometer and pump prefilled; receipt scan lives inside the field.', why: '3 taps + one number (criterion 4).', against: 'Both prefills can be wrong; each row is tappable to correct.' },
    ],
  },
  {
    id: 'language', page: 'language', name: '05 · Language · onboarding · each language in its own script', short: 'Language', C: S5Lang,
    pins: [
      { n: 1, tech: 'recognition', what: 'Six 64px rows, each written in its own script; the phone’s language is preselected and the button already speaks it.', why: 'Nobody has to read English to find their language.', against: 'More languages make the list scroll inside the card; the button stays docked.' },
    ],
  },
];

export const THOMPSON_DIR_C: FinalDesign = {
  kit: '',
  frame: { w: 360, h: 800 },
  direction: 'B', // designer C; the type only names A/B
  by: 'jules',
  intents: [
    { op: 'differentiate', text: 'One thing speaks per screen: the road to the next milestone, the date, the approval, the number, the language list.' },
    { op: 'infer', text: 'Distance to service is a place on a road: the car sits where its odometer is, the milestone stands where service is due.' },
    { op: 'sequence', text: 'Language → home → book (price before yes) → service day approval; fuel is the daily loop from home.' },
    { op: 'group', text: 'Car switcher left, language and SOS right, 4-tab nav: the same place on every screen in every language.' },
  ],
  screens,
  handover: {
    served: ['5 screens at 360×800: EN home and fuel, हिन्दी booking and onboarding button, தமிழ் status + approval.', 'Language and SOS share one position on every screen, including the night onboarding.'],
    open: ['Booking steps 2–3 and confirmation (named person + slot) not drawn this round.', 'Hindi, Tamil and Telugu copy needs a native-speaker pass.'],
  },
  components: [],
  prototype: {
    start: 'language',
    flowName: 'First run → home → book → service day',
    links: [
      { from: { screen: 'language', layer: 'Button · Continue' }, action: 'navigate', to: 'home', animation: { type: 'dissolve', ms: 320, easing: 'ease-out' }, why: 'The night road gives way to the same road at dusk on home.' },
      { from: { screen: 'home', layer: 'Button · Book service' }, action: 'navigate', to: 'book', animation: { type: 'push', from: 'right', ms: 300, easing: 'gentle' }, why: 'A step forward; app bar and nav stay put.' },
      { from: { screen: 'book', layer: 'Icon button · Back' }, action: 'back', animation: { type: 'push', from: 'left', ms: 260, easing: 'gentle' }, why: 'Back undoes the push.' },
      { from: { screen: 'book', layer: 'Button · Continue' }, action: 'navigate', to: 'status', animation: { type: 'dissolve', ms: 300, easing: 'ease-out' }, why: 'Prototype jumps to service day (steps 2–3 deferred).' },
      { from: { screen: 'status', layer: 'Button · Approve' }, action: 'navigate', to: 'home', animation: { type: 'dissolve', ms: 260, easing: 'ease-out' }, why: 'Approval sent; home shows the service in progress.' },
      { from: { screen: 'home', layer: 'Link · Log fuel' }, action: 'navigate', to: 'fuel', animation: { type: 'slide-in', from: 'bottom', ms: 320, easing: 'ease-out' }, why: 'The entry sheet rises; the app bar never moves.' },
      { from: { screen: 'fuel', layer: 'Button · Save' }, action: 'navigate', to: 'home', animation: { type: 'slide-in', from: 'top', ms: 260, easing: 'ease-out' }, why: 'The sheet drops away to home.' },
      { from: { screen: 'home', layer: 'Nav · Fuel' }, action: 'navigate', to: 'fuel', animation: { type: 'instant', ms: 0, easing: 'linear' }, why: 'Tabs switch instantly.' },
      { from: { screen: 'home', layer: 'Nav · Service' }, action: 'navigate', to: 'status', animation: { type: 'instant', ms: 0, easing: 'linear' }, why: 'Tabs switch instantly.' },
      { from: { screen: 'status', layer: 'Nav · Home' }, action: 'navigate', to: 'home', animation: { type: 'instant', ms: 0, easing: 'linear' }, why: 'Tabs switch instantly.' },
      { from: { screen: 'book', layer: 'Nav · Home' }, action: 'navigate', to: 'home', animation: { type: 'instant', ms: 0, easing: 'linear' }, why: 'Tabs switch instantly.' },
      { from: { screen: 'home', layer: 'Button · Language' }, action: 'overlay', to: 'language', animation: { type: 'move-in', from: 'bottom', ms: 320, easing: 'ease-out' }, why: 'One tap to the language list from anywhere.' },
    ],
    static: [{ layer: 'Button · SOS', why: 'The SOS flow is deferred by name; only its entry point is drawn.' }, { layer: 'Car switcher', why: 'Multi-car is deferred.' }],
    by: 'jules',
  },
};

export const THOMPSON_DIR_C_LANDING: FinalDesign = {
  kit: '',
  frame: { w: 1440, h: 4000 },
  direction: 'B',
  by: 'jules',
  intents: [
    { op: 'differentiate', text: 'The hero is the road: the milestone at the roadside at dusk, one real approval card, Google Play above the fold.' },
    { op: 'infer', text: 'Four jobs, each a real app screen in a different language (हिन्दी, தமிழ், English, తెలుగు).' },
  ],
  screens: [{ id: 'landing', name: 'Landing · 1440', short: 'Landing', C: () => <Landing />, pins: [{ n: 1, tech: 'focal-point', what: 'Headline, Hindi line, one sentence, two buttons; the road and milestone carry the brand.', why: 'An owner page, not a sales page.', against: 'At 375 the road crops to the milestone and the card drops below the buttons.' }] }],
  handover: { served: ['Hero + four job sections + proof + closing CTA.'], open: ['375 layout not drawn.'] },
  components: [],
};
