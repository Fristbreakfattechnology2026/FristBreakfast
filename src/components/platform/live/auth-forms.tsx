"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Eye, EyeOff, KeyRound, Loader2, Lock, Mail, ShieldCheck, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { requestPasswordReset } from "@/app/actions/password";

const inputCls =
  "h-12 w-full rounded-xl bg-slate-50/70 px-4 text-base text-teal-950 ring-1 ring-line transition-[box-shadow,background-color] placeholder:text-slate-400 hover:ring-slate-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500";

function Heading({ icon: Icon, title, body }: { icon: React.ElementType; title: string; body?: React.ReactNode }) {
  return (
    <>
      <span className="grid size-12 place-items-center rounded-2xl bg-teal-100 text-teal-700"><Icon className="size-5" aria-hidden /></span>
      <h1 className="mt-6 font-display text-[2rem] font-extrabold leading-tight tracking-[-0.02em] text-teal-950">{title}</h1>
      {body && <p className="mt-2 text-ink-soft">{body}</p>}
    </>
  );
}

/** Password field with a show/hide button. */
function PasswordInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  const [show, setShow] = useState(false);
  return (
    <span className="relative block">
      <input {...props} type={show ? "text" : "password"} className={`${inputCls} pr-12`} />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? "Hide password" : "Show password"}
        aria-pressed={show}
        className="absolute inset-y-0 right-1 my-auto grid size-10 cursor-pointer place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-teal-900 focus-visible:outline-2 focus-visible:outline-teal-500"
      >
        {show ? <EyeOff className="size-[1.1rem]" /> : <Eye className="size-[1.1rem]" />}
      </button>
    </span>
  );
}

function ErrorNote({ children }: { children: React.ReactNode }) {
  return <p role="alert" className="rounded-xl bg-orange-50 px-4 py-3 text-sm font-medium text-orange-800 ring-1 ring-orange-200">{children}</p>;
}

/** Full page load after the session changes, so the router can't replay a cached page or redirect. */
function hardNavigate(path: string) {
  window.location.assign(path);
}

const safeNext = (n: string | null) => (n && n.startsWith("/platform") && !n.startsWith("//") ? n : "/platform");

function friendly(message: string) {
  const m = message.toLowerCase();
  if (m.includes("invalid login")) return "Email or password is incorrect.";
  if (m.includes("email not confirmed")) return "Please accept your invitation email first.";
  if (m.includes("rate limit") || m.includes("too many")) return "Too many attempts. Please wait a few minutes and try again.";
  if (m.includes("invalid totp") || m.includes("invalid code") || m.includes("expired")) return "That code didn't work. Check the time on your phone and try the newest code.";
  if (m.includes("password should be") || m.includes("weak")) return "Please choose a stronger password (at least 10 characters, mixing letters and numbers).";
  return message;
}

/* ───────────── Sign in ───────────── */
export function LoginForm() {
  const next = safeNext(useSearchParams().get("next"));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <>
      <Heading icon={Lock} title="Team login" body="For authorised First Breakfast team members only." />
      <form
        className="mt-8 grid gap-5"
        onSubmit={async (e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          setBusy(true);
          setError("");
          const { error } = await supabaseBrowser().auth.signInWithPassword({ email: String(f.get("email")).trim(), password: String(f.get("password")) });
          if (error) {
            setError(friendly(error.message));
            setBusy(false);
            return;
          }
          hardNavigate(next);
        }}
      >
        {error && <ErrorNote>{error}</ErrorNote>}
        <label className="grid gap-1.5">
          <span className="text-sm font-semibold text-teal-950">Email</span>
          <input name="email" type="email" required autoComplete="email" placeholder="you@firstbreakfast.in" className={inputCls} />
        </label>
        <div className="grid gap-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="login-password" className="text-sm font-semibold text-teal-950">Password</label>
            <Link href="/platform/forgot" className="text-sm font-semibold text-teal-700 hover:text-teal-900 hover:underline">Forgot password?</Link>
          </div>
          <PasswordInput id="login-password" name="password" required autoComplete="current-password" />
        </div>
        <Button type="submit" size="lg" disabled={busy} className="mt-1 w-full">
          {busy ? <Loader2 className="animate-spin" /> : null} {busy ? "Signing in…" : "Sign in"} {!busy && <ArrowRight />}
        </Button>
        <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
          <span className="h-px flex-1 bg-line" /> No account? <span className="h-px flex-1 bg-line" />
        </div>
        <p className="-mt-2 text-center text-sm text-ink-soft">
          Accounts are created by invitation only. Want to look around first? <Link href="/platform/demo" className="font-semibold text-teal-700 hover:underline">Try the demo</Link>
        </p>
      </form>
    </>
  );
}

