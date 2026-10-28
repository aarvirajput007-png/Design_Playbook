/**
 * Code templates for kit k01 — "Auth & onboarding" (renderer `kit-auth` in k01.tsx).
 * One generator switching on `spec.kind`; each kind returns a full, honest screen:
 * React + Tailwind page component, SwiftUI view, Jetpack Compose (Material 3) screen.
 */
import type { ComponentSpec } from '../types';
import { num, str } from './util';

type Lang = 'react' | 'swiftui' | 'compose';
type Gen = (s: ComponentSpec) => Record<Lang, string>;

const q = (x: string) => JSON.stringify(x);
const pipes = (s: ComponentSpec, k: string) => (str(s, k) ? str(s, k).split('|').map((x) => x.trim()) : []);
const parts = (x: string) => x.split('::').map((y) => y.trim());

function swiftColor(hex: string): string {
  const h = hex.replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(h)) return '.accentColor';
  const [r, g, b] = [0, 2, 4].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(3));
  return `Color(red: ${r}, green: ${g}, blue: ${b})`;
}
function kColor(hex: string): string {
  const h = hex.replace('#', '');
  return /^[0-9a-f]{6}$/i.test(h) ? `Color(0xFF${h.toUpperCase()})` : 'MaterialTheme.colorScheme.primary';
}

/* ------------------------------------------------------------------ 1 · welcome */

const welcome: Gen = (s) => {
  const email = str(s, 'email', 'maya@fieldnote.app');
  const headline = str(s, 'headline', 'Research notes that organise themselves');
  const sub = str(s, 'sub', 'Capture interviews, papers and ideas — Fieldnote links them for you.');
  const cta = str(s, 'cta', 'Continue');
  const google = str(s, 'google', 'Continue with Google');
  const apple = str(s, 'apple', 'Continue with Apple');
  return {
    react: `import { useState } from 'react';
import { ArrowRight, NotebookPen } from 'lucide-react';
import { GoogleMark, AppleMark } from './brand-marks'; // your brand SVGs

export function WelcomePage({ onContinue }: { onContinue: (email: string) => void }) {
  const [email, setEmail] = useState(${q(email)});

  return (
    <div className="flex min-h-screen bg-white">
      {/* Brand panel */}
      <aside className="hidden w-[480px] flex-col justify-between bg-[#13152a] p-10 text-white lg:flex [background-image:radial-gradient(90%_70%_at_10%_0%,rgba(94,106,210,0.55),transparent_60%),radial-gradient(80%_60%_at_100%_100%,rgba(45,186,169,0.32),transparent_60%)]">
        <div className="flex items-center gap-2.5">
          <span className="grid size-7 place-items-center rounded-lg bg-white/15"><NotebookPen size={16} aria-hidden /></span>
          <span className="text-lg font-semibold tracking-tight">Fieldnote</span>
        </div>
        <div className="flex flex-col gap-4">
          <h1 className="text-[40px] font-semibold leading-[1.12] tracking-tight">${headline}</h1>
          <p className="max-w-[360px] text-[15px] leading-relaxed text-white/70">${sub}</p>
        </div>
        <figure className="rounded-xl border border-white/15 bg-white/10 p-5 backdrop-blur-xl">
          <blockquote className="text-sm leading-normal text-white/90">${str(s, 'quote', '“Fieldnote replaced four tools for our research team.”')}</blockquote>
          <figcaption className="mt-2.5 text-[12.5px] text-white/55">${str(s, 'quoteBy', 'Dana Keller · Head of UX, Northwind Labs')}</figcaption>
        </figure>
      </aside>

      {/* Sign-in form: one door for sign-in and sign-up */}
      <main className="flex flex-1 items-center justify-center p-6">
        <form className="flex w-[360px] flex-col gap-4" onSubmit={(e) => { e.preventDefault(); onContinue(email); }}>
          <div>
            <h2 className="text-[22px] font-semibold tracking-tight text-[#101828]">Welcome to Fieldnote</h2>
            <p className="mt-1 text-sm text-[#667085]">Sign in, or we’ll create your account.</p>
          </div>
          <button type="button" className="flex h-[42px] items-center justify-center gap-2.5 rounded-[10px] border border-[#d0d5dd] bg-white text-sm font-medium text-[#1f1f1f] hover:bg-[#f9fafb]">
            <GoogleMark className="size-[18px]" aria-hidden /> ${google}
          </button>
          <button type="button" className="flex h-[42px] items-center justify-center gap-2.5 rounded-[10px] bg-[#101828] text-sm font-medium text-white hover:bg-[#1d2939]">
            <AppleMark className="size-[18px]" aria-hidden /> ${apple}
          </button>
          <div className="flex items-center gap-3 text-xs text-[#98a2b3]" role="separator"><span className="h-px flex-1 bg-[#eaecf0]" />or continue with email<span className="h-px flex-1 bg-[#eaecf0]" /></div>
          <label className="flex flex-col gap-1.5">
            <span className="text-[13px] font-medium text-[#101828]">Work email</span>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required
              className="h-[42px] rounded-lg border border-[#d0d5dd] px-3 text-sm text-[#101828] shadow-[inset_0_1px_2px_rgba(16,24,40,0.04)] focus:border-[${str(s, 'accent', '#5e6ad2')}] focus:outline-none focus:ring-4 focus:ring-[${str(s, 'accent', '#5e6ad2')}]/15" />
          </label>
          <button type="submit" className="flex h-11 items-center justify-center gap-2 rounded-[10px] bg-[${str(s, 'accent', '#5e6ad2')}] text-sm font-semibold text-white hover:opacity-95">
            ${cta} <ArrowRight size={16} aria-hidden />
          </button>
          <p className="text-xs leading-normal text-[#667085]">By continuing you agree to the <a href="/terms" className="font-medium text-[${str(s, 'accent', '#5e6ad2')}]">Terms of Service</a> and <a href="/privacy" className="font-medium text-[${str(s, 'accent', '#5e6ad2')}]">Privacy Policy</a>.</p>
        </form>
      </main>
    </div>
  );
}`,
    swiftui: `import SwiftUI
import AuthenticationServices

struct WelcomeView: View {
    @State private var email = ${q(email)}
    let onContinue: (String) -> Void

    var body: some View {
        VStack(spacing: 0) {
            Spacer()
            VStack(spacing: 14) {
                Image(systemName: "note.text")
                    .font(.system(size: 30, weight: .semibold))
                    .foregroundStyle(.white)
                    .frame(width: 64, height: 64)
                    .background(${swiftColor(str(s, 'accent', '#007aff'))}, in: RoundedRectangle(cornerRadius: 15, style: .continuous))
                Text("Fieldnote").font(.system(size: 28, weight: .bold))
                Text(${q(sub)})
                    .font(.body).foregroundStyle(.secondary)
                    .multilineTextAlignment(.center)
            }
            .padding(.horizontal, 32)
            Spacer()
            VStack(spacing: 10) {
                // Apple first: App Store guideline 4.8 asks for at least parity
                SignInWithAppleButton(.continue) { _ in } onCompletion: { _ in }
                    .signInWithAppleButtonStyle(.black)
                    .frame(height: 50)
                Button { /* Google OAuth */ } label: {
                    Label(${q(google)}, image: "google.mark")
                        .frame(maxWidth: .infinity, minHeight: 50)
                }
                .buttonStyle(.bordered)
                Text("or").font(.caption).foregroundStyle(.tertiary)
                TextField("Email", text: $email)
                    .textContentType(.emailAddress)
                    .keyboardType(.emailAddress)
                    .textInputAutocapitalization(.never)
                    .padding(.horizontal, 16).frame(height: 44)
                    .background(Color(.systemBackground), in: RoundedRectangle(cornerRadius: 10))
                Button { onContinue(email) } label: {
                    Text(${q(cta)}).frame(maxWidth: .infinity, minHeight: 50)
                }
                .buttonStyle(.borderedProminent)
            }
            .padding(20)
        }
        .background(Color(.systemGroupedBackground))
    }
}`,
    compose: `@Composable
fun WelcomeScreen(onContinue: (String) -> Unit) {
    var email by rememberSaveable { mutableStateOf(${q(email)}) }
    val accent = ${kColor(str(s, 'accent', '#6750a4'))}

    Column(
        modifier = Modifier.fillMaxSize().background(Color(0xFFFEF7FF)).padding(20.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Spacer(Modifier.weight(1f))
        Surface(color = accent, shape = CircleShape, modifier = Modifier.size(64.dp)) {
            Icon(Icons.Outlined.EditNote, contentDescription = null, tint = Color.White, modifier = Modifier.padding(16.dp))
        }
        Spacer(Modifier.height(14.dp))
        Text("Fieldnote", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold)
        Text(
            ${q(sub)},
            style = MaterialTheme.typography.bodyLarge,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            textAlign = TextAlign.Center
        )
        Spacer(Modifier.weight(1f))
        // Google leads on Android; white fill + 1dp #747775 stroke per brand spec
        OutlinedButton(onClick = { /* Credential Manager */ }, modifier = Modifier.fillMaxWidth().height(48.dp)) {
            Icon(painterResource(R.drawable.google_g), contentDescription = null, tint = Color.Unspecified, modifier = Modifier.size(18.dp))
            Spacer(Modifier.width(10.dp))
            Text(${q(google)})
        }
        Spacer(Modifier.height(10.dp))
        Button(
            onClick = { /* Apple OAuth */ },
            modifier = Modifier.fillMaxWidth().height(48.dp),
            colors = ButtonDefaults.buttonColors(containerColor = Color.Black)
        ) { Text(${q(apple)}) }
        Spacer(Modifier.height(14.dp))
        OutlinedTextField(
            value = email, onValueChange = { email = it },
            label = { Text("Email") }, singleLine = true,
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email),
            modifier = Modifier.fillMaxWidth()
        )
        Spacer(Modifier.height(12.dp))
        Button(onClick = { onContinue(email) }, modifier = Modifier.fillMaxWidth().height(48.dp)) { Text(${q(cta)}) }
        Spacer(Modifier.height(12.dp))
    }
}`,
  };
};

