import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { ArticleContent } from "@/components/site/ArticleContent";
import { PageHero, Section, SectionHeading } from "@/components/site/primitives";
import { getNews } from "@/lib/cms";

export const Route = createFileRoute("/news/$slug")({
  loader: async ({ params }) => {
    const news = await getNews();
    const item = news.find((n) => n.slug === params.slug);
    if (!item) throw notFound();
    return { item };
  },
  head: ({ params, loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Article unavailable" }, { name: "robots", content: "noindex" }] };
    const t = `${loaderData.item.title} | Dr. Annie Besant Special School`;
    return {
      meta: [
        { title: t },
        { name: "description", content: loaderData.item.summary },
        { property: "og:title", content: t },
        { property: "og:description", content: loaderData.item.summary },
        { property: "og:type", content: "article" },
        { property: "og:url", content: `/news/${params.slug}` },
      ],
      links: [{ rel: "canonical", href: `/news/${params.slug}` }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "NewsArticle",
            headline: loaderData.item.title,
            datePublished: loaderData.item.date,
            description: loaderData.item.summary,
          }),
        },
      ],
    };
  },
  notFoundComponent: NewsNotFound,
  component: NewsDetail,
});

function NewsNotFound() {
  return (
    <Section>
      <SectionHeading title="We couldn't find that article." lead="Browse all news instead." />
      <Button asChild className="mt-8">
        <Link to="/news">All news</Link>
      </Button>
    </Section>
  );
}

function NewsDetail() {
  const { item } = Route.useLoaderData();
  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "News", to: "/news" }, { label: item.title }]}
        eyebrow={`${item.category} · ${new Date(item.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}`}
        title={item.title}
        lead={item.summary}
      />
      <Section>
        <article className="mx-auto max-w-3xl">
          {item.image ? (
            <img
              src={item.image}
              alt={item.imageAlt || item.title}
              className="mb-8 aspect-[16/9] w-full rounded-md object-cover shadow-soft"
              decoding="async"
            />
          ) : null}
          <ArticleContent blocks={item.body} />
          <div className="!mt-12 flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/contact">Contact the office</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/news">All news</Link>
            </Button>
          </div>
        </article>
      </Section>
    </>
  );
}
