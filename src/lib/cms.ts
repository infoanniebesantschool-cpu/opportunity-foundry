/**
 * CMS data layer.
 *
 * Content is stored in the Lovable Cloud database (cms_* tables) and edited in
 * the /admin area. Rows are mapped back onto the same shapes the site
 * components already use, so pages need no structural changes.
 *
 * Images: editors upload into the private `cms-media` bucket and we store the
 * object path. Public pages read them through /api/public/media/<path>.
 * Rows seeded from the original site have no upload yet, so we fall back to the
 * bundled photograph with the matching slug.
 */

import { supabase } from "@/integrations/supabase/client";
import { blogArchive } from "@/content/blog-archive";
import {
  events as staticEvents,
  gallery as staticGallery,
  images,
  news as staticNews,
  pillars as staticPillars,
  stories as staticStories,
  type EventItem,
  type GalleryItem,
  type NewsItem,
  type Pillar,
  type Story,
} from "@/content/site";
import type { BlogPost, BlogPostSummary, JournalEntry } from "@/lib/blog-types";
import { autoSyncNewBlogspotPosts } from "@/lib/blogspot-sync.functions";

export type CmsPage = {
  slug: string;
  title: string;
  seo_title: string | null;
  seo_description: string | null;
  hero_eyebrow: string | null;
  hero_title: string | null;
  hero_lead: string | null;
};

export const mediaUrl = (path: string | null | undefined) =>
  path
    ? path.startsWith("http") || path.startsWith("/__l5e/assets-v1/") || path.startsWith("/api/public/media/")
      ? path
      : `/api/public/media/${path.replace(/^\/+/, "")}`
    : null;

const fallbackImage = (slug: string, kind: "program" | "story" | "event" | "gallery") => {
  if (kind === "program") return staticPillars.find((p) => p.slug === slug)?.image ?? images.campus;
  if (kind === "story") return staticStories.find((s) => s.slug === slug)?.image ?? images.campus;
  if (kind === "event") return staticEvents.find((e) => e.slug === slug)?.image ?? images.campus;
  return staticGallery[0]?.src ?? images.campus;
};

const galleryFallback = (caption: string) =>
  staticGallery.find((g) => g.caption === caption)?.src ?? images.campus;

export async function getPages(): Promise<Record<string, CmsPage>> {
  const { data } = await supabase
    .from("cms_pages")
    .select("slug,title,seo_title,seo_description,hero_eyebrow,hero_title,hero_lead")
    .eq("published", true);
  if (!data?.length) return {};
  return Object.fromEntries(data.map((row) => [row.slug, row as CmsPage]));
}

export async function getPage(slug: string): Promise<CmsPage | null> {
  const { data } = await supabase
    .from("cms_pages")
    .select("slug,title,seo_title,seo_description,hero_eyebrow,hero_title,hero_lead")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  return (data as CmsPage | null) ?? null;
}

export async function getPrograms(): Promise<Pillar[]> {
  const { data } = await supabase
    .from("cms_programs")
    .select("*")
    .eq("published", true)
    .order("sort_order", { ascending: true });
  if (!data?.length) return staticPillars;
  return data.map((r) => ({
    slug: r.slug,
    title: r.title,
    short: r.short,
    body: r.body ?? [],
    serves: r.serves,
    activities: r.activities ?? [],
    skills: r.skills ?? [],
    image: mediaUrl(r.image_url) ?? fallbackImage(r.slug, "program"),
    imageAlt: r.image_alt,
  }));
}

export async function getStories(): Promise<Story[]> {
  const { data } = await supabase
    .from("cms_stories")
    .select("*")
    .eq("published", true)
    .order("sort_order", { ascending: true });
  if (!data?.length) return staticStories;
  return data.map((r) => ({
    slug: r.slug,
    title: r.title,
    summary: r.summary,
    body: r.body ?? [],
    image: mediaUrl(r.image_url) ?? fallbackImage(r.slug, "story"),
    imageAlt: r.image_alt,
    consent: "published-by-organisation" as const,
  }));
}