/* ------------------------------------------------------------------ 2 · create account */

const createAccount: Gen = (s) => {
  const email = str(s, 'email', 'maya@fieldnote.app');
  const cta = str(s, 'cta', 'Create account');
  const reqs = pipes(s, 'reqs').map(parts);
  return {
    react: `import { useMemo, useState } from 'react';
import { Check, CheckCircle2, Circle, Eye, EyeOff } from 'lucide-react';

const REQUIREMENTS = [
  { label: 'At least 8 characters', test: (p: string) => p.length >= 8 },
  { label: 'One number or symbol', test: (p: string) => /[\\d\\W]/.test(p) },
  { label: 'Not your email address', test: (p: string, email: string) => p.length > 0 && p !== email },
];

export function CreateAccountPage({ email = ${q(email)}, onSubmit }: { email?: string; onSubmit: (password: string) => void }) {
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const passed = useMemo(() => REQUIREMENTS.map((r) => r.test(password, email)), [password, email]);
  const strength = passed.filter(Boolean).length + (password.length >= 12 ? 1 : 0); // 0–4
  const label = ['Too weak', 'Weak', 'Okay', 'Good', 'Strong'][strength];
  const tone = strength >= 3 ? '#12b76a' : strength === 2 ? '#f79009' : '#f04438';

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fafafa] p-6">
      <form className="flex w-[440px] flex-col gap-5 rounded-2xl border border-[#eaecf0] bg-white p-8 shadow-sm"
        onSubmit={(e) => { e.preventDefault(); if (passed.every(Boolean)) onSubmit(password); }}>
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#101828]">${str(s, 'title', 'Create your account')}</h1>
          <p className="mt-1 text-[13.5px] text-[#667085]">One password, then you’re in — we verify the email next.</p>
        </div>
        <label className="flex flex-col gap-1.5">
          <span className="text-[13px] font-medium text-[#101828]">Work email</span>
          <span className="flex h-[42px] items-center gap-2 rounded-lg border border-[#d0d5dd] px-3 text-sm text-[#101828]">
            {email} <Check size={16} className="ml-auto text-[#12b76a]" aria-label="Email looks valid" />
          </span>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-[13px] font-medium text-[#101828]">Password</span>
          <span className="flex h-[42px] items-center rounded-lg border border-[#d0d5dd] focus-within:border-[${str(s, 'accent', '#5e6ad2')}] focus-within:ring-4 focus-within:ring-[${str(s, 'accent', '#5e6ad2')}]/15">
            <input type={show ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password" aria-describedby="pw-reqs" className="h-full flex-1 bg-transparent px-3 text-sm outline-none" />
            <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} className="px-3 text-[#98a2b3]">
              {show ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </span>
        </label>
        <div aria-live="polite">
          <div className="flex gap-1">{[0, 1, 2, 3].map((i) => <span key={i} className="h-1 flex-1 rounded-full" style={{ background: i < strength ? tone : 'rgba(16,24,40,0.08)' }} />)}</div>
          <div className="mt-1.5 flex justify-between text-xs"><span className="text-[#667085]">Password strength</span><b style={{ color: tone }}>{label}</b></div>
        </div>
        <ul id="pw-reqs" className="flex flex-col gap-1.5">
          {REQUIREMENTS.map((r, i) => (
            <li key={r.label} className="flex items-center gap-2 text-[12.5px] text-[#667085]">
              {passed[i] ? <CheckCircle2 size={14} className="text-[#12b76a]" /> : <Circle size={14} className="text-[#98a2b3]" />} {r.label}
            </li>
          ))}
        </ul>
        <button type="submit" className="h-11 rounded-[10px] bg-[${str(s, 'accent', '#5e6ad2')}] text-sm font-semibold text-white disabled:opacity-50" disabled={!passed.every(Boolean)}>${cta}</button>
      </form>
    </main>
  );
}`,
    swiftui: `import SwiftUI

struct CreateAccountView: View {
    let email: String
    @State private var password = ""
    let onSubmit: (String) -> Void

    private var requirements: [(String, Bool)] {[
        ${reqs.map(([label]) => `(${q(label)}, check(${q(label)}))`).join(',\n        ')}
    ]}
    private var strength: Int { requirements.filter(\\.1).count + (password.count >= 12 ? 1 : 0) }

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    LabeledContent(email) { Image(systemName: "checkmark").foregroundStyle(.green) }
                    SecureField("Password", text: $password)
                        .textContentType(.newPassword)
                } footer: {
                    VStack(alignment: .leading, spacing: 8) {
                        StrengthMeter(level: strength) // 4 segments, green at 3+
                        ForEach(requirements, id: \\.0) { req in
                            Label(req.0, systemImage: req.1 ? "checkmark.circle.fill" : "circle")
                                .foregroundStyle(req.1 ? .secondary : .tertiary)
                        }
                    }
                    .padding(.top, 4)
                }
            }
            .navigationTitle("Create account")
            .safeAreaInset(edge: .bottom) {
                Button { onSubmit(password) } label: {
                    Text(${q(cta)}).frame(maxWidth: .infinity, minHeight: 50)
                }
                .buttonStyle(.borderedProminent)
                .disabled(requirements.contains { !$0.1 })
                .padding(20)
            }
        }
    }

    private func check(_ rule: String) -> Bool {
        switch rule {
        case let r where r.contains("8"): return password.count >= 8
        case let r where r.contains("number"): return password.rangeOfCharacter(from: .decimalDigits.union(.symbols)) != nil
        default: return !password.isEmpty && password != email
        }
    }
}`,
    compose: `@Composable
fun CreateAccountScreen(email: String = ${q(email)}, step: Int = 1, onSubmit: (String) -> Unit) {
    var password by rememberSaveable { mutableStateOf("") }
    var show by rememberSaveable { mutableStateOf(false) }
    val requirements = listOf(
        "At least 8 characters" to (password.length >= 8),
        "One number or symbol" to password.any { !it.isLetter() },
        "Not your email address" to (password.isNotEmpty() && password != email),
    )
    val strength = requirements.count { it.second } + if (password.length >= 12) 1 else 0

    Scaffold(
        topBar = {
            Column {
                TopAppBar(
                    title = { Text("Create account") },
                    navigationIcon = { IconButton(onClick = {}) { Icon(Icons.AutoMirrored.Outlined.ArrowBack, "Back") } },
                )
                LinearProgressIndicator(progress = { step / 5f }, modifier = Modifier.fillMaxWidth())
            }
        },
        bottomBar = {
            Button(
                onClick = { onSubmit(password) },
                enabled = requirements.all { it.second },
                modifier = Modifier.fillMaxWidth().padding(20.dp).height(48.dp)
            ) { Text(${q(cta)}) }
        }
    ) { padding ->
        Column(Modifier.padding(padding).padding(horizontal = 20.dp, vertical = 16.dp), verticalArrangement = Arrangement.spacedBy(18.dp)) {
            OutlinedTextField(
                value = email, onValueChange = {}, readOnly = true, label = { Text("Email") },
                trailingIcon = { Icon(Icons.Outlined.Check, "Verified format", tint = Color(0xFF2E7D32)) },
                modifier = Modifier.fillMaxWidth()
            )
            OutlinedTextField(
                value = password, onValueChange = { password = it },
                label = { Text("Password") }, singleLine = true,
                visualTransformation = if (show) VisualTransformation.None else PasswordVisualTransformation(),
                trailingIcon = {
                    IconButton(onClick = { show = !show }) {
                        Icon(if (show) Icons.Outlined.VisibilityOff else Icons.Outlined.Visibility, "Toggle visibility")
                    }
                },
                supportingText = { Text("Strength: " + listOf("Too weak", "Weak", "Okay", "Good", "Strong")[strength]) },
                modifier = Modifier.fillMaxWidth()
            )
            requirements.forEach { (label, done) ->
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Icon(
                        if (done) Icons.Outlined.CheckCircle else Icons.Outlined.Circle,
                        contentDescription = null, modifier = Modifier.size(14.dp),
                        tint = if (done) Color(0xFF2E7D32) else MaterialTheme.colorScheme.outline
                    )
                    Text(label, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
            }
        }
    }
}`,
  };
};

