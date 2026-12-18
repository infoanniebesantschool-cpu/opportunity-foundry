import { blogArchive } from "@/content/blog-archive";
import type { BlogPost } from "@/lib/blog-types";
import {
  BLOGSPOT_FEED_URL,
  BLOGSPOT_SYNC_COOLDOWN_MS,
  BLOGSPOT_SYNC_SECTION_KEY,
  extractNewBlogspotPosts,
  parseBlogspotSyncState,
  type BlogspotFeedResponse,
  type BlogspotSyncState,
  type ExistingBlogPostRef,
} from "@/lib/blogspot-sync";
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";

export type BlogspotSyncResult = {
  serviceRoleAvailable: boolean;
  checked: boolean;
  addedCount: number;
  addedTitles: string[];
  addedSlugs: string[];
  syncState: BlogspotSyncState;
  transientPosts: BlogPost[];
  error: string | null;
};

const FEED_TIMEOUT_MS = 8000;

let inFlightAutoSync: Promise<BlogspotSyncResult> | null = null;
let lastAutoCheckMs = 0;
let cachedTransientPosts: BlogPost[] = [];

function archiveAsExistingRefs(): ExistingBlogPostRef[] {
  return blogArchive.map((post) => ({
    slug: post.slug,
    title: post.title,
    published_at: post.published,
    body: post.body,
  }));
}

export async function fetchBlogspotFeed(maxResults = 50): Promise<BlogspotFeedResponse> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FEED_TIMEOUT_MS);

  try {
    const url = `${BLOGSPOT_FEED_URL}&max-results=${maxResults}`;
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        accept: "application/json",
      },
    });
    if (!response.ok) {
      throw new Error(`Blogspot feed returned HTTP ${response.status}`);
    }
    return (await response.json()) as BlogspotFeedResponse;
  } finally {
    clearTimeout(timer);
  }
}

function normalizeEnvValue(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim() || undefined;
  }
  return trimmed || undefined;
}

function getServerSupabaseUrl(): string | undefined {
  return normalizeEnvValue(
    process.env["SUPABASE_URL"] ||
      process.env["VITE_SUPABASE_URL"] ||
      import.meta.env["VITE_SUPABASE_URL"],
  );
}