export async function getNews(): Promise<NewsItem[]> {
  const { data } = await supabase
    .from("cms_news")
    .select("*")
    .eq("published", true)
    .order("published_at", { ascending: false });
  if (!data?.length) return staticNews;
  return data.map((r) => ({
    slug: r.slug,
    title: r.title,
    date: r.published_at,
    category: r.category,
    summary: r.summary,
    body: r.body ?? [],
    image: mediaUrl(r.image_url),
    imageAlt: r.image_alt,
  }));
}

type BlogPostRow = {
  slug: string;
  title: string;
  published_at: string;
  updated_at: string;
  category: string;
  excerpt: string;
  body: string[];
  image_url: string | null;
  image_alt: string;
};

type NewsRow = {
  slug: string;
  title: string;
  published_at: string;
  updated_at: string;
  category: string;
  summary: string;
  body: string[];
  image_url: string | null;
  image_alt: string;
};

function toBlogPost(row: BlogPostRow): BlogPost {
  return {
    slug: row.slug,
    title: row.title,
    published: row.published_at,
    updated: row.updated_at,
    category: row.category,
    excerpt: row.excerpt,
    body: row.body ?? [],
    image: mediaUrl(row.image_url),
    imageAlt: row.image_alt,
  };
}

function newsRowToJournalEntry(row: NewsRow): JournalEntry {
  return {
    slug: row.slug,
    title: row.title,
    type: "news",
    published: row.published_at,
    updated: row.updated_at,
    category: row.category,
    excerpt: row.summary,
    body: row.body ?? [],
    image: mediaUrl(row.image_url),
    imageAlt: row.image_alt,
  };
}

function staticNewsToJournalEntry(item: NewsItem): JournalEntry {
  return {
    slug: item.slug,
    title: item.title,
    type: "news",
    published: item.date,
    updated: item.date,
    category: item.category,
    excerpt: item.summary,
    body: item.body ?? [],
    image: null,
    imageAlt: "",
  };
}

function mergeTransientBlogPosts(
  basePosts: BlogPost[],
  transientPosts: BlogPost[] | undefined,
): BlogPost[] {
  if (!transientPosts?.length) return basePosts;
  const existingSlugs = new Set(basePosts.map((p) => p.slug));
  const fresh = transientPosts.filter((p) => !existingSlugs.has(p.slug));
  if (!fresh.length) return basePosts;
  return [...fresh, ...basePosts].sort((a, b) =>
    (b.published || "").localeCompare(a.published || ""),
  );
}

export async function getBlogPosts(): Promise<BlogPostSummary[]> {
  const syncResult = await autoSyncNewBlogspotPosts().catch(() => null);
  const transient = syncResult?.transientPosts;

  try {
    const { data, error } = await supabase
      .from("cms_blog_posts")
      .select("slug,title,published_at,updated_at,category,excerpt,image_url,image_alt,body")
      .eq("published", true)
      .order("published_at", { ascending: false });
    if (error) throw error;
    const base = data?.length ? data.map(toBlogPost) : blogArchive;
    return mergeTransientBlogPosts(base, transient);
  } catch (err) {
    console.error("[CMS] Failed to fetch cms_blog_posts:", err);
    return mergeTransientBlogPosts(blogArchive, transient);
  }
}

export async function getBlogPost(slug: string): Promise<BlogPost | null> {
  const syncResult = await autoSyncNewBlogspotPosts().catch(() => null);

  try {
    const { data, error } = await supabase
      .from("cms_blog_posts")
      .select("slug,title,published_at,updated_at,category,excerpt,image_url,image_alt,body")
      .eq("slug", slug)
      .eq("published", true)
      .maybeSingle();
    if (error) throw error;
    if (data) return toBlogPost(data);
  } catch (err) {
    console.error("[CMS] Failed to fetch blog post by slug:", err);
  }
  const transientMatch = syncResult?.transientPosts.find((p) => p.slug === slug);
  if (transientMatch) return transientMatch;
  return blogArchive.find((b) => b.slug === slug) ?? null;
}

