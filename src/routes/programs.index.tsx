import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PageHero, Section } from "@/components/site/primitives";
import { ProgramCard } from "@/components/site/cards";
import { pillars } from "@/content/site";

const title = "Programs | Special Education, Residential Care & Vocational Training";
const description =
  "Our programs: special education, Samarth Vihar residential facility, rehabilitation and awareness, vocational and work skills, Sangeet Academy and educator development.";

export const Route = createFileRoute("/programs/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: "/programs" },
    ],
    links: [{ rel: "canonical", href: "/programs" }],
  }),
  component: Programs,
});

function Programs() {
  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "Programs" }]}
        eyebrow="Programs"
        title="What we run, and who each program is for."
        lead="Every program listed here is one the organisation actually operates in Narmadapuram."
      >
        <Button asChild size="lg">
          <Link to="/contact">Enquire about admission</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link to="/donate">Support a program</Link>
        </Button>
      </PageHero>

      <Section>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {pillars.map((p) => (
            <ProgramCard key={p.slug} pillar={p} />
          ))}
        </div>
      </Section>
    </>
  );
}
