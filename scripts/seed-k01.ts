/**
 * Kit batch k01 — "Auth & onboarding" (renderer `kit-auth` in src/renderers/k01.tsx,
 * code in codegen-k01.ts). One kit = one library item whose variations are the ordered
 * SCREENS of the flow, not alternative looks: 7 screens × 3 platforms = 21 variations.
 * The product ("Fieldnote", a notes/research workspace) and the user (Maya Chen,
 * maya@fieldnote.app) stay the same across every screen — that continuity is the kit.
 */
import type { LibraryItem } from '../src/types.ts';
import { variations } from './seed-helpers.ts';

const EMAIL = 'maya@fieldnote.app';
const VALUE = 'Capture interviews, papers and ideas — Fieldnote links them for you.';
const REQS = 'At least 8 characters::1|One number or symbol::1|Not your email address::0';
const OPTIONS = 'User interviews::Mic|Meeting notes::Users|Literature review::BookOpen|Product specs::FileText|Personal knowledge::Brain|Team wiki::Globe';
const PLANS_WEB =
  'Free::€0::forever::100 notes, 1 workspace, Basic search|Pro::€8::per month::Unlimited notes, AI summaries, Version history::rec|Team::€14::per editor / mo::Everything in Pro, Shared wikis, SSO & roles';
const PLANS_MOBILE =
  'Free::€0::forever::100 notes, Basic search|Pro::€8::per month::Unlimited notes, AI summaries::rec|Team::€14::per editor / mo::Shared wikis, SSO & roles';
const RECAP = 'Workspace::Maya’s research::NotebookPen|Plan::Pro trial · 14 days::Sparkles|Focus::Interviews + Lit review::Target|Email::Verified::ShieldCheck';
const PERSONALISE_SUB = 'Pick any that apply — we’ll shape your workspace around it.';
const TRIAL = '14-day free Pro trial — no card needed';

const A_WEB = '#5e6ad2';
const A_IOS = '#007aff';
const A_AND = '#6750a4';