/* ------------------------------------------------------------------ 3 · verify */

const verify: Gen = (s) => {
  const email = str(s, 'email', 'maya@fieldnote.app');
  const resend = num(s, 'resendIn', 24);
  const cta = str(s, 'cta', 'Verify');
  return {
    react: `import { useEffect, useRef, useState } from 'react';
import { Clock, MailOpen } from 'lucide-react';

export function VerifyEmailPage({ email = ${q(email)}, onVerify }: { email?: string; onVerify: (code: string) => void }) {
  const [digits, setDigits] = useState<string[]>(Array(6).fill(''));
  const [resendIn, setResendIn] = useState(30);
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (resendIn <= 0) return;
    const id = setInterval(() => setResendIn((v) => v - 1), 1000);
    return () => clearInterval(id);
  }, [resendIn]);

  const setDigit = (i: number, v: string) => {
    const next = [...digits];
    next[i] = v.replace(/\\D/g, '').slice(-1);
    setDigits(next);
    if (next[i] && i < 5) refs.current[i + 1]?.focus(); // auto-advance
    if (next.every(Boolean)) onVerify(next.join(''));
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fafafa] p-6">
      <div className="flex w-[440px] flex-col items-center gap-5 rounded-2xl border border-[#eaecf0] bg-white p-8 shadow-sm">
        <span className="grid size-12 place-items-center rounded-xl bg-[${str(s, 'accent', '#5e6ad2')}]/10 text-[${str(s, 'accent', '#5e6ad2')}]"><MailOpen size={24} /></span>
        <div className="text-center">
          <h1 className="text-xl font-semibold tracking-tight text-[#101828]">Check your email</h1>
          <p className="mt-1 text-[13.5px] text-[#667085]">We sent a 6-digit code to <b className="text-[#101828]">{email}</b></p>
        </div>
        <div className="flex gap-2.5" role="group" aria-label="6-digit verification code">
          {digits.map((d, i) => (
            <input key={i} ref={(el) => { refs.current[i] = el; }} value={d} onChange={(e) => setDigit(i, e.target.value)}
              inputMode="numeric" autoComplete={i === 0 ? 'one-time-code' : 'off'} aria-label={\`Digit \${i + 1}\`}
              className="h-14 w-12 rounded-[10px] border border-[#d0d5dd] text-center text-[22px] font-semibold tabular-nums focus:border-[${str(s, 'accent', '#5e6ad2')}] focus:outline-none focus:ring-4 focus:ring-[${str(s, 'accent', '#5e6ad2')}]/15" />
          ))}
        </div>
        <p className="flex items-center gap-1.5 text-[13px] text-[#667085]" aria-live="polite">
          <Clock size={13} /> {resendIn > 0 ? <>Resend code in <b className="tabular-nums text-[#101828]">0:{String(resendIn).padStart(2, '0')}</b></> : <button className="font-medium text-[${str(s, 'accent', '#5e6ad2')}]">Resend code</button>}
        </p>
        <button onClick={() => onVerify(digits.join(''))} disabled={digits.some((d) => !d)}
          className="h-11 w-full rounded-[10px] bg-[${str(s, 'accent', '#5e6ad2')}] text-sm font-semibold text-white disabled:opacity-50">${cta}</button>
        <button className="text-[13px] font-medium text-[${str(s, 'accent', '#5e6ad2')}]">Use a different email</button>
      </div>
    </main>
  );
}`,
    swiftui: `import SwiftUI

struct VerifyEmailView: View {
    let email: String
    @State private var code = ""
    @State private var resendIn = ${resend}
    @FocusState private var focused: Bool
    let onVerify: (String) -> Void
    private let timer = Timer.publish(every: 1, on: .main, in: .common).autoconnect()

    var body: some View {
        NavigationStack {
            VStack(spacing: 18) {
                // Hidden field: .oneTimeCode makes "From Messages" autofill offer the code
                TextField("", text: $code)
                    .textContentType(.oneTimeCode)
                    .keyboardType(.numberPad)
                    .focused($focused)
                    .opacity(0.01).frame(height: 1)
                HStack(spacing: 8) {
                    ForEach(0..<6, id: \\.self) { i in
                        Text(digit(at: i))
                            .font(.system(size: 24, weight: .semibold, design: .rounded))
                            .frame(width: 46, height: 54)
                            .background(Color(.systemBackground), in: RoundedRectangle(cornerRadius: 10))
                            .overlay(RoundedRectangle(cornerRadius: 10).strokeBorder(i == code.count ? Color.accentColor : Color(.separator), lineWidth: i == code.count ? 2 : 1))
                    }
                }
                .onTapGesture { focused = true }
                Text(resendIn > 0 ? "Resend code in 0:\\(String(format: "%02d", resendIn))" : "Resend code")
                    .font(.subheadline).foregroundStyle(.secondary)
                Spacer()
                Button { onVerify(code) } label: { Text(${q(cta)}).frame(maxWidth: .infinity, minHeight: 50) }
                    .buttonStyle(.borderedProminent)
                    .disabled(code.count < 6)
            }
            .padding(20)
            .background(Color(.systemGroupedBackground))
            .navigationTitle("Enter code")
            .navigationSubtitle("Sent to \\(email)")
            .onReceive(timer) { _ in if resendIn > 0 { resendIn -= 1 } }
            .onChange(of: code) { if code.count == 6 { onVerify(code) } }
        }
    }

    private func digit(at i: Int) -> String {
        guard i < code.count else { return " " }
        return String(Array(code)[i])
    }
}`,
    compose: `@Composable
fun VerifyEmailScreen(email: String = ${q(email)}, onVerify: (String) -> Unit) {
    var code by rememberSaveable { mutableStateOf("") }
    var resendIn by rememberSaveable { mutableIntStateOf(30) }
    LaunchedEffect(resendIn) { if (resendIn > 0) { delay(1_000); resendIn-- } }

    Scaffold(
        topBar = {
            Column {
                TopAppBar(
                    title = { Text("Verify your email") },
                    navigationIcon = { IconButton(onClick = {}) { Icon(Icons.AutoMirrored.Outlined.ArrowBack, "Back") } },
                )
                LinearProgressIndicator(progress = { 2 / 5f }, modifier = Modifier.fillMaxWidth())
            }
        },
        bottomBar = {
            Button(onClick = { onVerify(code) }, enabled = code.length == 6,
                modifier = Modifier.fillMaxWidth().padding(20.dp).height(48.dp)) { Text(${q(cta)}) }
        }
    ) { padding ->
        Column(
            Modifier.padding(padding).padding(20.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(18.dp)
        ) {
            Text("Enter the 6-digit code we sent to $email.", style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
            // BasicTextField drives six drawn boxes; SMS Retriever autofills via Autofill framework
            BasicTextField(
                value = code,
                onValueChange = { if (it.length <= 6 && it.all(Char::isDigit)) code = it },
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.NumberPassword),
                decorationBox = {
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        repeat(6) { i ->
                            val active = i == code.length
                            Box(
                                Modifier.size(46.dp, 54.dp)
                                    .border(if (active) 2.dp else 1.dp, if (active) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.outline, RoundedCornerShape(8.dp)),
                                contentAlignment = Alignment.Center
                            ) { Text(code.getOrNull(i)?.toString() ?: "", style = MaterialTheme.typography.headlineSmall) }
                        }
                    }
                }
            ) { it() }
            Text(
                if (resendIn > 0) "Resend code in 0:" + resendIn.toString().padStart(2, '0') else "Resend code",
                style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
    }
}`,
  };
};

