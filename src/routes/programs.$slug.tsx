import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PageHero, Section, SectionHeading } from "@/components/site/primitives";
import { ProgramCard } from "@/components/site/cards";
import { getPrograms } from "@/lib/cms";

export const Route = createFileRoute("/programs/$slug")({
  loader: async ({ params }) => {
    const pillars = await getPrograms();
    const pillar = pillars.find((p) => p.slug === params.slug);
    if (!pillar) throw notFound();
    return { pillar, others: pillars.filter((p) => p.slug !== params.slug).slice(0, 3) };
  },
  head: ({ params, loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Program unavailable" }, { name: "robots", content: "noindex" }] };
    }
    const t = `${loaderData.pillar.title} | Annie Besant School`;
    return {
      meta: [
        { title: t },
        { name: "description", content: loaderData.pillar.short },
        { property: "og:title", content: t },
        { property: "og:description", content: loaderData.pillar.short },
        { property: "og:url", content: `/programs/${params.slug}` },
      ],
      links: [{ rel: "canonical", href: `/programs/${params.slug}` }],
    };
  },
  notFoundComponent: ProgramNotFound,
  component: ProgramDetail,
});

function ProgramNotFound() {
  return (
    <Section>
      <SectionHeading title="We couldn't find that program." lead="It may have been renamed. See all our programs." />
      <Button asChild className="mt-8">
        <Link to="/programs">All programs</Link>
      </Button>
    </Section>
  );
}

function ProgramDetail() {
  const { pillar } = Route.useLoaderData();
  const others = pillars.filter((p) => p.slug !== pillar.slug).slice(0, 3);

  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "Programs", to: "/programs" }, { label: pillar.title }]}
        eyebrow="Program"
        title={pillar.title}
        lead={pillar.short}
      >
        <Button asChild size="lg">
          <Link to="/contact">Enquire about this program</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link to="/donate">Support this program</Link>
        </Button>
      </PageHero>

      <Section>
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr] lg:gap-16">
          <div>
            <img
              src={pillar.image}
              alt={pillar.imageAlt}
              loading="lazy"
              width={1200}
              height={900}
              className="aspect-[16/10] w-full rounded-lg object-cover shadow-soft"
            />
            <div className="mt-10 space-y-5 prose-body">
              {pillar.body.map((p) => (
                <p key={p.slice(0, 40)}>{p}</p>
              ))}
            </div>
          </div>

          <aside className="space-y-6">
            <div className="rounded-lg border border-border bg-card p-7">
              <h2 className="font-display text-lg text-foreground">Who it serves</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{pillar.serves}</p>
            </div>
            <div className="rounded-lg border border-border bg-card p-7">
              <h2 className="font-display text-lg text-foreground">Activities</h2>
              <ul className="mt-3 space-y-2.5">
                {pillar.activities.map((a) => (
                  <li key={a} className="flex gap-3 text-sm leading-relaxed text-muted-foreground">
                    <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-gold" />
                    {a}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-lg border border-border bg-card p-7">
              <h2 className="font-display text-lg text-foreground">Skills developed</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {pillar.skills.map((s) => (
                  <li key={s} className="rounded-full bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground">
                    {s}
                  </li>
                ))}
              </ul>
            </div>
            <p className="rounded-md border border-dashed border-border bg-muted/60 px-4 py-3 text-sm leading-relaxed text-muted-foreground">
              Measured outcome data for this program has not been published by the organisation. It will appear here once
              it is available.
            </p>
          </aside>
        </div>
      </Section>

      <Section tone="sand">
        <SectionHeading eyebrow="More programs" title="Other work at Annie Besant School" />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {others.map((p) => (
            <ProgramCard key={p.slug} pillar={p} />
          ))}
        </div>
      </Section>
    </>
  );
}
