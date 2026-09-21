import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/blog-image")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const target = new URL(request.url).searchParams.get("url");
        if (!target) return new Response("Missing url", { status: 400 });

        const { isAllowedImageUrl } = await import("@/lib/blog.server");
        if (!isAllowedImageUrl(target)) return new Response("Forbidden", { status: 403 });

        const upstream = await fetch(target);
        if (!upstream.ok || !upstream.body) return new Response("Not found", { status: 404 });

        const contentType = upstream.headers.get("content-type") ?? "";
        if (!contentType.startsWith("image/")) return new Response("Not an image", { status: 415 });

        return new Response(upstream.body, {
          headers: {
            "content-type": contentType,
            "cache-control": "public, max-age=86400",
          },
        });
      },
    },
  },
});
