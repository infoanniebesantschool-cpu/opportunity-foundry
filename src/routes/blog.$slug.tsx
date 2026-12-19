import { useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, Check, Heart, Share2 } from "lucide-react";
import { toast } from "sonner";
import { ArticleContent } from "@/components/site/ArticleContent";
import { Breadcrumbs, InfoNote, Section } from "@/components/site/primitives";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { org } from "@/content/site";
import { track } from "@/lib/analytics";
import { formatBlogDate } from "@/lib/blog-types";
import { getPublishedEntryBySlug } from "@/lib/cms";
import { PUBLIC_SITE_ORIGIN } from "@/lib/shop";

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params }) => {
    const post = await getPublishedEntryBySlug(params.slug);
    if (!post) throw notFound();
    return { post };
  },
  head: ({ loaderData }) => {
    const post = loaderData?.post;
    if (!post) {
      const title = `Post unavailable | ${org.shortName}`;
      const description = "This post is no longer available.";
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
    const title = `${post.title} | ${org.shortName}`;
    const description = post.excerpt || `An update from ${org.shortName}.`;
    const postUrl = `${PUBLIC_SITE_ORIGIN}/blog/${encodeURIComponent(post.slug)}`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: post.title },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        { property: "og:url", content: postUrl },
        { property: "article:published_time", content: post.published },
        { name: "twitter:card", content: post.image ? "summary_large_image" : "summary" },
        ...(post.image?.startsWith("https://")
          ? [
              { property: "og:image", content: post.image },
              { name: "twitter:image", content: post.image },
            ]
          : []),
      ],
      links: [{ rel: "canonical", href: postUrl }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": post.type === "news" ? "NewsArticle" : "BlogPosting",
            headline: post.title,
            url: postUrl,
            datePublished: post.published,
            dateModified: post.updated,
            description,
            publisher: { "@type": "Organization", name: org.shortName },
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
          Back to Blog &amp; News
        </Link>
      </InfoNote>
    </Section>
  ),
  errorComponent: () => (
    <Section>
      <InfoNote>
        This post could not be loaded right now. Please refresh the page in a moment.
      </InfoNote>
    </Section>
  ),
  component: BlogPostPage,
});

function ShareActions({ slug, title }: { slug: string; title: string }) {
  const [copied, setCopied] = useState(false);

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/blog/${slug}`
      : `${org.website}blog/${slug}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      track("share_click", { method: "copy", slug });
      toast.success("Article link copied");
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      toast.error("Could not copy link automatically.");
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
        <Share2 aria-hidden="true" className="size-3.5" />
        Share:
      </span>
      <Button type="button" size="sm" variant="outline" onClick={() => void copyLink()}>
        {copied ? <Check aria-hidden="true" /> : null}
        {copied ? "Link copied" : "Copy link"}
      </Button>
      <Button asChild size="sm" variant="outline">
        <a
          href={`https://wa.me/?text=${encodeURIComponent(`${title} — ${shareUrl}`)}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track("share_click", { method: "whatsapp", slug })}
        >
          WhatsApp
        </a>
      </Button>
      <Button asChild size="sm" variant="outline">
        <a
          href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(shareUrl)}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track("share_click", { method: "twitter", slug })}
        >
          X / Twitter
        </a>
      </Button>
      <Button asChild size="sm" variant="outline">
        <a
          href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track("share_click", { method: "facebook", slug })}
        >
          Facebook
        </a>
      </Button>
    </div>
  );
}

function BlogPostPage() {
  const { post } = Route.useLoaderData();
  const isBlog = post.type === "blog";

  return (
    <>
      <div className="border-b border-border bg-sand">
        <div className="container-page py-10 md:py-14">
          <Breadcrumbs items={[{ label: "Blog & News", to: "/blog" }, { label: post.title }]} />
          <div className="mt-8 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge variant={isBlog ? "default" : "secondary"}>
                {isBlog ? "Article" : "News Snippet"}
              </Badge>
              {post.category ? (
                <span className="text-sm font-semibold text-primary">{post.category}</span>
              ) : null}
              {post.published ? (
                <span className="eyebrow">
                  · <time dateTime={post.published}>{formatBlogDate(post.published)}</time>
                </span>
              ) : null}
            </div>
            <h1 className="mt-4 text-balance font-display text-3xl leading-[1.15] text-foreground md:text-[2.75rem]">
              {post.title}
            </h1>
            {post.excerpt ? <p className="mt-4 prose-body">{post.excerpt}</p> : null}
          </div>
        </div>
      </div>

      <Section>
        <div className="mx-auto max-w-3xl">
          {post.image ? (
            <img
              src={post.image}
              alt={post.imageAlt || post.title}
              className="mb-8 aspect-[16/9] w-full rounded-md object-cover shadow-soft"
              decoding="async"
            />
          ) : null}

          <article>
            <ArticleContent blocks={post.body} />
          </article>

          <div className="mt-12 space-y-6 border-t border-border pt-6">
            <ShareActions slug={post.slug} title={post.title} />

            <div className="flex flex-wrap items-center justify-between gap-4">
              <Button asChild variant="outline">
                <Link to="/blog">
                  <ArrowLeft aria-hidden="true" />
                  All articles &amp; news
                </Link>
              </Button>
              <Button asChild className="bg-gold text-gold-foreground hover:bg-gold/90">
                <Link to="/donate">
                  <Heart aria-hidden="true" />
                  Support our students
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
