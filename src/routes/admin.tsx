import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Section } from "@/components/site/primitives";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CollectionManager, type Field } from "@/components/admin/CollectionManager";
import { ReceiptsInbox } from "@/components/admin/ReceiptsInbox";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Content admin | Dr. Annie Besant Special School" },
      { name: "description", content: "Staff area for editing website content." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: Admin,
});

const pageFields: Field[] = [
  { name: "slug", label: "Page key", type: "text", help: "home, about, programs, news, stories, gallery, events" },
  { name: "title", label: "Internal title", type: "text" },
  { name: "seo_title", label: "SEO title", type: "text" },
  { name: "seo_description", label: "SEO description", type: "textarea" },
  { name: "hero_eyebrow", label: "Hero eyebrow", type: "text" },
  { name: "hero_title", label: "Hero heading", type: "text" },
  { name: "hero_lead", label: "Hero lead paragraph", type: "textarea" },
  { name: "published", label: "Published", type: "boolean" },
];

const programFields: Field[] = [
  { name: "slug", label: "URL slug", type: "text" },
  { name: "title", label: "Title", type: "text" },
  { name: "short", label: "Short summary", type: "textarea" },
  { name: "body", label: "Body paragraphs", type: "paragraphs" },
  { name: "serves", label: "Who it serves", type: "textarea" },
  { name: "activities", label: "Activities", type: "list" },
  { name: "skills", label: "Skills built", type: "list" },
  { name: "image_url", label: "Photograph", type: "image" },
  { name: "image_alt", label: "Image description (alt text)", type: "text" },
  { name: "sort_order", label: "Order", type: "number" },
  { name: "published", label: "Published", type: "boolean" },
];

const newsFields: Field[] = [
  { name: "slug", label: "URL slug", type: "text" },
  { name: "title", label: "Title", type: "text" },
  { name: "published_at", label: "Date", type: "date" },
  { name: "category", label: "Category", type: "text" },
  { name: "summary", label: "Summary", type: "textarea" },
  { name: "body", label: "Body paragraphs", type: "paragraphs" },
  { name: "published", label: "Published", type: "boolean" },
];

const blogFields: Field[] = [
  { name: "slug", label: "URL slug", type: "text", help: "Use lowercase words separated by hyphens." },
  { name: "title", label: "Title", type: "text" },
  { name: "published_at", label: "Publication date", type: "date" },
  { name: "category", label: "Category", type: "text" },
  { name: "excerpt", label: "Short summary", type: "textarea" },
  { name: "body", label: "Article paragraphs", type: "paragraphs" },
  { name: "image_url", label: "Featured image", type: "image" },
  { name: "image_alt", label: "Image description (alt text)", type: "text" },
  { name: "published", label: "Published", type: "boolean" },
];

const eventFields: Field[] = [
  { name: "slug", label: "URL slug", type: "text" },
  { name: "title", label: "Title", type: "text" },
  { name: "event_date", label: "Date (optional)", type: "date" },
  { name: "recurrence", label: "Recurrence (e.g. Every December)", type: "text" },
  { name: "category", label: "Category", type: "text" },
  { name: "description", label: "Description", type: "textarea" },
  { name: "image_url", label: "Photograph", type: "image" },
  { name: "image_alt", label: "Image description (alt text)", type: "text" },
  { name: "sort_order", label: "Order", type: "number" },
  { name: "published", label: "Published", type: "boolean" },
];

const storyFields: Field[] = [
  { name: "slug", label: "URL slug", type: "text" },
  { name: "title", label: "Title", type: "text" },
  { name: "summary", label: "Summary", type: "textarea" },
  { name: "body", label: "Body paragraphs", type: "paragraphs" },
  { name: "image_url", label: "Photograph", type: "image" },
  { name: "image_alt", label: "Image description (alt text)", type: "text" },
  { name: "sort_order", label: "Order", type: "number" },
  { name: "published", label: "Published", type: "boolean" },
];

const galleryFields: Field[] = [
  { name: "slug", label: "Reference key", type: "text" },
  { name: "image_url", label: "Photograph", type: "image" },
  { name: "alt", label: "Image description (alt text)", type: "text" },
  { name: "caption", label: "Caption", type: "text" },
  { name: "category", label: "Category", type: "text", help: "Learning, Skill Development, Vocational, Campus" },
  { name: "sort_order", label: "Order", type: "number" },
  { name: "published", label: "Published", type: "boolean" },
];

