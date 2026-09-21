import sanitizeHtml from "sanitize-html";
import type { BlogPost, BlogPostSummary } from "./blog-types";

const FEED_URL = "https://www.anniebesantschool.in/feeds/posts/default";
const PAGE_SIZE = 25;
const MAX_PAGES = 20;
const CACHE_MS = 5 * 60 * 1000;

const ALLOWED_IMAGE_HOSTS = [
  "blogger.googleusercontent.com",
  "lh3.googleusercontent.com",
  "lh4.googleusercontent.com",
  "lh5.googleusercontent.com",
  "lh6.googleusercontent.com",
  "1.bp.blogspot.com",
  "2.bp.blogspot.com",
  "3.bp.blogspot.com",
  "4.bp.blogspot.com",
  "blogspot.com",
  "www.anniebesantschool.in",
];

type FeedText = { $t: string };
type FeedEntry = {
  id: FeedText;
  title?: FeedText;
  published?: FeedText;
  updated?: FeedText;
  content?: FeedText;
  summary?: FeedText;
  category?: { term: string }[];
  link?: { rel: string; type?: string; href: string }[];
  "media$thumbnail"?: { url: string };
};

let cache: { at: number; posts: BlogPost[] } | null = null;

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\p{Letter}\p{Number}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);
}

function postIdOf(entry: FeedEntry): string {
  const raw = entry.id.$t;
  const match = /post-(\d+)$/.exec(raw);
  return match?.[1] ?? raw.replace(/\W+/g, "");
}

export function isAllowedImageUrl(raw: string): boolean {
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:") return false;
    return ALLOWED_IMAGE_HOSTS.some((h) => url.hostname === h || url.hostname.endsWith(`.${h}`));
  } catch {
    return false;
  }
}

function proxied(src: string): string {
  return `/api/public/blog-image?url=${encodeURIComponent(src)}`;
}

function cleanHtml(raw: string): string {
  return sanitizeHtml(raw, {
    allowedTags: [
      "p", "br", "hr", "h1", "h2", "h3", "h4", "h5", "h6",
      "strong", "b", "em", "i", "u", "s", "blockquote", "code", "pre",
      "ul", "ol", "li", "a", "img", "figure", "figcaption",
      "table", "thead", "tbody", "tr", "th", "td", "div", "span",
    ],
    allowedAttributes: {
      a: ["href", "title"],
      img: ["src", "alt", "title", "width", "height"],
      "*": ["dir"],
    },
    allowedSchemes: ["https", "http", "mailto", "tel"],
    transformTags: {
      a: (tagName, attribs) => ({
        tagName,
        attribs: { ...attribs, target: "_blank", rel: "noopener noreferrer nofollow" },
      }),
      img: (tagName, attribs) => {
        const src = attribs['src'] ?? "";
        if (!isAllowedImageUrl(src)) return { tagName: "span", attribs: {}, text: "" };
        return {
          tagName,
          attribs: {
            src: proxied(src),
            alt: attribs['alt'] ?? "",
            loading: "lazy",
            decoding: "async",
          },
        };
      },
    },
    exclusiveFilter: (frame) =>
      frame.tag === "span" && !frame.text.trim() && !frame.mediaChildren.length,
  });
}

function textFromHtml(html: string): string {
  return sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} })
    .replace(/\s+/g, " ")
    .trim();
}

function firstImage(html: string, entry: FeedEntry): string | null {
  const thumb = entry["media$thumbnail"]?.url;
  const match = /<img[^>]+src="([^"]+)"/i.exec(html);
  const candidate = match?.[1] ?? (thumb ? thumb.replace(/\/s\d+(-c)?\//, "/s1600/") : undefined);
  if (!candidate || !isAllowedImageUrl(candidate)) return null;
  return proxied(candidate);
}

function toPost(entry: FeedEntry): BlogPost | null {
  const title = entry.title?.$t?.trim();
  if (!title) return null;
  const rawHtml = entry.content?.$t ?? entry.summary?.$t ?? "";
  const html = cleanHtml(rawHtml);
  const text = textFromHtml(html);
  const alternate = entry.link?.find((l) => l.rel === "alternate")?.href ?? "";

  return {
    slug: `${slugify(title) || "post"}-${postIdOf(entry)}`,
    title,
    published: entry.published?.$t ?? "",
    updated: entry.updated?.$t ?? entry.published?.$t ?? "",
    excerpt: text.length > 220 ? `${text.slice(0, 217).trimEnd()}…` : text,
    image: firstImage(html, entry),
    categories: (entry.category ?? []).map((c) => c.term),
    sourceUrl: alternate,
    html,
  };
}

async function fetchAllPosts(): Promise<BlogPost[]> {
  const posts: BlogPost[] = [];
  for (let page = 0; page < MAX_PAGES; page += 1) {
    const url = `${FEED_URL}?alt=json&max-results=${PAGE_SIZE}&start-index=${page * PAGE_SIZE + 1}`;
    const res = await fetch(url, { headers: { accept: "application/json" } });
    if (!res.ok) throw new Error(`Blog feed request failed (${res.status})`);
    const data = (await res.json()) as { feed?: { entry?: FeedEntry[] } };
    const entries = data.feed?.entry ?? [];
    for (const entry of entries) {
      const post = toPost(entry);
      if (post) posts.push(post);
    }
    if (entries.length < PAGE_SIZE) break;
  }
  posts.sort((a, b) => b.published.localeCompare(a.published));
  return posts;
}

export async function getAllPosts(): Promise<BlogPost[]> {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.posts;
  const posts = await fetchAllPosts();
  cache = { at: Date.now(), posts };
  return posts;
}

export async function getPostSummaries(): Promise<BlogPostSummary[]> {
  const posts = await getAllPosts();
  return posts.map(({ html: _html, ...rest }) => rest);
}

export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  const posts = await getAllPosts();
  return posts.find((p) => p.slug === slug) ?? null;
}
