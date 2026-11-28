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

export function formatBlogDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
}
