import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Loader2, Lock } from "lucide-react";
import { toast } from "sonner";
import { Section } from "@/components/site/primitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin/login")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Admin Sign In | Dr. Annie Besant Special School" },
      { name: "description", content: "Staff sign-in for the website content editor." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminLogin,
});

function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(true);
  const [mode, setMode] = useState<"in" | "up">("in");
  const [notice, setNotice] = useState<{ kind: "error" | "info"; text: string } | null>(null);

  useEffect(() => {
    let active = true;
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session && active) {
        void navigate({ to: "/admin", replace: true });
      }
    });

    void supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      if (data.session) {
        void navigate({ to: "/admin", replace: true });
      } else {
        setChecking(false);
      }
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setBusy(true);
    const cleanEmail = email.trim();
    const { data, error } =
      mode === "in"
        ? await supabase.auth.signInWithPassword({ email: cleanEmail, password })
        : await supabase.auth.signUp({
            email: cleanEmail,
            password,
            options: { emailRedirectTo: `${window.location.origin}/admin` },
          });
    setBusy(false);

    if (error) {
      const hint =
        error.message.toLowerCase().includes("invalid login credentials")
          ? "Invalid email or password. If you already had an account with this email or haven't confirmed your email yet, check Authentication → Users in Supabase or use 'Forgot password?' below."
          : error.message;
      setNotice({ kind: "error", text: hint });
      toast.error(error.message);
      return;
    }

    if (mode === "up") {
      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        const msg =
          "An account with this email already exists in Supabase Auth. Sign in with your existing password or click 'Forgot password? Send reset link' below.";
        setNotice({ kind: "info", text: msg });
        toast.info("Account already exists — sign in or reset your password.");
        setMode("in");
        return;
      }
      if (data.session) {
        toast.success("Account created and signed in.");
        void navigate({ to: "/admin", replace: true });
      } else {
        const msg =
          "Account created. Please click the confirmation link sent to your email (or confirm the user in Supabase Dashboard → Authentication → Users) before signing in.";
        setNotice({ kind: "info", text: msg });
        toast.success("Account created — confirm your email before signing in.");
        setMode("in");
      }
      return;
    }

    toast.success("Signed in.");
    void navigate({ to: "/admin", replace: true });
  };

  if (checking) {
    return (
      <Section>
        <div className="mx-auto flex max-w-md items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
          <Loader2 aria-hidden="true" className="size-4 animate-spin" />
          Checking session…
        </div>
      </Section>
    );
  }

  return (
    <Section>
      <div className="mx-auto max-w-md rounded-xl border border-border bg-card p-8 shadow-soft">
        <div className="mb-4 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-primary">
            <Lock aria-hidden="true" className="size-3.5 text-gold" />
            Admin Panel
          </span>
          <Button asChild variant="ghost" size="sm" className="h-8 px-2 text-xs">
            <Link to="/">
              <ArrowLeft aria-hidden="true" className="size-3.5" />
              Website
            </Link>
          </Button>
        </div>

        <h1 className="font-display text-2xl text-foreground">
          {mode === "in" ? "Staff sign in" : "Create staff account"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Sign in with your Supabase administrator account to edit website content, donation details, and blog posts.
        </p>

        {notice ? (
          <div
            role="alert"
            className={`mt-4 rounded-md border px-3.5 py-2.5 text-xs leading-relaxed ${
              notice.kind === "error"
                ? "border-destructive/40 bg-destructive/10 text-destructive"
                : "border-border bg-muted/60 text-foreground"
            }`}
          >
            {notice.text}
          </div>
        ) : null}

        <form className="mt-6 space-y-4" onSubmit={submit}>
          <div className="space-y-2">
            <Label htmlFor="admin-email">Email</Label>
            <Input
              id="admin-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="admin-password">Password</Label>
            <Input
              id="admin-password"
              type="password"
              autoComplete={mode === "in" ? "current-password" : "new-password"}
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <Button type="submit" className="w-full" disabled={busy}>
            {busy ? <Loader2 aria-hidden="true" className="animate-spin" /> : null}
            {mode === "in" ? "Sign in" : "Create account"}
          </Button>
        </form>

        <Button
          type="button"
          variant="link"
          className="mt-3 w-full"
          disabled={busy}
          onClick={async () => {
            if (!email.trim()) {
              toast.error("Enter your email first, then tap reset.");
              return;
            }
            setBusy(true);
            const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
              redirectTo: `${window.location.origin}/admin/reset`,
            });
            setBusy(false);
            if (error) toast.error(error.message);
            else toast.success("Password reset link sent — check your inbox.");
          }}
        >
          Forgot password? Send reset link
        </Button>

        <Button
          type="button"
          variant="ghost"
          className="mt-1 w-full"
          onClick={() => {
            setNotice(null);
            setMode(mode === "in" ? "up" : "in");
          }}
        >
          {mode === "in" ? "Create a staff account" : "I already have an account"}
        </Button>
      </div>
    </Section>
  );
}
