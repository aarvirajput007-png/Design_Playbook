/**
 * Thompson Motor · after-service app + landing · STYLE FRAME v0.1 (Noor, art direction).
 *
 * One frame, not a screen: the Thompson Design System as the designers will build from it — brand (milestone
 * monogram, wordmark, three words), colour roles, surfaces + elevation, type in English / हिन्दी / தமிழ் with real app
 * strings, core components, two phone specimens at true Android size (home card in English, service status +
 * estimate approval in Hindi) and a landing-hero swatch rendered at 1440 and scaled.
 * System: src/studio/designs/thompson/system.css + tokens.ts + brand.tsx. Cut: data/projects/thompson-motor-aftersales/noor-cut.md
 */
import type { ReactNode } from 'react';
import { AlertTriangle, Car, Check, ChevronDown, ChevronRight, Clock, FileText, Fuel, Home, MapPin, Phone, Play, Plus, Wrench } from 'lucide-react';
import type { FinalDesign, DesignScreen } from './types';
import { ensureThompsonCss } from './thompson/tokens';
import { Milestone, Money, ThompsonMark, ThompsonWordmark } from './thompson/brand';

ensureThompsonCss();

const FRAME_CSS = `
.tm.sf{width:1440px;height:900px;background:var(--tm-shell);padding:28px 32px;display:grid;grid-template-columns:612px 1fr;column-gap:28px;overflow:hidden;position:relative}
.sf .sf-left{display:grid;grid-template-rows:214px 206px 172px 1fr;row-gap:14px;min-height:0}
.sf .sf-tile{background:var(--tm-sheet);border-radius:20px;box-shadow:var(--tm-e1);padding:18px 20px;position:relative;overflow:hidden}
.sf .sf-cap-l{font-size:13px;line-height:18px;font-weight:600;color:var(--tm-muted);letter-spacing:.01em;display:flex;align-items:center;gap:8px}
.sf .sf-cap-l .sf-n{width:18px;height:18px;border-radius:5px;background:var(--tm-tray);display:grid;place-items:center;font-size:11px;color:var(--tm-ink-2);box-shadow:inset 0 0 0 1px var(--tm-hair)}
.sf .sf-cite{font-size:13px;line-height:18px;color:var(--tm-muted)}
.sf .sf-rowA{display:grid;grid-template-columns:286px 1fr;gap:14px;min-height:0}
/* brand tile */
.sf .sf-brand{background:radial-gradient(120% 90% at 85% 0%,#2a2b31 0%,var(--tm-night) 60%);color:#fff;box-shadow:var(--tm-e2);display:flex;flex-direction:column;justify-content:space-between}
.sf .sf-brand .sf-words{display:flex;gap:6px;flex-wrap:wrap}
.sf .sf-brand .sf-w{font-size:14px;line-height:20px;font-weight:500;color:#e9e7e1;padding:5px 11px;border-radius:999px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.16)}
.sf .sf-brand .sf-road{position:absolute;right:-30px;bottom:-30px;width:190px;height:190px;border-radius:50%;background:repeating-linear-gradient(90deg,rgba(255,255,255,.05) 0 2px,transparent 2px 22px);mask:radial-gradient(closest-side,#000,transparent)}
/* colour tile */
.sf .sf-sw{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.sf .sf-chipc{height:34px;border-radius:12px;box-shadow:inset 0 0 0 1px rgba(23,24,28,.08);position:relative}
.sf .sf-swl{font-size:13px;line-height:17px;font-weight:600;margin-top:5px}
.sf .sf-swv{font-size:13px;line-height:17px;color:var(--tm-muted)}
.sf .sf-elev{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;padding:10px;border-radius:14px;background:var(--tm-shell)}
.sf .sf-elev > div{height:32px;border-radius:12px;background:#fff;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:600;color:var(--tm-ink-2)}
/* type tile */
.sf .sf-types{display:flex;flex-direction:column;gap:2px;margin-top:6px}\n.sf .sf-trow{display:grid;grid-template-columns:118px auto 1fr;align-items:center;column-gap:16px}

.sf .sf-scr{font-size:13px;line-height:18px;color:var(--tm-muted);font-weight:500;display:flex;flex-direction:column}
.sf .sf-scale{display:flex;align-items:baseline;gap:14px;position:absolute;left:20px;right:20px;bottom:12px;padding-top:8px;border-top:1px solid var(--tm-hair);font-size:13px;line-height:18px;color:var(--tm-muted)}
.sf .sf-scale b{color:var(--tm-ink);font-weight:600}
/* components tile */
.sf .sf-comp{display:grid;grid-template-columns:1fr 1fr;column-gap:18px;row-gap:12px;margin-top:10px}
.sf .sf-comp .sf-line{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
/* landing swatch */
.sf .sf-land{padding:0;background:#fff}
.sf .sf-land-in{width:1440px;height:536px;transform:scale(.425);transform-origin:0 0;position:relative;overflow:hidden;
  background:radial-gradient(70% 120% at 82% 10%,#fbe6b8 0%,#f7efe0 38%,#f2f0eb 70%)}
.sf .sf-land-cap{position:absolute;right:12px;bottom:10px;z-index:3}
/* phones */
.sf .sf-phones{display:grid;grid-template-columns:360px 360px;column-gap:24px;justify-content:end;min-height:0}
.sf .sf-ph-col{display:flex;flex-direction:column;gap:10px;min-height:0}
.sf .sf-phone{width:360px;height:808px;border-radius:30px;background:var(--tm-shell);box-shadow:var(--tm-e3),0 0 0 6px #fff,0 0 0 7px rgba(23,24,28,.08);overflow:hidden;position:relative;display:flex;flex-direction:column}
.sf .sf-sbar{height:28px;display:flex;align-items:center;justify-content:space-between;padding:0 20px;font-size:13px;font-weight:600;flex:none}
.sf .sf-ph-body{flex:1;padding:4px 16px 0;display:flex;flex-direction:column;gap:14px;min-height:0}
.sf .sf-phone .tm-nav{position:absolute;left:0;right:0;bottom:0}
`;

