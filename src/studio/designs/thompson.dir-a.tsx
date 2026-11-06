/**
 * Thompson Motor · Direction A — "Readings and decisions" (designer A).
 *
 * Idea: the car and the pump speak in a graphite instrument panel (a reading from the machine: km to service, the
 * pump's meter); the owner decides on white paper (a slot, an approval). Every reading is placed on the road between
 * two milestones, so the brand's one object (the milestone) is also the app's one gauge.
 *
 * Built on the Thompson Design System v0.1 (thompson/system.css). Extensions are marked x-a-* below, each with why.
 */
import type { ReactNode } from 'react';
import { ArrowLeft, Check, ChevronDown, ChevronRight, Delete, FileText, Fuel, Gauge, Home, MapPin, Pencil, Phone, Play, Plus, ScanLine, ShieldCheck, Wrench, Car } from 'lucide-react';
import type { DesignScreen, FinalDesign } from './types';
import { ensureThompsonCss } from './thompson/tokens';
import { Milestone, Money, ThompsonMark, ThompsonWordmark } from './thompson/brand';

ensureThompsonCss();

/* ==========================================================================
   EXTENSIONS (x-a-*) — direction A only, all from Thompson tokens.
   x-a-instrument  night panel for machine readings (L8: the home had no depth; one dark reading gives the screen a
                   centre of gravity, like a cluster at night). Grain + top light so it is a material, not a fill.
   x-a-btn-inverse the one filled primary when it sits on night (paper on graphite, same shape as tm-btn-primary).
   x-a-pill-ok-n   ok pill on night (icon + word kept; #9fe3bb on #1c1d21 = 11:1).
   x-a-road        the road between milestones: travelled km dashed in cap yellow (brand, <1% of screen), ahead white.
   x-a-pump        the pump meter, mirrored: Amount / Litres / Rate, so the owner types what the pump shows.
   x-a-key         in-app numeric keypad (48+ targets) so the nav and SOS never move when typing.
   x-a-day         56×80 day chip (weekday over date) for the booking's speaking row.
   x-a-photo       the inspection photo as a drawn still with a play badge.
   ========================================================================== */
const CSS = `
.tm.x-a-phone{width:360px;height:800px;background:var(--tm-shell);position:relative;overflow:hidden;display:flex;flex-direction:column}
.x-a-phone .x-a-sbar{height:28px;display:flex;align-items:center;justify-content:space-between;padding:0 20px;font-size:13px;font-weight:600;flex:none}
.x-a-phone .x-a-body{flex:1;display:flex;flex-direction:column;padding:4px 16px 0;min-height:0}
.x-a-phone .tm-nav{position:absolute;left:0;right:0;bottom:0}
.tm .x-a-grain{position:absolute;inset:0;pointer-events:none;opacity:.5;mix-blend-mode:overlay;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .35 0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E")}
.tm .x-a-instrument{position:relative;overflow:hidden;border-radius:var(--tm-r-xl);color:#fff;
  background:radial-gradient(120% 80% at 100% 0%,#34353b 0%,#1d1e22 46%,var(--tm-night) 100%);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.09),inset 0 0 0 1px rgba(255,255,255,.04),0 2px 4px rgba(23,24,28,.10),0 24px 40px -22px rgba(23,24,28,.55)}
.tm .x-a-instrument > *{position:relative}
.tm .x-a-soft{color:#c9c6be}
.tm .x-a-btn-inverse{background:#fbfaf7;color:var(--tm-ink);box-shadow:0 1px 0 rgba(255,255,255,.5) inset,0 8px 18px -10px rgba(0,0,0,.6)}
.tm .x-a-pill-ok-n{background:rgba(46,170,105,.16);color:#9fe3bb;box-shadow:inset 0 0 0 1px rgba(159,227,187,.18)}
.tm .x-a-lang-n{color:#fff;box-shadow:inset 0 0 0 1px rgba(255,255,255,.22)}
/* road */
.tm .x-a-road{position:relative;height:112px;margin:0 -20px}
.tm .x-a-road .x-a-asphalt{position:absolute;z-index:1;left:0;right:0;bottom:30px;height:30px;background:linear-gradient(#2c2e34,#232429);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.14),inset 0 -1px 0 rgba(255,255,255,.08)}
.tm .x-a-road .x-a-ahead{position:absolute;z-index:2;bottom:44px;height:2px;background:repeating-linear-gradient(90deg,rgba(255,255,255,.42) 0 12px,transparent 12px 22px)}
.tm .x-a-road .x-a-done{position:absolute;z-index:2;bottom:44px;height:2px;background:repeating-linear-gradient(90deg,var(--tm-cap) 0 12px,transparent 12px 22px)}
.tm .x-a-road .x-a-beam{position:absolute;z-index:2;bottom:31px;height:28px;background:linear-gradient(90deg,rgba(255,221,120,.30),rgba(255,221,120,0));clip-path:polygon(0 38%,100% 0,100% 100%,0 62%)}
.tm .x-a-road .x-a-lbl{position:absolute;bottom:4px;font-size:13px;line-height:18px;color:#c9c6be;white-space:nowrap}
.tm .x-a-stone-s{position:absolute;width:16px;height:22px;border-radius:8px 8px 2px 2px;background:linear-gradient(100deg,#8d8a83,#5f5d58);overflow:hidden}
.tm .x-a-stone-s::before{content:'';position:absolute;left:0;right:0;top:0;height:42%;background:#6f6c66}
/* pump meter */
.tm .x-a-pump{padding:16px 18px 18px}
.tm .x-a-seg{display:inline-flex;padding:3px;border-radius:12px;background:rgba(255,255,255,.08);box-shadow:inset 0 0 0 1px rgba(255,255,255,.08)}
.tm .x-a-seg span{min-width:64px;min-height:40px;padding:0 12px;display:grid;place-items:center;border-radius:9px;font-size:15px;font-weight:600;color:#c9c6be}
.tm .x-a-seg span.on{background:#fbfaf7;color:var(--tm-ink)}
.tm .x-a-big{font-size:56px;line-height:60px;font-weight:600;letter-spacing:-.03em;font-variant-numeric:tabular-nums;display:flex;align-items:baseline;gap:4px}
.tm .x-a-caret{display:inline-block;width:3px;height:48px;border-radius:2px;background:var(--tm-cap);margin-left:4px;align-self:center;animation:xa-blink 1.1s steps(1) infinite}
@keyframes xa-blink{50%{opacity:0}}
.tm .x-a-read{display:grid;grid-template-columns:1fr 1fr;border-top:1px solid rgba(255,255,255,.10);margin-top:12px;padding-top:12px}
.tm .x-a-read > div + div{border-left:1px solid rgba(255,255,255,.10);padding-left:16px}
/* keypad */
.tm .x-a-keys{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.tm .x-a-key{height:48px;border-radius:12px;background:var(--tm-sheet);box-shadow:var(--tm-e1);display:grid;place-items:center;font-size:22px;font-weight:500;font-variant-numeric:tabular-nums}
.tm .x-a-key.fn{background:transparent;box-shadow:none;color:var(--tm-ink-2)}
/* day chips */
.tm .x-a-days{display:flex;gap:8px;margin:0 -20px;padding:0 20px;overflow:hidden}
.tm .x-a-day{flex:none;width:58px;min-height:80px;border-radius:16px;background:var(--tm-sheet);box-shadow:inset 0 0 0 1px var(--tm-line);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}
.tm .x-a-day .d{font-size:26px;line-height:30px;font-weight:600;font-variant-numeric:tabular-nums}
.tm .x-a-day .w{font-size:14px;line-height:22px;color:var(--tm-muted);font-weight:500}
.tm .x-a-day.on{background:var(--tm-ink);color:#fff;box-shadow:0 10px 18px -10px rgba(23,24,28,.6)}
.tm .x-a-day.on .w{color:#d8d5cd}
.tm .x-a-day.off{background:transparent;box-shadow:inset 0 0 0 1px var(--tm-hair)}
.tm .x-a-day.off .d,.tm .x-a-day.off .w{color:var(--tm-faint)}
/* pickup/centre lines (Ather pattern) */
.tm .x-a-line{display:grid;grid-template-columns:16px 1fr auto;column-gap:12px;align-items:start;padding:12px 0}
.tm .x-a-line + .x-a-line{border-top:1px solid var(--tm-hair)}
.tm .x-a-line .dot{width:10px;height:10px;border-radius:50%;margin:7px 3px 0;box-shadow:inset 0 0 0 2px var(--tm-ink-2)}
.tm .x-a-link{font-size:15px;line-height:24px;font-weight:600;text-decoration:underline;text-decoration-color:var(--tm-cap);text-decoration-thickness:2px;text-underline-offset:5px;min-height:48px;display:inline-flex;align-items:center;margin:-12px 0}
/* photo */
.tm .x-a-photo{position:relative;height:118px;border-radius:16px;overflow:hidden;background:radial-gradient(90% 120% at 30% 20%,#55585e,#1f2024 70%)}
.tm .x-a-photo .badge{position:absolute;left:10px;bottom:10px;display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 10px 0 8px;border-radius:999px;background:rgba(0,0,0,.55);color:#fff;font-size:13px;font-weight:600;backdrop-filter:blur(6px)}
/* landing */
.tm.x-a-land{width:1440px;background:var(--tm-shell);position:relative;overflow:hidden}
.x-a-land .x-a-hero{position:relative;height:900px;color:#fff;overflow:hidden;
  background:radial-gradient(60% 70% at 72% 62%,#3a3527 0%,rgba(29,30,34,0) 60%),radial-gradient(120% 90% at 100% 0%,#2e2f35 0%,#1b1c20 45%,#111215 100%)}
.x-a-land .x-a-roadp{position:absolute;left:50%;bottom:-40px;width:1700px;height:900px;margin-left:-560px;transform-origin:50% 100%;transform:perspective(700px) rotateX(74deg);
  background:linear-gradient(90deg,transparent 0 30%,#26272c 30% 70%,transparent 70%)}
.x-a-land .x-a-roadp::before{content:'';position:absolute;left:calc(50% - 4px);top:0;bottom:0;width:8px;background:repeating-linear-gradient(rgba(245,184,0,.9) 0 70px,transparent 70px 130px)}
.x-a-land .x-a-roadp::after{content:'';position:absolute;inset:0 30%;box-shadow:inset 6px 0 0 rgba(255,255,255,.35),inset -6px 0 0 rgba(255,255,255,.35)}
.x-a-land .x-a-fade{position:absolute;left:0;right:0;top:0;height:560px;background:linear-gradient(#141518 0%,#141518 30%,rgba(20,21,24,0) 100%)}
.x-a-land .x-a-sec{padding:0 96px}
.x-a-land .x-a-eyebrow{font-size:15px;line-height:20px;font-weight:600;color:var(--tm-muted);display:flex;align-items:center;gap:10px}
.x-a-land .x-a-eyebrow i{width:18px;height:5px;border-radius:9px 9px 2px 2px;background:var(--tm-cap);display:block}
.x-a-land .x-a-bezel{border-radius:36px;padding:8px;background:#0f1012;box-shadow:0 40px 70px -36px rgba(23,24,28,.55),0 0 0 1px rgba(23,24,28,.2)}
.x-a-land .x-a-screen{border-radius:28px;overflow:hidden;position:relative}
.x-a-land .x-a-ring{position:absolute;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(255,120,100,.22)}
`;

