import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ExternalLink,
  Eye,
  FileText,
  ImagePlus,
  Loader2,
  Newspaper,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { ArticleContent } from "@/components/site/ArticleContent";
import { PrivateCmsMediaPreview } from "@/components/admin/PrivateCmsMediaPreview";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import { blogArchive } from "@/content/blog-archive";
import { formatBlogDate, slugify, type PostType } from "@/lib/blog-types";
import {
  BLOGSPOT_SYNC_SECTION_KEY,
  extractNewBlogspotPosts,
  parseBlogspotSyncState,
  type BlogspotSyncState,
  type ExistingBlogPostRef,
} from "@/lib/blogspot-sync";
import { syncNewBlogspotPostsAdmin } from "@/lib/blogspot-sync.functions";
import { resolveUploadImageContentType, sanitizeMediaFilename } from "@/lib/cms-media-access";

type ManagedPost = {
  id: string;
  originalType: PostType;
  type: PostType;
  title: string;
  slug: string;
  category: string;
  published_at: string;
  excerpt: string;
  bodyText: string;
  image_url: string | null;
  image_alt: string;
  published: boolean;
  updated_at: string;
};

type EditorDraft = {
  id?: string;
  originalType?: PostType;
  type: PostType;
  title: string;
  slug: string;
  category: string;
  published_at: string;
  excerpt: string;
  bodyText: string;
  image_url: string | null;
  image_alt: string;
  published: boolean;
};

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function emptyDraft(defaultType: PostType = "blog"): EditorDraft {
  return {
    type: defaultType,
    title: "",
    slug: "",
    category: defaultType === "blog" ? "Journal" : "Announcements",
    published_at: todayIso(),
    excerpt: "",
    bodyText: "",
    image_url: null,
    image_alt: "",
    published: true,
  };
}

function parseBodyBlocks(bodyText: string): string[] {
  return bodyText
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);
}

async function uploadPostCoverImage(file: File, type: PostType): Promise<string> {
  const safeName = sanitizeMediaFilename(file.name);
  const folder = type === "blog" ? "blog" : "news";
  const path = `${folder}/${crypto.randomUUID()}-${safeName}`;
  const contentType = resolveUploadImageContentType(file);
  const uploadOptions = contentType ? { upsert: false, contentType } : { upsert: false };

  const { error: siteAssetsError } = await supabase.storage
    .from("site-assets")
    .upload(path, file, uploadOptions);

  if (!siteAssetsError) {
    const { data } = supabase.storage.from("site-assets").getPublicUrl(path);
    return data.publicUrl;
  }

  const { error: publicBucketError } = await supabase.storage
    .from("post-images")
    .upload(path, file, uploadOptions);

  if (!publicBucketError) {
    const { data } = supabase.storage.from("post-images").getPublicUrl(path);
    return data.publicUrl;
  }

  // Fallback to existing `cms-media` bucket if neither `site-assets` nor `post-images` exists yet.
  const fallbackPath = `${type === "blog" ? "cms_blog_posts" : "cms_news"}/${crypto.randomUUID()}-${safeName}`;
  const { error: fallbackError } = await supabase.storage
    .from("cms-media")
    .upload(fallbackPath, file, uploadOptions);

  if (fallbackError) {
    throw new Error(fallbackError.message);
  }
  return fallbackPath;
}

