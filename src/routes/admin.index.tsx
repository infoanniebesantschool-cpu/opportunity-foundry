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
  MessageSquareText,
  Newspaper,
  ShoppingBag,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { BlogNewsManager } from "@/components/admin/BlogNewsManager";
import { CollectionManager, type Field } from "@/components/admin/CollectionManager";
import { DonationsManager } from "@/components/admin/DonationsManager";
import { DonationSettingsEditor } from "@/components/admin/DonationSettingsEditor";
import { EnquiriesInbox } from "@/components/admin/EnquiriesInbox";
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
  const [activeSection, setActiveSection] = useState<string>("content");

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
          Signed in as {session.user.email}. An existing administrator needs to grant this account editing access.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button variant="outline" onClick={() => void handleSignOut()}>
            <LogOut aria-hidden="true" />
            Sign out
          </Button>
        </div>
      </Section>
    );
  }

  const navGroups = [
    {
      heading: "Content",
      items: [
        { id: "content", label: "Page Content", icon: FileEdit },
        { id: "blog-news", label: "Blog & News", icon: Newspaper },
        { id: "collections", label: "Programs & Gallery", icon: Layers },
        { id: "media", label: "Media Library", icon: Image },
      ],
    },
    {
      heading: "Donations",
      items: [
        { id: "donations-80g", label: "UPI Donations & 80G", icon: BadgeCheck },
        { id: "receipts", label: "Bank / Offline Receipts", icon: Inbox },
        { id: "donations", label: "Payment & UPI Settings", icon: HandCoins },
      ],
    },
    {
      heading: "Operations",
      items: [
        { id: "enquiries", label: "Enquiries Inbox", icon: MessageSquareText },
        { id: "shop", label: "Shop Products", icon: ShoppingBag },
      ],
    },
    {
      heading: "Settings",
      items: [{ id: "users", label: "Users & Access", icon: Users }],
    },
  ] as const;

  return (
    <Section>
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="font-display text-3xl text-foreground">Admin Panel</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Manage content, donations, enquiries, shop catalogue, and media. Signed in as{" "}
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

      <div className="mt-6 lg:hidden">
        <label htmlFor="admin-section-select" className="eyebrow">
          Section
        </label>
        <select
          id="admin-section-select"
          value={activeSection}
          onChange={(e) => setActiveSection(e.target.value)}
          className="mt-2 h-11 w-full rounded-md border border-input bg-card px-3 text-sm font-medium text-foreground"
        >
          {navGroups.map((group) => (
            <optgroup key={group.heading} label={group.heading}>
              {group.items.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>

      <div className="mt-6 grid gap-8 lg:mt-8 lg:grid-cols-[240px_minmax(0,1fr)]">
        <nav aria-label="Admin sections" className="hidden space-y-6 lg:block">
          {navGroups.map((group) => (
            <div key={group.heading}>
              <p className="px-3 text-[0.7rem] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                {group.heading}
              </p>
              <ul className="mt-2 space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeSection === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        aria-current={active ? "page" : undefined}
                        onClick={() => setActiveSection(item.id)}
                        className={`flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm font-medium transition-colors ${
                          active
                            ? "bg-primary text-primary-foreground"
                            : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                        }`}
                      >
                        <Icon aria-hidden="true" className="size-4 shrink-0" />
                        <span>{item.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="min-w-0">
          {activeSection === "content" ? <PageContentEditor /> : null}
          {activeSection === "donations-80g" ? <DonationsManager /> : null}
          {activeSection === "donations" ? <DonationSettingsEditor /> : null}
          {activeSection === "blog-news" ? <BlogNewsManager /> : null}
          {activeSection === "shop" ? <ShopManager /> : null}
          {activeSection === "media" ? <MediaLibrary /> : null}
          {activeSection === "receipts" ? <ReceiptsInbox /> : null}
          {activeSection === "enquiries" ? <EnquiriesInbox /> : null}
          {activeSection === "collections" ? (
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
          ) : null}
          {activeSection === "users" ? (
            <UserAccessManager currentUserId={session.user.id} isAdmin={isAdmin} />
          ) : null}
        </div>
      </div>
    </Section>
  );
}