async function runTransientFallback(
  force: boolean,
  serviceRoleAvailable: boolean,
  adminError: string | null,
): Promise<BlogspotSyncResult> {
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();

  if (!force && nowMs - lastAutoCheckMs < BLOGSPOT_SYNC_COOLDOWN_MS) {
    return {
      serviceRoleAvailable,
      checked: false,
      addedCount: 0,
      addedTitles: [],
      addedSlugs: [],
      syncState: {
        lastCheckedAt: lastAutoCheckMs ? new Date(lastAutoCheckMs).toISOString() : null,
        lastSyncedAt: null,
        importedPostIds: [],
        lastImportedCount: 0,
      },
      transientPosts: cachedTransientPosts,
      error: adminError,
    };
  }

  try {
    const [feed, cmsRes] = await Promise.all([
      fetchBlogspotFeed(50),
      supabase
        .from("cms_blog_posts")
        .select("slug,title,published_at,body")
        .eq("published", true)
        .limit(1000),
    ]);

    const existingPosts: ExistingBlogPostRef[] = [
      ...(cmsRes.data ?? []),
      ...archiveAsExistingRefs(),
    ];
    const newPosts = extractNewBlogspotPosts(feed, existingPosts, new Set());
    cachedTransientPosts = newPosts.map((p) => ({
      slug: p.row.slug,
      title: p.row.title,
      published: p.row.published_at,
      updated: p.updatedAt,
      category: p.row.category,
      excerpt: p.row.excerpt,
      body: p.row.body,
      image: p.row.image_url,
      imageAlt: p.row.image_alt,
    }));
    lastAutoCheckMs = nowMs;

    return {
      serviceRoleAvailable,
      checked: true,
      addedCount: 0,
      addedTitles: [],
      addedSlugs: [],
      syncState: {
        lastCheckedAt: nowIso,
        lastSyncedAt: null,
        importedPostIds: [],
        lastImportedCount: 0,
      },
      transientPosts: cachedTransientPosts,
      error: adminError,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to fetch Blogspot feed.";
    console.error("[blogspot-sync] Fallback feed fetch failed:", message);
    return {
      serviceRoleAvailable,
      checked: false,
      addedCount: 0,
      addedTitles: [],
      addedSlugs: [],
      syncState: {
        lastCheckedAt: null,
        lastSyncedAt: null,
        importedPostIds: [],
        lastImportedCount: 0,
      },
      transientPosts: cachedTransientPosts,
      error: adminError ?? message,
    };
  }
}

async function runSyncWithAdmin(force: boolean): Promise<BlogspotSyncResult> {
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  const supabaseUrl = getServerSupabaseUrl();
  const serviceRoleKey = normalizeEnvValue(process.env["SUPABASE_SERVICE_ROLE_KEY"]);

  if (!supabaseUrl || !serviceRoleKey) {
    return runTransientFallback(force, false, null);
  }

  process.env["SUPABASE_URL"] = supabaseUrl;
  process.env["SUPABASE_SERVICE_ROLE_KEY"] = serviceRoleKey;

  if (!force && nowMs - lastAutoCheckMs < BLOGSPOT_SYNC_COOLDOWN_MS) {
    return {
      serviceRoleAvailable: true,
      checked: false,
      addedCount: 0,
      addedTitles: [],
      addedSlugs: [],
      syncState: {
        lastCheckedAt: new Date(lastAutoCheckMs).toISOString(),
        lastSyncedAt: null,
        importedPostIds: [],
        lastImportedCount: 0,
      },
      transientPosts: [],
      error: null,
    };
  }

  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const [syncRowRes, existingRowsRes] = await Promise.all([
      supabaseAdmin
        .from("site_content")
        .select("content")
        .eq("section_key", BLOGSPOT_SYNC_SECTION_KEY)
        .maybeSingle(),
      supabaseAdmin
        .from("cms_blog_posts")
        .select("slug,title,published_at,body")
        .limit(2000),
    ]);

    if (existingRowsRes.error) {
      throw new Error(existingRowsRes.error.message);
    }

    const currentState = parseBlogspotSyncState(syncRowRes.data?.content);
    const dbLastCheckedMs = currentState.lastCheckedAt ? Date.parse(currentState.lastCheckedAt) : 0;

    if (!force && Number.isFinite(dbLastCheckedMs) && nowMs - dbLastCheckedMs < BLOGSPOT_SYNC_COOLDOWN_MS) {
      lastAutoCheckMs = dbLastCheckedMs;
      return {
        serviceRoleAvailable: true,
        checked: false,
        addedCount: 0,
        addedTitles: [],
        addedSlugs: [],
        syncState: currentState,
        transientPosts: [],
        error: null,
      };
    }

    const feed = await fetchBlogspotFeed(50);
    const existingPosts: ExistingBlogPostRef[] = [
      ...(existingRowsRes.data ?? []),
      ...archiveAsExistingRefs(),
    ];
    const syncedSet = new Set(currentState.importedPostIds);
    const newPosts = extractNewBlogspotPosts(feed, existingPosts, syncedSet);

    if (newPosts.length > 0) {
      const { error: insertError } = await supabaseAdmin
        .from("cms_blog_posts")
        .upsert(
          newPosts.map((p) => p.row),
          { onConflict: "slug", ignoreDuplicates: true },
        );
      if (insertError) {
        throw new Error(insertError.message);
      }
    }

    const updatedIds = Array.from(
      new Set([...currentState.importedPostIds, ...newPosts.map((p) => p.externalId)]),
    );

    const nextState: BlogspotSyncState = {
      lastCheckedAt: nowIso,
      lastSyncedAt: newPosts.length > 0 ? nowIso : currentState.lastSyncedAt,
      importedPostIds: updatedIds,
      lastImportedCount: newPosts.length > 0 ? newPosts.length : currentState.lastImportedCount,
    };

    const { error: stateError } = await supabaseAdmin.from("site_content").upsert(
      {
        section_key: BLOGSPOT_SYNC_SECTION_KEY,
        content: nextState as unknown as NonNullable<Json>,
      },
      { onConflict: "section_key" },
    );
    if (stateError) {
      console.error("[blogspot-sync] Could not update sync state:", stateError.message);
    }

    lastAutoCheckMs = nowMs;
    cachedTransientPosts = [];

    return {
      serviceRoleAvailable: true,
      checked: true,
      addedCount: newPosts.length,
      addedTitles: newPosts.map((p) => p.row.title),
      addedSlugs: newPosts.map((p) => p.row.slug),
      syncState: nextState,
      transientPosts: [],
      error: null,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Blogspot sync failed.";
    console.error("[blogspot-sync] Server sync failed:", message);
    return runTransientFallback(force, false, message);
  }
}

export async function syncNewBlogspotPostsServer(
  options: { force?: boolean } = {},
): Promise<BlogspotSyncResult> {
  const force = Boolean(options.force);
  if (inFlightAutoSync) {
    return inFlightAutoSync;
  }
  inFlightAutoSync = runSyncWithAdmin(force).finally(() => {
    inFlightAutoSync = null;
  });
  return inFlightAutoSync;
}
