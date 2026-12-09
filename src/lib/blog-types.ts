export type PostType = "blog" | "news";

export type BlogPostSummary = {
  slug: string;
  title: string;
  published: string;
  updated: string;
  category: string;
  excerpt: string;
  image: string | null;
  imageAlt: string;
};

export type BlogPost = BlogPostSummary & { body: string[] };

export type JournalEntry = BlogPost & {
  type: PostType;
};

export function formatBlogDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
