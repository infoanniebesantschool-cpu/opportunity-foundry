import { createFileRoute, Link } from "@tanstack/react-router";
import { InfoNote, PageHero, Section } from "@/components/site/primitives";
import { getBlogPosts } from "@/lib/cms";
import { formatBlogDate, type BlogPostSummary } from "@/lib/blog-types";

const title = "Blog | Dr. Annie Besant Special School";
const description =
  "Stories, updates and announcements from Dr. Annie Besant Special School, Narmadapuram — published directly from the school's own journal.";

export const Route = createFileRoute("/blog/")({
  loader: async () => ({ posts: await getBlogPosts() }),
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/blog" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/blog" }],
  }),
  errorComponent: () => (
    <Section>
      <InfoNote>The blog could not be loaded right now. Please refresh the page in a moment.</InfoNote>
    </Section>
  ),
  component: Blog,
});

function PostCard({ post }: { post: BlogPostSummary }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-lg border border-border bg-card shadow-soft transition-shadow hover:shadow-md">
      {post.image ? (
        <img
          src={post.image}
          alt={post.imageAlt || post.title}
          loading="lazy"
          decoding="async"
          className="aspect-[16/10] w-full object-cover"
        />
      ) : (
        <div aria-hidden="true" className="aspect-[16/10] w-full bg-sand" />
      )}
      <div className="flex flex-1 flex-col p-6">
        {post.category ? <p className="text-xs font-semibold uppercase text-primary">{post.category}</p> : null}
        {post.published ? (
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            <time dateTime={post.published}>{formatBlogDate(post.published)}</time>
          </p>
        ) : null}
        <h2 className="mt-3 font-display text-xl leading-snug text-foreground">
          <Link to="/blog/$slug" params={{ slug: post.slug }} className="after:absolute hover:underline">
            {post.title}
          </Link>
        </h2>
        {post.excerpt ? <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-muted-foreground">{post.excerpt}</p> : null}
        <span className="mt-auto pt-5 text-sm font-semibold text-primary">Read the post →</span>
      </div>
    </article>
  );
}

function Blog() {
  const { posts } = Route.useLoaderData();

  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "Blog" }]}
        eyebrow="Blog"
        title="From our journal"
        lead="Classroom moments, project milestones, admissions notices and community news, published by the school team."
      />
      <Section>
        {posts.length === 0 ? (
          <InfoNote>No blog posts have been published yet.</InfoNote>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
          </div>
        )}
      </Section>
    </>
  );
}