/* ------------------------------------------------------------------ 4 · profile */

const profile: Gen = (s) => {
  const name = str(s, 'name', 'Maya Chen');
  const role = str(s, 'role', 'Product designer');
  const cta = str(s, 'cta', 'Continue');
  const skip = str(s, 'skip', 'Skip for now');
  const accent = str(s, 'accent', '#5e6ad2');
  return {
    react: `import { useState } from 'react';
import { Camera, Check, ChevronDown } from 'lucide-react';

const ROLES = ['Product designer', 'Researcher', 'Engineer', 'PM', 'Founder', 'Student', 'Other'];

export function ProfilePage({ onContinue, onSkip }: { onContinue: (name: string, role: string) => void; onSkip: () => void }) {
  const [name, setName] = useState(${q(name)});
  const [role, setRole] = useState(${q(role)});
  const initials = name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fafafa] p-6">
      <form className="flex w-[440px] flex-col gap-5 rounded-2xl border border-[#eaecf0] bg-white p-8 shadow-sm"
        onSubmit={(e) => { e.preventDefault(); onContinue(name, role); }}>
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#101828]">${str(s, 'title', 'Set up your profile')}</h1>
          <p className="mt-1 text-[13.5px] text-[#667085]">Shown to teammates on shared notes.</p>
        </div>
        <div className="flex justify-center">
          <label className="relative cursor-pointer" aria-label="Upload avatar">
            <span className="grid size-[88px] place-items-center rounded-full bg-[${accent}]/10 text-[28px] font-semibold text-[${accent}]">{initials}</span>
            <span className="absolute -bottom-0.5 -right-0.5 grid size-[30px] place-items-center rounded-full bg-[${accent}] text-white ring-[3px] ring-white"><Camera size={15} /></span>
            <input type="file" accept="image/*" className="sr-only" />
          </label>
        </div>
        <label className="flex flex-col gap-1.5">
          <span className="text-[13px] font-medium text-[#101828]">Full name</span>
          <span className="flex h-[42px] items-center rounded-lg border border-[#d0d5dd] px-3">
            <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required className="flex-1 bg-transparent text-sm outline-none" />
            {name.trim().includes(' ') && <Check size={16} className="text-[#12b76a]" aria-hidden />}
          </span>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-[13px] font-medium text-[#101828]">What best describes your role?</span>
          <span className="relative flex h-[42px] items-center rounded-lg border border-[#d0d5dd]">
            <select value={role} onChange={(e) => setRole(e.target.value)} className="h-full flex-1 appearance-none bg-transparent px-3 text-sm outline-none">
              {ROLES.map((r) => <option key={r}>{r}</option>)}
            </select>
            <ChevronDown size={16} className="pointer-events-none absolute right-3 text-[#98a2b3]" aria-hidden />
          </span>
        </label>
        <button type="submit" className="h-11 rounded-[10px] bg-[${accent}] text-sm font-semibold text-white">${cta}</button>
        <button type="button" onClick={onSkip} className="text-[13px] font-medium text-[${accent}]">${skip}</button>
      </form>
    </main>
  );
}`,
    swiftui: `import SwiftUI
import PhotosUI

struct ProfileBasicsView: View {
    @State private var name = ${q(name)}
    @State private var role = ${q(role)}
    @State private var photo: PhotosPickerItem?
    let roles = ["Product designer", "Researcher", "Engineer", "PM", "Founder", "Student", "Other"]
    let onContinue: (String, String) -> Void

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    HStack {
                        Spacer()
                        PhotosPicker(selection: $photo, matching: .images) {
                            ZStack(alignment: .bottomTrailing) {
                                Text(initials)
                                    .font(.system(size: 28, weight: .semibold))
                                    .frame(width: 88, height: 88)
                                    .background(Color.accentColor.opacity(0.12), in: Circle())
                                Image(systemName: "camera.fill")
                                    .font(.system(size: 13))
                                    .foregroundStyle(.white)
                                    .frame(width: 30, height: 30)
                                    .background(Color.accentColor, in: Circle())
                            }
                        }
                        Spacer()
                    }
                    .listRowBackground(Color.clear)
                }
                Section {
                    LabeledContent("Name") { TextField("Name", text: $name).multilineTextAlignment(.trailing).textContentType(.name) }
                    Picker("Role", selection: $role) { ForEach(roles, id: \\.self) { Text($0) } }
                } footer: {
                    Text("Shown to teammates on shared notes.")
                }
            }
            .navigationTitle("Your profile")
            .safeAreaInset(edge: .bottom) {
                VStack(spacing: 10) {
                    Button { onContinue(name, role) } label: { Text(${q(cta)}).frame(maxWidth: .infinity, minHeight: 50) }
                        .buttonStyle(.borderedProminent)
                    Button(${q(skip)}) { onContinue("", "") }
                }
                .padding(20)
            }
        }
    }

    private var initials: String { name.split(separator: " ").compactMap(\\.first).prefix(2).map(String.init).joined().uppercased() }
}`,
    compose: `@Composable
fun ProfileBasicsScreen(onContinue: (String, String) -> Unit, onSkip: () -> Unit) {
    var name by rememberSaveable { mutableStateOf(${q(name)}) }
    var role by rememberSaveable { mutableStateOf(${q(role)}) }
    var roleOpen by remember { mutableStateOf(false) }
    val roles = listOf("Product designer", "Researcher", "Engineer", "PM", "Founder", "Student", "Other")
    val initials = name.split(" ").mapNotNull { it.firstOrNull() }.take(2).joinToString("").uppercase()

    Scaffold(
        topBar = {
            Column {
                TopAppBar(title = { Text("Your profile") }, navigationIcon = { IconButton(onClick = {}) { Icon(Icons.AutoMirrored.Outlined.ArrowBack, "Back") } })
                LinearProgressIndicator(progress = { 3 / 5f }, modifier = Modifier.fillMaxWidth())
            }
        },
        bottomBar = {
            Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Button(onClick = { onContinue(name, role) }, modifier = Modifier.fillMaxWidth().height(48.dp)) { Text(${q(cta)}) }
                TextButton(onClick = onSkip, modifier = Modifier.fillMaxWidth()) { Text(${q(skip)}) }
            }
        }
    ) { padding ->
        Column(
            Modifier.padding(padding).padding(horizontal = 20.dp, vertical = 24.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(22.dp)
        ) {
            Box {
                Surface(color = MaterialTheme.colorScheme.secondaryContainer, shape = CircleShape, modifier = Modifier.size(88.dp)) {
                    Box(contentAlignment = Alignment.Center) { Text(initials, style = MaterialTheme.typography.headlineMedium) }
                }
                FilledIconButton(onClick = { /* photo picker */ }, modifier = Modifier.size(30.dp).align(Alignment.BottomEnd)) {
                    Icon(Icons.Outlined.PhotoCamera, "Add photo", modifier = Modifier.size(15.dp))
                }
            }
            OutlinedTextField(value = name, onValueChange = { name = it }, label = { Text("Full name") }, singleLine = true, modifier = Modifier.fillMaxWidth())
            ExposedDropdownMenuBox(expanded = roleOpen, onExpandedChange = { roleOpen = it }) {
                OutlinedTextField(
                    value = role, onValueChange = {}, readOnly = true, label = { Text("Role") },
                    trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded = roleOpen) },
                    modifier = Modifier.fillMaxWidth().menuAnchor()
                )
                ExposedDropdownMenu(expanded = roleOpen, onDismissRequest = { roleOpen = false }) {
                    roles.forEach { DropdownMenuItem(text = { Text(it) }, onClick = { role = it; roleOpen = false }) }
                }
            }
        }
    }
}`,
  };
};

