import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { InfoNote, Section } from "@/components/site/primitives";
import { Breadcrumbs } from "@/components/site/primitives";
import { getBlogPost } from "@/lib/blog.functions";
import { formatBlogDate } from "@/lib/blog-types";

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params }) => {
    const post = await getBlogPost({ data: { slug: params.slug } });
    if (!post) throw notFound();
    return { post };
  },
  head: ({ loaderData }) => {
    const post = loaderData?.post;
    if (!post) return {};
    const title = `${post.title} | Dr. Annie Besant Special (MR) School`;
    const description = post.excerpt || "A post from Dr. Annie Besant Special (MR) School.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: post.title },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        { property: "og:url", content: `/blog/${post.slug}` },
        { property: "article:published_time", content: post.published },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [{ rel: "canonical", href: `/blog/${post.slug}` }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: post.title,
            datePublished: post.published,
            dateModified: post.updated,
            description,
            publisher: { "@type": "Organization", name: "Dr. Annie Besant Special (MR) School" },
          }),
        },
      ],
    };
  },
  notFoundComponent: () => (
    <Section>
      <InfoNote>
        This post is no longer available.{" "}
        <Link to="/blog" className="font-semibold text-primary underline">
          Back to the blog
        </Link>
      </InfoNote>
    </Section>
  ),
  errorComponent: () => (
    <Section>
      <InfoNote>This post could not be loaded right now. Please refresh the page in a moment.</InfoNote>
    </Section>
  ),
  component: BlogPostPage,
});

function BlogPostPage() {
  const { post } = Route.useLoaderData();

  return (
    <>
      <div className="border-b border-border bg-sand">
        <div className="container-page py-10 md:py-14">
          <Breadcrumbs items={[{ label: "Blog", to: "/blog" }, { label: post.title }]} />
          <div className="mt-8 max-w-3xl">
            {post.published ? (
              <p className="eyebrow">
                <time dateTime={post.published}>{formatBlogDate(post.published)}</time>
              </p>
            ) : null}
            <h1 className="mt-3 text-balance font-display text-3xl leading-[1.15] text-foreground md:text-[2.75rem]">
              {post.title}
            </h1>
            {post.categories.length > 0 ? (
              <ul className="mt-6 flex flex-wrap gap-2">
                {post.categories.slice(0, 6).map((c) => (
                  <li
                    key={c}
                    className="rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-muted-foreground"
                  >
                    {c}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      </div>

      <Section>
        <div className="mx-auto max-w-3xl">
          <div className="blog-article" dangerouslySetInnerHTML={{ __html: post.html }} />

          <div className="mt-12 flex flex-wrap items-center gap-4 border-t border-border pt-6 text-sm">
            <Link to="/blog" className="font-semibold text-primary hover:underline">
              ← All posts
            </Link>
            {post.sourceUrl ? (
              <a
                href={post.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground hover:underline"
              >
                View the original post
              </a>
            ) : null}
          </div>
        </div>
      </Section>
    </>
  );
}