const ic = (C: typeof Check, s = 18, w = 2) => <C size={s} strokeWidth={w} />;

/* ---------------------------------------------------------------- shared chrome (L1: identical on every screen) */
type Lang = 'en' | 'hi' | 'ta' | 'te';
const NAV: Record<Lang, string[]> = {
  en: ['Home', 'Service', 'Fuel', 'My car'],
  hi: ['होम', 'सर्विस', 'फ़्यूल', 'मेरी कार'],
  ta: ['முகப்பு', 'சர்வீஸ்', 'எரிபொருள்', 'என் கார்'],
  te: ['హోమ్', 'సర్వీస్', 'ఫ్యూయల్', 'నా కార్'],
};
const LANG_BTN: Record<Lang, string> = { en: 'En', hi: 'हि', ta: 'த', te: 'తె' };

function StatusBar({ night }: { night?: boolean }) {
  const f = night ? '#fff' : '#17181C';
  return (
    <div className="x-a-sbar" style={{ color: f }}>
      <span className="tm-num">9:41</span>
      <span style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
        <svg width="15" height="11" viewBox="0 0 15 11"><path d="M1 10h2V7H1zM5 10h2V5H5zM9 10h2V3H9zM13 10h2V1h-2z" fill={f} /></svg>
        <svg width="22" height="11" viewBox="0 0 22 11"><rect x=".5" y=".5" width="19" height="10" rx="2.5" fill="none" stroke={f} opacity=".4" /><rect x="2" y="2" width="13" height="7" rx="1.5" fill={f} /><rect x="20.5" y="3.5" width="1.5" height="4" rx=".7" fill={f} opacity=".4" /></svg>
      </span>
    </div>
  );
}
function AppBar({ lang, sub, left, night }: { lang: Lang; sub?: ReactNode; left?: ReactNode; night?: boolean }) {
  return (
    <div className="tm-appbar" data-name="App bar" style={{ flex: 'none' }}>
      <div style={{ flex: 1, minWidth: 0 }} data-name="Car switcher">
        {left ?? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 18, lineHeight: '24px', fontWeight: 600 }}>Aira 1.2 Petrol {ic(ChevronDown, 18)}</div>
            <div className="tm-t-micro tm-t-muted">{sub}</div>
          </>
        )}
      </div>
      <span role="button" className={`tm-iconbtn tm-lang${night ? ' x-a-lang-n' : ''}`} lang={lang} aria-label="Language" data-name="Button · Language" style={{ lineHeight: 1 }}>{LANG_BTN[lang]}</span>
      <span role="button" className="tm-sos" data-name="Button · SOS">{ic(Phone, 15, 2.4)}SOS</span>
    </div>
  );
}
function Nav({ on, lang }: { on: number; lang: Lang }) {
  const icons = [Home, Wrench, Fuel, Car];
  const names = ['Home', 'Service', 'Fuel', 'My car'];
  return (
    <div className="tm-nav" data-name="Bottom nav">
      {NAV[lang].map((l, i) => {
        const I = icons[i];
        return (
          <span key={l} role="button" lang={lang} data-name={`Tab · ${names[i]}`} className={`tm-nav-item${i === on ? ' tm-is-on' : ''}`}>
            {ic(I, 22, i === on ? 2.2 : 1.8)}
            {l}
          </span>
        );
      })}
    </div>
  );
}
function Phone360({ lang, children, name, night }: { lang: Lang; children: ReactNode; name: string; night?: boolean }) {
  return (
    <div className="tm x-a-phone" lang={lang} data-name={name} style={night ? { background: 'var(--tm-night)' } : undefined}>
      <style>{CSS}</style>
      {children}
    </div>
  );
}

