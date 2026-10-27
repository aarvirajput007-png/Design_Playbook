import { Check } from 'lucide-react';
import type { Article } from '../model';
import { Badge, Banner, Btn, Canvas, Card, Dialog, Field, IconTile, K, More, Row, Stack, T, Table, Toast } from '../kit';
import { caution, dd, ex, list, note, p, specs, steps, tip } from './foundations';
import { Icon } from '../../renderers/util';

/* ------------------------------------------------------------------ */
/* Actions & buttons                                                   */
/* ------------------------------------------------------------------ */

const actions: Article = {
  id: 'actions',
  group: 'Patterns',
  title: 'Actions and buttons',
  tint: '#e6ecff',
  lede: 'A button is a promise about what happens next. Hierarchy tells people which promise matters most; the label tells them exactly what it is.',
  hero: (
    <Card pad={16} w={260}>
      <T w={600}>Discard unsaved changes?</T>
      <T s={12.5} c={K.sub}>Edits to “Linen overshirt” will be lost.</T>
      <Stack row gap={8} justify="flex-end">
        <Btn>Keep editing</Btn>
        <Btn kind="critical">Discard changes</Btn>
      </Stack>
    </Card>
  ),
  related: ['button'],
  sections: [
    {
      id: 'hierarchy',
      title: 'Hierarchy',
      blocks: [
        p('Use **one primary action per view** (or per card, if cards are independent). Primary is a statement: “this is what most people should do here.” Two primaries means you haven’t decided, so the person has to.'),
        specs(
          ['Level', 'Style', 'Use for'],
          ['Primary', 'Filled, highest contrast', 'The main path forward: Save, Create, Pay, Continue'],
          ['Secondary', 'Outlined or tonal', 'Alternatives of similar weight: Cancel, Export, Duplicate'],
          ['Tertiary', 'Plain / text', 'Low-emphasis actions: Learn more, Edit inside a card header'],
          ['Critical', 'Red, filled or plain', 'Only actions that destroy or irreversibly change data'],
        ),
        dd(
          <Card w={310} title="Invoice #2041" action={<Badge tone="warning">Overdue</Badge>}>
            <T s={12.5} c={K.sub}>$1,240.00 due Oct 12 · Loom & Leaf</T>
            <Stack row gap={8} align="center">
              <Btn kind="primary">Send reminder</Btn>
              <Btn>Download PDF</Btn>
              <Btn kind="plain" style={{ padding: '0 6px' }}>
                <More />
              </Btn>
            </Stack>
          </Card>,
          'make the most likely next step primary and push rare actions into an overflow menu.',
          <Card w={270} title="Invoice #2041" action={<Badge tone="warning">Overdue</Badge>}>
            <T s={12.5} c={K.sub}>$1,240.00 due Oct 12 · Loom & Leaf</T>
            <Stack row gap={6} style={{ flexWrap: 'wrap' }}>
              <Btn kind="primary">Send reminder</Btn>
              <Btn kind="primary">Download</Btn>
              <Btn kind="primary">Duplicate</Btn>
              <Btn kind="critical">Void</Btn>
            </Stack>
          </Card>,
          'give every action equal weight. Nothing stands out, and “Void” sits one slip away from “Duplicate”.',
        ),
      ],
    },
    {
      id: 'labels',
      title: 'Labels',
      blocks: [
        list(
          'Use **verb + object**: “Save product”, “Send invoice”, “Delete 3 orders”. The object removes doubt about scope.',
          'Match the label to the result, not to the mechanism: “Pay $207.36”, not “Submit”.',
          'Sentence case, no punctuation, no “Click here”. Keep labels under ~25 characters; localisation grows text by up to 40%.',
          'In dialogs, never use “OK / Cancel” or “Yes / No”. People answer a dialog by reading the buttons, not the question.',
        ),
        dd(
          <Card w={270} pad={16}>
            <T w={600}>Leave without publishing?</T>
            <T s={12.5} c={K.sub}>Your draft is saved. It won’t be visible to customers.</T>
            <Stack row gap={8} justify="flex-end">
              <Btn>Keep editing</Btn>
              <Btn kind="primary">Leave page</Btn>
            </Stack>
          </Card>,
          'label each button with its outcome. Someone who only reads the buttons still chooses correctly.',
          <Card w={270} pad={16}>
            <T w={600}>Are you sure?</T>
            <T s={12.5} c={K.sub}>You have unpublished changes. Do you want to continue?</T>
            <Stack row gap={8} justify="flex-end">
              <Btn>No</Btn>
              <Btn kind="primary">Yes</Btn>
            </Stack>
          </Card>,
          'ask a yes/no question. “Continue” could mean leaving or staying, so half your users will guess wrong.',
        ),
      ],
    },
    {
      id: 'placement',
      title: 'Placement and order',
      blocks: [
        specs(
          ['Context', 'Placement', 'Order'],
          ['Web dialog', 'Bottom-right of the dialog', 'Secondary left, primary right (Polaris, Material, macOS)'],
          ['Web page / form', 'Page header (top-right) for page actions; end of the form for submission', 'Primary rightmost in the header; left-aligned with the fields in single-column forms'],
          ['iOS', 'Bottom of the screen, full width, inside the safe area; nav-bar buttons for Save/Done', 'Alerts: cancel left, action right; destructive styled red'],
          ['Android', 'Bottom bar or FAB; dialogs use text buttons bottom-right', 'Confirming action on the right'],
        ),
        tip('In long forms, repeat the save action in a sticky footer or contextual save bar rather than making people scroll back to the top. See [Forms and saving](#/guidelines/forms).'),
      ],
    },
    {
      id: 'states',
      title: 'Loading and disabled states',
      blocks: [
        list(
          '**Loading:** keep the button’s width, replace the label with a spinner, and block repeat clicks. Width changes make the layout jump and invite double submits.',
          '**Disabled:** avoid disabling the primary action to signal an invalid form. People can’t tell what’s wrong, and disabled buttons are skipped by many screen readers. Let them press it and show what needs fixing.',
          'If you must disable (e.g. no items selected for a bulk action), explain why next to the control, not only in a tooltip.',
        ),
        dd(
          <Stack gap={10} w={240}>
            <Field label="Email" value="maya@fieldnote" error="Enter an email like name@company.com" />
            <Btn kind="primary" full>
              Create account
            </Btn>
          </Stack>,
          'keep the button active and explain the problem at the field when it’s pressed.',
          <Stack gap={10} w={240}>
            <Field label="Email" value="maya@fieldnote" />
            <Btn kind="primary" full disabled>
              Create account
            </Btn>
          </Stack>,
          'grey out the button and leave people to work out which of the fields is “wrong”.',
        ),
      ],
    },
    {
      id: 'sizes',
      title: 'Sizes',
      blocks: [
        specs(
          ['Size', 'Height', 'Use'],
          ['Small', '28 px', 'Dense tables, inline with small text. Not for touch.'],
          ['Medium', '32–36 px', 'Default web app size'],
          ['Large', '44–48 px', 'Primary actions on marketing, auth and mobile web'],
          ['iOS / Android', '50 pt / 40–56 dp', 'Platform defaults: 50 pt bottom buttons, 40 dp M3 buttons, 56 dp FAB'],
        ),
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Forms & saving                                                      */
/* ------------------------------------------------------------------ */

const forms: Article = {
  id: 'forms',
  group: 'Patterns',
  title: 'Forms and saving',
  tint: '#dff6ea',
  lede: 'Every field is a question people have to answer. Ask fewer, ask them clearly, check answers at the right moment, and never lose what they typed.',
  hero: (
    <Card pad={16} w={250}>
      <Field label="Store name" value="Loom & Leaf" />
      <Field label="Contact email" value="hello@loomandleaf" error="Add the domain, e.g. .com" />
      <Field label="Phone" optional placeholder="+91 98765 43210" />
    </Card>
  ),
  related: ['input', 'dropdown', 'checkbox'],
  sections: [
    {
      id: 'structure',
      title: 'Structure',
      blocks: [
        list(
          '**One column.** Multi-column forms break the reading path; people skip fields or fill them in the wrong order. Exception: tightly related short fields (city + postcode, expiry + CVC).',
          '**Group** related fields under a heading and order groups the way people think about the task, not the way the database stores it.',
          '**Cut fields.** For every field, ask: can we infer it, default it, or ask later? Each removed field measurably lifts completion.',
        ),
      ],
    },
    {
      id: 'labels-help',
      title: 'Labels, hints and required fields',
      blocks: [
        list(
          'Labels go **above** the field. They survive translation, keep a single reading column and are what eye-tracking studies show is fastest.',
          'Mark the **minority**: if most fields are required, mark the few optional ones “(optional)”; if most are optional, mark the required ones. Marking both adds noise.',
          'Put format help **below** the field and keep it visible while typing. Don’t hide needed rules in a tooltip.',
        ),
        dd(
          <Stack gap={14} w={240}>
            <Field label="Company" value="Loom & Leaf" />
            <Field label="VAT number" optional placeholder="GB123456789" help="Only for EU and UK businesses." />
          </Stack>,
          'mark the exception and say who the field is for.',
          <Stack gap={14} w={240}>
            <Field label="Company" required value="Loom & Leaf" />
            <Field label="VAT number" placeholder="VAT number (if applicable, see FAQ)" />
          </Stack>,
          'put the rule in placeholder text that vanishes on the first keystroke.',
        ),
      ],
    },
    {
      id: 'input-fit',
      title: 'Field width and input type',
      blocks: [
        p('A field’s width is a hint about the answer’s length. A postcode in a full-width field looks like it wants an address. Match width to content, and set the right `type`, `inputmode` and `autocomplete` so phones show the right keyboard and browsers can autofill.'),
        specs(
          ['Field', 'Attributes', 'Effect'],
          ['Email', '`type="email"` `autocomplete="email"`', '@ keyboard, autofill'],
          ['Phone', '`type="tel"` `autocomplete="tel"`', 'Dial pad'],
          ['One-time code', '`inputmode="numeric"` `autocomplete="one-time-code"`', 'iOS/Android suggest the SMS code'],
          ['New password', '`autocomplete="new-password"`', 'Password managers generate and save'],
          ['Card number', '`inputmode="numeric"` `autocomplete="cc-number"`', 'Number pad, card autofill'],
        ),
      ],
    },
    {
      id: 'validation',
      title: 'Validation timing',
      blocks: [
        p('When you validate is as important as what you say. Reward early, punish late:'),
        steps(
          '**While typing:** never show errors. Do show positive progress on complex rules (password checklist ticking off).',
          '**On blur:** validate format (email shape, date) once the person leaves the field, and only if they typed something.',
          '**On submit:** check required fields, move focus to the first error, and for long forms show a summary at the top that links to each error.',
          '**After an error:** re-validate on every keystroke so the message disappears the moment it’s fixed.',
        ),
        dd(
          <Stack gap={10} w={240}>
            <Field label="Password" value="hunter20" type="password" focused />
            <Stack gap={3}>
              <T s={12} c={K.success}>✓ At least 8 characters</T>
              <T s={12} c={K.success}>✓ Contains a number</T>
              <T s={12} c={K.sub}>○ Contains a symbol</T>
            </Stack>
          </Stack>,
          'show rules up front and tick them off as they’re met.',
          <Stack gap={10} w={240}>
            <Field label="Password" value="hu" type="password" focused error="Password is invalid." />
          </Stack>,
          'shout after two characters with an error that doesn’t say what “valid” is.',
        ),
      ],
    },
    {
      id: 'errors',
      title: 'Error messages',
      level: 3,
      blocks: [
        p('A good error message says **what happened** and **how to fix it**, in the field’s own terms, without blame. Put it directly under the field, with an icon so it doesn’t rely on red alone.'),
        specs(
          ['Instead of', 'Write'],
          ['Invalid input', 'Enter a date like 24/10/2026'],
          ['Error 422: email', 'This email is already in use. Log in instead?'],
          ['Field required', 'Enter your company name'],
          ['Password too weak', 'Add a number or symbol to make it stronger'],
        ),
      ],
    },
    {
      id: 'saving',
      title: 'Saving',
      blocks: [
        p('Choose one saving model per page and make its state obvious:'),
        specs(
          ['Model', 'Use when', 'How it behaves'],
          ['Explicit save (contextual save bar)', 'Editing a resource with several related fields: product, customer, settings page', 'A bar appears on first change with Discard / Save. Navigating away prompts.'],
          ['Instant apply', 'Independent preferences: a toggle, a theme, a notification setting', 'Applies immediately, confirms with a toast, offers Undo.'],
          ['Autosave', 'Long-form content: documents, notes, descriptions', 'Saves in the background; shows “Saved · 2s ago”; keeps version history.'],
        ),
        ex(
          <Canvas style={{ maxWidth: 520 }}>
            <div style={{ background: '#1a1a1a', borderRadius: 10, padding: '8px 10px 8px 14px', display: 'flex', alignItems: 'center', gap: 10, color: '#fff' }}>
              <T s={13} w={500} c="#fff" style={{ flex: 1 }}>
                Unsaved changes
              </T>
              <Btn size="sm" style={{ background: 'transparent', color: '#fff', boxShadow: '0 0 0 1px rgba(255,255,255,0.35)' }}>
                Discard
              </Btn>
              <Btn size="sm" style={{ background: '#fff', color: K.ink }}>
                Save
              </Btn>
            </div>
            <Card pad={14}>
              <Field label="Title" value="Linen overshirt — sand" focused />
              <Field label="Price" value="89.00" suffix="USD" w={160} />
            </Card>
          </Canvas>,
          'Contextual save bar: appears on the first edit, stays visible while scrolling, and disappears once saved.',
        ),
        caution('Never mix models on one page, e.g. toggles that apply instantly next to fields that need Save. People can’t tell which of their changes are live.'),
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Messages & feedback                                                 */
/* ------------------------------------------------------------------ */

const feedback: Article = {
  id: 'feedback',
  group: 'Patterns',
  title: 'Messages and feedback',
  tint: '#fff1d6',
  lede: 'Feedback answers “did that work?” and “what do I need to know?”. Choose the pattern by urgency and scope, not by what looks nicest.',
  hero: (
    <Stack gap={10} w={270} align="flex-start">
      <Banner tone="warning" title="Payouts paused">
        Verify your bank account to resume.
      </Banner>
      <Toast action="Undo">3 orders archived</Toast>
    </Stack>
  ),
  related: ['toast', 'modal'],
  sections: [
    {
      id: 'choosing',
      title: 'Choosing the pattern',
      blocks: [
        specs(
          ['Pattern', 'Scope', 'Urgency', 'Persistence', 'Example'],
          ['Inline message', 'One field or element', 'Needs fixing now', 'Until fixed', '“Enter a valid postcode”'],
          ['Banner', 'Page or section', 'Important, not blocking', 'Until resolved or dismissed', '“Payouts paused: verify your bank account”'],
          ['Toast', 'The action just taken', 'Low', '4–6 s, auto-dismiss', '“Product saved” · “3 orders archived · Undo”'],
          ['Modal dialog', 'Whole task', 'Blocking decision', 'Until answered', '“Delete workspace?”'],
          ['Empty state', 'A whole view', 'Informational', 'Until there is content', '“No orders yet”'],
        ),
      ],
    },
    {
      id: 'toasts',
      title: 'Toasts',
      blocks: [
        list(
          'Confirm the outcome of an action the person just took. Keep it to one line: object + past-tense verb (“Invoice sent”).',
          'Offer **Undo** for reversible actions instead of asking for confirmation first.',
          'Never put errors that need action in a toast; it disappears before people can act. Use inline or a banner.',
          'One at a time, bottom-centre on web, above the navigation bar on mobile. Pause the timer on hover and focus.',
        ),
        dd(
          <Stack gap={10} align="center" w="100%">
            <Card w={240} pad={12}>
              <Row title="#1042 · Olivia Rhye" meta="Archived" last />
            </Card>
            <Toast action="Undo">Order archived</Toast>
          </Stack>,
          'act immediately and make it reversible from the confirmation.',
          <Stack gap={10} align="center" w="100%">
            <Toast error>Payment failed: card declined (code 51). Try another card.</Toast>
          </Stack>,
          'report a failure that needs action in something that vanishes in five seconds.',
        ),
      ],
    },
    {
      id: 'banners',
      title: 'Banners',
      blocks: [
        list(
          'Tone matches severity: info, success, warning, critical. Critical is for things that are broken now.',
          'Include the action that resolves the problem inside the banner.',
          'Only informational banners are dismissible. A warning that comes back after dismissal trains people to ignore banners.',
        ),
        dd(
          <Banner tone="critical" title="2 products can’t be sold" action={<Btn size="sm">Review products</Btn>}>
            Their tax category was removed. Choose a new category to list them again.
          </Banner>,
          'say what’s wrong, what it affects, and give the fix.',
          <Banner tone="critical" title="Error">
            Something went wrong. Please try again later.
          </Banner>,
          'show a red box that tells people nothing they can act on.',
        ),
      ],
    },
    {
      id: 'loading',
      title: 'Loading and progress',
      blocks: [
        p('Match the indicator to the wait. These thresholds come from decades of response-time research and still hold:'),
        specs(
          ['Wait', 'Show'],
          ['< 0.1 s', 'Nothing. It feels instant.'],
          ['0.1–1 s', 'Nothing, or a subtle inline state on the control that was used.'],
          ['1–3 s', 'Skeleton matching the final layout, or a spinner in place.'],
          ['3–10 s', 'Determinate progress with a label of what’s happening.'],
          ['> 10 s', 'Let people leave: run in the background and notify on completion.'],
        ),
        tip('Optimistic UI makes most writes feel instant: update the screen immediately, send the request, and roll back with an error only if it fails.'),
      ],
    },
    {
      id: 'writing',
      title: 'Writing messages',
      blocks: [
        list(
          'Lead with the outcome, then the reason, then the action: “Payouts paused. Your bank account couldn’t be verified. Update bank details.”',
          'Don’t blame (“You entered an invalid…”), apologise excessively, or joke in errors.',
          'Error codes are for support, not people. If you show one, put it after the plain explanation.',
        ),
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Authentication                                                      */
/* ------------------------------------------------------------------ */

const GoogleBtn = () => (
  <div style={{ height: 36, borderRadius: 4, border: '1px solid #747775', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, fontSize: 13, fontWeight: 500, color: '#1f1f1f', width: '100%' }}>
    <Icon name="Google" size={18} /> Continue with Google
  </div>
);
const AppleBtn = () => (
  <div style={{ height: 36, borderRadius: 4, background: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontSize: 13, fontWeight: 500, color: '#fff', width: '100%' }}>
    <Icon name="Apple" size={16} /> Continue with Apple
  </div>
);
const Or = () => (
  <Stack row gap={10} align="center">
    <span style={{ flex: 1, height: 1, background: K.line }} />
    <T s={12} c={K.faint}>or</T>
    <span style={{ flex: 1, height: 1, background: K.line }} />
  </Stack>
);

const auth: Article = {
  id: 'authentication',
  group: 'Patterns',
  title: 'Authentication',
  tint: '#e9e6ff',
  lede: 'Sign-up and sign-in are the most-abandoned screens in most products. Remove every field you can, follow each provider’s rules exactly, and never fight password managers.',
  hero: (
    <Card pad={16} w={250}>
      <T w={600} s={15}>Create your account</T>
      <GoogleBtn />
      <Or />
      <Field label="Work email" placeholder="you@company.com" />
      <Btn kind="primary" full>
        Continue with email
      </Btn>
    </Card>
  ),
  related: ['button', 'input'],
  sections: [
    {
      id: 'sign-up',
      title: 'Sign-up',
      blocks: [
        list(
          'Ask for the **email first** and nothing else. Name, company and role can come after the account exists, inside the product, where people can see why you’re asking.',
          'Put **social providers above** the email form with an “or” divider. Google’s branding guidelines require its button to be at least as prominent as other providers, using the unmodified four-colour G on white with the label “Continue with Google”.',
          'On iOS, App Store guideline 4.8 requires offering a privacy-focused option such as **Sign in with Apple** when you offer other third-party sign-ins; Apple’s HIG asks for it to be no less prominent than the others.',
        ),
        dd(
          <Card pad={16} w={250}>
            <T w={600} s={15}>Create your account</T>
            <Stack gap={8}>
              <GoogleBtn />
              <AppleBtn />
            </Stack>
            <Or />
            <Field label="Work email" placeholder="you@company.com" />
            <Btn kind="primary" full>
              Continue with email
            </Btn>
          </Card>,
          'offer one-tap providers first, at equal size, then a single email field.',
          <Card pad={16} w={250}>
            <T w={600} s={15}>Create your account</T>
            <Stack row gap={8}>
              <Field label="First name" value="" />
              <Field label="Last name" value="" />
            </Stack>
            <Field label="Email" />
            <Field label="Password" />
            <Field label="Confirm password" />
            <Btn kind="primary" full>
              Sign up
            </Btn>
            <T s={11.5} c={K.blue}>Or sign in with Google</T>
          </Card>,
          'front-load five fields and demote the fastest option to a text link at the bottom.',
        ),
      ],
    },
    {
      id: 'sign-in',
      title: 'Sign-in',
      blocks: [
        list(
          '**Identifier first:** ask for the email, then route to the right method (password, SSO, passkey or magic link). This is how Google, Microsoft and Slack handle enterprise SSO.',
          'Place “Forgot password?” beside the password **label**, not under the button where it competes with sign-up.',
          'On failure, say “Email or password is incorrect”. Revealing which one was wrong helps attackers enumerate accounts.',
          'Show the account being signed into after step one (“maya@fieldnote.app · Change”) so people can catch a wrong address.',
        ),
      ],
    },
    {
      id: 'passwords',
      title: 'Passwords and codes',
      blocks: [
        list(
          'Provide a **show password** toggle instead of a “confirm password” field.',
          'Show requirements before typing and tick them off live. Prefer length over composition rules.',
          'Never block paste. Password managers and people with motor impairments depend on it.',
          'Set `autocomplete="new-password"` on sign-up and `current-password` on sign-in so managers generate and fill correctly.',
          'For one-time codes, use a **single** input with `autocomplete="one-time-code"`; six separate boxes break paste and autofill unless carefully engineered.',
        ),
        dd(
          <Stack gap={10} w={240}>
            <Field label="Verification code" value="482 913" mono help="Sent to +91 •••• 3210. Code expires in 10 minutes." />
            <Btn kind="primary" full>
              Verify
            </Btn>
          </Stack>,
          'use one field that accepts paste and SMS autofill.',
          <Stack gap={10} w={240}>
            <T s={13} w={500}>Verification code</T>
            <Stack row gap={6}>
              {['4', '8', '2', '', '', ''].map((d, i) => (
                <div key={i} style={{ width: 34, height: 40, borderRadius: 8, border: `1px solid ${i === 3 ? K.ink : K.field}`, display: 'grid', placeItems: 'center', fontSize: 16 }}>
                  {d}
                </div>
              ))}
            </Stack>
          </Stack>,
          'split the code into boxes that break when people paste or the OS autofills.',
        ),
      ],
    },
    {
      id: 'passkeys',
      title: 'Passkeys and magic links',
      blocks: [
        p('Offer **passkeys** where you can: they’re phishing-resistant and faster than any password. Magic links remove passwords but open in whatever browser the mail client chooses, which breaks sign-in on a different device; pair them with a code people can type instead.'),
        note('“Remember me” is a security decision as much as a UX one. Default it on for consumer mobile apps, off for admin tools likely to be used on shared machines.'),
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Empty states & onboarding                                           */
/* ------------------------------------------------------------------ */

const onboarding: Article = {
  id: 'empty-states',
  group: 'Patterns',
  title: 'Empty states and onboarding',
  tint: '#ffe4ec',
  lede: 'An empty screen is the most valuable real estate in your product: it’s where people decide whether to invest. Show what will be here, why it matters, and the single next step.',
  hero: (
    <Card pad={18} w={250} style={{ alignItems: 'center', textAlign: 'center' }}>
      <IconTile name="Inbox" size={44} bg="#ffe4ec" color="#b8325c" />
      <T w={600}>No orders yet</T>
      <T s={12.5} c={K.sub}>Orders appear here as soon as customers check out.</T>
      <Btn kind="primary">Share your store</Btn>
    </Card>
  ),
  sections: [
    {
      id: 'anatomy',
      title: 'Anatomy of an empty state',
      blocks: [
        steps('A visual that hints at the content (optional, keep it small).', 'A headline naming what will live here.', 'One sentence on the value, or what triggers content to appear.', 'One primary action, plus an optional secondary (import, learn more).'),
        dd(
          <Card pad={18} w={250} style={{ alignItems: 'center', textAlign: 'center' }}>
            <IconTile name="Users" size={44} />
            <T w={600}>Invite your team</T>
            <T s={12.5} c={K.sub}>Everyone you invite can comment, approve and publish.</T>
            <Stack row gap={8}>
              <Btn kind="primary" icon="UserPlus">Invite people</Btn>
              <Btn kind="plain">Import CSV</Btn>
            </Stack>
          </Card>,
          'explain the benefit and offer one clear way to fill the space.',
          <Table cols={['Name', 'Email', 'Role', 'Last active']} rows={[[<T c={K.faint}>No data</T>, '', '', '']]} />,
          'render the table chrome with “No data”. It looks broken and tells people nothing about what to do.',
        ),
      ],
    },
    {
      id: 'types',
      title: 'Types of empty state',
      blocks: [
        specs(
          ['Type', 'Message', 'Action'],
          ['First use', 'What this is and why it matters', 'Create the first item, or load sample data'],
          ['No results', 'Echo the query and filters', '“Clear filters”, suggest a broader search'],
          ['All done', 'Celebrate briefly (“Inbox zero”)', 'Usually none'],
          ['Error / no access', 'What went wrong, who can help', 'Retry, or “Request access”'],
        ),
      ],
    },
    {
      id: 'checklists',
      title: 'Setup checklists',
      blocks: [
        list(
          'Three to five steps, each completable in under a few minutes, ordered by value, not by data dependency.',
          '**Start people with progress**: count account creation as step one. A bar that is already 20% full gets finished more often than one at 0%.',
          'Let people dismiss the checklist, and remove it once complete. Permanent checklists become banner blindness.',
        ),
        ex(
          <Card w={300} pad={16}>
            <Stack row justify="space-between" align="center">
              <T w={600}>Set up your store</T>
              <T s={12} c={K.sub}>2 of 5</T>
            </Stack>
            <div style={{ height: 6, borderRadius: 3, background: '#ebebeb' }}>
              <div style={{ width: '40%', height: 6, borderRadius: 3, background: K.ink }} />
            </div>
            {[
              ['Create your account', true],
              ['Add your first product', true],
              ['Choose a theme', false],
              ['Set up payments', false],
            ].map(([t, done]) => (
              <Stack key={t as string} row gap={10} align="center">
                <span style={{ width: 18, height: 18, borderRadius: 9, display: 'grid', placeItems: 'center', background: done ? K.ink : '#fff', border: `1.5px solid ${done ? K.ink : K.field}`, color: '#fff' }}>{done && <Check size={11} strokeWidth={3} />}</span>
                <T c={done ? K.sub : K.ink} style={{ textDecoration: done ? 'line-through' : undefined }}>
                  {t as string}
                </T>
              </Stack>
            ))}
          </Card>,
          'Two steps are already done the moment the checklist appears, which pulls people toward the finish (goal-gradient effect).',
        ),
      ],
    },
    {
      id: 'tours',
      title: 'Tours and tooltips',
      blocks: [
        p('Product tours are mostly skipped and quickly forgotten. Prefer **contextual** help: a single tooltip the first time someone reaches a feature, an inline hint in an empty state, or sample content that teaches by example. If you must run a tour, keep it under four steps, make Skip always visible, and let people replay it from help.'),
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Tables & lists                                                      */
/* ------------------------------------------------------------------ */

const tables: Article = {
  id: 'tables',
  group: 'Patterns',
  title: 'Data tables and lists',
  tint: '#e3f1f4',
  lede: 'Tables are for comparing; lists are for scanning. Most table problems are alignment, density and actions living in the wrong place.',
  hero: (
    <div style={{ width: 290 }}>
      <Table
        cols={['Customer', 'Orders', 'Spent']}
        num={[1, 2]}
        rows={[
          ['Olivia Rhye', '12', '$1,240.00'],
          ['Phoenix Baker', '3', '$86.50'],
          ['Lana Steiner', '27', '$2,105.00'],
        ]}
      />
    </div>
  ),
  related: ['table', 'list row'],
  sections: [
    {
      id: 'table-or-list',
      title: 'Table or list?',
      blocks: [
        p('Use a **table** when people compare items across the same attributes (spend, status, date). Use a **list** when they scan for one item and open it (messages, files, people). On mobile, tables almost always become lists: show the two or three attributes that identify a row and move the rest into the detail view.'),
      ],
    },
    {
      id: 'alignment',
      title: 'Alignment and numbers',
      blocks: [
        list(
          'Left-align text, **right-align numbers**, and align headers with their column’s content.',
          'Use tabular figures so digits line up, and the same number of decimals in a column.',
          'Put units in the header (“Spent (USD)”) instead of repeating them in every cell, unless currencies are mixed.',
        ),
        dd(
          <div style={{ width: 260 }}>
            <Table cols={['Customer', 'Spent']} num={[1]} rows={[['Olivia Rhye', '$1,240.00'], ['Phoenix Baker', '$86.50'], ['Lana Steiner', '$12,105.00']]} />
          </div>,
          'right-align amounts so magnitudes are comparable at a glance.',
          <div style={{ width: 260 }}>
            <Table cols={['Customer', 'Spent']} rows={[['Olivia Rhye', '$1,240'], ['Phoenix Baker', '$86.5'], ['Lana Steiner', '$12,105.00']]} />
          </div>,
          'left-align numbers with inconsistent decimals. $12,105 reads as smaller than $86.5.',
        ),
      ],
    },
    {
      id: 'actions',
      title: 'Row actions and bulk actions',
      blocks: [
        list(
          'Make the **whole row** open the item. A tiny “View” link wastes the biggest target on the page.',
          'Show row actions in an overflow menu (or on hover for power users), never as a column of primary buttons.',
          'When rows are selected, replace the table header with a **bulk action bar** that states the count (“3 selected”) and the available actions.',
        ),
        ex(
          <div style={{ width: 420 }}>
            <Table
              select
              selected={[0, 2]}
              cols={['Order', 'Customer', 'Total']}
              num={[2]}
              rows={[
                ['#1042', 'Olivia Rhye', '$248.00'],
                ['#1041', 'Phoenix Baker', '$96.00'],
                ['#1040', 'Lana Steiner', '$312.00'],
              ]}
              header={
                <Stack row gap={8} align="center" style={{ padding: '8px 12px', background: '#f1f1f1' }}>
                  <T w={600} s={12.5}>2 selected</T>
                  <div style={{ flex: 1 }} />
                  <Btn size="sm">Mark as fulfilled</Btn>
                  <Btn size="sm">Print labels</Btn>
                  <Btn size="sm" kind="plain">
                    <More />
                  </Btn>
                </Stack>
              }
            />
          </div>,
          'Selection turns the header into a bulk action bar with an explicit count.',
        ),
      ],
    },
    {
      id: 'sort-filter',
      title: 'Sorting, filtering and pagination',
      blocks: [
        list(
          'Show the active sort with an arrow in its header; default to the sort people need most (usually newest first).',
          'Show active filters as removable chips above the table with “Clear all”. Hidden filters cause “where did my data go?” tickets.',
          'Use **pagination** (or “Load more”) when people need to keep their place or return to an item; infinite scroll suits feeds, not work queues.',
          'Keep the header sticky and, for wide tables, the first column too.',
        ),
      ],
    },
    {
      id: 'loading-tables',
      title: 'Loading and empty tables',
      blocks: [p('Load with **skeleton rows** that match the real column layout, so nothing shifts when data arrives. For filtered results with no matches, keep the filters visible and offer to clear them; see [Empty states](#/guidelines/empty-states).')],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Destructive actions                                                 */
/* ------------------------------------------------------------------ */

const destructive: Article = {
  id: 'destructive-actions',
  group: 'Patterns',
  title: 'Destructive actions',
  tint: '#fde4e2',
  lede: 'The safest destructive action is one that can be undone. Confirmation dialogs are a last resort, and when you use one, it has to name exactly what will be lost.',
  hero: (
    <Card pad={16} w={260}>
      <T w={600}>Delete “Summer campaign”?</T>
      <T s={12.5} c={K.sub}>This deletes 14 ads and their reporting history. This can’t be undone.</T>
      <Stack row gap={8} justify="flex-end">
        <Btn>Cancel</Btn>
        <Btn kind="critical">Delete campaign</Btn>
      </Stack>
    </Card>
  ),
  related: ['modal', 'toast'],
  sections: [
    {
      id: 'ladder',
      title: 'Match friction to risk',
      blocks: [
        specs(
          ['Risk', 'Pattern', 'Example'],
          ['Reversible', 'Act immediately, toast with **Undo**', 'Archive an email, remove a tag'],
          ['Recoverable', 'Act immediately, move to Trash for 30 days', 'Delete a file or product'],
          ['Irreversible', 'Confirmation dialog naming the object and consequence', 'Delete a campaign with history'],
          ['Irreversible, high impact', 'Type the name to confirm', 'Delete a workspace, wipe a database'],
        ),
        p('Over-confirming is its own failure: when every action asks “Are you sure?”, people click through by reflex and the one dialog that matters gets the same treatment.'),
      ],
    },
    {
      id: 'confirm',
      title: 'Writing the confirmation',
      blocks: [
        list(
          'Title is a question naming the object: “Delete ‘Summer campaign’?”',
          'Body states what else is affected and whether it can be recovered.',
          'The destructive button repeats the verb and object (“Delete campaign”), styled critical. The safe option is “Cancel” and receives initial focus.',
        ),
        dd(
          <Dialog
            title="Delete 3 products?"
            actions={
              <>
                <Btn>Cancel</Btn>
                <Btn kind="critical">Delete products</Btn>
              </>
            }
          >
            <T s={12.5} c={K.sub}>They’ll be removed from 2 collections and your online store. You can restore them from Trash for 30 days.</T>
          </Dialog>,
          'name the count, the side-effects and the recovery path.',
          <Dialog
            title="Confirm"
            actions={
              <>
                <Btn>Cancel</Btn>
                <Btn kind="primary">OK</Btn>
              </>
            }
          >
            <T s={12.5} c={K.sub}>Are you sure you want to proceed?</T>
          </Dialog>,
          'ask a generic question with a neutral “OK”. Nothing says something will be destroyed.',
        ),
      ],
    },
    {
      id: 'type-to-confirm',
      title: 'Type to confirm',
      blocks: [
        p('For irreversible actions with wide impact, ask people to type the object’s name. It forces them to read which thing they are destroying, which is the actual failure mode (deleting the wrong workspace), not a lack of commitment.'),
        ex(
          <Card w={300} pad={16}>
            <T w={600}>Delete workspace “Loom & Leaf”?</T>
            <T s={12.5} c={K.sub}>All 24 members lose access and 1,248 orders are permanently deleted.</T>
            <Field label="Type Loom & Leaf to confirm" value="Loom & Le" focused />
            <Btn kind="critical" full disabled>
              Delete workspace
            </Btn>
          </Card>,
          'The button activates only when the name matches exactly. (A justified case for a disabled button: the requirement is stated right above it.)',
        ),
      ],
    },
    {
      id: 'placement-destructive',
      title: 'Placement',
      blocks: [
        p('Keep destructive actions **away** from frequent ones. Easy-to-hit targets are also easy to hit by accident: put Delete in an overflow menu or a “Danger zone” at the end of settings, never next to Save.'),
      ],
    },
  ],
};

export const PATTERNS = [actions, forms, feedback, auth, onboarding, tables, destructive];