/**
 * Fetches published blog articles (`cms_blog_posts`, falling back to bundled
 * `blogArchive` if `cms_blog_posts` has not been seeded yet) and published news
 * snippets (`cms_news`, falling back to bundled `staticNews`), sorted newest-first.
 */
export async function getPublishedJournalEntries(): Promise<JournalEntry[]> {
  const [syncRes, blogRes, newsRes] = await Promise.allSettled([
    autoSyncNewBlogspotPosts(),
    supabase
      .from("cms_blog_posts")
      .select("slug,title,published_at,updated_at,category,excerpt,image_url,image_alt,body")
      .eq("published", true)
      .order("published_at", { ascending: false }),
    supabase
      .from("cms_news")
      .select("slug,title,published_at,updated_at,category,summary,image_url,image_alt,body")
      .eq("published", true)
      .order("published_at", { ascending: false }),
  ]);

  const transient =
    syncRes.status === "fulfilled" ? syncRes.value.transientPosts : undefined;

  const cmsBlogRows =
    blogRes.status === "fulfilled" && !blogRes.value.error ? (blogRes.value.data ?? []) : [];

  const baseBlogs = cmsBlogRows.length > 0 ? cmsBlogRows.map(toBlogPost) : blogArchive;
  const blogEntries: JournalEntry[] = mergeTransientBlogPosts(baseBlogs, transient).map(
    (post) => ({ ...post, type: "blog" as const }),
  );

  const cmsNewsRows =
    newsRes.status === "fulfilled" && !newsRes.value.error ? (newsRes.value.data ?? []) : [];

  const newsEntries: JournalEntry[] =
    cmsNewsRows.length > 0
      ? cmsNewsRows.map(newsRowToJournalEntry)
      : staticNews.map(staticNewsToJournalEntry);

  return [...blogEntries, ...newsEntries].sort((a, b) =>
    (b.published || "").localeCompare(a.published || ""),
  );
}

/**
 * Looks up a published article in `cms_blog_posts` first, then falls back to
 * `cms_news` (and bundled `staticNews`) so any journal entry resolves at `/blog/$slug`.
 */
export async function getPublishedEntryBySlug(slug: string): Promise<JournalEntry | null> {
  try {
    const blog = await getBlogPost(slug);
    if (blog) return { ...blog, type: "blog" };
  } catch (err) {
    console.error("[CMS] Failed to fetch blog post by slug:", err);
  }

  try {
    const { data, error } = await supabase
      .from("cms_news")
      .select("slug,title,published_at,updated_at,category,summary,image_url,image_alt,body")
      .eq("slug", slug)
      .eq("published", true)
      .maybeSingle();
    if (!error && data) return newsRowToJournalEntry(data);
  } catch (err) {
    console.error("[CMS] Failed to fetch news snippet by slug:", err);
  }

  const fallback = staticNews.find((n) => n.slug === slug);
  return fallback ? staticNewsToJournalEntry(fallback) : null;
}

export async function getEvents(): Promise<EventItem[]> {
  const { data } = await supabase
    .from("cms_events")
    .select("*")
    .eq("published", true)
    .order("sort_order", { ascending: true });
  if (!data?.length) return staticEvents;
  return data.map((r) => ({
    slug: r.slug,
    title: r.title,
    date: r.event_date,
    recurrence: r.recurrence,
    category: r.category,
    description: r.description,
    image: mediaUrl(r.image_url) ?? fallbackImage(r.slug, "event"),
    imageAlt: r.image_alt,
  }));
}

export async function getGallery(): Promise<GalleryItem[]> {
  const { data } = await supabase
    .from("cms_gallery")
    .select("*")
    .eq("published", true)
    .order("sort_order", { ascending: true });
  if (!data?.length) return staticGallery;
  return data.map((r) => ({
    src: mediaUrl(r.image_url) ?? galleryFallback(r.caption),
    alt: r.alt,
    caption: r.caption,
    category: r.category,
  }));
}