/* ------------------------------------------------------------------ 5 · personalise */

const personalise: Gen = (s) => {
  const options = pipes(s, 'options').map(parts);
  const cta = str(s, 'cta', 'Continue');
  const title = str(s, 'title', 'What brings you to Fieldnote?');
  const accent = str(s, 'accent', '#5e6ad2');
  const optTs = options.map(([label, icon]) => `{ label: ${q(label)}, icon: ${icon || 'Circle'} }`).join(',\n  ');
  return {
    react: `import { useState } from 'react';
import { BookOpen, Brain, Check, Circle, FileText, Globe, Mic, Users } from 'lucide-react';

const OPTIONS = [
  ${optTs}
];

export function PersonalisePage({ onContinue, onSkip }: { onContinue: (picked: string[]) => void; onSkip: () => void }) {
  const [picked, setPicked] = useState<Set<string>>(new Set([${options.length ? `OPTIONS[0].label, OPTIONS[2].label` : ''}]));
  const toggle = (label: string) => setPicked((p) => { const n = new Set(p); n.has(label) ? n.delete(label) : n.add(label); return n; });

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fafafa] p-6">
      <div className="flex w-[480px] flex-col gap-5 rounded-2xl border border-[#eaecf0] bg-white p-8 shadow-sm">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#101828]">${title}</h1>
          <p className="mt-1 text-[13.5px] text-[#667085]">${str(s, 'sub', 'Pick any that apply — we’ll shape your workspace around it.')}</p>
        </div>
        <div className="grid grid-cols-2 gap-2.5" role="group" aria-label="${title}">
          {OPTIONS.map(({ label, icon: I }) => {
            const on = picked.has(label);
            return (
              <button key={label} type="button" aria-pressed={on} onClick={() => toggle(label)}
                className={\`flex flex-col gap-2.5 rounded-xl border p-3.5 text-left transition \${on ? 'border-[${accent}] bg-[${accent}]/[0.08] ring-1 ring-[${accent}]' : 'border-[#eaecf0] hover:border-[#d0d5dd]'}\`}>
                <span className="flex items-center justify-between">
                  <span className={\`grid size-8 place-items-center rounded-lg \${on ? 'bg-[${accent}] text-white' : 'bg-[#101828]/5 text-[#667085]'}\`}><I size={17} /></span>
                  <span className={\`grid size-[18px] place-items-center rounded-full \${on ? 'bg-[${accent}] text-white' : 'border-[1.5px] border-[#eaecf0]'}\`}>{on && <Check size={11} strokeWidth={3} />}</span>
                </span>
                <span className={\`truncate text-[13.5px] \${on ? 'font-semibold' : 'font-medium'} text-[#101828]\`}>{label}</span>
              </button>
            );
          })}
        </div>
        <div className="flex items-center justify-between text-[12.5px]">
          <span className="text-[#667085]" aria-live="polite">{picked.size} of {OPTIONS.length} selected</span>
          <button onClick={onSkip} className="font-medium text-[${accent}]">Skip</button>
        </div>
        <button onClick={() => onContinue([...picked])} className="h-11 rounded-[10px] bg-[${accent}] text-sm font-semibold text-white">${cta}</button>
      </div>
    </main>
  );
}`,
    swiftui: `import SwiftUI

struct PersonaliseView: View {
    private let options: [(label: String, icon: String)] = [
        ${options.map(([label], i) => `(${q(label)}, ${q(['mic', 'person.2', 'book', 'doc.text', 'brain.head.profile', 'globe'][i] ?? 'circle')})`).join(',\n        ')}
    ]
    @State private var picked: Set<String> = []
    let onContinue: (Set<String>) -> Void

    var body: some View {
        NavigationStack {
            ScrollView {
                LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 10) {
                    ForEach(options, id: \\.label) { option in
                        let on = picked.contains(option.label)
                        Button {
                            if on { picked.remove(option.label) } else { picked.insert(option.label) }
                        } label: {
                            VStack(alignment: .leading, spacing: 10) {
                                HStack {
                                    Image(systemName: option.icon)
                                        .frame(width: 32, height: 32)
                                        .background(on ? Color.accentColor : Color(.tertiarySystemFill), in: RoundedRectangle(cornerRadius: 8))
                                        .foregroundStyle(on ? .white : .secondary)
                                    Spacer()
                                    Image(systemName: on ? "checkmark.circle.fill" : "circle")
                                        .foregroundStyle(on ? Color.accentColor : Color(.separator))
                                }
                                Text(option.label).font(.subheadline.weight(on ? .semibold : .medium))
                            }
                            .padding(12)
                            .background(on ? Color.accentColor.opacity(0.08) : Color(.systemBackground), in: RoundedRectangle(cornerRadius: 12))
                            .overlay(RoundedRectangle(cornerRadius: 12).strokeBorder(on ? Color.accentColor : Color(.separator), lineWidth: on ? 1.5 : 1))
                        }
                        .buttonStyle(.plain)
                    }
                }
                .padding(16)
            }
            .background(Color(.systemGroupedBackground))
            .navigationTitle("What brings you here?")
            .toolbar { ToolbarItem(placement: .topBarTrailing) { Button("Skip") { onContinue([]) } } }
            .safeAreaInset(edge: .bottom) {
                Button { onContinue(picked) } label: { Text(${q(cta)}).frame(maxWidth: .infinity, minHeight: 50) }
                    .buttonStyle(.borderedProminent)
                    .padding(20)
            }
        }
    }
}`,
    compose: `@Composable
fun PersonaliseScreen(onContinue: (Set<String>) -> Unit, onSkip: () -> Unit) {
    val options = listOf(
        ${options.map(([label], i) => `${q(label)} to Icons.Outlined.${['Mic', 'Group', 'MenuBook', 'Description', 'Psychology', 'Public'][i] ?? 'Circle'}`).join(',\n        ')}
    )
    var picked by rememberSaveable { mutableStateOf(setOf(options[0].first)) }

    Scaffold(
        topBar = {
            Column {
                TopAppBar(
                    title = { Text("Personalise") },
                    navigationIcon = { IconButton(onClick = {}) { Icon(Icons.AutoMirrored.Outlined.ArrowBack, "Back") } },
                    actions = { TextButton(onClick = onSkip) { Text("Skip") } }
                )
                LinearProgressIndicator(progress = { 4 / 5f }, modifier = Modifier.fillMaxWidth())
            }
        },
        bottomBar = {
            Button(onClick = { onContinue(picked) }, modifier = Modifier.fillMaxWidth().padding(20.dp).height(48.dp)) { Text(${q(cta)}) }
        }
    ) { padding ->
        LazyVerticalGrid(
            columns = GridCells.Fixed(2),
            contentPadding = PaddingValues(20.dp),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
            modifier = Modifier.padding(padding)
        ) {
            items(options) { (label, icon) ->
                val on = label in picked
                // M3 selected = secondary-container, not a custom tint
                Card(
                    onClick = { picked = if (on) picked - label else picked + label },
                    colors = CardDefaults.cardColors(containerColor = if (on) MaterialTheme.colorScheme.secondaryContainer else MaterialTheme.colorScheme.surface),
                    border = BorderStroke(1.dp, if (on) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.outlineVariant),
                    shape = RoundedCornerShape(16.dp)
                ) {
                    Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            Icon(icon, contentDescription = null, tint = if (on) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurfaceVariant)
                            if (on) Icon(Icons.Outlined.CheckCircle, "Selected", tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(18.dp))
                        }
                        Text(label, style = MaterialTheme.typography.labelLarge, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    }
                }
            }
        }
    }
}`,
  };
};