function Admin() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [canEdit, setCanEdit] = useState<boolean | null>(null);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    void supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) {
      setCanEdit(null);
      return;
    }
    void supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", session.user.id)
      .then(({ data }) => setCanEdit(Boolean(data?.length)));
  }, [session]);

  if (!ready) {
    return (
      <Section>
        <p className="text-muted-foreground">Loading…</p>
      </Section>
    );
  }

  if (!session) return <SignIn />;

  if (canEdit === false) {
    return (
      <Section>
        <h1 className="font-display text-3xl text-foreground">You don't have editing access yet</h1>
        <p className="mt-4 max-w-xl text-muted-foreground">
          Signed in as {session.user.email}. An existing administrator needs to give this account editing rights. If
          this is the first account on the site, use the button below.
        </p>
        <div className="mt-6 flex gap-3">
          <ClaimAdminButton onDone={() => setCanEdit(true)} />
          <Button variant="outline" onClick={() => void supabase.auth.signOut()}>
            Sign out
          </Button>
        </div>
      </Section>
    );
  }

  return (
    <Section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl text-foreground">Content admin</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Changes go live immediately — no redeploy needed. Signed in as {session.user.email}.
          </p>
        </div>
        <Button variant="outline" onClick={() => void supabase.auth.signOut()}>
          Sign out
        </Button>
      </div>

      <Tabs defaultValue="pages" className="mt-10">
        <TabsList className="flex flex-wrap">
          <TabsTrigger value="pages">Pages</TabsTrigger>
          <TabsTrigger value="programs">Programs</TabsTrigger>
          <TabsTrigger value="news">News</TabsTrigger>
          <TabsTrigger value="blog">Blog</TabsTrigger>
          <TabsTrigger value="events">Events</TabsTrigger>
          <TabsTrigger value="stories">Stories</TabsTrigger>
          <TabsTrigger value="gallery">Gallery</TabsTrigger>
          <TabsTrigger value="receipts">Receipts</TabsTrigger>
        </TabsList>
        <TabsContent value="pages" className="mt-8">
          <CollectionManager table="cms_pages" label="Pages & SEO" fields={pageFields} orderBy="slug" />
        </TabsContent>
        <TabsContent value="programs" className="mt-8">
          <CollectionManager table="cms_programs" label="Programs" fields={programFields} />
        </TabsContent>
        <TabsContent value="news" className="mt-8">
          <CollectionManager
            table="cms_news"
            label="News & announcements"
            fields={newsFields}
            orderBy="published_at"
            ascending={false}
          />
        </TabsContent>
        <TabsContent value="blog" className="mt-8">
          <CollectionManager
            table="cms_blog_posts"
            label="Blog posts"
            fields={blogFields}
            orderBy="published_at"
            ascending={false}
          />
        </TabsContent>
        <TabsContent value="events" className="mt-8">
          <CollectionManager table="cms_events" label="Events" fields={eventFields} />
        </TabsContent>
        <TabsContent value="stories" className="mt-8">
          <CollectionManager table="cms_stories" label="Stories" fields={storyFields} />
        </TabsContent>
        <TabsContent value="gallery" className="mt-8">
          <CollectionManager table="cms_gallery" label="Gallery" fields={galleryFields} />
        </TabsContent>
        <TabsContent value="receipts" className="mt-8">
          <ReceiptsInbox />
        </TabsContent>
      </Tabs>
    </Section>
  );
}

function ClaimAdminButton({ onDone }: { onDone: () => void }) {
  const [busy, setBusy] = useState(false);
  return (
    <Button
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        const { claimFirstAdmin } = await import("@/lib/cms-admin.functions");
        try {
          await claimFirstAdmin();
          toast.success("You are now an administrator.");
          onDone();
        } catch {
          toast.error("An administrator already exists — ask them to add you.");
        }
        setBusy(false);
      }}
    >
      Claim administrator access
    </Button>
  );
}

function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<"in" | "up">("in");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const { error } =
      mode === "in"
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/admin` } });
    setBusy(false);
    if (error) toast.error(error.message);
    else if (mode === "up") toast.success("Account created. You can sign in now.");
  };

  return (
    <Section>
      <div className="mx-auto max-w-md rounded-lg border border-border bg-card p-8">
        <h1 className="font-display text-2xl text-foreground">Staff sign in</h1>
        <p className="mt-2 text-sm text-muted-foreground">Only school staff can edit website content.</p>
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
            {mode === "in" ? "Sign in" : "Create account"}
          </Button>
        </form>
        <Button
          variant="link"
          className="mt-3 w-full"
          disabled={busy}
          onClick={async () => {
            if (!email) {
              toast.error("Enter your email first, then tap reset.");
              return;
            }
            setBusy(true);
            const { error } = await supabase.auth.resetPasswordForEmail(email, {
              redirectTo: `${window.location.origin}/admin/reset`,
            });
            setBusy(false);
            if (error) toast.error(error.message);
            else toast.success("Password reset link sent — check your inbox.");
          }}
        >
          Forgot password? Send reset link
        </Button>
        <Button variant="ghost" className="mt-1 w-full" onClick={() => setMode(mode === "in" ? "up" : "in")}>
          {mode === "in" ? "Create a staff account" : "I already have an account"}
        </Button>
      </div>
    </Section>
  );
}

