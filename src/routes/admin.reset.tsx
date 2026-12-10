import { useState } from "react";
import { useEffect } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Section } from "@/components/site/primitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/admin/reset")({
  ssr: false,
  component: ResetPassword,
  head: () => ({
    meta: [
      { title: "Reset password | Dr. Annie Besant Special School" },
      { name: "description", content: "Set a new password for your staff account." },
      { name: "robots", content: "noindex" },
    ],
  }),
});

function ResetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [hasSession, setHasSession] = useState(false);

  useEffect(() => {
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setHasSession(Boolean(session));
      setCheckingSession(false);
    });
    void supabase.auth.getSession().then(({ data }) => {
      setHasSession(Boolean(data.session));
      setCheckingSession(false);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasSession) {
      toast.error("This reset link is not active. Request a fresh link from the staff sign-in page.");
      return;
    }
    if (password !== confirm) {
      toast.error("Passwords do not match.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Password updated. You're signed in.");
    navigate({ to: "/admin" });
  };

  return (
    <Section>
      <div className="mx-auto max-w-md rounded-lg border border-border bg-card p-8">
        <h1 className="font-display text-2xl text-foreground">Set a new password</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {checkingSession
            ? "Checking your secure reset link…"
            : hasSession
              ? "Choose a new password for your staff account."
              : "This page has no active reset session. Open the newest reset link from your email, or request a fresh one."}
        </p>
        {hasSession ? <form className="mt-6 space-y-4" onSubmit={submit}>
          <div className="space-y-2">
            <Label htmlFor="new-password">New password</Label>
            <Input
              id="new-password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm-password">Confirm password</Label>
            <Input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
          </div>
          <Button type="submit" className="w-full" disabled={busy || checkingSession}>
            Update password
          </Button>
        </form> : null}
        {!checkingSession && !hasSession ? (
          <Button asChild variant="outline" className="mt-6 w-full">
            <Link to="/admin">Return to staff sign in</Link>
          </Button>
        ) : null}
      </div>
    </Section>
  );
}
