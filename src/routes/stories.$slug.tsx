import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PageHero, Section, SectionHeading } from "@/components/site/primitives";
import { StoryCard } from "@/components/site/cards";
import { getStories } from "@/lib/cms";

export const Route = createFileRoute("/stories/$slug")({
  loader: async ({ params }) => {
    const allStories = await getStories();
    const story = allStories.find((s) => s.slug === params.slug);
    if (!story) throw notFound();
    return { story, others: allStories.filter((s) => s.slug !== story.slug) };
  },
  head: ({ params, loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Story unavailable" }, { name: "robots", content: "noindex" }] };
    const t = `${loaderData.story.title} | Dr. Annie Besant Special School`;
    return {
      meta: [
        { title: t },
        { name: "description", content: loaderData.story.summary },
        { property: "og:title", content: t },
        { property: "og:description", content: loaderData.story.summary },
        { property: "og:type", content: "article" },
        { property: "og:url", content: `/stories/${params.slug}` },
      ],
      links: [{ rel: "canonical", href: `/stories/${params.slug}` }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: loaderData.story.title,
            description: loaderData.story.summary,
          }),
        },
      ],
    };
  },
  notFoundComponent: StoryNotFound,
  component: StoryDetail,
});

function StoryNotFound() {
  return (
    <Section>
      <SectionHeading title="We couldn't find that story." lead="It may have been moved. Browse all our stories." />
      <Button asChild className="mt-8">
        <Link to="/stories">All stories</Link>
      </Button>
    </Section>
  );
}

function StoryDetail() {
  const { story, others } = Route.useLoaderData();

  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "Stories", to: "/stories" }, { label: story.title }]}
        eyebrow="Story"
        title={story.title}
        lead={story.summary}
      />

      <Section>
        <article className="mx-auto max-w-3xl">
          <img
            src={story.image}
            alt={story.imageAlt}
            loading="lazy"
            width={1200}
            height={750}
            className="aspect-[16/10] w-full rounded-lg object-cover shadow-soft"
          />
          <div className="mt-10 space-y-5 prose-body">
            {story.body.map((p) => (
              <p key={p.slice(0, 40)}>{p}</p>
            ))}
          </div>

          <div className="mt-12 rounded-lg border border-border bg-sand p-8 text-center">
            <h2 className="font-display text-2xl text-foreground">Help create more opportunities like this.</h2>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button asChild size="lg">
                <Link to="/donate">Support our work</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/get-involved">Other ways to help</Link>
              </Button>
            </div>
          </div>
        </article>
      </Section>

      {others.length > 0 ? (
        <Section tone="sand">
          <SectionHeading eyebrow="More stories" title="Keep reading" />
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {others.map((s) => (
              <StoryCard key={s.slug} story={s} />
            ))}
          </div>
        </Section>
      ) : null}
    </>
  );
}
