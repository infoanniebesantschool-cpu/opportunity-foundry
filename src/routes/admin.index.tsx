import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import type { Session } from "@supabase/supabase-js";
import {
  BadgeCheck,
  FileEdit,
  HandCoins,
  Image,
  Inbox,
  Layers,
  Loader2,
  LogOut,
  Newspaper,
  ShoppingBag,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { BlogNewsManager } from "@/components/admin/BlogNewsManager";
import { CollectionManager, type Field } from "@/components/admin/CollectionManager";
import { DonationsManager } from "@/components/admin/DonationsManager";
import { DonationSettingsEditor } from "@/components/admin/DonationSettingsEditor";
import { MediaLibrary } from "@/components/admin/MediaLibrary";
import { PageContentEditor } from "@/components/admin/PageContentEditor";
import { ReceiptsInbox } from "@/components/admin/ReceiptsInbox";
import { ShopManager } from "@/components/admin/ShopManager";
import { UserAccessManager } from "@/components/admin/UserAccessManager";
import { Section } from "@/components/site/primitives";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Admin Panel | Dr. Annie Besant Special School" },
      { name: "description", content: "Staff dashboard for editing website content." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminDashboard,
});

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
  {
    name: "category",
    label: "Category",
    type: "text",
    help: "Learning, Skill Development, Vocational, Campus",
  },
  { name: "sort_order", label: "Order", type: "number" },
  { name: "published", label: "Published", type: "boolean" },
];

function AdminDashboard() {
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [canEdit, setCanEdit] = useState<boolean | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s);
      if (!s) {
        void navigate({ to: "/admin/login", replace: true });
      }
    });

    void supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
      if (!data.session) {
        void navigate({ to: "/admin/login", replace: true });
      }
    });

    return () => sub.subscription.unsubscribe();
  }, [navigate]);

  useEffect(() => {
    if (!session) {
      setCanEdit(null);
      setIsAdmin(false);
      return;
    }
    void supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", session.user.id)
      .then(({ data }) => {
        setCanEdit(Boolean(data?.length));
        setIsAdmin((data ?? []).some((r) => r.role === "admin"));
      });
  }, [session]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    toast.success("Signed out.");
    void navigate({ to: "/admin/login", replace: true });
  };

  if (!ready || !session) {
    return (
      <Section>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 aria-hidden="true" className="size-4 animate-spin" />
          Checking authentication…
        </div>
      </Section>
    );
  }

  if (canEdit === null) {
    return (
      <Section>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 aria-hidden="true" className="size-4 animate-spin" />
          Verifying administrator permissions…
        </div>
      </Section>
    );
  }

  if (canEdit === false) {
    return (
      <Section>
        <h1 className="font-display text-3xl text-foreground">You don't have editing access yet</h1>
        <p className="mt-4 max-w-xl text-muted-foreground">
          Signed in as {session.user.email}. An existing administrator needs to grant this account editing rights in{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 text-xs">public.user_roles</code>. If this is the first
          account on the site, click below to claim administrator access.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <ClaimAdminButton onDone={() => setCanEdit(true)} />
          <Button variant="outline" onClick={() => void handleSignOut()}>
            <LogOut aria-hidden="true" />
            Sign out
          </Button>
        </div>
      </Section>
    );
  }

  return (
    <Section>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-foreground">Admin Panel</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Edit page content, donation &amp; UPI settings, blog &amp; news posts, and media assets. Signed in as{" "}
            <span className="font-medium text-foreground">{session.user.email}</span>.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link to="/">View website</Link>
          </Button>
          <Button variant="outline" onClick={() => void handleSignOut()}>
            <LogOut aria-hidden="true" />
            Sign out
          </Button>
        </div>
      </div>

      <Tabs defaultValue="content" className="mt-8">
        <TabsList className="h-auto flex-wrap justify-start gap-1 p-1.5">
          <TabsTrigger value="content" className="gap-1.5">
            <FileEdit aria-hidden="true" className="size-4" />
            Page Content
          </TabsTrigger>
          <TabsTrigger value="donations-80g" className="gap-1.5">
            <BadgeCheck aria-hidden="true" className="size-4" />
            Donations &amp; 80G
          </TabsTrigger>
          <TabsTrigger value="donations" className="gap-1.5">
            <HandCoins aria-hidden="true" className="size-4" />
            Donation &amp; Payment
          </TabsTrigger>
          <TabsTrigger value="blog-news" className="gap-1.5">
            <Newspaper aria-hidden="true" className="size-4" />
            Blog &amp; News
          </TabsTrigger>
          <TabsTrigger value="shop" className="gap-1.5">
            <ShoppingBag aria-hidden="true" className="size-4" />
            Shop Products
          </TabsTrigger>
          <TabsTrigger value="media" className="gap-1.5">
            <Image aria-hidden="true" className="size-4" />
            Media Library
          </TabsTrigger>
          <TabsTrigger value="receipts" className="gap-1.5">
            <Inbox aria-hidden="true" className="size-4" />
            80G Receipts
          </TabsTrigger>
          <TabsTrigger value="collections" className="gap-1.5">
            <Layers aria-hidden="true" className="size-4" />
            Programs &amp; Gallery
          </TabsTrigger>
          <TabsTrigger value="users" className="gap-1.5">
            <Users aria-hidden="true" className="size-4" />
            Users &amp; Access
          </TabsTrigger>
        </TabsList>

        <TabsContent value="content" className="mt-8">
          <PageContentEditor />
        </TabsContent>

        <TabsContent value="donations-80g" className="mt-8">
          <DonationsManager />
        </TabsContent>

        <TabsContent value="donations" className="mt-8">
          <DonationSettingsEditor />
        </TabsContent>

        <TabsContent value="blog-news" className="mt-8">
          <BlogNewsManager />
        </TabsContent>

        <TabsContent value="shop" className="mt-8">
          <ShopManager />
        </TabsContent>

        <TabsContent value="media" className="mt-8">
          <MediaLibrary />
        </TabsContent>

        <TabsContent value="receipts" className="mt-8">
          <ReceiptsInbox />
        </TabsContent>

        <TabsContent value="collections" className="mt-8">
          <Tabs defaultValue="programs" className="w-full">
            <TabsList className="h-auto flex-wrap p-1">
              <TabsTrigger value="programs">Programs</TabsTrigger>
              <TabsTrigger value="events">Events</TabsTrigger>
              <TabsTrigger value="stories">Stories</TabsTrigger>
              <TabsTrigger value="gallery">Gallery</TabsTrigger>
            </TabsList>
            <TabsContent value="programs" className="mt-6">
              <CollectionManager table="cms_programs" label="Programs" fields={programFields} />
            </TabsContent>
            <TabsContent value="events" className="mt-6">
              <CollectionManager table="cms_events" label="Events" fields={eventFields} />
            </TabsContent>
            <TabsContent value="stories" className="mt-6">
              <CollectionManager table="cms_stories" label="Stories" fields={storyFields} />
            </TabsContent>
            <TabsContent value="gallery" className="mt-6">
              <CollectionManager table="cms_gallery" label="Gallery" fields={galleryFields} />
            </TabsContent>
          </Tabs>
        </TabsContent>

        <TabsContent value="users" className="mt-8">
          <UserAccessManager currentUserId={session.user.id} isAdmin={isAdmin} />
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
      {busy ? <Loader2 aria-hidden="true" className="animate-spin" /> : null}
      Claim administrator access
    </Button>
  );
}