const ic = (C: typeof Check, s = 18, w = 2) => <C size={s} strokeWidth={w} />;

function Cap({ n, children, right }: { n: number; children: ReactNode; right?: ReactNode }) {
  return (
    <div className="sf-cap-l" style={{ justifyContent: 'space-between' }}>
      <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <span className="sf-n">{n}</span>
        {children}
      </span>
      {right ? <span className="sf-cite">{right}</span> : null}
    </div>
  );
}

/* ---------------------------------------------------------------- brand */
function Brand() {
  return (
    <div className="sf-tile sf-brand" data-name="Brand">
      <div className="sf-road" />
      <div className="sf-cap-l" style={{ color: '#b9b7b0' }}>
        <span className="sf-n" style={{ background: 'rgba(255,255,255,.08)', color: '#e9e7e1', boxShadow: 'none' }}>1</span>Brand · Thompson Design System v0.1
      </div>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 14 }}>
        <ThompsonMark size={58} ink="#3b3d44" cap="#F5B800" />
        <div>
          <div style={{ fontSize: 34, lineHeight: '36px', fontWeight: 650, letterSpacing: '-0.025em', fontStretch: '92%' }}>Thompson</div>
          <div style={{ fontSize: 16, lineHeight: '22px', fontWeight: 500, color: '#b9b7b0', letterSpacing: '.04em' }}>Motor · after-service</div>
        </div>
      </div>
      <div>
        <div className="sf-words" style={{ marginBottom: 10 }}>
          <span className="sf-w">Honest</span>
          <span className="sf-w">Steady</span>
          <span className="sf-w">Warm</span>
        </div>
        <div style={{ fontSize: 14, lineHeight: '20px', color: '#b9b7b0' }}>A kilometre stone with a painted cap: service happens at milestones.</div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- colour, surfaces, elevation */