/* ---------------------------------------------------------------- 1 · daily home (EN; TE variant for the landing) */
const HOME_T = {
  en: { sub: 'MH 12 RT 4521 · updated 9:38 AM', ok: 'All good today', to: 'to your next service', by: 'or by 14 Dec', last: 'Last · 20,000', you: 'You · 28,760', book: 'Book service', note: 'You see the price before you confirm', month: 'This month', log: 'Log fuel', kml: 'km/l', perkm: '₹5.88 per km · ▲ 0.4 on Oct', petrol: 'Petrol today', pump: 'HP, Baner Road · 1.2 km', docs: 'PUC, insurance, RC', valid: 'All valid · PUC till 18 Mar' },
  te: { sub: 'MH 12 RT 4521 · 9:38 AM అప్‌డేట్', ok: 'ఈరోజు అంతా బాగుంది', to: 'తదుపరి సర్వీస్‌కు', by: 'లేదా 14 Dec లోపు', last: 'గత · 20,000', you: 'మీరు · 28,760', book: 'సర్వీస్ బుక్ చేయండి', note: 'కన్ఫర్మ్ చేసే ముందే ధర చూస్తారు', month: 'ఈ నెల', log: 'ఫ్యూయల్ నమోదు', kml: 'km/l', perkm: '₹5.88 / km · ▲ 0.4', petrol: 'ఈరోజు పెట్రోల్', pump: 'HP, బానేర్ రోడ్ · 1.2 km', docs: 'PUC, ఇన్సూరెన్స్, RC', valid: 'అన్నీ చెల్లుబాటులో ఉన్నాయి' },
};

function Road({ last, you }: { last: string; you: string }) {
  // span: stone at x=22 → milestone foot at x=262 (in a 328 wide road box); car at 87.6 %
  const x0 = 34, x1 = 282, car = x0 + (x1 - x0) * 0.82;
  return (
    <div className="x-a-road" data-name="Road · last service to next">
      <div className="x-a-asphalt" />
      <div className="x-a-done" style={{ left: x0, width: car - x0 - 18 }} />
      <div className="x-a-ahead" style={{ left: car + 16, right: 0 }} />
      <div className="x-a-beam" style={{ left: car + 12, width: x1 - car - 4 }} />
      <span className="x-a-stone-s" style={{ left: x0 - 8, bottom: 58 }} />
      {/* car, top view, heading right */}
      <svg style={{ position: 'absolute', left: car - 20, bottom: 36, zIndex: 3 }} width="32" height="18" viewBox="0 0 32 18" aria-label="Your car">
        <rect x="1" y="2" width="30" height="14" rx="6" fill="#fbfaf7" />
        <rect x="9" y="4" width="11" height="10" rx="3" fill="#2a2b30" />
        <rect x="27" y="4" width="3" height="3" rx="1" fill="#ffd34d" /><rect x="27" y="11" width="3" height="3" rx="1" fill="#ffd34d" />
      </svg>
      <div style={{ position: 'absolute', left: x1 - 32, bottom: 56, zIndex: 0 }}>
        <Milestone w={64} cap="Service" value="30,000" unit="km" />
      </div>
      <span className="x-a-lbl tm-num" style={{ left: x0 - 10 }}>{last}</span>
      <span className="x-a-lbl tm-num" style={{ left: car - 44, color: '#fff', fontWeight: 600 }}>{you}</span>
    </div>
  );
}

function HomeScreen({ lang = 'en' as 'en' | 'te' }) {
  const t = HOME_T[lang];
  return (
    <Phone360 lang={lang} name={`Home · ${lang === 'en' ? 'English' : 'Telugu'}`}>
      <StatusBar />
      <AppBar lang={lang} sub={t.sub} />
      <div className="x-a-body" style={{ gap: 20 }}>
        <div className="x-a-instrument" data-pin={1} data-name="Next service reading" style={{ padding: '18px 20px 20px' }}>
          <span className="x-a-grain" />
          <span className="tm-pill x-a-pill-ok-n">{ic(Check, 15, 2.6)}{t.ok}</span>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 14 }}>
            <span className="tm-t-display tm-num">1,240</span>
            <span className="tm-t-lg" style={{ fontWeight: 600 }}>km</span>
          </div>
          <div className="tm-t-body x-a-soft" style={{ maxWidth: 200 }}>{t.to}<br />{t.by}</div>
          <Road last={t.last} you={t.you} />
          <button className="tm-btn x-a-btn-inverse tm-btn-block" data-name="Button · Book service" style={{ marginTop: 6 }}>{t.book}</button>
          <div className="tm-t-micro x-a-soft" style={{ textAlign: 'center', marginTop: 10 }}>{t.note}</div>
        </div>

        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 4px 6px' }}>
            <span className="tm-t-label tm-t-strong" style={{ color: 'var(--tm-ink-2)' }}>{t.month}</span>
            <span className="tm-btn-ghost" data-name="Link · Log fuel" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: 0, minHeight: 40 }}>{ic(Plus, 16, 2.4)}{t.log}</span>
          </div>
          <div className="tm-card" style={{ padding: 0 }} data-name="This month">
            <div className="tm-row">
              <span className="tm-ico">{ic(Gauge, 20, 1.8)}</span>
              <div className="tm-main">
                <div className="tm-ttl"><span className="tm-num">17.8</span> {t.kml}</div>
                <div className="tm-sub tm-num">{t.perkm}</div>
              </div>
              <svg width="56" height="26" viewBox="0 0 56 26" aria-label="Mileage, last 8 fills"><path d="M2 19 L9 17 L16 18 L23 15 L30 16 L37 12 L45 11 L53 7" fill="none" stroke="#17181C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><circle cx="53" cy="7" r="3" fill="#17181C" /></svg>
            </div>
            <div className="tm-row">
              <span className="tm-ico">{ic(MapPin, 20, 1.8)}</span>
              <div className="tm-main">
                <div className="tm-ttl">{t.petrol}</div>
                <div className="tm-sub">{t.pump}</div>
              </div>
              <div className="tm-end tm-t-lg"><Money n={104.62} decimals={2} /></div>
            </div>
            <div className="tm-row">
              <span className="tm-ico">{ic(FileText, 20, 1.8)}</span>
              <div className="tm-main">
                <div className="tm-ttl">{t.docs}</div>
                <div className="tm-sub">{t.valid}</div>
              </div>
              {ic(ChevronRight, 20, 1.8)}
            </div>
          </div>
        </div>
      </div>
      <Nav on={0} lang={lang} />
    </Phone360>
  );
}

