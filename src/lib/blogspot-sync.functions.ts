import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { BlogspotFeedResponse } from "@/lib/blogspot-sync";
import type { BlogspotSyncResult } from "@/lib/blogspot-sync.server";

/**
 * Automatically checks the Blogspot JSON feed (respecting a 5-minute cooldown)
 * and persists any newly published posts into `cms_blog_posts` when server admin
 * credentials are available. Never touches existing or archived posts.
 */
export const autoSyncNewBlogspotPosts = createServerFn({ method: "POST" }).handler(
  async (): Promise<BlogspotSyncResult> => {
    const { syncNewBlogspotPostsServer } = await import("./blogspot-sync.server");
    return syncNewBlogspotPostsServer({ force: false });
  },
);

export type AdminBlogspotSyncResponse =
  | { mode: "server"; result: BlogspotSyncResult }
  | { mode: "client-fallback"; feed: BlogspotFeedResponse };

/**
 * Runs an immediate Blogspot new-post sync from the Admin Panel.
 * Falls back to returning the fetched feed to the authenticated editor session
 * when `SUPABASE_SERVICE_ROLE_KEY` is not configured on the server.
 */
export const syncNewBlogspotPostsAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async (): Promise<AdminBlogspotSyncResponse> => {
    const { fetchBlogspotFeed, syncNewBlogspotPostsServer } = await import(
      "./blogspot-sync.server"
    );

    const supabaseUrl =
      process.env["SUPABASE_URL"] ||
      process.env["VITE_SUPABASE_URL"] ||
      import.meta.env["VITE_SUPABASE_URL"];
    const serviceRoleKey = process.env["SUPABASE_SERVICE_ROLE_KEY"];

    if (supabaseUrl && serviceRoleKey) {
      const result = await syncNewBlogspotPostsServer({ force: true });
      if (!result.error) {
        return { mode: "server", result };
      }
      console.warn(
        "[blogspot-sync] Server sync failed, falling back to authenticated editor session:",
        result.error,
      );
    }

    const feed = await fetchBlogspotFeed(50);
    return { mode: "client-fallback", feed };
  });
