import { useEffect, useState } from "react";
import { ImagePlus, Loader2, Plus, RotateCcw, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { images } from "@/content/site";
import {
  defaultSiteContent,
  resolveSiteImage,
  saveSiteContentSection,
  uploadSiteAsset,
  useSiteContent,
  type AboutContent,
  type ContactInfoContent,
  type HeroContent,
  type StatsContent,
} from "@/hooks/useSiteContent";
import { supabase } from "@/integrations/supabase/client";

type ImageUploaderFieldProps = {
  id: string;
  label: string;
  value: string;
  fallbackSrc: string;
  folder: string;
  alt: string;
  onChangeUrl: (nextUrl: string) => void;
  onChangeAlt?: (nextAlt: string) => void;
};

function ImageUploaderField({
  id,
  label,
  value,
  fallbackSrc,
  folder,
  alt,
  onChangeUrl,
  onChangeAlt,
}: ImageUploaderFieldProps) {
  const [uploading, setUploading] = useState(false);
  const previewSrc = resolveSiteImage(value, fallbackSrc);

  const handleUpload = async (file: File) => {
    setUploading(true);
    try {
      const publicUrl = await uploadSiteAsset(file, folder);
      onChangeUrl(publicUrl);
      toast.success("Image uploaded to site-assets.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="grid gap-4 rounded-lg border border-border bg-muted/20 p-4 md:grid-cols-[200px_1fr] md:items-center">
      <div>
        {previewSrc ? (
          <img
            src={previewSrc}
            alt={alt || label}
            className="aspect-[4/3] w-full rounded-md border border-border object-cover"
          />
        ) : (
          <div className="flex aspect-[4/3] w-full flex-col items-center justify-center rounded-md border border-dashed border-border bg-background text-xs text-muted-foreground">
            <ImagePlus aria-hidden="true" className="mb-1 size-5" />
            No image
          </div>
        )}
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Label htmlFor={id} className="text-sm font-semibold">
            {label}
          </Label>
          <div className="flex items-center gap-2">
            {uploading ? (
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                <Loader2 aria-hidden="true" className="size-3.5 animate-spin" />
                Uploading…
              </span>
            ) : null}
            {value ? (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="h-7 px-2 text-xs"
                onClick={() => onChangeUrl("")}
              >
                <RotateCcw aria-hidden="true" className="size-3" />
                Use default photo
              </Button>
            ) : null}
          </div>
        </div>

        <Input
          id={id}
          type="file"
          accept="image/*"
          disabled={uploading}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleUpload(file);
            e.target.value = "";
          }}
        />

        <div className="grid gap-2 sm:grid-cols-2">
          <div>
            <Label htmlFor={`${id}-url`} className="text-xs text-muted-foreground">
              Or paste image URL
            </Label>
            <Input
              id={`${id}-url`}
              className="mt-1 h-9 text-xs"
              placeholder="Leave empty to use bundled photo"
              value={value}
              onChange={(e) => onChangeUrl(e.target.value)}
            />
          </div>
          {onChangeAlt ? (
            <div>
              <Label htmlFor={`${id}-alt`} className="text-xs text-muted-foreground">
                Image alt text
              </Label>
              <Input
                id={`${id}-alt`}
                className="mt-1 h-9 text-xs"
                value={alt}
                onChange={(e) => onChangeAlt(e.target.value)}
              />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function linesToArray(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);
}

function singleLinesToArray(text: string): string[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export function PageContentEditor() {
  const { content, refresh } = useSiteContent();

  const [hero, setHero] = useState<HeroContent>(content.hero);
  const [about, setAbout] = useState<AboutContent>(content.about);
  const [stats, setStats] = useState<StatsContent>(content.stats);
  const [contact, setContact] = useState<ContactInfoContent>(content.contact_info);
  const [savingSection, setSavingSection] = useState<string | null>(null);

  useEffect(() => {
    setHero(content.hero);
    setAbout(content.about);
    setStats(content.stats);
    setContact(content.contact_info);
  }, [content]);

  const getUserId = async () => {
    const { data } = await supabase.auth.getUser();
    return data.user?.id;
  };

  const handleSave = async (
    sectionKey: "hero" | "about" | "stats" | "contact_info",
    payload: HeroContent | AboutContent | StatsContent | ContactInfoContent,
    label: string,
  ) => {
    setSavingSection(sectionKey);
    try {
      const userId = await getUserId();
      await saveSiteContentSection(sectionKey, payload, userId);
      await refresh();
      toast.success(`${label} saved and published live.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : `Failed to save ${label}.`);
    } finally {
      setSavingSection(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl text-foreground">Page Content Editor</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Update the Hero Banner, About &amp; Mission, Key Stats, and Contact &amp; Social Links across the website.
        </p>
      </div>

      <Tabs defaultValue="hero" className="w-full">
        <TabsList className="h-auto flex-wrap p-1">
          <TabsTrigger value="hero">Hero Banner &amp; Home</TabsTrigger>
          <TabsTrigger value="about">About &amp; Mission</TabsTrigger>
          <TabsTrigger value="stats">Key Stats</TabsTrigger>
          <TabsTrigger value="contact">Contact &amp; Social Links</TabsTrigger>
        </TabsList>

        {/* HERO BANNER & HOME */}
        <TabsContent value="hero" className="mt-6">
          <form
            className="space-y-6 rounded-xl border border-border bg-card p-6 shadow-soft"
            onSubmit={(e) => {
              e.preventDefault();
              void handleSave("hero", hero, "Hero & Home content");
            }}
          >
            <div className="space-y-4">
              <h3 className="font-display text-lg text-foreground">Hero Banner</h3>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="hero-eyebrow">Eyebrow text</Label>
                  <Input
                    id="hero-eyebrow"
                    value={hero.eyebrow}
                    onChange={(e) => setHero((h) => ({ ...h, eyebrow: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="hero-caption">Hero image caption</Label>
                  <Input
                    id="hero-caption"
                    value={hero.imageCaption}
                    onChange={(e) => setHero((h) => ({ ...h, imageCaption: e.target.value }))}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="hero-title">Main headline</Label>
                  <Input
                    id="hero-title"
                    required
                    value={hero.title}
                    onChange={(e) => setHero((h) => ({ ...h, title: e.target.value }))}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="hero-lead">Lead paragraph</Label>
                  <Textarea
                    id="hero-lead"
                    rows={3}
                    value={hero.lead}
                    onChange={(e) => setHero((h) => ({ ...h, lead: e.target.value }))}
                  />
                </div>
              </div>

              <ImageUploaderField
                id="hero-image-upload"
                label="Hero Banner Photograph"
                value={hero.imageUrl}
                fallbackSrc={images.heroHandloom}
                folder="hero"
                alt={hero.imageAlt}
                onChangeUrl={(url) => setHero((h) => ({ ...h, imageUrl: url }))}
                onChangeAlt={(alt) => setHero((h) => ({ ...h, imageAlt: alt }))}
              />
            </div>

            <div className="space-y-4 border-t border-border pt-6">
              <h3 className="font-display text-lg text-foreground">Who We Are Section</h3>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="who-eyebrow">Eyebrow</Label>
                  <Input
                    id="who-eyebrow"
                    value={hero.whoWeAreEyebrow}
                    onChange={(e) => setHero((h) => ({ ...h, whoWeAreEyebrow: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="who-title">Section title</Label>
                  <Input
                    id="who-title"
                    value={hero.whoWeAreTitle}
                    onChange={(e) => setHero((h) => ({ ...h, whoWeAreTitle: e.target.value }))}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="who-lead">Lead text</Label>
                  <Textarea
                    id="who-lead"
                    rows={2}
                    value={hero.whoWeAreLead}
                    onChange={(e) => setHero((h) => ({ ...h, whoWeAreLead: e.target.value }))}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="who-paragraphs">Body paragraphs (separate with a blank line)</Label>
                  <Textarea
                    id="who-paragraphs"
                    rows={5}
                    value={hero.whoWeAreParagraphs.join("\n\n")}
                    onChange={(e) =>
                      setHero((h) => ({ ...h, whoWeAreParagraphs: linesToArray(e.target.value) }))
                    }
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4 border-t border-border pt-6">
              <h3 className="font-display text-lg text-foreground">Who We Support &amp; Closing CTA</h3>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="support-eyebrow">Who we support eyebrow</Label>
                  <Input
                    id="support-eyebrow"
                    value={hero.whoWeSupportEyebrow}
                    onChange={(e) => setHero((h) => ({ ...h, whoWeSupportEyebrow: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="support-title">Who we support title</Label>
                  <Input
                    id="support-title"
                    value={hero.whoWeSupportTitle}
                    onChange={(e) => setHero((h) => ({ ...h, whoWeSupportTitle: e.target.value }))}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="support-lead">Who we support lead</Label>
                  <Textarea
                    id="support-lead"
                    rows={2}
                    value={hero.whoWeSupportLead}
                    onChange={(e) => setHero((h) => ({ ...h, whoWeSupportLead: e.target.value }))}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="support-bullets">Bullet points (one per line)</Label>
                  <Textarea
                    id="support-bullets"
                    rows={4}
                    value={hero.whoWeSupportBullets.join("\n")}
                    onChange={(e) =>
                      setHero((h) => ({
                        ...h,
                        whoWeSupportBullets: singleLinesToArray(e.target.value),
                      }))
                    }
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="support-quote">Highlighted quote</Label>
                  <Textarea
                    id="support-quote"
                    rows={2}
                    value={hero.whoWeSupportQuote}
                    onChange={(e) => setHero((h) => ({ ...h, whoWeSupportQuote: e.target.value }))}
                  />
                </div>
              </div>

              <ImageUploaderField
                id="support-image-upload"
                label="Who We Support Photograph"
                value={hero.whoWeSupportImageUrl}
                fallbackSrc={images.classroom}
                folder="hero"
                alt={hero.whoWeSupportImageAlt}
                onChangeUrl={(url) => setHero((h) => ({ ...h, whoWeSupportImageUrl: url }))}
                onChangeAlt={(alt) => setHero((h) => ({ ...h, whoWeSupportImageAlt: alt }))}
              />

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="closing-title">Closing CTA Heading</Label>
                  <Input
                    id="closing-title"
                    value={hero.closingCtaTitle}
                    onChange={(e) => setHero((h) => ({ ...h, closingCtaTitle: e.target.value }))}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="closing-desc">Closing CTA Description</Label>
                  <Textarea
                    id="closing-desc"
                    rows={2}
                    value={hero.closingCtaDescription}
                    onChange={(e) =>
                      setHero((h) => ({ ...h, closingCtaDescription: e.target.value }))
                    }
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setHero(defaultSiteContent.hero)}
              >
                <RotateCcw aria-hidden="true" />
                Reset fields to defaults
              </Button>
              <Button type="submit" disabled={savingSection === "hero"}>
                {savingSection === "hero" ? (
                  <Loader2 aria-hidden="true" className="animate-spin" />
                ) : (
                  <Save aria-hidden="true" />
                )}
                {savingSection === "hero" ? "Saving…" : "Save Changes"}
              </Button>
            </div>
          </form>
        </TabsContent>

        {/* ABOUT & MISSION */}
        <TabsContent value="about" className="mt-6">
          <form
            className="space-y-6 rounded-xl border border-border bg-card p-6 shadow-soft"
            onSubmit={(e) => {
              e.preventDefault();
              void handleSave("about", about, "About & Mission");
            }}
          >
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="about-eyebrow">Page eyebrow</Label>
                <Input
                  id="about-eyebrow"
                  value={about.eyebrow}
                  onChange={(e) => setAbout((a) => ({ ...a, eyebrow: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="about-title">Page heading</Label>
                <Input
                  id="about-title"
                  required
                  value={about.title}
                  onChange={(e) => setAbout((a) => ({ ...a, title: e.target.value }))}
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="about-lead">Introductory lead</Label>
                <Textarea
                  id="about-lead"
                  rows={2}
                  value={about.lead}
                  onChange={(e) => setAbout((a) => ({ ...a, lead: e.target.value }))}
                />
              </div>
            </div>

            <div className="space-y-4 border-t border-border pt-6">
              <h3 className="font-display text-lg text-foreground">Our Story &amp; Campus Photo</h3>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="story-eyebrow">Story eyebrow</Label>
                  <Input
                    id="story-eyebrow"
                    value={about.storyEyebrow}
                    onChange={(e) => setAbout((a) => ({ ...a, storyEyebrow: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="story-title">Story title</Label>
                  <Input
                    id="story-title"
                    value={about.storyTitle}
                    onChange={(e) => setAbout((a) => ({ ...a, storyTitle: e.target.value }))}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="story-paragraphs">
                    Story paragraphs (separate paragraphs with a blank line)
                  </Label>
                  <Textarea
                    id="story-paragraphs"
                    rows={10}
                    value={about.storyParagraphs.join("\n\n")}
                    onChange={(e) =>
                      setAbout((a) => ({ ...a, storyParagraphs: linesToArray(e.target.value) }))
                    }
                  />
                </div>
              </div>

              <ImageUploaderField
                id="about-campus-upload"
                label="Campus Photograph"
                value={about.campusImageUrl}
                fallbackSrc={images.campus}
                folder="about"
                alt={about.campusImageAlt}
                onChangeUrl={(url) => setAbout((a) => ({ ...a, campusImageUrl: url }))}
                onChangeAlt={(alt) => setAbout((a) => ({ ...a, campusImageAlt: alt }))}
              />
            </div>

            <div className="space-y-4 border-t border-border pt-6">
              <h3 className="font-display text-lg text-foreground">Mission, Vision &amp; Philosophy</h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="about-mission">Mission</Label>
                  <Textarea
                    id="about-mission"
                    rows={3}
                    value={about.mission}
                    onChange={(e) => setAbout((a) => ({ ...a, mission: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="about-vision">Vision</Label>
                  <Textarea
                    id="about-vision"
                    rows={2}
                    value={about.vision}
                    onChange={(e) => setAbout((a) => ({ ...a, vision: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="about-philosophy">Philosophy</Label>
                  <Textarea
                    id="about-philosophy"
                    rows={2}
                    value={about.philosophy}
                    onChange={(e) => setAbout((a) => ({ ...a, philosophy: e.target.value }))}
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setAbout(defaultSiteContent.about)}
              >
                <RotateCcw aria-hidden="true" />
                Reset fields to defaults
              </Button>
              <Button type="submit" disabled={savingSection === "about"}>
                {savingSection === "about" ? (
                  <Loader2 aria-hidden="true" className="animate-spin" />
                ) : (
                  <Save aria-hidden="true" />
                )}
                {savingSection === "about" ? "Saving…" : "Save Changes"}
              </Button>
            </div>
          </form>
        </TabsContent>

        {/* KEY STATS */}
        <TabsContent value="stats" className="mt-6">
          <form
            className="space-y-6 rounded-xl border border-border bg-card p-6 shadow-soft"
            onSubmit={(e) => {
              e.preventDefault();
              void handleSave("stats", stats, "Key Stats");
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg text-foreground">Key Statistics &amp; Figures</h3>
                <p className="text-xs text-muted-foreground">
                  Displayed on the Home, Impact, and Transparency pages.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setStats((s) => ({
                    items: [...s.items, { value: "", label: "" }],
                  }))
                }
              >
                <Plus aria-hidden="true" />
                Add Stat
              </Button>
            </div>

            <div className="space-y-3">
              {stats.items.map((item, idx) => (
                <div
                  key={idx}
                  className="grid gap-3 rounded-lg border border-border bg-muted/20 p-4 sm:grid-cols-[160px_1fr_auto] sm:items-end"
                >
                  <div className="space-y-1.5">
                    <Label htmlFor={`stat-val-${idx}`}>Value</Label>
                    <Input
                      id={`stat-val-${idx}`}
                      required
                      placeholder="e.g. 75"
                      value={item.value}
                      onChange={(e) =>
                        setStats((s) => ({
                          items: s.items.map((row, i) =>
                            i === idx ? { ...row, value: e.target.value } : row,
                          ),
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor={`stat-label-${idx}`}>Label</Label>
                    <Input
                      id={`stat-label-${idx}`}
                      required
                      placeholder="e.g. Sanctioned learner intake"
                      value={item.label}
                      onChange={(e) =>
                        setStats((s) => ({
                          items: s.items.map((row, i) =>
                            i === idx ? { ...row, label: e.target.value } : row,
                          ),
                        }))
                      }
                    />
                  </div>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="text-destructive hover:text-destructive"
                    aria-label="Remove stat"
                    disabled={stats.items.length <= 1}
                    onClick={() =>
                      setStats((s) => ({
                        items: s.items.filter((_, i) => i !== idx),
                      }))
                    }
                  >
                    <Trash2 aria-hidden="true" className="size-4" />
                  </Button>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setStats(defaultSiteContent.stats)}
              >
                <RotateCcw aria-hidden="true" />
                Reset stats to defaults
              </Button>
              <Button type="submit" disabled={savingSection === "stats"}>
                {savingSection === "stats" ? (
                  <Loader2 aria-hidden="true" className="animate-spin" />
                ) : (
                  <Save aria-hidden="true" />
                )}
                {savingSection === "stats" ? "Saving…" : "Save Changes"}
              </Button>
            </div>
          </form>
        </TabsContent>

        {/* CONTACT & SOCIAL LINKS */}
        <TabsContent value="contact" className="mt-6">
          <form
            className="space-y-6 rounded-xl border border-border bg-card p-6 shadow-soft"
            onSubmit={(e) => {
              e.preventDefault();
              void handleSave("contact_info", contact, "Contact & Social Links");
            }}
          >
            <div className="space-y-4">
              <h3 className="font-display text-lg text-foreground">Organisation Identity &amp; Header/Footer</h3>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="contact-org-name">Full organisation name (Footer)</Label>
                  <Input
                    id="contact-org-name"
                    value={contact.orgName}
                    onChange={(e) => setContact((c) => ({ ...c, orgName: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact-short-name">Short name (Header)</Label>
                  <Input
                    id="contact-short-name"
                    value={contact.shortName}
                    onChange={(e) => setContact((c) => ({ ...c, shortName: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact-legal-name">Registered legal name</Label>
                  <Input
                    id="contact-legal-name"
                    value={contact.legalName}
                    onChange={(e) => setContact((c) => ({ ...c, legalName: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact-tagline">Header tagline</Label>
                  <Input
                    id="contact-tagline"
                    value={contact.headerTagline}
                    onChange={(e) => setContact((c) => ({ ...c, headerTagline: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact-reg">Society registration number</Label>
                  <Input
                    id="contact-reg"
                    value={contact.societyRegistration}
                    onChange={(e) =>
                      setContact((c) => ({ ...c, societyRegistration: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="contact-summary">Organisation summary (Footer)</Label>
                  <Textarea
                    id="contact-summary"
                    rows={2}
                    value={contact.summary}
                    onChange={(e) => setContact((c) => ({ ...c, summary: e.target.value }))}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4 border-t border-border pt-6">
              <h3 className="font-display text-lg text-foreground">Phones, WhatsApp &amp; Emails</h3>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="contact-phones">Phone numbers (one per line)</Label>
                  <Textarea
                    id="contact-phones"
                    rows={3}
                    value={contact.phones.join("\n")}
                    onChange={(e) =>
                      setContact((c) => ({ ...c, phones: singleLinesToArray(e.target.value) }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact-emails">Contact emails (one per line)</Label>
                  <Textarea
                    id="contact-emails"
                    rows={3}
                    value={contact.emails.join("\n")}
                    onChange={(e) =>
                      setContact((c) => ({ ...c, emails: singleLinesToArray(e.target.value) }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact-niramaya">Niramaya helpline phone</Label>
                  <Input
                    id="contact-niramaya"
                    value={contact.niramayaPhone}
                    onChange={(e) => setContact((c) => ({ ...c, niramayaPhone: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact-whatsapp">WhatsApp number (digits with country code)</Label>
                  <Input
                    id="contact-whatsapp"
                    placeholder="e.g. 919755062570"
                    value={contact.whatsapp}
                    onChange={(e) => setContact((c) => ({ ...c, whatsapp: e.target.value }))}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="contact-header-emails">Header bar emails (one per line)</Label>
                  <Textarea
                    id="contact-header-emails"
                    rows={2}
                    value={contact.headerEmails.join("\n")}
                    onChange={(e) =>
                      setContact((c) => ({
                        ...c,
                        headerEmails: singleLinesToArray(e.target.value),
                      }))
                    }
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4 border-t border-border pt-6">
              <h3 className="font-display text-lg text-foreground">Campus Address &amp; Office Hours</h3>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="addr-1">Address line 1</Label>
                  <Input
                    id="addr-1"
                    value={contact.addressLine1}
                    onChange={(e) => setContact((c) => ({ ...c, addressLine1: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="addr-2">Address line 2</Label>
                  <Input
                    id="addr-2"
                    value={contact.addressLine2}
                    onChange={(e) => setContact((c) => ({ ...c, addressLine2: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="addr-region">State / Region</Label>
                  <Input
                    id="addr-region"
                    value={contact.region}
                    onChange={(e) => setContact((c) => ({ ...c, region: e.target.value }))}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="addr-pin">PIN code</Label>
                    <Input
                      id="addr-pin"
                      value={contact.postalCode}
                      onChange={(e) => setContact((c) => ({ ...c, postalCode: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="addr-country">Country</Label>
                    <Input
                      id="addr-country"
                      value={contact.country}
                      onChange={(e) => setContact((c) => ({ ...c, country: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact-hours">Office hours (optional)</Label>
                  <Input
                    id="contact-hours"
                    placeholder="e.g. Mon–Sat, 9:30 AM – 4:30 PM"
                    value={contact.hours ?? ""}
                    onChange={(e) =>
                      setContact((c) => ({ ...c, hours: e.target.value.trim() || null }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact-map">Google Maps search query</Label>
                  <Input
                    id="contact-map"
                    value={contact.mapQuery}
                    onChange={(e) => setContact((c) => ({ ...c, mapQuery: e.target.value }))}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4 border-t border-border pt-6">
              <h3 className="font-display text-lg text-foreground">Contact Page Hero &amp; Social Links</h3>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="contact-hero-eyebrow">Contact page eyebrow</Label>
                  <Input
                    id="contact-hero-eyebrow"
                    value={contact.heroEyebrow}
                    onChange={(e) => setContact((c) => ({ ...c, heroEyebrow: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact-hero-title">Contact page heading</Label>
                  <Input
                    id="contact-hero-title"
                    value={contact.heroTitle}
                    onChange={(e) => setContact((c) => ({ ...c, heroTitle: e.target.value }))}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="contact-hero-lead">Contact page lead</Label>
                  <Textarea
                    id="contact-hero-lead"
                    rows={2}
                    value={contact.heroLead}
                    onChange={(e) => setContact((c) => ({ ...c, heroLead: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="social-fb">Facebook URL</Label>
                  <Input
                    id="social-fb"
                    type="url"
                    value={contact.facebook}
                    onChange={(e) => setContact((c) => ({ ...c, facebook: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="social-tw">Twitter / X URL</Label>
                  <Input
                    id="social-tw"
                    type="url"
                    value={contact.twitter}
                    onChange={(e) => setContact((c) => ({ ...c, twitter: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="social-ig">Instagram URL (optional)</Label>
                  <Input
                    id="social-ig"
                    type="url"
                    value={contact.instagram}
                    onChange={(e) => setContact((c) => ({ ...c, instagram: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="social-yt">YouTube URL (optional)</Label>
                  <Input
                    id="social-yt"
                    type="url"
                    value={contact.youtube}
                    onChange={(e) => setContact((c) => ({ ...c, youtube: e.target.value }))}
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setContact(defaultSiteContent.contact_info)}
              >
                <RotateCcw aria-hidden="true" />
                Reset fields to defaults
              </Button>
              <Button type="submit" disabled={savingSection === "contact_info"}>
                {savingSection === "contact_info" ? (
                  <Loader2 aria-hidden="true" className="animate-spin" />
                ) : (
                  <Save aria-hidden="true" />
                )}
                {savingSection === "contact_info" ? "Saving…" : "Save Changes"}
              </Button>
            </div>
          </form>
        </TabsContent>
      </Tabs>
    </div>
  );
}
