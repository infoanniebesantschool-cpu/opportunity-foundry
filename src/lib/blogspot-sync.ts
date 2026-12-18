import { slugify } from "./blog-types";

export const BLOGSPOT_FEED_URL =
  "https://anniebesantschool.blogspot.com/feeds/posts/default?alt=json";

export const BLOGSPOT_SYNC_SECTION_KEY = "blogspot_sync";
export const BLOGSPOT_SYNC_COOLDOWN_MS = 5 * 60 * 1000;

/**
 * Baseline of the 61 historical Blogspot posts already archived on the site.
 * Syncing never imports, duplicates, or modifies these existing posts.
 */
export const ARCHIVED_BLOGSPOT_POST_IDS: ReadonlySet<string> = new Set([
  "tag:blogger.com,1999:blog-7777461905177176129.post-1311121890370732261",
  "tag:blogger.com,1999:blog-7777461905177176129.post-8098323876378321795",
  "tag:blogger.com,1999:blog-7777461905177176129.post-4903958334508186004",
  "tag:blogger.com,1999:blog-7777461905177176129.post-7337441927320713734",
  "tag:blogger.com,1999:blog-7777461905177176129.post-8575988633930008664",
  "tag:blogger.com,1999:blog-7777461905177176129.post-8957094942517368016",
  "tag:blogger.com,1999:blog-7777461905177176129.post-7779961653983203833",
  "tag:blogger.com,1999:blog-7777461905177176129.post-8563439269859870183",
  "tag:blogger.com,1999:blog-7777461905177176129.post-7684166755804573241",
  "tag:blogger.com,1999:blog-7777461905177176129.post-7903207471908838277",
  "tag:blogger.com,1999:blog-7777461905177176129.post-8673688714253998372",
  "tag:blogger.com,1999:blog-7777461905177176129.post-6438208851187243564",
  "tag:blogger.com,1999:blog-7777461905177176129.post-7029648427774653035",
  "tag:blogger.com,1999:blog-7777461905177176129.post-3944808838678582275",
  "tag:blogger.com,1999:blog-7777461905177176129.post-6871574065894475416",
  "tag:blogger.com,1999:blog-7777461905177176129.post-2885836210799103853",
  "tag:blogger.com,1999:blog-7777461905177176129.post-2810719554181584619",
  "tag:blogger.com,1999:blog-7777461905177176129.post-7583420068357249957",
  "tag:blogger.com,1999:blog-7777461905177176129.post-6075001119017431147",
  "tag:blogger.com,1999:blog-7777461905177176129.post-2892063528591547980",
  "tag:blogger.com,1999:blog-7777461905177176129.post-6680525066958239113",
  "tag:blogger.com,1999:blog-7777461905177176129.post-2179569004270271363",
  "tag:blogger.com,1999:blog-7777461905177176129.post-6468290673922935533",
  "tag:blogger.com,1999:blog-7777461905177176129.post-9165915570038479754",
  "tag:blogger.com,1999:blog-7777461905177176129.post-1453400696161382722",
  "tag:blogger.com,1999:blog-7777461905177176129.post-7441973712073352616",
  "tag:blogger.com,1999:blog-7777461905177176129.post-1572969037101491703",
  "tag:blogger.com,1999:blog-7777461905177176129.post-960592208505229434",
  "tag:blogger.com,1999:blog-7777461905177176129.post-4587013962405331817",
  "tag:blogger.com,1999:blog-7777461905177176129.post-3894228378315866506",
  "tag:blogger.com,1999:blog-7777461905177176129.post-8340838474236180621",
  "tag:blogger.com,1999:blog-7777461905177176129.post-8074940958690943352",
  "tag:blogger.com,1999:blog-7777461905177176129.post-2469336002193955110",
  "tag:blogger.com,1999:blog-7777461905177176129.post-5392053491566612933",
  "tag:blogger.com,1999:blog-7777461905177176129.post-1723366016995829641",
  "tag:blogger.com,1999:blog-7777461905177176129.post-4454449756689898568",
  "tag:blogger.com,1999:blog-7777461905177176129.post-6973197771842345349",
  "tag:blogger.com,1999:blog-7777461905177176129.post-4353010545441423742",
  "tag:blogger.com,1999:blog-7777461905177176129.post-6380284810431849426",
  "tag:blogger.com,1999:blog-7777461905177176129.post-558476465615866869",
  "tag:blogger.com,1999:blog-7777461905177176129.post-8732144544084848509",
  "tag:blogger.com,1999:blog-7777461905177176129.post-5873226782723833378",
  "tag:blogger.com,1999:blog-7777461905177176129.post-4249623043478993736",
  "tag:blogger.com,1999:blog-7777461905177176129.post-6886953135023030466",
  "tag:blogger.com,1999:blog-7777461905177176129.post-5567407406590987703",
  "tag:blogger.com,1999:blog-7777461905177176129.post-5337538744149960604",
  "tag:blogger.com,1999:blog-7777461905177176129.post-4250879620720265461",
  "tag:blogger.com,1999:blog-7777461905177176129.post-5643172169595185117",
  "tag:blogger.com,1999:blog-7777461905177176129.post-1872912985394238981",
  "tag:blogger.com,1999:blog-7777461905177176129.post-6513636787846528587",
  "tag:blogger.com,1999:blog-7777461905177176129.post-5378889024983119494",
  "tag:blogger.com,1999:blog-7777461905177176129.post-5487091661270353059",
  "tag:blogger.com,1999:blog-7777461905177176129.post-4013027341653386954",
  "tag:blogger.com,1999:blog-7777461905177176129.post-4634358471423320670",
  "tag:blogger.com,1999:blog-7777461905177176129.post-282142987242692783",
  "tag:blogger.com,1999:blog-7777461905177176129.post-1273812004789652667",
  "tag:blogger.com,1999:blog-7777461905177176129.post-8691729311083221001",
  "tag:blogger.com,1999:blog-7777461905177176129.post-762230510153313236",
  "tag:blogger.com,1999:blog-7777461905177176129.post-5588632397613924804",
  "tag:blogger.com,1999:blog-7777461905177176129.post-8529289514255531510",
  "tag:blogger.com,1999:blog-7777461905177176129.post-517479418307307260",
]);