/* ------------------------------------------------------------------ 6 · plan */

const plan: Gen = (s) => {
  const plans = pipes(s, 'plans').map(parts);
  const trial = str(s, 'trial', '14-day free Pro trial — no card needed');
  const cta = str(s, 'cta', 'Start free trial');
  const accent = str(s, 'accent', '#5e6ad2');
  const planTs = plans
    .map(([name, price, meta, feats, rec]) => `{ name: ${q(name)}, price: ${q(price)}, meta: ${q(meta)}, features: [${(feats ?? '').split(',').map((f) => q(f.trim())).join(', ')}]${rec === 'rec' ? ', recommended: true' : ''} }`)
    .join(',\n  ');
  return {
    react: `import { useState } from 'react';
import { Check, Sparkles } from 'lucide-react';

type Tier = { name: string; price: string; meta: string; features: string[]; recommended?: boolean };
const TIERS: Tier[] = [
  ${planTs}
];

export function ChoosePlanPage({ onContinue }: { onContinue: (plan: string) => void }) {
  const [plan, setPlan] = useState(TIERS.find((t) => t.recommended)?.name ?? TIERS[0].name);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fafafa] p-6">
      <div className="flex w-[720px] flex-col gap-5 rounded-2xl border border-[#eaecf0] bg-white p-8 shadow-sm">
        <div className="text-center">
          <h1 className="text-xl font-semibold tracking-tight text-[#101828]">${str(s, 'title', 'Choose your plan')}</h1>
          <p className="mt-1 text-[13.5px] text-[#667085]">Switch or cancel anytime — your notes stay yours.</p>
        </div>
        <div className="flex gap-3" role="radiogroup" aria-label="Plan">
          {TIERS.map((t) => {
            const on = plan === t.name;
            return (
              <button key={t.name} role="radio" aria-checked={on} onClick={() => setPlan(t.name)}
                className={\`flex flex-1 flex-col gap-3 rounded-[14px] border p-5 text-left \${on ? 'border-[${accent}] bg-[${accent}]/5 ring-1 ring-[${accent}]' : 'border-[#eaecf0] hover:border-[#d0d5dd]'}\`}>
                <span className="flex items-center justify-between">
                  <b className="text-[15px] tracking-tight text-[#101828]">{t.name}</b>
                  {t.recommended && <span className="rounded-full bg-[${accent}] px-2 py-0.5 text-[11px] font-semibold text-white">Recommended</span>}
                </span>
                <span className="flex items-baseline gap-1"><b className="text-[28px] tracking-tight tabular-nums">{t.price}</b><span className="text-xs text-[#667085]">{t.meta}</span></span>
                <ul className="flex flex-col gap-1.5">
                  {t.features.map((f) => <li key={f} className="flex items-center gap-1.5 text-[13px] text-[#667085]"><Check size={13} className="text-[#12b76a]" /> {f}</li>)}
                </ul>
              </button>
            );
          })}
        </div>
        <p className="flex items-center justify-center gap-1.5 text-[12.5px] text-[#667085]"><Sparkles size={14} className="text-[${accent}]" /> ${trial}</p>
        <button onClick={() => onContinue(plan)} className="h-11 rounded-[10px] bg-[${accent}] text-sm font-semibold text-white">${cta}</button>
      </div>
    </main>
  );
}`,
    swiftui: `import SwiftUI
import StoreKit

struct ChoosePlanView: View {
    struct Tier: Identifiable { let id: String; let price: String; let meta: String; let features: [String]; var recommended = false }
    private let tiers = [
        ${plans.map(([name, price, meta, feats, rec]) => `Tier(id: ${q(name)}, price: ${q(price)}, meta: ${q(meta)}, features: [${(feats ?? '').split(',').map((f) => q(f.trim())).join(', ')}]${rec === 'rec' ? ', recommended: true' : ''})`).join(',\n        ')}
    ]
    @State private var picked = "Pro"
    let onContinue: (String) -> Void

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 10) {
                    ForEach(tiers) { tier in
                        let on = picked == tier.id
                        Button { picked = tier.id } label: {
                            VStack(alignment: .leading, spacing: 8) {
                                HStack {
                                    Text(tier.id).font(.subheadline.weight(.semibold))
                                    Spacer()
                                    if tier.recommended {
                                        Text("Recommended").font(.caption2.weight(.semibold))
                                            .padding(.horizontal, 8).padding(.vertical, 3)
                                            .background(Color.accentColor, in: Capsule()).foregroundStyle(.white)
                                    }
                                }
                                HStack(alignment: .firstTextBaseline, spacing: 4) {
                                    Text(tier.price).font(.title2.weight(.bold)).monospacedDigit()
                                    Text(tier.meta).font(.caption).foregroundStyle(.secondary)
                                }
                                ForEach(tier.features, id: \\.self) { feature in
                                    Label(feature, systemImage: "checkmark").font(.footnote).foregroundStyle(.secondary)
                                }
                            }
                            .padding(14)
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .background(on ? Color.accentColor.opacity(0.06) : Color(.systemBackground), in: RoundedRectangle(cornerRadius: 14))
                            .overlay(RoundedRectangle(cornerRadius: 14).strokeBorder(on ? Color.accentColor : Color(.separator), lineWidth: on ? 1.5 : 1))
                        }
                        .buttonStyle(.plain)
                    }
                    Label(${q(trial)}, systemImage: "sparkles").font(.footnote).foregroundStyle(.secondary)
                }
                .padding(16)
            }
            .background(Color(.systemGroupedBackground))
            .navigationTitle("Choose a plan")
            .safeAreaInset(edge: .bottom) {
                VStack(spacing: 10) {
                    Button { onContinue(picked) } label: { Text(${q(cta)}).frame(maxWidth: .infinity, minHeight: 50) }
                        .buttonStyle(.borderedProminent)
                    // App Review 3.1.1: a restore path must be reachable from the paywall
                    Button("Restore purchase") { Task { try? await AppStore.sync() } }.font(.subheadline)
                }
                .padding(20)
            }
        }
    }
}`,
    compose: `@Composable
fun ChoosePlanScreen(onContinue: (String) -> Unit, onRestore: () -> Unit) {
    data class Tier(val name: String, val price: String, val meta: String, val features: List<String>, val recommended: Boolean = false)
    val tiers = listOf(
        ${plans.map(([name, price, meta, feats, rec]) => `Tier(${q(name)}, ${q(price)}, ${q(meta)}, listOf(${(feats ?? '').split(',').map((f) => q(f.trim())).join(', ')})${rec === 'rec' ? ', recommended = true' : ''})`).join(',\n        ')}
    )
    var picked by rememberSaveable { mutableStateOf(tiers.first { it.recommended }.name) }

    Scaffold(
        topBar = {
            Column {
                TopAppBar(title = { Text("Choose a plan") }, navigationIcon = { IconButton(onClick = {}) { Icon(Icons.AutoMirrored.Outlined.ArrowBack, "Back") } })
                LinearProgressIndicator(progress = { 5 / 5f }, modifier = Modifier.fillMaxWidth())
            }
        },
        bottomBar = {
            Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Button(onClick = { onContinue(picked) }, modifier = Modifier.fillMaxWidth().height(48.dp)) { Text(${q(cta)}) }
                TextButton(onClick = onRestore, modifier = Modifier.fillMaxWidth()) { Text("Restore purchase") }
            }
        }
    ) { padding ->
        Column(Modifier.padding(padding).padding(horizontal = 20.dp, vertical = 16.dp).selectableGroup(), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            tiers.forEach { tier ->
                val on = picked == tier.name
                Card(
                    onClick = { picked = tier.name },
                    colors = CardDefaults.cardColors(containerColor = if (on) MaterialTheme.colorScheme.secondaryContainer else MaterialTheme.colorScheme.surface),
                    border = BorderStroke(1.dp, if (on) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.outlineVariant),
                    shape = RoundedCornerShape(16.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                            Text(tier.name, style = MaterialTheme.typography.titleSmall)
                            if (tier.recommended) Badge(containerColor = MaterialTheme.colorScheme.primary) { Text("Recommended") }
                        }
                        Row(verticalAlignment = Alignment.Bottom, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                            Text(tier.price, style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
                            Text(tier.meta, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                        tier.features.forEach {
                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                                Icon(Icons.Outlined.Check, contentDescription = null, modifier = Modifier.size(13.dp))
                                Text(it, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            }
                        }
                    }
                }
            }
            Text(${q(trial)}, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.align(Alignment.CenterHorizontally))
        }
    }
}`,
  };
};