/* ───────────── Forgot password ───────────── */
export function ForgotForm() {
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  if (sent)
    return (
      <>
        <Heading icon={Mail} title="Check your email" body="If an account exists for that address, we've sent a link to choose a new password. It expires in 1 hour." />
        <Link href="/platform/login" className="mt-8 inline-flex text-sm font-semibold text-teal-700">Back to sign in</Link>
      </>
    );
  return (
    <>
      <Heading icon={KeyRound} title="Reset your password" body="Enter your work email and we'll send you a reset link." />
      <form
        className="mt-8 grid gap-5"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          const email = String(new FormData(e.currentTarget).get("email")).trim();
          await requestPasswordReset({ email }).catch(() => null);
          setSent(true); // same message whether or not the account exists
        }}
      >
        <label className="grid gap-1.5">
          <span className="text-sm font-semibold text-teal-950">Email</span>
          <input name="email" type="email" required autoComplete="email" placeholder="you@firstbreakfast.in" className={inputCls} />
        </label>
        <Button type="submit" size="lg" disabled={busy}>Send reset link <ArrowRight /></Button>
        <Link href="/platform/login" className="text-center text-sm font-semibold text-teal-700">Back to sign in</Link>
      </form>
    </>
  );
}

/* ───────────── Email link landing (invite, password reset) ───────────── */
export function AuthCallback() {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState("");
  const started = useRef(false);
  useEffect(() => {
    // Run once: clearing the token from the address bar below changes the search params,
    // and a second run (without ?next) would send the person to the dashboard instead.
    if (started.current) return;
    started.current = true;
    const next = safeNext(params.get("next"));
    const supabase = supabaseBrowser();
    (async () => {
      const hash = new URLSearchParams(window.location.hash.slice(1));
      const err = hash.get("error_description") || params.get("error_description");
      if (err) return setError(err.includes("expired") || err.includes("invalid") ? "This link has expired or was already used. Ask an administrator to send a new invitation, or reset your password." : err);
      const access_token = hash.get("access_token");
      const refresh_token = hash.get("refresh_token");
      let failed = null;
      if (access_token && refresh_token) {
        failed = (await supabase.auth.setSession({ access_token, refresh_token })).error;
      } else if (params.get("code")) {
        const { data } = await supabase.auth.getSession();
        if (!data.session) failed = (await supabase.auth.exchangeCodeForSession(params.get("code")!)).error;
      } else if (params.get("token_hash") && params.get("type")) {
        failed = (await supabase.auth.verifyOtp({ token_hash: params.get("token_hash")!, type: params.get("type") as "invite" | "recovery" | "magiclink" | "email" })).error;
      } else {
        const { data } = await supabase.auth.getSession();
        if (!data.session) return setError("This link is incomplete. Please open it again from your email.");
      }
      if (failed) return setError("This link has expired or was already used. Ask an administrator to send a new invitation, or reset your password.");
      window.history.replaceState(null, "", window.location.pathname);
      hardNavigate(next);
    })();
  }, [params, router]);
  if (error)
    return (
      <>
        <Heading icon={KeyRound} title="Link not valid" body={error} />
        <div className="mt-8 flex gap-4 text-sm font-semibold">
          <Link href="/platform/forgot" className="text-teal-700">Reset password</Link>
          <Link href="/platform/login" className="text-ink-soft">Sign in</Link>
        </div>
      </>
    );
  return (
    <div className="flex items-center gap-3 text-ink-soft">
      <Loader2 className="size-5 animate-spin text-teal-600" /> Checking your link…
    </div>
  );
}

/* ───────────── Choose password (after invite or reset) ───────────── */
export function SetPasswordForm() {
  const [ready, setReady] = useState<"loading" | "ok" | "none">("loading");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    supabaseBrowser().auth.getUser().then(({ data }) => {
      if (!data.user) return setReady("none");
      setName((data.user.user_metadata?.full_name as string) ?? "");
      setReady("ok");
    });
  }, []);
  if (ready === "loading") return <div className="flex items-center gap-3 text-ink-soft"><Loader2 className="size-5 animate-spin text-teal-600" /> Loading…</div>;
  if (ready === "none")
    return (
      <>
        <Heading icon={KeyRound} title="Link expired" body="Open the link from your invitation or reset email again, or request a new reset link." />
        <Link href="/platform/forgot" className="mt-8 inline-flex text-sm font-semibold text-teal-700">Request a reset link</Link>
      </>
    );
  return (
    <>
      <Heading icon={KeyRound} title="Set your password" body="Welcome to First Breakfast. Choose a password you don't use anywhere else." />
      <form
        className="mt-8 grid gap-5"
        onSubmit={async (e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const password = String(f.get("password"));
          if (password.length < 10) return setError("Use at least 10 characters.");
          if (password !== String(f.get("confirm"))) return setError("The two passwords don't match.");
          setBusy(true);
          setError("");
          const supabase = supabaseBrowser();
          const fullName = String(f.get("name")).trim();
          const { data, error } = await supabase.auth.updateUser({ password, data: { full_name: fullName } });
          if (error) {
            setBusy(false);
            return setError(friendly(error.message));
          }
          if (data.user && fullName) await supabase.from("profiles").update({ full_name: fullName }).eq("id", data.user.id);
          hardNavigate("/platform");
        }}
      >
        {error && <ErrorNote>{error}</ErrorNote>}
        <label className="grid gap-1.5">
          <span className="text-sm font-semibold text-teal-950">Your name</span>
          <input name="name" required defaultValue={name} autoComplete="name" className={inputCls} />
        </label>
        <label className="grid gap-1.5">
          <span className="text-sm font-semibold text-teal-950">New password</span>
          <PasswordInput name="password" required minLength={10} autoComplete="new-password" />
          <span className="text-xs text-ink-soft">At least 10 characters.</span>
        </label>
        <label className="grid gap-1.5">
          <span className="text-sm font-semibold text-teal-950">Confirm password</span>
          <PasswordInput name="confirm" required autoComplete="new-password" />
        </label>
        <Button type="submit" size="lg" disabled={busy}>{busy ? <Loader2 className="animate-spin" /> : null} Save and continue <ArrowRight /></Button>
      </form>
    </>
  );
}