/* ---------------------------------------------------------------- 2 · book a service (Hindi), step 1 of 3 */
function BookScreen() {
  const days: [string, string, string?][] = [['शनि', '7'], ['रवि', '8', 'off'], ['सोम', '9'], ['मंगल', '10', 'on'], ['बुध', '11'], ['गुरु', '12']];
  const times: [string, string?][] = [['9:00'], ['10:00', 'on'], ['11:30'], ['2:30']];
  return (
    <Phone360 lang="hi" name="Book a service · Hindi">
      <StatusBar />
      <AppBar lang="hi" sub="MH 12 RT 4521 · अपडेट 9:38 AM" />
      <div className="x-a-body" style={{ gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, margin: '0 -8px' }}>
          <span role="button" className="tm-iconbtn" data-name="Button · Back" aria-label="वापस">{ic(ArrowLeft, 22, 2)}</span>
          <span className="tm-t-2" style={{ flex: 1 }}>सर्विस बुक करें</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 8, paddingRight: 8 }}>
            <span className="tm-t-label tm-t-muted tm-num">1 / 3</span>
            <span style={{ display: 'flex', gap: 3 }}>{[1, 0, 0].map((on, i) => <i key={i} style={{ width: 14, height: 4, borderRadius: 4, background: on ? 'var(--tm-ink)' : 'var(--tm-line)' }} />)}</span>
          </span>
        </div>

        <div className="tm-card-hero" data-pin={1} data-name="Pick a slot" style={{ padding: '16px 20px 20px', overflow: 'hidden' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <span className="tm-t-lg tm-t-strong">दिन चुनें</span>
            <span className="tm-t-label tm-t-muted">नवंबर</span>
          </div>
          <div className="x-a-days" style={{ marginTop: 10 }}>
            {days.map(([w, d, s]) => (
              <span key={d} role="button" className={`x-a-day${s ? ` ${s}` : ''}`} data-name={`Day · ${d}`}>
                <span className="w">{w}</span><span className="d">{d}</span>
              </span>
            ))}
          </div>
          <div className="tm-t-lg tm-t-strong" style={{ marginTop: 18 }}>समय</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
            {times.map(([t, s]) => <span key={t} className={`tm-chip tm-num${s ? ' tm-is-on' : ''}`} style={{ padding: '8px 14px' }}>{t}</span>)}
          </div>
          <div className="tm-t-label tm-t-muted" style={{ marginTop: 10 }}>सुबह की स्लॉट में कार उसी दिन शाम तक वापस</div>
        </div>

        <div className="tm-card" style={{ padding: '4px 20px' }} data-name="Pickup and centre">
          <div className="x-a-line">
            <span className="dot" />
            <div><div className="tm-t-body tm-t-strong">पिकअप और ड्रॉप: घर</div><div className="tm-t-label tm-t-muted">बानेर रोड, पुणे · मुफ़्त</div></div>
            <span className="x-a-link">बदलें</span>
          </div>
          <div className="x-a-line">
            <span className="dot" />
            <div><div className="tm-t-body tm-t-strong">सेंटर: Thompson बानेर</div><div className="tm-t-label tm-t-muted">पीरियॉडिक सर्विस · 30,000 km ▸</div></div>
            <span className="x-a-link">बदलें</span>
          </div>
        </div>

        <div style={{ marginTop: 'auto', paddingBottom: 88 }}>
          <button className="tm-btn tm-btn-primary tm-btn-block" data-name="Button · Continue">आगे बढ़ें</button>
          <div className="tm-t-label tm-t-muted" style={{ textAlign: 'center', marginTop: 8 }}>अगले चरण में पूरा अनुमान, पुष्टि से पहले</div>
        </div>
      </div>
      <Nav on={1} lang="hi" />
    </Phone360>
  );
}

/* ---------------------------------------------------------------- 3 · live status + estimate approval (Tamil) */
function BrakePhoto() {
  return (
    <div className="x-a-photo" aria-label="முன் பிரேக் பேட் புகைப்படம்">
      <svg width="100%" height="118" viewBox="0 0 288 118" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="xa-disc" cx="45%" cy="40%" r="60%"><stop offset="0" stopColor="#c9c5bc" /><stop offset=".6" stopColor="#8d8980" /><stop offset="1" stopColor="#4b4a47" /></radialGradient>
          <linearGradient id="xa-cal" x1="0" x2="1"><stop offset="0" stopColor="#3b3d43" /><stop offset="1" stopColor="#202125" /></linearGradient>
        </defs>
        <circle cx="120" cy="98" r="92" fill="url(#xa-disc)" />
        {Array.from({ length: 14 }).map((_, i) => { const a = (i / 14) * Math.PI * 2; return <circle key={i} cx={120 + Math.cos(a) * 64} cy={98 + Math.sin(a) * 64} r="3.2" fill="#3e3d3a" opacity=".8" />; })}
        <circle cx="120" cy="98" r="36" fill="#5b5953" /><circle cx="120" cy="98" r="30" fill="#77746c" />
        <path d="M168 10 h86 a12 12 0 0 1 12 12 v60 a12 12 0 0 1 -12 12 h-60 Z" fill="url(#xa-cal)" />
        <rect x="186" y="34" width="58" height="9" rx="2" fill="#a9a395" /><rect x="186" y="43" width="58" height="3" rx="1" fill="#6c665a" />
        <path d="M176 24 v14 M172 24 h8 M172 38 h8" stroke="#ffd34d" strokeWidth="1.6" />
        <text x="138" y="35" fill="#fff" fontSize="12" fontWeight="700" fontFamily="Anek Latin">2 mm</text>
      </svg>
      <span className="badge">{ic(Play, 13, 2.6)}0:12</span>
    </div>
  );
}

function StatusScreen() {
  return (
    <Phone360 lang="ta" name="Service status · Tamil">
      <StatusBar />
      <AppBar lang="ta" sub="ஜாப் கார்டு #4471 · 11:05 அப்டேட்" />
      <div className="x-a-body" style={{ gap: 12 }}>
        <div style={{ padding: '0 4px' }}>
          <div className="tm-t-2">மாலை 5:30க்குள் தயார்</div>
          <div className="tm-t-label tm-t-muted">ஆலோசகர் ரவி குமார் · <span style={{ color: 'var(--tm-ink)', fontWeight: 600, textDecoration: 'underline', textDecorationColor: 'var(--tm-cap)', textDecorationThickness: 2, textUnderlineOffset: 4 }}>அழைக்க</span></div>
        </div>
        <div className="tm-steps" style={{ padding: '0 4px' }} data-name="Status stepper">
          <div className="tm-step tm-is-done" style={{ paddingBottom: 6 }}><span className="tm-dot">{ic(Check, 15, 3)}</span><span className="tm-lbl">சோதனை முடிந்தது</span><span className="tm-at tm-num">10:40</span></div>
          <div className="tm-step tm-is-now" style={{ paddingBottom: 6 }}><span className="tm-dot" style={{ fontWeight: 700, fontSize: 15 }}>!</span><span className="tm-lbl tm-t-strong">உங்கள் ஒப்புதல் தேவை</span><span className="tm-at">இப்போது</span></div>
          <div className="tm-step tm-is-next" style={{ paddingBottom: 0 }}><span className="tm-dot" /><span className="tm-lbl">வேலை, கழுவுதல், டெலிவரி</span><span className="tm-at" /></div>
        </div>

        <div className="tm-card-hero" data-pin={1} data-name="Estimate approval" style={{ padding: 14 }}>
          <BrakePhoto />
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8, marginTop: 10, padding: '0 4px' }}>
            <span className="tm-t-lg tm-t-strong">முன் பிரேக் பேடுகள்</span>
            <span className="tm-t-label tm-t-muted tm-num" style={{ whiteSpace: 'nowrap' }}>1 / 3</span>
          </div>
          <div className="tm-ledger" style={{ padding: '2px 4px 0' }}>
            <div className="tm-li"><span className="tm-t-muted">பாகம்</span><Money n={1450} /></div>
            <div className="tm-li"><span className="tm-t-muted">வேலைக் கூலி</span><Money n={550} /></div>
            <div className="tm-li"><span className="tm-t-muted">GST 18%</span><Money n={360} /></div>
            <div className="tm-li tm-total"><span>மொத்தம்</span><Money n={2360} /></div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.3fr', gap: 10, marginTop: 8 }}>
            <button className="tm-btn tm-btn-secondary" data-name="Button · Not needed" style={{ fontStretch: 'var(--tm-stretch-long)' }}>வேண்டாம்</button>
            <button className="tm-btn tm-btn-primary" data-name="Button · Approve" style={{ fontStretch: 'var(--tm-stretch-long)' }}>ஒப்புக்கொள்</button>
          </div>
          <div className="tm-t-label tm-t-muted" style={{ textAlign: 'center', marginTop: 8 }}>புதிய பில் <Money n={9200} className="tm-t-strong" /> · முன்பு <Money n={6840} /></div>
        </div>
      </div>
      <Nav on={1} lang="ta" />
    </Phone360>
  );
}

