import { createFileRoute } from "@tanstack/react-router";
import { campaigns } from "@/content/site";
import { getPrograms, getPublishedJournalEntries, getStories } from "@/lib/cms";
import { getShopProducts, PUBLIC_SITE_ORIGIN } from "@/lib/shop";

const STATIC_PATHS = [
  "/",
  "/about",
  "/what-we-do",
  "/programs",
  "/impact",
  "/stories",
  "/blog",
  "/shop",
  "/get-involved",
  "/csr",
  "/volunteer",
  "/give-in-kind",
  "/campaigns",
  "/donate",
  "/events",
  "/gallery",
  "/transparency",
  "/resources",
  "/contact",
  "/privacy",
];

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function urlEntry(path: string, lastmod?: string): string {
  const loc = `${PUBLIC_SITE_ORIGIN}${path}`;
  const mod = lastmod ? `\n    <lastmod>${escapeXml(lastmod.slice(0, 10))}</lastmod>` : "";
  return `  <url>\n    <loc>${escapeXml(loc)}</loc>${mod}\n  </url>`;
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const [programs, stories, entries, products] = await Promise.all([
          getPrograms().catch(() => []),
          getStories().catch(() => []),
          getPublishedJournalEntries().catch(() => []),
          getShopProducts(100).catch(() => []),
        ]);

        const urls: string[] = [
          ...STATIC_PATHS.map((p) => urlEntry(p)),
          ...campaigns.map((c) => urlEntry(`/campaign/${encodeURIComponent(c.slug)}`)),
          ...programs.map((p) => urlEntry(`/programs/${encodeURIComponent(p.slug)}`)),
          ...stories.map((s) => urlEntry(`/stories/${encodeURIComponent(s.slug)}`)),
          ...entries.map((e) =>
            urlEntry(`/blog/${encodeURIComponent(e.slug)}`, e.updated || e.published),
          ),
          ...products.map((p) => urlEntry(`/product/${encodeURIComponent(p.node.handle)}`)),
        ];

        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;

        return new Response(xml, {
          headers: {
            "content-type": "application/xml; charset=utf-8",
            "cache-control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