/* ───────────── Two-step verification (set up or verify) ───────────── */
export function MfaForm() {
  const router = useRouter();
  const [state, setState] = useState<{ mode: "loading" } | { mode: "verify"; factorId: string } | { mode: "enroll"; factorId: string; qr: string; secret: string } | { mode: "error"; message: string }>({ mode: "loading" });
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const supabase = supabaseBrowser();
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return router.replace("/platform/login");
      const { data, error } = await supabase.auth.mfa.listFactors();
      if (error) return setState({ mode: "error", message: error.message });
      const verified = data.totp.find((f) => f.status === "verified");
      if (verified) return setState({ mode: "verify", factorId: verified.id });
      // Clear half-finished set-ups, then start a fresh one.
      for (const f of data.all.filter((f) => f.factor_type === "totp" && f.status !== "verified")) await supabase.auth.mfa.unenroll({ factorId: f.id });
      const en = await supabase.auth.mfa.enroll({ factorType: "totp", friendlyName: `Authenticator ${new Date().toISOString().slice(0, 10)}` });
      if (en.error) return setState({ mode: "error", message: en.error.message });
      setState({ mode: "enroll", factorId: en.data.id, qr: en.data.totp.qr_code, secret: en.data.totp.secret });
    })();
  }, [router]);

  if (state.mode === "loading") return <div className="flex items-center gap-3 text-ink-soft"><Loader2 className="size-5 animate-spin text-teal-600" /> Loading…</div>;
  if (state.mode === "error") return <ErrorNote>{state.message}</ErrorNote>;

  return (
    <>
      <Heading
        icon={state.mode === "enroll" ? Smartphone : ShieldCheck}
        title={state.mode === "enroll" ? "Set up two-step verification" : "Two-step verification"}
        body={state.mode === "enroll" ? "Your role requires a code from an authenticator app (Google Authenticator, Microsoft Authenticator or similar) at every sign-in." : "Enter the 6-digit code from your authenticator app."}
      />
      {state.mode === "enroll" && (
        <div className="mt-6 grid gap-3 rounded-2xl bg-white p-5 ring-1 ring-line">
          <p className="text-sm font-semibold text-teal-950">1. Scan this QR code with your authenticator app</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={state.qr} alt="QR code for your authenticator app" className="mx-auto size-44" />
          <p className="text-xs text-ink-soft">Can&apos;t scan? Enter this key manually:</p>
          <code className="break-all rounded-lg bg-teal-50 px-3 py-2 text-sm font-semibold tracking-wider text-teal-900">{state.secret}</code>
          <p className="text-sm font-semibold text-teal-950">2. Enter the 6-digit code it shows</p>
        </div>
      )}
      <form
        className="mt-6 grid gap-5"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError("");
          const { error } = await supabaseBrowser().auth.mfa.challengeAndVerify({ factorId: state.factorId, code });
          if (error) {
            setBusy(false);
            setCode("");
            return setError(friendly(error.message));
          }
          hardNavigate("/platform");
        }}
      >
        {error && <ErrorNote>{error}</ErrorNote>}
        <input
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
          inputMode="numeric"
          autoComplete="one-time-code"
          aria-label="6-digit code"
          placeholder="••••••"
          className="h-14 rounded-xl bg-white text-center text-2xl font-bold tracking-[0.5em] ring-1 ring-line focus:outline-none focus:ring-2 focus:ring-teal-400"
        />
        <Button type="submit" size="lg" disabled={busy || code.length !== 6}>{busy ? <Loader2 className="animate-spin" /> : null} Verify <ArrowRight /></Button>
        <SignOutLink />
      </form>
    </>
  );
}

export function SignOutLink({ className }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={async () => {
        await supabaseBrowser().auth.signOut();
        hardNavigate("/platform/login");
      }}
      className={className ?? "cursor-pointer text-sm font-semibold text-ink-soft hover:text-teal-900"}
    >
      Sign out
    </button>
  );
}
