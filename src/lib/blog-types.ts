export type BlogPostSummary = {
  slug: string;
  title: string;
  published: string;
  updated: string;
  excerpt: string;
  image: string | null;
  categories: string[];
  sourceUrl: string;
};

export type BlogPost = BlogPostSummary & {
  html: string;
};

export function formatBlogDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
}