export function BlogNewsManager() {
  const [items, setItems] = useState<ManagedPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [importingArchive, setImportingArchive] = useState(false);
  const [syncingNewPosts, setSyncingNewPosts] = useState(false);

  const [typeFilter, setTypeFilter] = useState<"all" | PostType>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [search, setSearch] = useState("");

  const [draft, setDraft] = useState<EditorDraft | null>(null);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const [blogRes, newsRes] = await Promise.all([
      supabase.from("cms_blog_posts").select("*").order("published_at", { ascending: false }),
      supabase.from("cms_news").select("*").order("published_at", { ascending: false }),
    ]);

    if (blogRes.error) toast.error(`Blog load error: ${blogRes.error.message}`);
    if (newsRes.error) toast.error(`News load error: ${newsRes.error.message}`);

    const blogItems: ManagedPost[] = (blogRes.data ?? []).map((row) => ({
      id: row.id,
      originalType: "blog",
      type: "blog",
      title: row.title,
      slug: row.slug,
      category: row.category,
      published_at: row.published_at,
      excerpt: row.excerpt,
      bodyText: (row.body ?? []).join("\n\n"),
      image_url: row.image_url,
      image_alt: row.image_alt,
      published: row.published,
      updated_at: row.updated_at,
    }));

    const newsItems: ManagedPost[] = (newsRes.data ?? []).map((row) => ({
      id: row.id,
      originalType: "news",
      type: "news",
      title: row.title,
      slug: row.slug,
      category: row.category,
      published_at: row.published_at,
      excerpt: row.summary,
      bodyText: (row.body ?? []).join("\n\n"),
      image_url: row.image_url,
      image_alt: row.image_alt,
      published: row.published,
      updated_at: row.updated_at,
    }));

    const combined = [...blogItems, ...newsItems].sort((a, b) =>
      (b.published_at || "").localeCompare(a.published_at || ""),
    );
    setItems(combined);
    setLoading(false);
  }, []);

  const syncNewFromBlogspot = useCallback(
    async ({ silent = false }: { silent?: boolean } = {}) => {
      setSyncingNewPosts(true);
      try {
        const res = await syncNewBlogspotPostsAdmin();

        if (res.mode === "server") {
          if (res.result.error) {
            if (!silent) toast.error(`Blogspot sync failed: ${res.result.error}`);
            return;
          }
          if (res.result.addedCount > 0) {
            toast.success(
              `Pulled ${res.result.addedCount} new ${res.result.addedCount === 1 ? "post" : "posts"} from Blogspot.`,
            );
            await load();
          } else if (!silent) {
            toast.info("Already up to date — no new Blogspot posts found.");
          }
          return;
        }

        // Client fallback when SUPABASE_SERVICE_ROLE_KEY is absent on the server:
        // uses the signed-in editor session (RLS) to insert only genuinely new posts.
        const [syncRowRes, existingRowsRes] = await Promise.all([
          supabase
            .from("site_content")
            .select("content")
            .eq("section_key", BLOGSPOT_SYNC_SECTION_KEY)
            .maybeSingle(),
          supabase.from("cms_blog_posts").select("slug,title,published_at,body").limit(2000),
        ]);

        if (existingRowsRes.error) {
          throw new Error(existingRowsRes.error.message);
        }

        const currentState = parseBlogspotSyncState(syncRowRes.data?.content);
        const existingPosts: ExistingBlogPostRef[] = [
          ...(existingRowsRes.data ?? []),
          ...blogArchive.map((post) => ({
            slug: post.slug,
            title: post.title,
            published_at: post.published,
            body: post.body,
          })),
        ];

        const newPosts = extractNewBlogspotPosts(
          res.feed,
          existingPosts,
          new Set(currentState.importedPostIds),
        );

        if (newPosts.length > 0) {
          const { error: upsertError } = await supabase
            .from("cms_blog_posts")
            .upsert(
              newPosts.map((p) => p.row),
              { onConflict: "slug", ignoreDuplicates: true },
            );
          if (upsertError) throw new Error(upsertError.message);
        }

        const nowIso = new Date().toISOString();
        const nextState: BlogspotSyncState = {
          lastCheckedAt: nowIso,
          lastSyncedAt: newPosts.length > 0 ? nowIso : currentState.lastSyncedAt,
          importedPostIds: Array.from(
            new Set([...currentState.importedPostIds, ...newPosts.map((p) => p.externalId)]),
          ),
          lastImportedCount:
            newPosts.length > 0 ? newPosts.length : currentState.lastImportedCount,
        };

        await supabase.from("site_content").upsert(
          {
            section_key: BLOGSPOT_SYNC_SECTION_KEY,
            content: nextState as unknown as NonNullable<Json>,
          },
          { onConflict: "section_key" },
        );

        if (newPosts.length > 0) {
          toast.success(
            `Pulled ${newPosts.length} new ${newPosts.length === 1 ? "post" : "posts"} from Blogspot.`,
          );
          await load();
        } else if (!silent) {
          toast.info("Already up to date — no new Blogspot posts found.");
        }
      } catch (err) {
        if (!silent) {
          toast.error(err instanceof Error ? err.message : "Could not sync Blogspot feed.");
        }
      } finally {
        setSyncingNewPosts(false);
      }
    },
    [load],
  );

  useEffect(() => {
    void load().then(() => syncNewFromBlogspot({ silent: true }));
  }, [load, syncNewFromBlogspot]);

  const counts = useMemo(
    () => ({
      all: items.length,
      blog: items.filter((i) => i.type === "blog").length,
      news: items.filter((i) => i.type === "news").length,
      drafts: items.filter((i) => !i.published).length,
    }),
    [items],
  );

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (typeFilter !== "all" && item.type !== typeFilter) return false;
      if (statusFilter === "published" && !item.published) return false;
      if (statusFilter === "draft" && item.published) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.excerpt.toLowerCase().includes(q)
      );
    });
  }, [items, search, statusFilter, typeFilter]);

  const openNewEditor = (type: PostType) => {
    setSlugManuallyEdited(false);
    setDraft(emptyDraft(type));
  };

  const openEditEditor = (item: ManagedPost) => {
    setSlugManuallyEdited(true);
    setDraft({
      id: item.id,
      originalType: item.originalType,
      type: item.type,
      title: item.title,
      slug: item.slug,
      category: item.category,
      published_at: item.published_at || todayIso(),
      excerpt: item.excerpt,
      bodyText: item.bodyText,
      image_url: item.image_url,
      image_alt: item.image_alt,
      published: item.published,
    });
  };

  const handleTitleChange = (title: string) => {
    setDraft((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        title,
        slug: slugManuallyEdited ? prev.slug : slugify(title),
      };
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;

    const cleanTitle = draft.title.trim();
    const cleanSlug = slugify(draft.slug.trim() || cleanTitle);
    if (!cleanTitle) {
      toast.error("Please enter a title.");
      return;
    }
    if (!cleanSlug) {
      toast.error("Please enter a valid URL slug.");
      return;
    }

    setSaving(true);
    const body = parseBodyBlocks(draft.bodyText);
    const shared = {
      title: cleanTitle,
      slug: cleanSlug,
      published_at: draft.published_at || todayIso(),
      category: draft.category.trim() || (draft.type === "blog" ? "Journal" : "Announcements"),
      body,
      image_url: draft.image_url,
      image_alt: draft.image_alt.trim(),
      published: draft.published,
    };

    try {
      const movedBetweenTables = Boolean(
        draft.id && draft.originalType && draft.originalType !== draft.type,
      );

      if (draft.type === "blog") {
        const payload = { ...shared, excerpt: draft.excerpt.trim() };
        if (draft.id && !movedBetweenTables) {
          const { error } = await supabase
            .from("cms_blog_posts")
            .update(payload)
            .eq("id", draft.id);
          if (error) throw error;
        } else {
          const { error } = await supabase.from("cms_blog_posts").insert(payload);
          if (error) throw error;
        }
        if (movedBetweenTables && draft.id) {
          await supabase.from("cms_news").delete().eq("id", draft.id);
        }
      } else {
        const payload = { ...shared, summary: draft.excerpt.trim() };
        if (draft.id && !movedBetweenTables) {
          const { error } = await supabase.from("cms_news").update(payload).eq("id", draft.id);
          if (error) throw error;
        } else {
          const { error } = await supabase.from("cms_news").insert(payload);
          if (error) throw error;
        }
        if (movedBetweenTables && draft.id) {
          await supabase.from("cms_blog_posts").delete().eq("id", draft.id);
        }
      }

      toast.success(
        draft.published
          ? `${draft.type === "blog" ? "Blog post" : "News snippet"} published live.`
          : "Saved as draft.",
      );
      setDraft(null);
      await load();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not save item.";
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublished = async (item: ManagedPost) => {
    const nextPublished = !item.published;
    const table = item.type === "blog" ? "cms_blog_posts" : "cms_news";
    const { error } = await supabase
      .from(table)
      .update({ published: nextPublished })
      .eq("id", item.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(nextPublished ? "Published live." : "Moved to drafts.");
    await load();
  };

  const handleDelete = async (item: ManagedPost) => {
    if (!window.confirm(`Delete "${item.title}" permanently?`)) return;
    const table = item.type === "blog" ? "cms_blog_posts" : "cms_news";
    const { error } = await supabase.from(table).delete().eq("id", item.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Deleted.");
    if (draft?.id === item.id) setDraft(null);
    await load();
  };

  const handleImportArchive = async () => {
    setImportingArchive(true);
    try {
      const payload = blogArchive.map((post) => ({
        slug: post.slug,
        title: post.title,
        published_at: post.published,
        category: post.category,
        excerpt: post.excerpt,
        body: post.body,
        image_url: post.image,
        image_alt: post.imageAlt,
        published: true,
      }));
      const { error } = await supabase
        .from("cms_blog_posts")
        .upsert(payload, { onConflict: "slug", ignoreDuplicates: true });
      if (error) throw error;
      toast.success(`Imported ${payload.length} archived Blogspot posts into CMS.`);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not import archive posts.");
    } finally {
      setImportingArchive(false);
    }
  };

  const previewBlocks = draft ? parseBodyBlocks(draft.bodyText) : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl text-foreground">Blog &amp; News Publishing</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Publish long-form blog articles and short news snippets. Published updates go live
            immediately.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            disabled={syncingNewPosts}
            onClick={() => void syncNewFromBlogspot({ silent: false })}
          >
            {syncingNewPosts ? (
              <Loader2 aria-hidden="true" className="animate-spin" />
            ) : (
              <RefreshCw aria-hidden="true" />
            )}
            Sync New Blogspot Posts
          </Button>
          <Button
            variant="outline"
            disabled={importingArchive}
            onClick={() => void handleImportArchive()}
          >
            {importingArchive ? (
              <Loader2 aria-hidden="true" className="animate-spin" />
            ) : (
              <RefreshCw aria-hidden="true" />
            )}
            Import 61 Blogspot Posts
          </Button>
          <Button variant="outline" onClick={() => openNewEditor("news")}>
            <Newspaper aria-hidden="true" />
            New News Snippet
          </Button>
          <Button onClick={() => openNewEditor("blog")}>
            <Plus aria-hidden="true" />
            New Blog Post
          </Button>
        </div>
      </div>

      {draft ? (
        <form
          onSubmit={handleSave}
          className="space-y-6 rounded-xl border border-border bg-card p-6 shadow-soft"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-foreground">Content type:</span>
              <div className="inline-flex rounded-md border border-input bg-muted/40 p-1">
                <button
                  type="button"
                  onClick={() =>
                    setDraft((d) =>
                      d
                        ? {
                            ...d,
                            type: "blog",
                            category: d.category === "Announcements" ? "Journal" : d.category,
                          }
                        : d,
                    )
                  }
                  className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold transition-colors ${
                    draft.type === "blog"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <FileText aria-hidden="true" className="size-3.5" />
                  Blog Post
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setDraft((d) =>
                      d
                        ? {
                            ...d,
                            type: "news",
                            category: d.category === "Journal" ? "Announcements" : d.category,
                          }
                        : d,
                    )
                  }
                  className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold transition-colors ${
                    draft.type === "news"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Newspaper aria-hidden="true" className="size-3.5" />
                  News Snippet
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-md border border-border bg-muted/30 px-3 py-1.5">
              <Switch
                id="editor-published"
                checked={draft.published}
                onCheckedChange={(checked) =>
                  setDraft((d) => (d ? { ...d, published: checked } : d))
                }
              />
              <Label htmlFor="editor-published" className="cursor-pointer text-sm font-semibold">
                {draft.published ? "Published (live)" : "Draft (hidden)"}
              </Label>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="editor-title">Title</Label>
              <Input
                id="editor-title"
                required
                placeholder={
                  draft.type === "blog"
                    ? "e.g. How our handloom unit builds workplace confidence"
                    : "e.g. Admissions open for 2026–27 academic session"
                }
                value={draft.title}
                onChange={(e) => handleTitleChange(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="editor-slug">URL slug</Label>
                <button
                  type="button"
                  onClick={() => {
                    setSlugManuallyEdited(false);
                    setDraft((d) => (d ? { ...d, slug: slugify(d.title) } : d));
                  }}
                  className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                >
                  <RefreshCw aria-hidden="true" className="size-3" />
                  Sync from title
                </button>
              </div>
              <Input
                id="editor-slug"
                required
                placeholder="url-friendly-slug"
                value={draft.slug}
                onChange={(e) => {
                  setSlugManuallyEdited(true);
                  setDraft((d) => (d ? { ...d, slug: e.target.value } : d));
                }}
              />
              <p className="text-xs text-muted-foreground">
                Public link: /blog/{draft.slug || "your-slug"}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="editor-category">Category</Label>
                <Input
                  id="editor-category"
                  placeholder={draft.type === "blog" ? "Journal" : "Announcements"}
                  value={draft.category}
                  onChange={(e) => setDraft((d) => (d ? { ...d, category: e.target.value } : d))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="editor-date">Publication date</Label>
                <Input
                  id="editor-date"
                  type="date"
                  value={draft.published_at}
                  onChange={(e) =>
                    setDraft((d) => (d ? { ...d, published_at: e.target.value } : d))
                  }
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="editor-excerpt">
              {draft.type === "blog" ? "Excerpt / short summary" : "Snippet summary"}
            </Label>
            <Textarea
              id="editor-excerpt"
              rows={2}
              placeholder="A brief 1–2 sentence summary shown on cards and search results."
              value={draft.excerpt}
              onChange={(e) => setDraft((d) => (d ? { ...d, excerpt: e.target.value } : d))}
            />
          </div>

          <div className="grid gap-4 rounded-lg border border-border bg-muted/20 p-4 md:grid-cols-[200px_1fr] md:items-center">
            <div className="flex flex-col items-center justify-center">
              {draft.image_url ? (
                <PrivateCmsMediaPreview
                  path={draft.image_url}
                  alt={draft.image_alt || draft.title}
                  className="aspect-[16/10] w-full rounded-md border border-border object-cover"
                />
              ) : (
                <div className="flex aspect-[16/10] w-full flex-col items-center justify-center rounded-md border border-dashed border-border bg-background text-xs text-muted-foreground">
                  <ImagePlus aria-hidden="true" className="mb-1 size-5" />
                  No cover image
                </div>
              )}
            </div>
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Label htmlFor="editor-cover-upload" className="text-sm font-semibold">
                  Cover image
                </Label>
                {uploading ? (
                  <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                    <Loader2 aria-hidden="true" className="size-3.5 animate-spin" />
                    Uploading…
                  </span>
                ) : null}
                {draft.image_url ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="h-7 px-2 text-xs text-destructive"
                    onClick={() => setDraft((d) => (d ? { ...d, image_url: null } : d))}
                  >
                    Remove image
                  </Button>
                ) : null}
              </div>
              <Input
                id="editor-cover-upload"
                type="file"
                accept="image/*"
                disabled={uploading}
                onChange={async (e) => {
                  const inputEl = e.currentTarget;
                  const file = inputEl.files?.[0];
                  if (!file || !draft) return;
                  setUploading(true);
                  try {
                    const stored = await uploadPostCoverImage(file, draft.type);
                    setDraft((d) => (d ? { ...d, image_url: stored } : d));
                    toast.success("Cover image uploaded.");
                  } catch (err) {
                    toast.error(err instanceof Error ? err.message : "Image upload failed.");
                  } finally {
                    inputEl.value = "";
                    setUploading(false);
                  }
                }}
              />
              <div>
                <Label htmlFor="editor-image-alt" className="text-xs">
                  Image description (alt text)
                </Label>
                <Input
                  id="editor-image-alt"
                  className="mt-1 h-9"
                  placeholder="Describe the photograph for screen readers"
                  value={draft.image_alt}
                  onChange={(e) => setDraft((d) => (d ? { ...d, image_alt: e.target.value } : d))}
                />
              </div>
            </div>
          </div>

          <Tabs defaultValue="write" className="w-full">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Label htmlFor="editor-body">Content</Label>
              <TabsList>
                <TabsTrigger value="write">
                  <Pencil aria-hidden="true" className="size-3.5" />
                  Write
                </TabsTrigger>
                <TabsTrigger value="preview">
                  <Eye aria-hidden="true" className="size-3.5" />
                  Preview
                </TabsTrigger>
              </TabsList>
            </div>
            <TabsContent value="write" className="mt-3 space-y-2">
              <Textarea
                id="editor-body"
                rows={draft.type === "blog" ? 12 : 6}
                placeholder="Write paragraphs separated by a blank line. Supports ## Headings, > Quotes, - Bullet lists, **bold**, *italic*, [links](https://...), and ![alt](image-url)."
                value={draft.bodyText}
                onChange={(e) => setDraft((d) => (d ? { ...d, bodyText: e.target.value } : d))}
              />
              <p className="text-xs text-muted-foreground">
                Separate paragraphs with a blank line. Supports <code>## Heading</code>,{" "}
                <code>&gt; Quote</code>, <code>- List</code>, <code>**bold**</code>,{" "}
                <code>[link](https://...)</code>, and <code>![alt](https://...)</code>.
              </p>
            </TabsContent>
            <TabsContent value="preview" className="mt-3">
              <div className="rounded-lg border border-border bg-background p-6">
                <div className="mb-4 flex flex-wrap items-center gap-2 text-xs">
                  <Badge variant={draft.type === "blog" ? "default" : "secondary"}>
                    {draft.type === "blog" ? "Blog Post" : "News Snippet"}
                  </Badge>
                  {draft.category ? (
                    <span className="font-semibold text-primary">{draft.category}</span>
                  ) : null}
                  {draft.published_at ? (
                    <span className="text-muted-foreground">
                      · {formatBlogDate(draft.published_at)}
                    </span>
                  ) : null}
                </div>
                <h3 className="font-display text-2xl text-foreground">
                  {draft.title || "Untitled entry"}
                </h3>
                {draft.excerpt ? (
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {draft.excerpt}
                  </p>
                ) : null}
                {draft.image_url ? (
                  <PrivateCmsMediaPreview
                    path={draft.image_url}
                    alt={draft.image_alt || draft.title}
                    className="mt-5 aspect-[16/9] w-full rounded-md object-cover"
                  />
                ) : null}
                <div className="mt-6">
                  {previewBlocks.length > 0 ? (
                    <ArticleContent blocks={previewBlocks} />
                  ) : (
                    <p className="text-sm italic text-muted-foreground">
                      Nothing written in the body yet.
                    </p>
                  )}
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <div className="flex flex-wrap items-center gap-3 border-t border-border pt-4">
            <Button type="submit" disabled={saving || uploading}>
              {saving ? <Loader2 aria-hidden="true" className="animate-spin" /> : null}
              {saving ? "Saving…" : draft.published ? "Save & Publish" : "Save Draft"}
            </Button>
            <Button type="button" variant="outline" onClick={() => setDraft(null)}>
              Cancel
            </Button>
          </div>
        </form>
      ) : null}

      {/* Filter bar */}
      <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: "all", label: `All (${counts.all})` },
              { id: "blog", label: `Blog Posts (${counts.blog})` },
              { id: "news", label: `News Snippets (${counts.news})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setTypeFilter(tab.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                typeFilter === tab.id
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
              }`}
            >
              {tab.label}
            </button>
          ))}
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "all" | "published" | "draft")}
            className="h-8 rounded-md border border-input bg-background px-2.5 text-xs font-medium"
          >
            <option value="all">All statuses</option>
            <option value="published">Published only</option>
            <option value="draft">Drafts ({counts.drafts})</option>
          </select>
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-2.5 top-2.5 size-4 text-muted-foreground"
          />
          <Input
            type="search"
            aria-label="Search blog and news"
            placeholder="Search title, category, slug…"
            className="h-9 pl-8 text-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Items list */}
      <ul className="divide-y divide-border rounded-lg border border-border bg-card">
        {loading ? (
          <li className="p-6 text-sm text-muted-foreground">Loading posts and snippets…</li>
        ) : null}
        {!loading && filteredItems.length === 0 ? (
          <li className="p-6 text-sm text-muted-foreground">
            No matching blog posts or news snippets found.
          </li>
        ) : null}
        {filteredItems.map((item) => {
          return (
            <li
              key={`${item.type}-${item.id}`}
              className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-start gap-4">
                {item.image_url ? (
                  <PrivateCmsMediaPreview
                    path={item.image_url}
                    alt=""
                    className="hidden h-14 w-20 shrink-0 rounded border border-border object-cover sm:block"
                  />
                ) : null}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={item.type === "blog" ? "default" : "secondary"}>
                      {item.type === "blog" ? "Blog Post" : "News Snippet"}
                    </Badge>
                    <Badge variant={item.published ? "outline" : "destructive"}>
                      {item.published ? "Published" : "Draft"}
                    </Badge>
                    {item.category ? (
                      <span className="text-xs font-medium text-muted-foreground">
                        {item.category}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1.5 truncate font-medium text-foreground">{item.title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {item.published_at ? formatBlogDate(item.published_at) : "No date"} · /blog/
                    {item.slug}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Button size="sm" variant="outline" onClick={() => openEditEditor(item)}>
                  Edit
                </Button>
                <Button size="sm" variant="ghost" onClick={() => void handleTogglePublished(item)}>
                  {item.published ? "Unpublish" : "Publish"}
                </Button>
                {item.published ? (
                  <Button asChild size="sm" variant="ghost">
                    <a
                      href={`/blog/${item.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`View ${item.title}`}
                    >
                      <ExternalLink aria-hidden="true" className="size-4" />
                    </a>
                  </Button>
                ) : null}
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-destructive hover:text-destructive"
                  aria-label={`Delete ${item.title}`}
                  onClick={() => void handleDelete(item)}
                >
                  <Trash2 aria-hidden="true" className="size-4" />
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
