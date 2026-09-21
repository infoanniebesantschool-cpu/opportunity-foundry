import { createServerFn } from "@tanstack/react-start";
import { getPostBySlug, getPostSummaries } from "./blog.server";
import type { BlogPost, BlogPostSummary } from "./blog-types";

export const listBlogPosts = createServerFn({ method: "GET" }).handler(
  async (): Promise<BlogPostSummary[]> => getPostSummaries(),
);

export const getBlogPost = createServerFn({ method: "GET" })
  .inputValidator((input: { slug: string }) => ({ slug: String(input.slug) }))
  .handler(async ({ data }): Promise<BlogPost | null> => getPostBySlug(data.slug));
