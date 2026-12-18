import { createFileRoute } from "@tanstack/react-router";
import {
  contentReferencesMediaPath,
  detectSafeImageContentType,
  isSafeCmsMediaPath,
} from "@/lib/cms-media-access";

const PUBLIC_SITE_SECTIONS = ["hero", "about", "stats", "donate_details", "contact_info", "shop_config"];

async function isReferencedByPublishedContent(
  supabaseAdmin: typeof import("@/integrations/supabase/client.server").supabaseAdmin,
  path: string,
): Promise<boolean> {
  const queries = [
    {
      name: "cms_blog_posts",
      promise: supabaseAdmin
        .from("cms_blog_posts")
        .select("image_url,body")
        .eq("published", true)
        .order("updated_at", { ascending: false })
        .limit(1000),
    },
    {
      name: "cms_news",
      promise: supabaseAdmin
        .from("cms_news")
        .select("image_url,body")
        .eq("published", true)
        .order("updated_at", { ascending: false })
        .limit(1000),
    },
    {
      name: "cms_programs",
      promise: supabaseAdmin.from("cms_programs").select("image_url").eq("published", true).limit(1000),
    },
    {
      name: "cms_events",
      promise: supabaseAdmin.from("cms_events").select("image_url").eq("published", true).limit(1000),
    },
    {
      name: "cms_stories",
      promise: supabaseAdmin.from("cms_stories").select("image_url,body").eq("published", true).limit(1000),
    },
    {
      name: "cms_gallery",
      promise: supabaseAdmin.from("cms_gallery").select("image_url").eq("published", true).limit(1000),
    },
    {
      name: "cms_pages",
      promise: supabaseAdmin.from("cms_pages").select("sections").eq("published", true).limit(1000),
    },
    {
      name: "cms_products",
      promise: supabaseAdmin.from("cms_products").select("images").eq("published", true).limit(1000),
    },
    {
      name: "site_content",
      promise: supabaseAdmin
        .from("site_content")
        .select("content")
        .in("section_key", PUBLIC_SITE_SECTIONS)
        .limit(100),
    },
  ];

  const results = await Promise.all(
    queries.map(async ({ name, promise }) => ({ name, ...(await promise) })),
  );

  for (const result of results) {
    if (result.error) {
      console.error(`[public-media] Failed to query ${result.name}:`, result.error.message);
    }
  }

  return results.some(({ error, data }) => !error && contentReferencesMediaPath(data, path));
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

export const Route = createFileRoute("/api/public/media/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const path = (params as { _splat?: string })._splat ?? "";
        if (!isSafeCmsMediaPath(path)) return new Response("Not found", { status: 404 });

        const supabaseUrl = normalizeEnvValue(
          process.env["SUPABASE_URL"] ||
            process.env["VITE_SUPABASE_URL"] ||
            import.meta.env["VITE_SUPABASE_URL"],
        );
        const serviceRoleKey = normalizeEnvValue(process.env["SUPABASE_SERVICE_ROLE_KEY"]);

        if (!supabaseUrl || !serviceRoleKey) {
          console.error("[public-media] Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
          return new Response("Media service unavailable", { status: 503 });
        }

        process.env["SUPABASE_URL"] = supabaseUrl;
        process.env["SUPABASE_SERVICE_ROLE_KEY"] = serviceRoleKey;

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        if (!(await isReferencedByPublishedContent(supabaseAdmin, path))) {
          return new Response("Not found", { status: 404 });
        }

        const { data, error } = await supabaseAdmin.storage.from("cms-media").download(path);
        if (error || !data) {
          return new Response("Not found", { status: 404 });
        }

        const bytes = new Uint8Array(await data.arrayBuffer());
        const contentType = detectSafeImageContentType(bytes, data.type);
        if (!contentType) {
          return new Response("Not found", { status: 404 });
        }

        return new Response(bytes, {
          headers: {
            "content-type": contentType,
            "cache-control": "public, max-age=60",
            "x-content-type-options": "nosniff",
          },
        });
      },
    },
  },
});
