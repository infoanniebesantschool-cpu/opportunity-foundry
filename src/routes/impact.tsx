import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { InfoNote, PageHero, Section, SectionHeading, StatCard } from "@/components/site/primitives";
import { StoryCard } from "@/components/site/cards";
import { getStories } from "@/lib/cms";
import { useSiteContent } from "@/hooks/useSiteContent";

const title = "Impact | Dr. Annie Besant Special School, Narmadapuram";
const description =
  "Impact is more than a number. Skills learned, confidence built, work produced and sold, and families brought into the process — with only verified figures published.";

export const Route = createFileRoute("/impact")({
  loader: async () => ({ stories: await getStories() }),
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: "/impact" },
    ],
    links: [{ rel: "canonical", href: "/impact" }],
  }),
  component: Impact,
});

const qualitative = [
  {
    title: "Children found who were never counted",
    text: "Door-to-door surveys in interior villages every year since 2001 — reaching families who were never told education was possible.",
  },
  {
    title: "A place to live, not just attend",
    text: "Samarth Vihar is described by the organisation as the only residential institution with boarding for children with intellectual disabilities in the district.",
  },
  {
    title: "Skills that produce sellable goods",
    text: "Handloom articles, incense sticks, holi colours, candles, rakhis, diyas, greeting cards and calendars — made here, sold at stalls.",
  },
  {
    title: "A cleaner river",
    text: "Temple flowers are collected before they are put into the Narmada, then turned into raw material.",
  },
  {
    title: "Confidence in front of an audience",
    text: "Sangeet Academy students perform in cultural programmes and sit formal examinations each December.",
  },
  {
    title: "More trained educators in the region",
    text: "The FC SE-DE foundation course in special education has run since 2005 with Bhoj University.",
  },
];

function Impact() {
  const { stories } = Route.useLoaderData();
  const { content } = useSiteContent();
  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "Impact" }]}
        eyebrow="Impact"
        title="Impact is more than a number."
        lead="We publish the figures the organisation can stand behind, and describe the rest honestly rather than inventing statistics."
      >
        <Button asChild size="lg">
          <Link to="/donate">Support our work</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link to="/transparency">See our documents</Link>
        </Button>
      </PageHero>

      <Section>
        <SectionHeading eyebrow="Verified figures" title="What we can state with confidence." />
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {content.stats.items.map((f, idx) => (
            <StatCard key={`${f.label}-${idx}`} value={f.value} label={f.label} />
          ))}
        </div>
        <div className="mt-8 max-w-3xl">
          <InfoNote>
            Cumulative beneficiary counts, placement rates and financial breakdowns have not been published by the
            organisation. Rather than estimate them, we leave the space for the real numbers — they will appear here once
            the organisation releases its reports.
          </InfoNote>
        </div>
      </Section>

      <Section tone="sand">
        <SectionHeading eyebrow="Qualitative impact" title="What changes, in practice." />
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {qualitative.map((q) => (
            <div key={q.title} className="rounded-lg border border-border bg-card p-7">
              <h3 className="font-display text-lg text-foreground">{q.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{q.text}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow="Stories" title="Impact, told properly." />
          <Button asChild variant="outline">
            <Link to="/stories">All stories</Link>
          </Button>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {stories.map((s) => (
            <StoryCard key={s.slug} story={s} />
          ))}
        </div>
      </Section>
    </>
  );
}