/* ------------------------------------------------------------------ 7 · done */

const done: Gen = (s) => {
  const title = str(s, 'title', 'You’re in, Maya');
  const sub = str(s, 'sub', 'Your workspace is ready.');
  const cta = str(s, 'cta', 'Open dashboard');
  const recap = pipes(s, 'recap').map(parts);
  const accent = str(s, 'accent', '#5e6ad2');
  const recapTs = recap.map(([label, value]) => `{ label: ${q(label)}, value: ${q(value)} }`).join(',\n  ');
  return {
    react: `import { ArrowRight, Check } from 'lucide-react';

const RECAP = [
  ${recapTs}
];

export function AllSetPage({ onOpen }: { onOpen: () => void }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fafafa] p-6">
      <div className="flex w-[440px] flex-col gap-5 rounded-2xl border border-[#eaecf0] bg-white p-8 shadow-sm">
        <div className="flex flex-col items-center gap-3">
          <span className="grid size-[76px] place-items-center rounded-full bg-[${accent}]/10">
            <span className="grid size-[54px] place-items-center rounded-full bg-[${accent}] text-white shadow-lg"><Check size={28} strokeWidth={2.6} /></span>
          </span>
          <h1 className="text-[22px] font-bold tracking-tight text-[#101828]">${title}</h1>
          <p className="text-[13.5px] text-[#667085]">${sub}</p>
        </div>
        <dl className="overflow-hidden rounded-xl border border-[#eaecf0] bg-[#fafafa]">
          {RECAP.map((r, i) => (
            <div key={r.label} className={\`flex items-center justify-between px-3.5 py-3 \${i > 0 ? 'border-t border-[#eaecf0]' : ''}\`}>
              <dt className="text-[13px] text-[#667085]">{r.label}</dt>
              <dd className="text-[13px] font-medium text-[#101828]">{r.value}</dd>
            </div>
          ))}
        </dl>
        <button onClick={onOpen} className="flex h-11 items-center justify-center gap-2 rounded-[10px] bg-[${accent}] text-sm font-semibold text-white">${cta} <ArrowRight size={16} /></button>
      </div>
    </main>
  );
}`,
    swiftui: `import SwiftUI

struct AllSetView: View {
    private let recap: [(String, String)] = [
        ${recap.map(([label, value]) => `(${q(label)}, ${q(value)})`).join(',\n        ')}
    ]
    let onStart: () -> Void

    var body: some View {
        VStack(spacing: 24) {
            Spacer()
            ZStack {
                Circle().fill(Color.accentColor.opacity(0.12)).frame(width: 76, height: 76)
                Circle().fill(Color.accentColor).frame(width: 54, height: 54)
                Image(systemName: "checkmark").font(.system(size: 26, weight: .bold)).foregroundStyle(.white)
            }
            VStack(spacing: 4) {
                Text(${q(title)}).font(.system(size: 26, weight: .bold))
                Text(${q(sub)}).font(.subheadline).foregroundStyle(.secondary)
            }
            VStack(spacing: 0) {
                ForEach(Array(recap.enumerated()), id: \\.offset) { i, item in
                    LabeledContent(item.0, value: item.1)
                        .padding(.horizontal, 16).padding(.vertical, 12)
                    if i < recap.count - 1 { Divider().padding(.leading, 16) }
                }
            }
            .background(Color(.secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 12))
            Spacer()
            Button(action: onStart) { Text(${q(cta)}).frame(maxWidth: .infinity, minHeight: 50) }
                .buttonStyle(.borderedProminent)
        }
        .padding(20)
        .background(Color(.systemBackground))
        .sensoryFeedback(.success, trigger: true) // the checkmark moment
    }
}`,
    compose: `@Composable
fun AllSetScreen(onStart: () -> Unit) {
    val recap = listOf(
        ${recap.map(([label, value]) => `${q(label)} to ${q(value)}`).join(',\n        ')}
    )

    Column(
        Modifier.fillMaxSize().background(Color(0xFFFEF7FF)).padding(20.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Spacer(Modifier.weight(1f))
        Box(contentAlignment = Alignment.Center) {
            Surface(color = MaterialTheme.colorScheme.secondaryContainer, shape = CircleShape, modifier = Modifier.size(76.dp)) {}
            Surface(color = MaterialTheme.colorScheme.primary, shape = CircleShape, modifier = Modifier.size(54.dp)) {
                Box(contentAlignment = Alignment.Center) { Icon(Icons.Outlined.Check, contentDescription = null, tint = Color.White) }
            }
        }
        Spacer(Modifier.height(16.dp))
        Text(${q(title)}, style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold)
        Text(${q(sub)}, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
        Spacer(Modifier.height(24.dp))
        Surface(color = MaterialTheme.colorScheme.surfaceContainer, shape = RoundedCornerShape(16.dp), modifier = Modifier.fillMaxWidth()) {
            Column {
                recap.forEachIndexed { i, (label, value) ->
                    if (i > 0) HorizontalDivider(Modifier.padding(start = 16.dp))
                    Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 12.dp), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text(label, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        Text(value, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.Medium)
                    }
                }
            }
        }
        Spacer(Modifier.weight(1f))
        Button(onClick = onStart, modifier = Modifier.fillMaxWidth().height(48.dp)) { Text(${q(cta)}) }
    }
}`,
  };
};

/* ------------------------------------------------------------------ registry */

const KINDS: Record<string, Gen> = {
  welcome,
  'create-account': createAccount,
  verify,
  profile,
  personalise,
  plan,
  done,
};

const kitAuth: Gen = (s) => (KINDS[str(s, 'kind', 'welcome')] ?? welcome)(s);

export const CODEGEN_K01: Record<string, Gen> = {
  'kit-auth': kitAuth,
};

