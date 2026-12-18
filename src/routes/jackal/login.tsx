import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Loader2, ShieldCheck } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";
import { supabase } from "@/lib/supabase/client";
import { adminStep } from "@/lib/admin";

export const Route = createFileRoute("/jackal/login")({
  staticData: { sitemap: false },
  ssr: false,
  head: () => ({
    meta: [{ title: "Admin sign in" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: LoginPage,
});

type Step = "loading" | "credentials" | "enroll" | "verify";

function LoginPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>("loading");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [factorId, setFactorId] = useState("");
  const [qr, setQr] = useState("");
  const [secret, setSecret] = useState("");
  const started = useRef(false);

  // Decides the next screen from the session: password, 2FA setup, 2FA code, or the portal.
  const advance = useCallback(async () => {
    const next = await adminStep();
    if (next === "in") return navigate({ to: "/jackal", replace: true });
    if (next === "denied") {
      await supabase.auth.signOut();
      return navigate({ to: "/", replace: true });
    }
    if (next === "signed-out") return setStep("credentials");
    const { data: factors } = await supabase.auth.mfa.listFactors();
    if (next === "verify") {
      setFactorId(factors?.totp[0]?.id ?? "");
      return setStep("verify");
    }
    // First login: drop any half-finished setup, then start a fresh one.
    for (const f of factors?.all ?? []) {
      if (f.status === "unverified") await supabase.auth.mfa.unenroll({ factorId: f.id });
    }
    const { data, error: enrollError } = await supabase.auth.mfa.enroll({
      factorType: "totp",
      friendlyName: `Authenticator ${Date.now()}`,
    });
    if (enrollError || !data) {
      setError("Two-step verification could not be started. Please try again.");
      return setStep("credentials");
    }
    setFactorId(data.id);
    setQr(data.totp.qr_code);
    setSecret(data.totp.secret);
    setStep("enroll");
  }, [navigate]);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void advance();
  }, [advance]);

  const signIn = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    if (signInError) setError("Wrong email or password.");
    else await advance();
    setBusy(false);
  };

  const verify = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { error: verifyError } = await supabase.auth.mfa.challengeAndVerify({ factorId, code });
    if (verifyError) {
      setError("That code didn't work. Check your authenticator app and try again.");
      setCode("");
    } else await advance();
    setBusy(false);
  };

  const cancel = async () => {
    await supabase.auth.signOut();
    setCode("");
    setPassword("");
    setError("");
    setStep("credentials");
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5 py-10">
      <div className="tile w-full max-w-sm p-7">
        <p className="label-mono flex items-center gap-2">
          <ShieldCheck className="size-4 text-primary" /> Admin
        </p>

        {step === "loading" && (
          <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" /> Checking your session…
          </p>
        )}

        {step === "credentials" && (
          <form onSubmit={(e) => void signIn(e)} className="mt-5 space-y-4">
            <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <Button type="submit" className="w-full" disabled={busy}>
              {busy && <Loader2 className="size-4 animate-spin" />} Continue
            </Button>
          </form>
        )}

        {(step === "enroll" || step === "verify") && (
          <form onSubmit={(e) => void verify(e)} className="mt-5 space-y-4">
            <h1 className="text-2xl font-semibold tracking-tight">
              {step === "enroll" ? "Set up two-step verification" : "Enter your code"}
            </h1>
            {step === "enroll" ? (
              <>
                <p className="text-sm text-muted-foreground">
                  Scan this QR code with an authenticator app (Google Authenticator, Authy,
                  1Password), then enter the 6-digit code it shows.
                </p>
                <img
                  src={qr}
                  alt="QR code for your authenticator app"
                  className="mx-auto size-44 rounded-lg border bg-white p-2"
                />
                <p className="break-all text-center font-mono text-xs text-muted-foreground">
                  Can't scan? Enter this key: <span className="text-foreground">{secret}</span>
                </p>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">
                Open your authenticator app and enter the 6-digit code.
              </p>
            )}
            <div className="flex justify-center">
              <InputOTP
                maxLength={6}
                value={code}
                onChange={setCode}
                aria-label="6-digit code"
                autoFocus
              >
                <InputOTPGroup>
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <InputOTPSlot key={i} index={i} />
                  ))}
                </InputOTPGroup>
              </InputOTP>
            </div>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <Button type="submit" className="w-full" disabled={busy || code.length !== 6}>
              {busy && <Loader2 className="size-4 animate-spin" />} Verify
            </Button>
            <Button type="button" variant="ghost" className="w-full" onClick={() => void cancel()}>
              Use a different account
            </Button>
          </form>
        )}
      </div>
    </main>
  );
}