/* ---------------------------------------------------------------- 4 · fuel log (EN): type what the pump shows */
function FuelScreen() {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'del'];
  return (
    <Phone360 lang="en" name="Fuel log · English">
      <StatusBar />
      <AppBar lang="en" sub="MH 12 RT 4521 · updated 9:38 AM" />
      <div className="x-a-body" style={{ gap: 10 }}>
        <div style={{ padding: '0 4px', display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
          <span className="tm-t-2">How much fuel?</span>
          <span className="tm-t-label tm-t-muted tm-num">Last 17.8 km/l</span>
        </div>
        <div className="x-a-instrument x-a-pump" data-pin={1} data-name="Pump meter">
          <span className="x-a-grain" />
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span className="tm-t-label x-a-soft">Amount on the pump</span>
            <span className="x-a-seg" data-name="Toggle · Rupees or litres"><span className="on">₹</span><span>Litres</span></span>
          </div>
          <div className="x-a-big" style={{ marginTop: 6 }}>
            <span style={{ fontSize: 34, fontWeight: 500, color: '#c9c6be' }}>₹</span>2,000<span className="x-a-caret" />
            <span role="button" aria-label="Scan receipt" style={{ marginLeft: 'auto', width: 48, height: 48, display: 'grid', placeItems: 'center', color: '#c9c6be', alignSelf: 'center' }}>{ic(ScanLine, 22, 1.8)}</span>
          </div>
          <div className="x-a-read">
            <div><div className="tm-t-micro x-a-soft">Litres</div><div className="tm-t-lg tm-num" style={{ fontWeight: 600 }}>19.12 L</div></div>
            <div><div className="tm-t-micro x-a-soft">Rate today</div><div className="tm-t-lg"><Money n={104.62} decimals={2} /></div></div>
          </div>
        </div>
        <div className="tm-card" style={{ padding: '0 8px 0 14px', display: 'flex', alignItems: 'center', gap: 10, minHeight: 52 }} data-name="Prefilled">
          {ic(MapPin, 18, 1.8)}<span className="tm-t-label" style={{ flex: 1, color: 'var(--tm-ink-2)' }}>HP, Baner Road · <span className="tm-num">28,760 km</span></span>
          <span className="x-a-link" style={{ margin: 0, padding: '0 8px' }}>Edit</span>
        </div>
        <button className="tm-btn tm-btn-primary tm-btn-block" data-name="Button · Save">Save fill</button>
        <div className="x-a-keys" data-name="Keypad">
          {keys.map((k) => <span key={k} className={`x-a-key${k === 'del' || k === '.' ? ' fn' : ''}`}>{k === 'del' ? ic(Delete, 22, 1.8) : k}</span>)}
        </div>
      </div>
      <Nav on={2} lang="en" />
    </Phone360>
  );
}

/* ---------------------------------------------------------------- 5 · language & onboarding */
function LanguageScreen() {
  const langs: [string, string, string, boolean?][] = [
    ['hi', 'हिन्दी', 'Hindi · phone language', true], ['en', 'English', 'English'], ['ta', 'தமிழ்', 'Tamil'], ['te', 'తెలుగు', 'Telugu'], ['mr', 'मराठी', 'Marathi'], ['bn', 'বাংলা', 'Bengali'],
  ];
  return (
    <Phone360 lang="hi" name="Language · onboarding" night>
      <div style={{ color: '#fff', position: 'relative' }}>
        <StatusBar night />
        <AppBar lang="hi" night left={<ThompsonWordmark size={21} color="#fff" sub="#c9c6be" />} />
        <div style={{ position: 'relative', height: 176, overflow: 'hidden' }} data-name="Brand moment">
          <div style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, background: 'radial-gradient(46% 70% at 74% 92%,rgba(255,211,77,.22),rgba(255,211,77,0))' }} />
          <div style={{ position: 'absolute', left: 226, bottom: 48 }}><Milestone w={76} cap="NH 48" value="0" unit="km" /></div>
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 22, height: 26, background: 'linear-gradient(#2c2e34,#232429)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,.14)' }} />
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 34, height: 2, background: 'repeating-linear-gradient(90deg,rgba(255,255,255,.38) 0 12px,transparent 12px 22px)' }} />
          <div className="tm-t-label x-a-soft" style={{ position: 'absolute', left: 20, bottom: 66 }}>भाषा · Language · மொழி</div>
        </div>
      </div>
      <div style={{ flex: 1, background: 'var(--tm-shell)', borderRadius: '28px 28px 0 0', marginTop: -14, padding: '14px 16px 16px', display: 'flex', flexDirection: 'column', position: 'relative', boxShadow: '0 -18px 30px -18px rgba(0,0,0,.5)' }}>
        <div className="tm-card" style={{ padding: 0, overflow: 'hidden' }} data-pin={1} data-name="Language list">
          {langs.map(([l, n, e, on]) => (
            <div key={l} lang={l} role="radio" aria-checked={!!on} data-name={`Language · ${e.split(' ')[0]}`} style={{ display: 'flex', alignItems: 'center', gap: 12, minHeight: 64, padding: '0 16px', borderTop: l === 'hi' ? undefined : '1px solid var(--tm-hair)', background: on ? 'var(--tm-tray)' : undefined }}>
              <div style={{ flex: 1 }}>
                <div className="tm-t-2" style={{ fontWeight: on ? 650 : 550 }}>{n}</div>
                {l !== 'en' ? <div className="tm-t-micro tm-t-muted" lang="en" style={{ lineHeight: '16px', marginTop: -2, marginBottom: 6 }}>{e}</div> : null}
              </div>
              <span style={{ width: 24, height: 24, borderRadius: '50%', boxShadow: on ? 'inset 0 0 0 7px var(--tm-ink)' : 'inset 0 0 0 2px var(--tm-faint)', flex: 'none' }} />
            </div>
          ))}
        </div>
        <div style={{ marginTop: 'auto' }}>
          <button className="tm-btn tm-btn-primary tm-btn-block" data-name="Button · Continue">आगे बढ़ें</button>
          <div className="tm-t-label tm-t-muted" style={{ textAlign: 'center', marginTop: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>{ic(ShieldCheck, 15, 2)}SOS साइन-इन से पहले भी काम करता है</div>
        </div>
      </div>
    </Phone360>
  );
}