export type BlogspotLink = {
  rel?: string;
  type?: string;
  href?: string;
  title?: string;
};

export type BlogspotFeedEntry = {
  id?: { $t?: string };
  published?: { $t?: string };
  updated?: { $t?: string };
  title?: { $t?: string };
  content?: { $t?: string };
  summary?: { $t?: string };
  category?: Array<{ term?: string }>;
  link?: BlogspotLink[];
  media$thumbnail?: { url?: string };
};

export type BlogspotFeedResponse = {
  feed?: {
    entry?: BlogspotFeedEntry[];
  };
};

export type BlogspotSyncState = {
  lastCheckedAt: string | null;
  lastSyncedAt: string | null;
  importedPostIds: string[];
  lastImportedCount: number;
};

export type ExistingBlogPostRef = {
  slug: string;
  title: string;
  published_at: string;
  body?: string[];
};

export type CmsBlogPostInsert = {
  slug: string;
  title: string;
  published_at: string;
  category: string;
  excerpt: string;
  body: string[];
  image_url: string | null;
  image_alt: string;
  published: boolean;
};

export type ConvertedBlogspotPost = {
  externalId: string;
  alternateUrl: string | null;
  updatedAt: string;
  row: CmsBlogPostInsert;
};

export function emptyBlogspotSyncState(): BlogspotSyncState {
  return {
    lastCheckedAt: null,
    lastSyncedAt: null,
    importedPostIds: [],
    lastImportedCount: 0,
  };
}

export function parseBlogspotSyncState(raw: unknown): BlogspotSyncState {
  if (!raw || typeof raw !== "object") return emptyBlogspotSyncState();
  const obj = raw as Record<string, unknown>;
  return {
    lastCheckedAt: typeof obj["lastCheckedAt"] === "string" ? obj["lastCheckedAt"] : null,
    lastSyncedAt: typeof obj["lastSyncedAt"] === "string" ? obj["lastSyncedAt"] : null,
    importedPostIds: Array.isArray(obj["importedPostIds"])
      ? obj["importedPostIds"].filter((id): id is string => typeof id === "string" && id.length > 0)
      : [],
    lastImportedCount:
      typeof obj["lastImportedCount"] === "number" && Number.isFinite(obj["lastImportedCount"])
        ? obj["lastImportedCount"]
        : 0,
  };
}

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  ndash: "–",
  mdash: "—",
  lsquo: "‘",
  rsquo: "’",
  ldquo: "“",
  rdquo: "”",
  hellip: "…",
};

