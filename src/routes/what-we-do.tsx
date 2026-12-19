import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PageHero, Section, SectionHeading } from "@/components/site/primitives";
import { ProgramCard } from "@/components/site/cards";
import { images } from "@/content/site";
import { getPrograms } from "@/lib/cms";

const title = "What We Do | Education, Care & Skills for Intellectual Disability";
const description =
  "Special education, residential care, rehabilitation and awareness, vocational and work skills, music training and educator development in Narmadapuram, MP.";

export const Route = createFileRoute("/what-we-do")({
  loader: async () => ({ pillars: await getPrograms() }),
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: "/what-we-do" },
    ],
    links: [{ rel: "canonical", href: "/what-we-do" }],
  }),
  component: WhatWeDo,
});

const skillAreas = [
  { name: "Communication", note: "Understanding and being understood — the foundation of everything else." },
  { name: "Self-care", note: "Eating, dressing, hygiene and personal routine." },
  { name: "Daily living", note: "Practised continuously at the residential facility." },
  { name: "Motor skills", note: "Built through weaving, flower sorting, craft and physiotherapy." },
  { name: "Vocational skills", note: "Handloom, incense, candles, paper bags, bamboo work." },
  { name: "Creative skills", note: "Drawing, music, performance." },
  { name: "Social skills", note: "Group work, stalls, cultural programmes." },
  { name: "Workplace readiness", note: "Routine, quality, finishing and delivery." },
];

function WhatWeDo() {
  const { pillars } = Route.useLoaderData();
  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "What We Do" }]}
        eyebrow="What we do"
        title="Education, care and skills — in that order, and all at once."
        lead="Six connected areas of work, each rooted in what the organisation actually runs in Narmadapuram."
      >
        <Button asChild size="lg">
          <Link to="/programs">Program details</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link to="/donate">Support our work</Link>
        </Button>
      </PageHero>

      <Section>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {pillars.map((p) => (
            <ProgramCard key={p.slug} pillar={p} />
          ))}
        </div>
      </Section>

      <Section tone="sand">
        <SectionHeading
          eyebrow="Skill development"
          title="Learning → practice → confidence → independence."
          lead="Skill development is not a side activity here. It is the route by which a learner moves from being supported to contributing."
        />
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {skillAreas.map((s) => (
            <div key={s.name} className="rounded-lg border border-border bg-card p-6">
              <h3 className="font-display text-lg text-foreground">{s.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.note}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <SectionHeading
              eyebrow="Vocational & work development"
              title="The ability to contribute."
              lead="Products made here are sold. That single fact changes how learners, families and the community see what is possible."
            />
            <ul className="mt-8 space-y-4 prose-body">
              <li>
                <strong className="text-foreground">Handloom, since 2015.</strong> Waste saris, kurtis and bedsheets
                become bedsheets, mats, table tops and covers. Inaugurated by the Commissioner of Hoshangabad.
              </li>
              <li>
                <strong className="text-foreground">Temple flowers, since 2014.</strong> Collected, cut and dried into
                raw material for incense sticks and holi colours — with Trash for Cash Society, Faridabad, and AVACAYAM.
                The flowers never reach the Narmada.
              </li>
              <li>
                <strong className="text-foreground">Seasonal products, since 2013.</strong> Paper bags, bamboo
                handicraft, rakhis, Diwali diyas, artistic candles, greeting cards and calendars, sold at stalls.
              </li>
              <li>
                <strong className="text-foreground">Marketing, since 2009.</strong> Association with ARUNIM for marketing
                and business development of the products.
              </li>
            </ul>
            <Button asChild className="mt-8">
              <Link to="/programs/$slug" params={{ slug: "vocational-training" }}>
                See the vocational program
              </Link>
            </Button>
          </div>
          <img
            src={images.incense}
            alt="Bundles of hand-rolled incense sticks drying beside trays of dried temple flower petals"
            loading="lazy"
            width={1200}
            height={900}
            className="aspect-[4/3] w-full rounded-lg object-cover shadow-soft"
          />
        </div>
      </Section>
    </>
  );
}