/* ---------------------------------------------------------------- landing (1440) */
function PlayBadge() {
  return (
    <svg width="22" height="24" viewBox="0 0 22 24" aria-hidden><path d="M2 1.5 13.5 12 2 22.5c-.6-.3-1-1-1-1.7V3.2c0-.7.4-1.4 1-1.7Z" fill="#1E7A4C" /><path d="M13.5 12 17 8.6l3.6 2c1 .6 1 2.2 0 2.8l-3.6 2Z" fill="#F5B800" /><path d="M2 1.5c.5-.3 1.2-.3 1.8 0L17 8.6 13.5 12Z" fill="#3a7bd5" /><path d="M2 22.5 13.5 12l3.5 3.4-13.2 7.1c-.6.3-1.3.3-1.8 0Z" fill="#C42B1C" /></svg>
  );
}
function MiniPhone({ C, scale = 0.74 }: { C: () => ReactNode; scale?: number }) {
  return (
    <div className="x-a-bezel" style={{ width: 360 * scale + 16 }}>
      <div className="x-a-screen" style={{ width: 360 * scale, height: 800 * scale }}>
        <div style={{ width: 360, height: 800, transform: `scale(${scale})`, transformOrigin: '0 0' }}><C /></div>
      </div>
    </div>
  );
}

/** The road at night, drawn in perspective: vanishing point (980, 520), edges to x 520 / 1440 at the bottom. */
function HeroRoad() {
  const V = { x: 980, y: 520 };
  const dashes = [] as ReactNode[];
  for (let i = 0; i < 9; i++) {
    const t0 = Math.pow((i + 0.15) / 9, 1.9), t1 = Math.pow((i + 0.6) / 9, 1.9);
    const y0 = V.y + 380 * t0, y1 = V.y + 380 * t1, w0 = 1 + 9 * t0, w1 = 1 + 9 * t1;
    dashes.push(<path key={i} d={`M${V.x - w0 / 2} ${y0}H${V.x + w0 / 2}L${V.x + w1 / 2} ${y1}H${V.x - w1 / 2}Z`} fill="rgba(255,255,255,.55)" />);
  }
  return (
    <svg width="1440" height="900" viewBox="0 0 1440 900" style={{ position: 'absolute', inset: 0 }} aria-hidden>
      <defs>
        <radialGradient id="xa-dusk" cx="980" cy="520" r="520" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#4a3f22" stopOpacity=".75" /><stop offset=".5" stopColor="#2a2620" stopOpacity=".35" /><stop offset="1" stopColor="#141518" stopOpacity="0" /></radialGradient>
        <linearGradient id="xa-asph" x1="0" y1="520" x2="0" y2="900" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#2b2c31" /><stop offset="1" stopColor="#1e1f23" /></linearGradient>
        <radialGradient id="xa-lamp" cx="1268" cy="600" r="260" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ffd34d" stopOpacity=".26" /><stop offset="1" stopColor="#ffd34d" stopOpacity="0" /></radialGradient>
      </defs>
      <rect x="0" y="0" width="1440" height="900" fill="url(#xa-dusk)" />
      <rect x="720" y="519" width="720" height="1" fill="rgba(255,255,255,.08)" />
      <path d={`M${V.x - 6} ${V.y}H${V.x + 6}L1440 900H520Z`} fill="url(#xa-asph)" />
      <path d={`M${V.x - 6} ${V.y}L520 900M${V.x + 6} ${V.y}L1440 900`} stroke="rgba(255,255,255,.32)" strokeWidth="2" />
      {dashes}
      <rect x="0" y="0" width="1440" height="900" fill="url(#xa-lamp)" />
    </svg>
  );
}