export function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&#(\d+);/g, (_, dec: string) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : _;
    })
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex: string) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : _;
    })
    .replace(/&([a-zA-Z]+);/g, (full, name: string) => NAMED_ENTITIES[name.toLowerCase()] ?? full);
}

function cleanText(input: string): string {
  return decodeHtmlEntities(input)
    .replace(/[\u00a0\u200b]/g, " ")
    .replace(/[ \t]+/g, " ")
    .trim();
}

export function upgradeBloggerImageUrl(rawUrl: string): string {
  const url = rawUrl.trim();
  if (!url) return url;
  if (url.includes("blogger.googleusercontent.com")) {
    return url
      .replace(/\/s\d+(?:-[^/]+)?\//, "/s1600/")
      .replace(/=s\d+(?:-[a-zA-Z0-9_-]+)?(?=$|[?#])/, "=s1600");
  }
  if (url.includes("img.youtube.com/vi/")) {
    return url.replace(/\/(?:default|mqdefault|sddefault)\.jpg(?=$|\?)/, "/hqdefault.jpg");
  }
  return url;
}

function isHttpUrl(url: string): boolean {
  return url.startsWith("http://") || url.startsWith("https://");
}

function isLikelyImageUrl(url: string): boolean {
  return (
    url.includes("blogger.googleusercontent.com") ||
    url.includes("bp.blogspot.com") ||
    /\.(?:jpe?g|png|gif|webp|avif|bmp)(?:$|[?#])/i.test(url)
  );
}

function getAttr(tag: string, attrName: string): string | null {
  const match = tag.match(new RegExp(`\\b${attrName}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, "i"));
  const raw = match?.[1] ?? match?.[2];
  return raw !== undefined ? decodeHtmlEntities(raw).trim() : null;
}

function sanitizeImageAlt(alt: string | null | undefined, fallbackTitle: string): string {
  const cleaned = cleanText(alt ?? "").replace(/[\[\]()\r\n]+/g, " ").trim();
  if (cleaned) return cleaned;
  return cleanText(fallbackTitle).replace(/[\[\]()\r\n]+/g, " ").trim();
}

export function extractBlogspotImage(entry: BlogspotFeedEntry, html: string): string | null {
  const anchorImgMatch = html.match(
    /<a\b[^>]*href=["'](https?:\/\/[^"']+)["'][^>]*>\s*<img\b[^>]*>/i,
  );
  if (anchorImgMatch?.[1]) {
    const href = decodeHtmlEntities(anchorImgMatch[1]).trim();
    if (isHttpUrl(href) && isLikelyImageUrl(href)) {
      return upgradeBloggerImageUrl(href);
    }
  }

  const imgMatch = html.match(/<img\b[^>]*>/i);
  if (imgMatch?.[0]) {
    const src = getAttr(imgMatch[0], "src");
    if (src && isHttpUrl(src)) {
      return upgradeBloggerImageUrl(src);
    }
  }

  const ytMatch = html.match(
    /https?:\/\/(?:www\.)?youtube\.com\/embed\/([A-Za-z0-9_-]{6,})|youtube-src-id=["']([A-Za-z0-9_-]{6,})["']/i,
  );
  const ytId = ytMatch?.[1] ?? ytMatch?.[2];
  if (ytId) {
    return `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
  }

  const thumbUrl = entry.media$thumbnail?.url;
  if (thumbUrl && isHttpUrl(thumbUrl)) {
    return upgradeBloggerImageUrl(thumbUrl);
  }

  return null;
}

function convertHtmlImagesToMarkdown(
  html: string,
  title: string,
  coverImageUrl: string | null,
): string {
  const seenImages = new Set<string>();
  if (coverImageUrl) {
    seenImages.add(normalizeUrlForComparison(coverImageUrl));
  }

  const toMarkdownImage = (rawUrl: string | null, rawAlt: string | null): string => {
    if (!rawUrl || !isHttpUrl(rawUrl)) return "";
    const upgraded = upgradeBloggerImageUrl(rawUrl);
    const normalized = normalizeUrlForComparison(upgraded);
    if (seenImages.has(normalized)) return "";
    seenImages.add(normalized);
    const alt = sanitizeImageAlt(rawAlt, title);
    return `\n\n![${alt}](${upgraded})\n\n`;
  };

  // Convert Blogger image-wrapper anchors <a href="full"><img src="thumb"></a> first.
  let out = html.replace(
    /<a\b([^>]*)>\s*<img\b([^>]*)>\s*<\/a>/gi,
    (_, anchorAttrs: string, imgAttrs: string) => {
      const href = getAttr(`<a ${anchorAttrs}>`, "href");
      const src = getAttr(`<img ${imgAttrs}>`, "src");
      const alt = getAttr(`<img ${imgAttrs}>`, "alt");
      const chosen = href && isHttpUrl(href) && isLikelyImageUrl(href) ? href : src;
      return toMarkdownImage(chosen, alt);
    },
  );

  // Convert any remaining standalone <img> tags.
  out = out.replace(/<img\b([^>]*)>/gi, (_, imgAttrs: string) => {
    const src = getAttr(`<img ${imgAttrs}>`, "src");
    const alt = getAttr(`<img ${imgAttrs}>`, "alt");
    return toMarkdownImage(src, alt);
  });

  return out;
}

function inlineHtmlToMarkdown(html: string): string {
  let out = html;

  // Preserve YouTube embeds as clean watch links.
  out = out.replace(
    /<iframe\b[^>]*src=["']https?:\/\/(?:www\.)?youtube\.com\/embed\/([A-Za-z0-9_-]{6,})[^"']*["'][^>]*>[\s\S]*?<\/iframe>/gi,
    (_, id: string) => `\n\nWatch video: [YouTube Video](https://www.youtube.com/watch?v=${id})\n\n`,
  );

  out = out.replace(
    /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi,
    (_, rawHref: string, inner: string) => {
      const text = cleanText(inner.replace(/<[^>]+>/g, " "));
      const href = decodeHtmlEntities(rawHref).trim();
      if (!text) return "";
      if (href.startsWith("http://") || href.startsWith("https://")) {
        return `[${text}](${href})`;
      }
      return text;
    },
  );

  out = out.replace(/<(strong|b)\b[^>]*>([\s\S]*?)<\/\1>/gi, (_, __, inner: string) => {
    const text = cleanText(inner.replace(/<[^>]+>/g, " "));
    return text ? `**${text}**` : "";
  });

  out = out.replace(/<(em|i)\b[^>]*>([\s\S]*?)<\/\1>/gi, (_, __, inner: string) => {
    const text = cleanText(inner.replace(/<[^>]+>/g, " "));
    return text ? `*${text}*` : "";
  });

  out = out.replace(/<br\s*\/?>/gi, "\n");
  out = out.replace(/<[^>]+>/g, "");
  return cleanText(out.replace(/\n[ \t]+/g, "\n"));
}

export function htmlToArticleBlocks(
  html: string,
  title: string,
  alternateUrl: string | null,
  coverImageUrl: string | null = null,
): string[] {
  let working = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, "");

  working = convertHtmlImagesToMarkdown(working, title, coverImageUrl);

  working = working.replace(
    /<iframe\b[^>]*src=["']https?:\/\/(?:www\.)?youtube\.com\/embed\/([A-Za-z0-9_-]{6,})[^"']*["'][^>]*>[\s\S]*?<\/iframe>/gi,
    (_, id: string) => `\n\nWatch video: [YouTube Video](https://www.youtube.com/watch?v=${id})\n\n`,
  );

  working = working.replace(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi, (_, levelStr: string, inner: string) => {
    const text = inlineHtmlToMarkdown(inner);
    if (!text) return "\n\n";
    const level = Number.parseInt(levelStr, 10) >= 3 ? "###" : "##";
    return `\n\n${level} ${text}\n\n`;
  });

  working = working.replace(/<blockquote\b[^>]*>([\s\S]*?)<\/blockquote>/gi, (_, inner: string) => {
    const text = inlineHtmlToMarkdown(inner);
    return text ? `\n\n> ${text.replace(/\n+/g, " ")}\n\n` : "\n\n";
  });

  working = working.replace(/<ul\b[^>]*>([\s\S]*?)<\/ul>/gi, (_, inner: string) => {
    const items = Array.from(inner.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi))
      .map((m) => inlineHtmlToMarkdown(m[1] ?? ""))
      .filter(Boolean)
      .map((item) => `- ${item.replace(/\n+/g, " ")}`);
    return items.length > 0 ? `\n\n${items.join("\n")}\n\n` : "\n\n";
  });

  working = working.replace(/<ol\b[^>]*>([\s\S]*?)<\/ol>/gi, (_, inner: string) => {
    const items = Array.from(inner.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi))
      .map((m) => inlineHtmlToMarkdown(m[1] ?? ""))
      .filter(Boolean)
      .map((item, idx) => `${idx + 1}. ${item.replace(/\n+/g, " ")}`);
    return items.length > 0 ? `\n\n${items.join("\n")}\n\n` : "\n\n";
  });

  working = working.replace(/<\/(p|div|section|article|tr|li)>/gi, "\n\n");
  working = working.replace(/<(p|div|section|article)\b[^>]*>/gi, "\n\n");

  const rawBlocks = working
    .split(/\n{2,}/)
    .map((chunk) => inlineHtmlToMarkdown(chunk))
    .map((block) => block.replace(/\n{3,}/g, "\n\n").trim())
    .filter(Boolean);

  const normalizedTitle = cleanText(title).toLowerCase();
  const blocks = rawBlocks.filter((block, idx) => {
    if (idx === 0 && block.replace(/^[#*>\s]+/, "").replace(/\*\*/g, "").trim().toLowerCase() === normalizedTitle) {
      return rawBlocks.length === 1;
    }
    return true;
  });

  if (blocks.length === 0 && alternateUrl) {
    return [cleanText(title), `[View original post on Blogspot](${alternateUrl})`].filter(Boolean);
  }

  return blocks;
}

function buildExcerpt(blocks: string[], title: string): string {
  const plain = blocks
    .map((b) =>
      b
        .replace(/!\[[^\]]*\]\([^)]+\)/g, "")
        .replace(/^#{1,3}\s+/gm, "")
        .replace(/^>\s+/gm, "")
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .replace(/\*\*([^*]+)\*\*/g, "$1")
        .replace(/\*([^*]+)\*/g, "$1")
        .trim(),
    )
    .filter(Boolean)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();

  if (!plain) return title;
  if (plain.length <= 180) return plain;
  const cut = plain.slice(0, 179);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 100 ? cut.slice(0, lastSpace) : cut).trim()}…`;
}

function extractShortPostId(externalId: string): string {
  const digits = externalId.match(/post-(\d+)/)?.[1] ?? externalId.replace(/[^a-zA-Z0-9]/g, "");
  return digits.slice(-6) || "post";
}

function extractAlternatePathSlug(alternateUrl: string | null): string {
  if (!alternateUrl) return "";
  try {
    const pathname = new URL(alternateUrl).pathname;
    const filename = pathname.split("/").pop() ?? "";
    const stem = filename.replace(/\.html?$/i, "").replace(/_/g, "-");
    if (!stem || /^blog-post(?:-\d+)?$/i.test(stem) || /^\d+-\d+(?:-\d+)?$/.test(stem)) {
      return "";
    }
    return slugify(stem);
  } catch {
    return "";
  }
}

export function deriveBlogspotSlug(
  title: string,
  publishedAt: string,
  externalId: string,
  alternateUrl: string | null,
  existingSlugs: ReadonlySet<string>,
): string {
  const fromUrl = extractAlternatePathSlug(alternateUrl);
  const fromTitle = slugify(title);
  const shortId = extractShortPostId(externalId);
  const base = fromTitle || fromUrl || `journal-${publishedAt}-${shortId}`;

  if (!existingSlugs.has(base)) return base;
  const withId = `${base.slice(0, 72)}-${shortId}`;
  if (!existingSlugs.has(withId)) return withId;

  let suffix = 2;
  while (existingSlugs.has(`${withId}-${suffix}`)) {
    suffix += 1;
  }
  return `${withId}-${suffix}`;
}

function normalizeUrlForComparison(url: string): string {
  return url
    .trim()
    .toLowerCase()
    .replace(/^http:\/\//, "https://")
    .replace(/\/+$/, "");
}

function normalizeTitleForComparison(title: string): string {
  return cleanText(title).toLowerCase().replace(/\s+/g, " ");
}

export function isExistingOrArchivedBlogspotEntry(
  entry: BlogspotFeedEntry,
  existingPosts: readonly ExistingBlogPostRef[],
  syncedPostIds: ReadonlySet<string>,
): boolean {
  const externalId = entry.id?.$t?.trim() ?? "";
  if (externalId && (ARCHIVED_BLOGSPOT_POST_IDS.has(externalId) || syncedPostIds.has(externalId))) {
    return true;
  }

  const alternateUrl = entry.link?.find((l) => l.rel === "alternate")?.href?.trim() ?? null;
  const normalizedAltUrl = alternateUrl ? normalizeUrlForComparison(alternateUrl) : null;

  const rawTitle = cleanText(entry.title?.$t ?? "");
  const normalizedTitle = normalizeTitleForComparison(rawTitle);
  const publishedAt = (entry.published?.$t ?? "").slice(0, 10);
  const urlSlug = extractAlternatePathSlug(alternateUrl);
  const titleSlug = slugify(rawTitle);

  for (const post of existingPosts) {
    if (
      publishedAt &&
      post.published_at === publishedAt &&
      ((urlSlug && post.slug === urlSlug) ||
        (titleSlug && post.slug === titleSlug) ||
        (normalizedTitle && normalizeTitleForComparison(post.title) === normalizedTitle))
    ) {
      return true;
    }

    if (
      normalizedAltUrl &&
      post.body?.some((block) => normalizeUrlForComparison(block).includes(normalizedAltUrl))
    ) {
      return true;
    }
  }

  return false;
}

export function extractNewBlogspotPosts(
  feed: BlogspotFeedResponse,
  existingPosts: readonly ExistingBlogPostRef[],
  syncedPostIds: ReadonlySet<string>,
): ConvertedBlogspotPost[] {
  const entries = feed.feed?.entry ?? [];
  const existingSlugs = new Set(existingPosts.map((p) => p.slug));
  const seenExternalIds = new Set<string>();
  const converted: ConvertedBlogspotPost[] = [];

  for (const entry of entries) {
    const externalId = entry.id?.$t?.trim() ?? "";
    if (!externalId || seenExternalIds.has(externalId)) continue;
    seenExternalIds.add(externalId);

    if (isExistingOrArchivedBlogspotEntry(entry, existingPosts, syncedPostIds)) {
      continue;
    }

    const title = cleanText(entry.title?.$t ?? "") || "School Update";
    const publishedAt = (entry.published?.$t ?? entry.updated?.$t ?? new Date().toISOString()).slice(
      0,
      10,
    );
    const updatedAt = entry.updated?.$t ?? entry.published?.$t ?? new Date().toISOString();
    const alternateUrl = entry.link?.find((l) => l.rel === "alternate")?.href?.trim() ?? null;
    const html = entry.content?.$t ?? entry.summary?.$t ?? "";

    const slug = deriveBlogspotSlug(title, publishedAt, externalId, alternateUrl, existingSlugs);
    existingSlugs.add(slug);

    const rawCategories = (entry.category ?? [])
      .map((c) => c.term?.trim() ?? "")
      .filter(Boolean);
    const category =
      rawCategories.find((c) => !/^\d{4}$/.test(c)) ?? rawCategories[0] ?? "Journal";

    const imageUrl = extractBlogspotImage(entry, html);
    const body = htmlToArticleBlocks(html, title, alternateUrl, imageUrl);
    const excerpt = buildExcerpt(body, title);

    converted.push({
      externalId,
      alternateUrl,
      updatedAt,
      row: {
        slug,
        title,
        published_at: publishedAt,
        category,
        excerpt,
        body,
        image_url: imageUrl,
        image_alt: title,
        published: true,
      },
    });
  }

  return converted;
}
