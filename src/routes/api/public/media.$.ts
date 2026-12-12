import { createFileRoute } from "@tanstack/react-router";
import { contentReferencesMediaPath, isSafeCmsMediaPath } from "@/lib/cms-media-access";

const PUBLIC_SITE_SECTIONS = ["hero", "about", "stats", "donate_details", "contact_info", "shop_config"];

async function isReferencedByPublishedContent(
  supabaseAdmin: typeof import("@/integrations/supabase/client.server").supabaseAdmin,
  path: string,
): Promise<boolean> {
  const results = await Promise.all([
    supabaseAdmin.from("cms_blog_posts").select("image_url,body").eq("published", true).limit(1000),
    supabaseAdmin.from("cms_news").select("image_url,body").eq("published", true).limit(1000),
    supabaseAdmin.from("cms_programs").select("image_url").eq("published", true).limit(1000),
    supabaseAdmin.from("cms_events").select("image_url").eq("published", true).limit(1000),
    supabaseAdmin.from("cms_stories").select("image_url,body").eq("published", true).limit(1000),
    supabaseAdmin.from("cms_gallery").select("image_url").eq("published", true).limit(1000),
    supabaseAdmin.from("cms_pages").select("sections").eq("published", true).limit(1000),
    supabaseAdmin.from("cms_products").select("images").eq("published", true).limit(1000),
    supabaseAdmin
      .from("site_content")
      .select("content")
      .in("section_key", PUBLIC_SITE_SECTIONS)
      .limit(100),
  ]);

  if (results.some(({ error }) => error)) return false;
  return results.some(({ data }) => contentReferencesMediaPath(data, path));
}

export const Route = createFileRoute("/api/public/media/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const path = (params as { _splat?: string })._splat ?? "";
        if (!isSafeCmsMediaPath(path)) return new Response("Not found", { status: 404 });

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        if (!(await isReferencedByPublishedContent(supabaseAdmin, path))) {
          return new Response("Not found", { status: 404 });
        }

        const { data, error } = await supabaseAdmin.storage.from("cms-media").download(path);
        if (error || !data || !data.type.toLowerCase().startsWith("image/")) {
          return new Response("Not found", { status: 404 });
        }

        return new Response(data, {
          headers: {
            "content-type": data.type,
            "cache-control": "public, max-age=60",
            "x-content-type-options": "nosniff",
          },
        });
      },
    },
  },
});