function Landing() {
  const jobs: [string, string, string, () => ReactNode][] = [
    ['01 · తెలుగు', 'Know your car is fine', 'One reading a day: kilometres to the next service, today’s petrol price, papers valid.', () => <HomeScreen lang="te" />],
    ['02 · हिन्दी', 'Book in three steps', 'Pick a day, pickup from home, and see the full estimate before you say yes.', () => <BookScreen />],
    ['03 · தமிழ்', 'Approve every rupee', 'Extra work comes with a photo, part, labour and GST. Nothing is added without your OK.', () => <StatusScreen />],
    ['04 · English', 'Know your real mileage', 'Type what the pump shows. km/l and ₹ per km, worked out for you.', () => <FuelScreen />],
  ];
  return (
    <div className="tm x-a-land" lang="en" data-name="Landing · Thompson owner app" style={{ height: 3420 }}>
      <style>{CSS}</style>
      {/* hero */}
      <section className="x-a-hero" data-name="Hero">
        <HeroRoad />
        <span className="x-a-grain" />
        <nav style={{ position: 'absolute', left: 96, right: 96, top: 28, display: 'flex', alignItems: 'center', gap: 40, zIndex: 3 }} data-name="Nav">
          <ThompsonWordmark size={24} color="#fff" sub="#c9c6be" />
          <div style={{ display: 'flex', gap: 32, marginLeft: 24, fontSize: 17, fontWeight: 500, color: '#d8d5cd' }}>
            <span>Service</span><span>Track &amp; approve</span><span>Fuel log</span><span>Roadside SOS</span>
          </div>
          <span style={{ marginLeft: 'auto', fontSize: 17, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6, color: '#fff' }} data-name="Language switch">English · <span lang="hi">हिन्दी</span> · <span lang="ta">தமிழ்</span> {ic(ChevronDown, 18)}</span>
        </nav>
        <div style={{ position: 'absolute', left: 96, top: 196, width: 640, zIndex: 2 }}>
          <div className="x-a-eyebrow" style={{ color: '#c9c6be' }}><i />The Thompson owner app</div>
          <h1 style={{ fontSize: 88, lineHeight: '90px', fontWeight: 650, letterSpacing: '-0.04em', fontStretch: '92%', marginTop: 22 }}>Every kilometre,<br />looked after.</h1>
          <div lang="hi" style={{ fontSize: 34, lineHeight: '54px', fontWeight: 550, color: '#e9e7e1', marginTop: 14 }}>हर किलोमीटर की फ़िक्र, आपकी भाषा में।</div>
          <p style={{ fontSize: 21, lineHeight: '32px', color: '#c9c6be', marginTop: 12, width: 560 }}>Book a service, approve every rupee before it’s spent, and know your real mileage. In six Indian languages.</p>
          <div style={{ display: 'flex', gap: 14, marginTop: 34 }}>
            <span className="tm-btn x-a-btn-inverse" data-name="Button · Get it on Google Play" style={{ fontSize: 19, minHeight: 62, padding: '0 28px', gap: 12 }}><PlayBadge />Get it on Google Play</span>
            <span className="tm-btn" data-name="Button · Request a call back" style={{ fontSize: 19, minHeight: 62, padding: '0 26px', color: '#fff', boxShadow: 'inset 0 0 0 1.5px rgba(255,255,255,.28)' }}>{ic(Phone, 19, 2.2)}Request a call back</span>
          </div>
        </div>
        {/* the milestone on the road's shoulder, lit by headlights; one real approval card floats over the road */}
        <div style={{ position: 'absolute', left: 1206, top: 452, zIndex: 2 }} data-name="Milestone · hero">
          <Milestone w={184} cap="NH 48" value="30,000" unit="km" />
        </div>
        <div className="tm-card" style={{ position: 'absolute', left: 836, top: 586, width: 300, zIndex: 3, boxShadow: '0 40px 60px -28px rgba(0,0,0,.7),0 0 0 1px rgba(23,24,28,.06)', borderRadius: 22, color: 'var(--tm-ink)' }} data-name="Approval card">
          <span className="tm-pill tm-pill-due"><b style={{ fontWeight: 700 }}>!</b>Needs your OK</span>
          <div className="tm-t-lg tm-t-strong" style={{ marginTop: 10 }}>Front brake pads</div>
          <div className="tm-t-label tm-t-muted">2 mm left · part, labour and GST</div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 }}>
            <span className="tm-t-1"><Money n={2360} /></span>
            <span className="tm-btn tm-btn-primary" style={{ minHeight: 44, padding: '0 16px', fontSize: 16 }}>Approve</span>
          </div>
        </div>
      </section>

      {/* proof strip */}
      <section className="x-a-sec" data-name="Proof" style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', padding: '64px 96px 0' }}>
        {[['500+', 'Thompson service centres, from Pune to Patna'], ['₹0', 'added to a bill without your OK'], ['6', 'Indian languages, switched in one tap'], ['24×7', 'roadside SOS that calls when data fails']].map(([n, l], i) => (
          <div key={n} style={{ padding: i ? '0 0 0 32px' : '0 32px 0 0', borderLeft: i ? '1px solid var(--tm-line)' : undefined }}>
            <div style={{ fontSize: 54, lineHeight: '60px', fontWeight: 600, letterSpacing: '-0.03em' }} className="tm-num">{n}</div>
            <div className="tm-t-lg tm-t-muted" style={{ marginTop: 6, maxWidth: 250, fontWeight: 400 }}>{l}</div>
          </div>
        ))}
      </section>

      {/* four jobs */}
      <section className="x-a-sec" data-name="Four jobs" style={{ paddingTop: 140 }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <div>
            <div className="x-a-eyebrow"><i />Four jobs, one app</div>
            <h2 style={{ fontSize: 56, lineHeight: '62px', fontWeight: 600, letterSpacing: '-0.03em', marginTop: 16, width: 640 }}>Looked after in your own language.</h2>
          </div>
          <p className="tm-t-lg tm-t-muted" style={{ width: 420, fontWeight: 400 }}>Every screen below is the real app, set in the language its owner chose. Words wrap, nothing is cut, numbers stay the same.</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 32, marginTop: 64 }}>
          {jobs.map(([k, h, p, C]) => (
            <div key={k} data-name={`Job · ${h}`}>
              <MiniPhone C={C} />
              <div className="tm-t-label tm-t-muted" style={{ marginTop: 28, fontWeight: 600 }}>{k}</div>
              <div className="tm-t-2" style={{ marginTop: 4 }}>{h}</div>
              <p className="tm-t-body tm-t-muted" style={{ marginTop: 6, width: 270 }}>{p}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SOS */}
      <section data-name="SOS" style={{ margin: '140px 96px 0', height: 520, borderRadius: 36, position: 'relative', overflow: 'hidden' }} className="x-a-instrument">
        <span className="x-a-grain" />
        <div style={{ position: 'absolute', left: 80, top: 120, width: 640 }}>
          <div className="x-a-eyebrow" style={{ color: '#c9c6be' }}><i />Roadside SOS</div>
          <h2 style={{ fontSize: 56, lineHeight: '62px', fontWeight: 600, letterSpacing: '-0.03em', marginTop: 16 }}>One tap, wherever the road ends.</h2>
          <p style={{ fontSize: 20, lineHeight: '30px', color: '#c9c6be', marginTop: 16, width: 500 }}>SOS sits in the same corner of every screen, before you even sign in.</p>
          <div style={{ display: 'flex', gap: 28, marginTop: 32, fontSize: 17, lineHeight: '24px', color: '#e9e7e1' }}>
            {['Shares your location', 'Works on 2G', 'Calls if data fails'].map((t) => <span key={t} style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Check size={18} strokeWidth={2.4} color="#9fe3bb" />{t}</span>)}
          </div>
        </div>
        <div style={{ position: 'absolute', left: 900, top: 260 }}>
          {[360, 260, 170].map((d) => <span key={d} className="x-a-ring" style={{ width: d, height: d, left: -d / 2, top: -d / 2 }} />)}
          <span className="tm-sos" style={{ position: 'absolute', transform: 'translate(-50%,-50%) scale(2.2)', left: 0, top: 0, whiteSpace: 'nowrap' }}>{ic(Phone, 15, 2.4)}SOS</span>
          <div lang="te" style={{ position: 'absolute', left: -230, top: 150, width: 460, textAlign: 'center', fontSize: 16, lineHeight: '26px', color: '#c9c6be' }}>మీ లొకేషన్ పంపబడింది · 1.8 km దూరంలో సహాయం</div>
        </div>
      </section>

      {/* closing CTA */}
      <section className="x-a-sec" data-name="Closing" style={{ paddingTop: 140, display: 'flex', alignItems: 'center', gap: 64 }}>
        <Milestone w={150} cap="Next" value="1,240" unit="km" />
        <div style={{ flex: 1 }}>
          <h2 style={{ fontSize: 56, lineHeight: '62px', fontWeight: 600, letterSpacing: '-0.03em' }}>Your next milestone,<br />booked in a minute.</h2>
          <div lang="hi" style={{ fontSize: 24, lineHeight: '40px', color: 'var(--tm-ink-2)', marginTop: 8 }}>अगली सर्विस, एक मिनट में बुक।</div>
        </div>
        <span className="tm-btn tm-btn-primary" data-name="Button · Get it on Google Play (footer)" style={{ fontSize: 19, minHeight: 62, padding: '0 28px', gap: 12 }}><PlayBadge />Get it on Google Play</span>
      </section>
      <footer style={{ position: 'absolute', left: 96, right: 96, bottom: 48, display: 'flex', alignItems: 'center', gap: 32, paddingTop: 28, borderTop: '1px solid var(--tm-line)' }} className="tm-t-label tm-t-muted">
        <ThompsonMark size={20} />
        <span>© 2026 Thompson Motor</span><span>Service centres</span><span>Honest-pricing pledge</span><span>Privacy</span>
        <span style={{ marginLeft: 'auto' }}>Roadside help 1800 266 4521</span>
      </footer>
    </div>
  );
}