export const SEED_K01: LibraryItem[] = [
  {
    id: 'kit-auth-onboarding',
    name: 'Auth & onboarding',
    category: 'kits',
    description: 'Every screen between first open and first value: sign-in, account, verification, profile, personalisation, plan, done.',
    useCases: ['signup', 'login', 'onboarding'],
    variations: variations('kit-auth', 'kit-auth-onboarding', {
      web: [
        [
          '1 · Welcome / sign in',
          'One door for sign-in and sign-up kills the classic fork; SSO first (Google, then Apple), email as fallback. The 480px brand panel carries the value prop so the 360px form stays three decisions tall.',
          { kind: 'welcome', accent: A_WEB, headline: 'Research notes that organise themselves', sub: VALUE, title: 'Welcome to Fieldnote', email: EMAIL, cta: 'Continue', google: 'Continue with Google', apple: 'Continue with Apple', quote: '“Fieldnote replaced four tools for our research team. The weekly synthesis writes itself.”', quoteBy: 'Dana Keller · Head of UX, Northwind Labs' },
        ],
        [
          '2 · Create account',
          'Password is the only real friction, so validation is live: 4-segment strength meter at “Good”, requirements flip as you type. 42px fields, focus = 1px accent border + 4px ring at 16% alpha.',
          { kind: 'create-account', accent: A_WEB, title: 'Create your account', email: EMAIL, password: '••••••••••', strength: 3, strengthLabel: 'Good', reqs: REQS, cta: 'Create account' },
        ],
        [
          '3 · Verify email',
          'OTP before profile: verify while motivation is highest. Six 48×56px boxes with auto-advance, caret in box 5 of 6, resend locked 30s (shown at 0:24), escape hatch to edit the address.',
          { kind: 'verify', accent: A_WEB, title: 'Check your email', email: EMAIL, code: '482913', filled: 4, resendIn: 24, cta: 'Verify' },
        ],
        [
          '4 · Profile basics',
          'Name + role only — every extra field costs completion. 88px avatar circle with a 30px camera badge is optional; role feeds workspace templates, not vanity data. Skip is one click.',
          { kind: 'profile', accent: A_WEB, title: 'Set up your profile', name: 'Maya Chen', initials: 'MC', role: 'Product designer', cta: 'Continue', skip: 'Skip for now' },
        ],
        [
          '5 · Personalise',
          'Multi-select intent cards (2-up grid, 32px icon chip) drive workspace defaults; selected = accent border + 8% tint + check badge. Visible Skip — forced personalisation is a drop-off cliff.',
          { kind: 'personalise', accent: A_WEB, title: 'What brings you to Fieldnote?', sub: PERSONALISE_SUB, options: OPTIONS, selected: '0,2', cta: 'Continue', skip: 'Skip' },
        ],
        [
          '6 · Choose a plan',
          'Plan while value is still hypothetical, so the trial does the selling: 3 tiers in a 720px panel, Pro pre-selected with a Recommended badge, “14-day free trial, no card” kills the main objection.',
          { kind: 'plan', accent: A_WEB, title: 'Choose your plan', plans: PLANS_WEB, trial: TRIAL, cta: 'Start free trial' },
        ],
        [
          '7 · You’re in',
          'The recap replays every choice (workspace, plan, focus, verified email) so the setup is trusted, not assumed; 54px check in a 76px halo marks the moment, one CTA — “Open dashboard”, no menu yet.',
          { kind: 'done', accent: A_WEB, title: 'You’re in, Maya', sub: 'Your workspace is ready.', recap: RECAP, cta: 'Open dashboard' },
        ],
      ],
      ios: [
        [
          '1 · Welcome',
          'Apple sits first per App Store guideline 4.8 (offer Sign in with Apple at parity or above); 50pt buttons, grouped email field at 10pt radius. The hero is one 64pt mark + one value line — nothing to read twice.',
          { kind: 'welcome', accent: A_IOS, sub: 'Capture interviews, papers and ideas — linked for you.', email: EMAIL, cta: 'Continue', google: 'Continue with Google', apple: 'Continue with Apple' },
        ],
        [
          '2 · Create account',
          'Inset grouped card (10pt corners, 44pt rows) holds email + secure field; strength meter and 13pt requirement list sit under it like Settings footnotes. Primary button 50pt, HIG large-title header.',
          { kind: 'create-account', accent: A_IOS, email: EMAIL, password: '••••••••••', strength: 3, strengthLabel: 'Good', reqs: REQS, cta: 'Create account' },
        ],
        [
          '3 · Enter code',
          'textContentType .oneTimeCode puts “482913 from Messages” in the QuickType bar — zero typing is the happy path. Six 46×54pt boxes, caret in box 5, resend locked 30s (0:24 left).',
          { kind: 'verify', accent: A_IOS, email: EMAIL, code: '482913', filled: 4, resendIn: 24, cta: 'Verify', hint: 'From Messages' },
        ],
        [
          '4 · Your profile',
          'Grouped rows (Name, Role) keep it to one card: 44pt rows, right-aligned values, chevron for the role picker. Avatar 88pt with camera badge; “Skip for now” in 17pt tint colour below the 50pt CTA.',
          { kind: 'profile', accent: A_IOS, name: 'Maya Chen', initials: 'MC', role: 'Product designer', cta: 'Continue', skip: 'Skip for now' },
        ],
        [
          '5 · What brings you here?',
          'Six intent cards in a 2-up grid; selected = tint fill at 8% + blue check badge. Multi-select with a live “2 of 6 selected” count and a visible Skip — personalisation must never gate the flow.',
          { kind: 'personalise', accent: A_IOS, sub: PERSONALISE_SUB, options: OPTIONS, selected: '0,2', cta: 'Continue', skip: 'Skip' },
        ],
        [
          '6 · Choose a plan',
          'Compact paywall: three cards, Pro ringed + badged, two benefit lines each. “Restore purchase” is mandatory next to any IAP (App Review 3.1.1); trial line names the price after day 14 by omission — keep it honest in production.',
          { kind: 'plan', accent: A_IOS, plans: PLANS_MOBILE, trial: TRIAL, cta: 'Start free trial', restore: 'Restore purchase' },
        ],
        [
          '7 · You’re in',
          'Success replays the setup in one grouped card (workspace, plan, focus, verified email) — the recap is the receipt. 54pt check medallion, one 50pt CTA “Start noting”; no nav bar, nowhere to go back to.',
          { kind: 'done', accent: A_IOS, title: 'You’re in, Maya', sub: 'Your workspace is ready.', recap: RECAP, cta: 'Start noting' },
        ],
      ],
      android: [
        [
          '1 · Welcome',
          'Google button leads on Android (brand spec: white fill, #747775 1px stroke, standard-colour G); M3 outlined email field 56dp and a full-round 48dp filled CTA on the #fef7ff surface.',
          { kind: 'welcome', accent: A_AND, sub: 'Capture interviews, papers and ideas — linked for you.', email: EMAIL, cta: 'Continue', google: 'Continue with Google', apple: 'Continue with Apple' },
        ],
        [
          '2 · Create account',
          'M3 outlined fields (56dp, 4dp radius, floating label; focus = 2dp primary outline) with the strength meter and requirements as supporting text. Top app bar 64dp + 4dp determinate progress = step 1 of 5.',
          { kind: 'create-account', accent: A_AND, email: EMAIL, password: '••••••••••', strength: 3, strengthLabel: 'Good', reqs: REQS, cta: 'Create account' },
        ],
        [
          '3 · Verify your email',
          'SMS Retriever / Autofill surfaces the code as a Gboard suggestion chip — tap once, done. Six 46×54dp boxes, caret in box 5, resend locked 30s (0:24); the 4dp progress bar says 2 of 5.',
          { kind: 'verify', accent: A_AND, email: EMAIL, code: '482913', filled: 4, resendIn: 24, cta: 'Verify', hint: 'Suggested from Fieldnote' },
        ],
        [
          '4 · Your profile',
          'Two outlined fields and an exposed-dropdown role picker (trailing chevron) — M3’s select pattern. 88dp avatar with a 30dp primary camera badge; text-button Skip keeps the step optional.',
          { kind: 'profile', accent: A_AND, name: 'Maya Chen', initials: 'MC', role: 'Product designer', cta: 'Continue', skip: 'Skip for now' },
        ],
        [
          '5 · Personalise',
          'Selected cards use secondary-container (#e8def8) with an on-secondary-container label — M3’s selected token, not a custom tint. 16dp card radius, 2-up grid, live count, visible Skip.',
          { kind: 'personalise', accent: A_AND, sub: PERSONALISE_SUB, options: OPTIONS, selected: '0,2', cta: 'Continue', skip: 'Skip' },
        ],
        [
          '6 · Choose a plan',
          'Compact paywall: Pro card filled secondary-container + Recommended badge, others outlined (#cac4d0). Google Play requires a restore path — the text button below the 48dp filled CTA.',
          { kind: 'plan', accent: A_AND, plans: PLANS_MOBILE, trial: TRIAL, cta: 'Start free trial', restore: 'Restore purchase' },
        ],
        [
          '7 · You’re in',
          'Recap rows sit in a surface-container card (#f3edf7, 16dp radius) replaying workspace, plan, focus and verified email; 54dp check medallion and one filled CTA “Start taking notes” end the flow.',
          { kind: 'done', accent: A_AND, title: 'You’re in, Maya', sub: 'Your workspace is ready.', recap: RECAP, cta: 'Start taking notes' },
        ],
      ],
    }),
  },
];
