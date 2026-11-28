import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { InfoNote, Section } from "@/components/site/primitives";
import { Breadcrumbs } from "@/components/site/primitives";
import { getBlogPost } from "@/lib/cms";
import { formatBlogDate } from "@/lib/blog-types";

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params }) => {
    const post = await getBlogPost(params.slug);
    if (!post) throw notFound();
    return { post };
  },
  head: ({ loaderData }) => {
    const post = loaderData?.post;
    if (!post) {
      const title = "Blog post unavailable | Dr. Annie Besant Special School";
      const description = "This school blog post is no longer available.";
      return {
        meta: [
          { title },
          { name: "description", content: description },
          { property: "og:title", content: title },
          { property: "og:description", content: description },
          { property: "og:type", content: "article" },
          { name: "twitter:card", content: "summary" },
          { name: "robots", content: "noindex, nofollow" },
        ],
      };
    }
    const title = `${post.title} | Dr. Annie Besant Special School`;
    const description = post.excerpt || "A post from Dr. Annie Besant Special School.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: post.title },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        { property: "og:url", content: `/blog/${post.slug}` },
        { property: "article:published_time", content: post.published },
        { name: "twitter:card", content: post.image ? "summary_large_image" : "summary" },
        ...(post.image?.startsWith("https://")
          ? [
              { property: "og:image", content: post.image },
              { name: "twitter:image", content: post.image },
            ]
          : []),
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
            publisher: { "@type": "Organization", name: "Dr. Annie Besant Special School" },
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
            {post.category ? <p className="mt-4 text-sm font-semibold text-primary">{post.category}</p> : null}
          </div>
        </div>
      </div>

      <Section>
        <div className="mx-auto max-w-3xl">
          {post.image ? (
            <img
              src={post.image}
              alt={post.imageAlt || post.title}
              className="mb-8 aspect-[16/9] w-full rounded-md object-cover"
              decoding="async"
            />
          ) : null}
          <article className="blog-article">
            {post.body.map((paragraph, index) => (
              <p key={`${index}-${paragraph.slice(0, 40)}`}>{paragraph}</p>
            ))}
          </article>

          <div className="mt-12 flex flex-wrap items-center gap-4 border-t border-border pt-6 text-sm">
            <Link to="/blog" className="font-semibold text-primary hover:underline">
              ← All posts
            </Link>
          </div>
        </div>
      </Section>
    </>
  );
}