function Colour() {
  const sw: [string, string, string, ReactNode?][] = [
    ['#17181C', 'Graphite', 'text · primary'],
    ['#F2F0EB', 'Paper', 'shell'],
    ['#F5B800', 'Milestone', 'brand only'],
    ['#141518', 'Night', 'brand tile'],
  ];
  const st: [string, string, typeof Check, string][] = [
    ['tm-pill-ok', 'Done', Check, 'AAA 8.1:1'],
    ['tm-pill-due', 'Due', Clock, 'AAA 7.9:1'],
    ['tm-pill-act', 'Overdue', AlertTriangle, 'AAA 7.8:1'],
  ];
  return (
    <div className="sf-tile" data-name="Colour">
      <Cap n={2} right="yellow is brand only">Colour · elevation</Cap>
      <div className="sf-sw" style={{ marginTop: 10 }}>
        {sw.map(([c, n, v]) => (
          <div key={n}>
            <div className="sf-chipc" style={{ background: c }} />
            <div className="sf-swl">{n}</div>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '10px 0 10px' }}>
        {st.map(([k, l, I]) => (
          <span key={l} className={`tm-pill ${k}`}>
            {ic(I, 15, 2.4)}
            {l}
          </span>
        ))}
      </div>
      <div className="sf-elev">
        <div style={{ boxShadow: 'var(--tm-e1)' }}>e1 card</div>
        <div style={{ boxShadow: 'var(--tm-e2)' }}>e2 hero</div>
        <div style={{ boxShadow: 'var(--tm-e3)' }}>e3 sheet</div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- type */
function Type() {
  const rows: [string, string, string, ReactNode, ReactNode][] = [
    ['en', 'English', 'lh 1.5', 'Service due in 6 days', <>Approve <Money n={2360} /> for brake pads?</>],
    ['hi', 'हिन्दी', 'lh 1.6', '6 दिन में सर्विस है', <>ब्रेक पैड के <Money n={2360} /> मंज़ूर करें?</>],
    ['ta', 'தமிழ்', 'lh 1.6 · wdth 94', '6 நாளில் சர்வீஸ்', <><Money n={2360} /> அனுமதிக்கவா?</>],
  ];
  return (
    <div className="sf-tile" data-name="Type">
      <Cap n={3} right="Anek (Ek Type) · one superfamily: Latin, Devanagari, Tamil, Telugu, Bangla">Type</Cap>
      <div className="sf-types">
        {rows.map(([l, n, lh, t, b]) => (
          <div key={l} lang={l} className="sf-trow">
            <div className="sf-scr"><span className="tm-t-strong" style={{ color: 'var(--tm-ink-2)' }}>{n}</span><span>{lh}</span></div>
            <div className="tm-t-2">{t}</div>
            <div className="tm-t-body tm-t-muted" style={{ textAlign: 'right' }}>{b}</div>
          </div>
        ))}
      </div>
      <div className="sf-scale">
        <span><b>44</b> display</span><span><b>28</b> title</span><span><b>22</b> title 2</span><span><b>18</b> large</span><span><b>16</b> body</span><span><b>14</b> label</span><span><b>13</b> floor</span>
        <span style={{ marginLeft: 'auto' }}><b className="tm-num">₹1,24,500</b> lakh grouping</span>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- components */
function Components() {
  return (
    <div className="sf-tile" data-name="Components">
      <Cap n={4} right="targets ≥ 48 · labels wrap, never truncate">Components</Cap>
      <div className="sf-comp">
        <div className="sf-line">
          <button className="tm-btn tm-btn-primary">Book service</button>
          <button className="tm-btn tm-btn-secondary">Change slot</button>
        </div>
        <div className="tm-field">
          <div className="tm-input tm-is-focus" style={{ minHeight: 52 }}>
            {ic(Fuel, 18)}
            <span className="tm-num">32.4</span>
            <span className="tm-unit">litres</span>
          </div>
        </div>
        <div className="sf-line">
          <span className="tm-chip tm-is-on">Tue 12</span>
          <span className="tm-chip">Wed 13</span>
          <span className="tm-sos">{ic(Phone, 15, 2.4)}SOS</span>
        </div>
        <div className="sf-line" style={{ justifyContent: 'space-between' }}>
          <span className="tm-btn-ghost" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>{ic(Plus, 16, 2.4)}Log fuel</span>
          <span className="tm-t-lg"><Money n={104.62} decimals={2} /> <span className="tm-t-label tm-t-muted">/ litre</span></span>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- landing swatch (rendered at 1440, scaled .425) */
function Landing() {
  return (
    <div className="sf-tile sf-land" data-name="Landing hero swatch">
      <div className="sf-land-in">
        {/* nav */}
        <div style={{ position: 'absolute', left: 64, right: 64, top: 28, display: 'flex', alignItems: 'center', gap: 36 }}>
          <ThompsonWordmark size={26} />
          <div style={{ display: 'flex', gap: 30, marginLeft: 40, fontSize: 18, fontWeight: 500, color: 'var(--tm-ink-2)' }}>
            <span>Service</span><span>Fuel log</span><span>Roadside SOS</span><span>Languages</span>
          </div>
          <span style={{ marginLeft: 'auto', fontSize: 18, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>English / हिन्दी {ic(ChevronDown, 18)}</span>
          <span className="tm-btn tm-btn-primary" style={{ fontSize: 18, minHeight: 50 }}>Get the app</span>
        </div>
        {/* copy */}
        <div style={{ position: 'absolute', left: 64, top: 104, width: 760 }}>
          <div style={{ fontSize: 76, lineHeight: '78px', fontWeight: 650, letterSpacing: '-0.035em', fontStretch: '94%' }}>Every kilometre,<br />looked after.</div>
          <div lang="hi" style={{ fontSize: 34, lineHeight: '54px', fontWeight: 600, color: 'var(--tm-ink-2)', marginTop: 10 }}>हर किलोमीटर, आपकी भाषा में।</div>
          <div style={{ fontSize: 21, lineHeight: '32px', color: 'var(--tm-muted)', marginTop: 10, width: 620 }}>Book a service, approve every rupee before it’s spent, and know your real mileage — in six Indian languages.</div>
          <div style={{ display: 'flex', gap: 14, marginTop: 22 }}>
            <span className="tm-btn tm-btn-primary" style={{ fontSize: 20, minHeight: 60, padding: '0 26px' }}>{ic(Play, 20, 2.2)}Get it on Google Play</span>
            <span className="tm-btn tm-btn-secondary" style={{ fontSize: 20, minHeight: 60, padding: '0 26px' }}>{ic(Phone, 20, 2.2)}Request a call back</span>
          </div>
        </div>
        {/* hero object: the milestone on the road, with an approval card from the app */}
        <div style={{ position: 'absolute', right: 410, top: 110 }}>
          <Milestone w={250} cap="NH 48 · Service" value="30,000" unit="km" />
        </div>
        <div className="tm-card" style={{ position: 'absolute', right: 64, top: 250, width: 320, zIndex: 2, boxShadow: 'var(--tm-e3)', borderRadius: 22 }}>
          <span className="tm-pill tm-pill-due">{ic(Clock, 15, 2.4)}Needs your OK</span>
          <div className="tm-t-lg tm-t-strong" style={{ marginTop: 10 }}>Front brake pads</div>
          <div className="tm-t-label tm-t-muted">Part + labour + GST</div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 }}>
            <span className="tm-t-1"><Money n={2360} /></span>
            <span className="tm-btn tm-btn-primary" style={{ minHeight: 44, padding: '0 16px', fontSize: 16 }}>Approve</span>
          </div>
        </div>
      </div>
      <div className="sf-land-cap sf-cite" style={{ background: 'rgba(255,255,255,.86)', padding: '2px 8px', borderRadius: 8 }}>
        <b style={{ color: 'var(--tm-ink)' }}>5</b> Landing hero · 1440 at 42%
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- phone chrome */
function StatusBar() {
  return (
    <div className="sf-sbar">
      <span className="tm-num">9:41</span>
      <span style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
        <svg width="15" height="11" viewBox="0 0 15 11"><path d="M1 10h2V7H1zM5 10h2V5H5zM9 10h2V3H9zM13 10h2V1h-2z" fill="#17181C" /></svg>
        <svg width="22" height="11" viewBox="0 0 22 11"><rect x=".5" y=".5" width="19" height="10" rx="2.5" fill="none" stroke="#17181C" opacity=".4" /><rect x="2" y="2" width="13" height="7" rx="1.5" fill="#17181C" /><rect x="20.5" y="3.5" width="1.5" height="4" rx=".7" fill="#17181C" opacity=".4" /></svg>
      </span>
    </div>
  );
}
function AppBar({ lang, sub }: { lang: string; sub: ReactNode }) {
  return (
    <div className="tm-appbar" data-name="App bar">
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 18, lineHeight: '24px', fontWeight: 600 }}>Aira 1.2 Petrol {ic(ChevronDown, 18)}</div>
        <div className="tm-t-micro tm-t-muted">{sub}</div>
      </div>
      <span className="tm-iconbtn tm-lang" aria-label="Language">{lang}</span>
      <span className="tm-sos" data-name="SOS">{ic(Phone, 15, 2.4)}SOS</span>
    </div>
  );
}
function Nav({ on, labels }: { on: number; labels: string[] }) {
  const icons = [Home, Wrench, Fuel, Car];
  return (
    <div className="tm-nav" data-name="Bottom nav">
      {labels.map((l, i) => {
        const I = icons[i];
        return (
          <span key={l} className={`tm-nav-item${i === on ? ' tm-is-on' : ''}`}>
            {ic(I, 22, i === on ? 2.2 : 1.8)}
            {l}
          </span>
        );
      })}
    </div>
  );
}

/* ---------------------------------------------------------------- phone 1: daily home (English) */
function PhoneHome() {
  return (
    <div className="sf-phone" lang="en" data-name="Phone · Home · English">
      <StatusBar />
      <AppBar lang="अ" sub={<>MH 12 RT 4521 · updated 9:38 AM</>} />
      <div className="sf-ph-body">
        <div className="tm-card-hero" data-name="Next service card" style={{ padding: '18px 18px 18px' }}>
          <span className="tm-pill tm-pill-ok">{ic(Check, 15, 2.6)}All good today</span>
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginTop: 12 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="tm-t-1">Next service in <span className="tm-num">1,240</span> km</div>
              <div className="tm-t-body tm-t-muted" style={{ marginTop: 6 }}>or by 14 Dec, whichever comes first</div>
            </div>
            <div style={{ paddingTop: 4, paddingRight: 2 }}>
              <Milestone w={104} cap="Service" value="30,000" unit="km" />
            </div>
          </div>
          <button className="tm-btn tm-btn-primary tm-btn-block" style={{ marginTop: 20 }}>Book service</button>
          <div className="tm-t-label tm-t-muted" style={{ textAlign: 'center', marginTop: 10 }}>Estimate shown before you confirm</div>
        </div>

        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 4px 4px' }}>
            <span className="tm-t-label tm-t-strong" style={{ color: 'var(--tm-ink-2)' }}>This month</span>
            <span className="tm-btn-ghost" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: 0 }}>{ic(Plus, 16, 2.4)}Log fuel</span>
          </div>
          <div className="tm-card" style={{ padding: 0 }}>
            <div className="tm-row">
              <span className="tm-ico">{ic(Fuel, 20, 1.8)}</span>
              <div className="tm-main">
                <div className="tm-ttl"><span className="tm-num">17.8</span> km/l</div>
                <div className="tm-sub"><span className="tm-num">₹5.88</span> per km · up 0.4 on Oct</div>
              </div>
              <svg width="56" height="24" viewBox="0 0 56 24" aria-label="Mileage trend, 6 fills"><path d="M2 18 L12 16 L22 17 L32 12 L42 11 L54 7" fill="none" stroke="#17181C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><circle cx="54" cy="7" r="3" fill="#17181C" /></svg>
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
      <Nav on={0} labels={['Home', 'Service', 'Fuel', 'My car']} />
    </div>
  );
}

/* ---------------------------------------------------------------- phone 2: service status + estimate approval (Hindi) */
function PhoneStatus() {
  return (
    <div className="sf-phone" lang="hi" data-name="Phone · Service status · Hindi">
      <StatusBar />
      <AppBar lang="A" sub={<>जॉब कार्ड #4471 · अपडेट 11:05</>} />
      <div className="sf-ph-body" style={{ gap: 12 }}>
        <div style={{ padding: '0 4px' }}>
          <div className="tm-t-1">शाम 5:30 तक तैयार</div>
          <div className="tm-t-label tm-t-muted">Thompson सर्विस, बानेर · एडवाइज़र रवि कुमार</div>
        </div>

        <div className="tm-steps" style={{ padding: '2px 4px 0' }} data-name="Status stepper">
          <div className="tm-step tm-is-done"><span className="tm-dot">{ic(Check, 15, 3)}</span><span className="tm-lbl">कार मिली</span><span className="tm-at tm-num">9:12 AM</span></div>
          <div className="tm-step tm-is-done"><span className="tm-dot">{ic(Check, 15, 3)}</span><span className="tm-lbl">जाँच पूरी</span><span className="tm-at tm-num">10:40 AM</span></div>
          <div className="tm-step tm-is-now"><span className="tm-dot" style={{ fontWeight: 700, fontSize: 15 }}>!</span><span className="tm-lbl tm-t-strong">आपकी मंज़ूरी चाहिए</span><span className="tm-at">अभी</span></div>
          <div className="tm-step tm-is-next" style={{ paddingBottom: 0 }}><span className="tm-dot" /><span className="tm-lbl">काम, धुलाई, डिलीवरी</span><span className="tm-at" /></div>
        </div>

        <div className="tm-card-hero" data-name="Estimate approval" style={{ padding: 16 }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <div style={{ width: 68, height: 68, borderRadius: 14, flex: 'none', position: 'relative', overflow: 'hidden', background: 'radial-gradient(90% 90% at 30% 25%,#5a5d63,#232428)' }} aria-label="Photo of worn brake pad">
              <svg width="68" height="68" viewBox="0 0 68 68"><path d="M14 44c0-14 9-24 20-24s20 10 20 24l-6 2c-1-10-7-17-14-17s-13 7-14 17Z" fill="#8f8a80" /><path d="M18 45c1-9 7-15 16-15s15 6 16 15l-4 1c-1-6-6-11-12-11s-11 5-12 11Z" fill="#b5ae9f" /><circle cx="34" cy="26" r="2" fill="#2d2e33" /></svg>
              <span style={{ position: 'absolute', right: 4, bottom: 4, background: 'rgba(0,0,0,.6)', color: '#fff', fontSize: 13, lineHeight: '16px', padding: '0 4px', borderRadius: 4 }}>0:12</span>
            </div>
            <div style={{ minWidth: 0 }}>
              <div className="tm-t-lg tm-t-strong">आगे के ब्रेक पैड</div>
              <div className="tm-t-label tm-t-muted">घिस गए हैं · 2 mm बचे</div>
            </div>
          </div>
          <div className="tm-ledger" style={{ marginTop: 10 }}>
            <div className="tm-li"><span className="tm-t-muted">पार्ट</span><Money n={1450} /></div>
            <div className="tm-li"><span className="tm-t-muted">लेबर</span><Money n={550} /></div>
            <div className="tm-li"><span className="tm-t-muted">GST 18%</span><Money n={360} /></div>
            <div className="tm-li tm-total"><span>कुल</span><Money n={2360} /></div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.25fr', gap: 10, marginTop: 10 }}>
            <button className="tm-btn tm-btn-secondary">नहीं चाहिए</button>
            <button className="tm-btn tm-btn-primary">मंज़ूर करें</button>
          </div>
          <div className="tm-t-label tm-t-muted" style={{ textAlign: 'center', marginTop: 8 }}>नया बिल <Money n={9200} className="tm-t-strong" /> · पहले <Money n={6840} /></div>
        </div>
      </div>
      <Nav on={1} labels={['होम', 'सर्विस', 'फ़्यूल', 'मेरी कार']} />
    </div>
  );
}

/* ---------------------------------------------------------------- frame */
function StyleFrame() {
  return (
    <div className="tm sf" lang="en" data-name="Thompson style frame">
      <style>{FRAME_CSS}</style>
      <div className="sf-left">
        <div className="sf-rowA">
          <Brand />
          <Colour />
        </div>
        <Type />
        <Components />
        <Landing />
      </div>
      <div className="sf-phones">
        <div className="sf-ph-col">
          <div className="sf-cap-l"><span className="sf-n">6</span>Home · English · one thing speaks: the next milestone</div>
          <PhoneHome />
        </div>
        <div className="sf-ph-col">
          <div className="sf-cap-l"><span className="sf-n">7</span>Service status · हिन्दी · the approval speaks</div>
          <PhoneStatus />
        </div>
      </div>
    </div>
  );
}

const screens: DesignScreen[] = [{ id: 'style-frame', name: 'Thompson style frame v0.1', short: 'Style frame', C: () => <StyleFrame />, pins: [] }];

export const THOMPSON_STYLE_FRAME: FinalDesign = {
  kit: '',
  frame: { w: 1440, h: 900 },
  direction: 'A',
  by: 'noor',
  intents: [
    { op: 'differentiate', text: 'One thing speaks per screen: the milestone (next service) on home, the approval on service status; everything else quiet.' },
    { op: 'group', text: 'Paper shell → white card → tray; one raised hero per screen; yellow is brand only, status is icon + word + its own hue.' },
  ],
  screens,
  handover: {
    served: [
      'Thompson Design System v0.1: tokens, Indic line-heights, components, the milestone signature, brand mark (thompson/system.css, tokens.ts, brand.tsx).',
      'Two phone specimens at true 360 width (EN home, HI status + approval) and a 1440 landing hero swatch.',
    ],
    open: [
      'Decision 1: SOS in the app bar top-right (same place everywhere, cannot be hit by accident) vs a bottom-nav slot.',
      'Decision 2: milestone yellow as brand only — confirm the owner accepts a non-blue car brand.',
      'Hindi/Tamil strings need a native-speaker pass before round 2.',
    ],
  },
  components: [],
};