/* ---------------------------------------------------------------- designs */
const screens: DesignScreen[] = [
  {
    id: 'a-home', name: '01 · Daily home · English', short: 'Home', C: () => <HomeScreen />,
    pins: [{ n: 1, tech: 'scale-contrast', what: 'One night instrument: 1,240 km in display type, the road from the last service to the milestone, Book service.', why: 'The owner opens to one question, is my car OK; the reading answers it before anything else is read.', against: 'When PUC or insurance is more urgent, that alert takes this panel and the milestone drops to a row.' }],
  },
  {
    id: 'a-book', name: '02 · Book a service · step 1 of 3 · Hindi', short: 'Book', C: () => <BookScreen />,
    pins: [{ n: 1, tech: 'smart-default', what: 'Big day chips with the first morning slot preselected; Sunday shown closed, not hidden.', why: 'Most owners take the first free morning; one tap confirms the default.', against: 'Six days visible; the row scrolls for the next two weeks.' }],
  },
  {
    id: 'a-status', name: '03 · Live status + estimate approval · Tamil', short: 'Status', C: () => <StatusScreen />,
    pins: [{ n: 1, tech: 'elevation', what: 'The approval is the one raised card: photo with 2 mm measure, part / labour / GST / total, Approve beside Not needed.', why: 'The surprise bill is the core fear; the decision sits on paper, everything else is quiet.', against: '1 of 3 items at a time; the next opens after a decision.' }],
  },
  {
    id: 'a-fuel', name: '04 · Fuel log · English', short: 'Fuel', C: () => <FuelScreen />,
    pins: [{ n: 1, tech: 'visual-association', what: 'The entry is a pump meter: amount, litres, rate, as Indian pumps show them.', why: 'The owner copies the number off the pump; the rate is known, so litres fill themselves.', against: 'Pump rate can differ from the city average; Rate today is editable.' }],
  },
  {
    id: 'a-lang', name: '05 · Language · onboarding', short: 'Language', C: () => <LanguageScreen />,
    pins: [{ n: 1, tech: 'familiar-convention', what: 'Six languages, each in its own script at title-2, phone language preselected.', why: 'People find their own script instantly; nothing to read before choosing.', against: 'More languages later scroll in the same list.' }],
  },
];

const prototype = {
  start: 'a-lang',
  flowName: 'First open → home → book, track, fuel',
  links: [
    { from: { screen: 'a-lang', layer: 'Button · Continue' }, action: 'navigate' as const, to: 'a-home', animation: { type: 'dissolve' as const, ms: 320, easing: 'ease-out' as const }, why: 'Night gives way to paper: the brand moment ends and the car takes over.' },
    { from: { screen: 'a-home', layer: 'Button · Book service' }, action: 'navigate' as const, to: 'a-book', animation: { type: 'push' as const, from: 'right' as const, ms: 320, easing: 'gentle' as const }, why: 'A step forward in a task; app bar and nav stay put.' },
    { from: { screen: 'a-book', layer: 'Button · Back' }, action: 'back' as const, animation: { type: 'push' as const, from: 'left' as const, ms: 280, easing: 'ease-out' as const }, why: 'Back returns along the same axis.' },
    { from: { screen: 'a-book', layer: 'Button · Continue' }, action: 'navigate' as const, to: 'a-status', animation: { type: 'dissolve' as const, ms: 220, easing: 'ease-out' as const }, why: 'Stands in for steps 2–3 and the service day, which are not drawn in this round.' },
    { from: { screen: 'a-home', layer: 'Tab · Service' }, action: 'navigate' as const, to: 'a-status', animation: { type: 'instant' as const, ms: 0, easing: 'linear' as const }, why: 'Tabs switch instantly; the chrome must not move.' },
    { from: { screen: 'a-home', layer: 'Tab · Fuel' }, action: 'navigate' as const, to: 'a-fuel', animation: { type: 'instant' as const, ms: 0, easing: 'linear' as const }, why: 'Tabs switch instantly.' },
    { from: { screen: 'a-home', layer: 'Link · Log fuel' }, action: 'navigate' as const, to: 'a-fuel', animation: { type: 'push' as const, from: 'right' as const, ms: 320, easing: 'gentle' as const }, why: 'The daily shortcut from home.' },
    { from: { screen: 'a-status', layer: 'Tab · Home' }, action: 'navigate' as const, to: 'a-home', animation: { type: 'instant' as const, ms: 0, easing: 'linear' as const }, why: 'Tabs switch instantly.' },
    { from: { screen: 'a-status', layer: 'Tab · Fuel' }, action: 'navigate' as const, to: 'a-fuel', animation: { type: 'instant' as const, ms: 0, easing: 'linear' as const }, why: 'Tabs switch instantly.' },
    { from: { screen: 'a-fuel', layer: 'Button · Save' }, action: 'navigate' as const, to: 'a-home', animation: { type: 'dissolve' as const, ms: 220, easing: 'ease-out' as const }, why: 'Saved: home shows the new km/l in This month.' },
    { from: { screen: 'a-fuel', layer: 'Tab · Home' }, action: 'navigate' as const, to: 'a-home', animation: { type: 'instant' as const, ms: 0, easing: 'linear' as const }, why: 'Tabs switch instantly.' },
    { from: { screen: 'a-fuel', layer: 'Tab · Service' }, action: 'navigate' as const, to: 'a-status', animation: { type: 'instant' as const, ms: 0, easing: 'linear' as const }, why: 'Tabs switch instantly.' },
  ],
  static: [
    { layer: 'Button · SOS', why: 'The SOS flow is deferred by name; the entry point is drawn in place on every screen.' },
    { layer: 'Button · Language', why: 'Opens the language list (screen 05) as a sheet in the build.' },
  ],
  by: 'elena' as const,
};

export const THOMPSON_DIR_A: FinalDesign = {
  kit: '',
  frame: { w: 360, h: 800 },
  direction: 'A',
  by: 'jules',
  intents: [
    { op: 'differentiate', text: 'Machine readings (km to service, the pump meter) speak on one night instrument; decisions (slot, approval) speak on raised paper.' },
    { op: 'sequence', text: 'One primary per screen; the next step is always the filled button under the thing that speaks.' },
    { op: 'infer', text: 'The road between milestones and the pump meter borrow shapes every Indian driver already reads.' },
  ],
  iris: [
    { op: 'differentiate', technique: 'scale-contrast', why: 'One number per home, like CRED 803 and BMW ALL GOOD.', example: 'wall: cred-one-number, mybmw-home-all-good' },
    { op: 'infer', technique: 'visual-association', why: 'Pump meter and kilometre stone are objects owners already read.', example: 'wall: tataev-service-countdown' },
    { op: 'group', technique: 'common-region', why: 'Pickup and centre as two editable lines in one card.', example: 'wall: ather-service-book-and-track' },
  ],
  screens,
  prototype,
  handover: {
    served: ['Five 360×800 screens: home EN, book HI, status + approval TA, fuel EN, language. SOS + language at the same place on every screen.'],
    open: ['Booking steps 2–3 and the confirmation are not drawn.', 'Hindi, Tamil and Telugu strings need a native-speaker pass.'],
  },
  components: [
    { component: 'x-a-instrument', verdict: 'new', reason: 'Night panel for readings; gives each screen depth and one centre.' },
    { component: 'x-a-pump', verdict: 'new', reason: 'Fuel entry mirrors the pump meter.' },
    { component: 'tm-steps', verdict: 'reuse', reason: 'System stepper, done steps merged into one line.' },
  ],
};

export const THOMPSON_DIR_A_LANDING: FinalDesign = {
  kit: '',
  frame: { w: 1440, h: 3420 },
  direction: 'A',
  by: 'jules',
  intents: [{ op: 'differentiate', text: 'The hero is the road at night and the milestone in the headlights; one approval card proves honesty.' }],
  screens: [{ id: 'a-landing', name: 'Landing · 1440', short: 'Landing', C: () => <Landing />, pins: [] }],
  handover: { served: ['1440 landing: hero, proof, four real app screens in TE/HI/TA/EN, SOS, closing CTA.'], open: ['375 layout not drawn.'] },
  components: [],
};
