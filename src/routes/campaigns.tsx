import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { CampaignCard } from "@/components/site/cards";
import { InfoNote, PageHero, Section, SectionHeading } from "@/components/site/primitives";
import { campaigns } from "@/content/site";

const title = "Campaigns | Fund a specific piece of the work";
const description =
  "Current fundraising campaigns at Dr. Annie Besant Special (MR) School — the vocational workshop and transport for day scholars from surrounding villages.";

export const Route = createFileRoute("/campaigns")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/campaigns" }],
  }),
  component: Campaigns,
});

function Campaigns() {
  const active = campaigns.filter((c) => c.status === "active");
  const other = campaigns.filter((c) => c.status !== "active");

  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "Campaigns" }]}
        eyebrow="Campaigns"
        title="Fund a specific piece of the work."
        lead="Each campaign describes one concrete part of the programme: what the problem is, why it matters and exactly what your support keeps running."
      >
        <Button asChild size="lg">
          <Link to="/donate">Support our work</Link>
        </Button>
      </PageHero>

      <Section>
        <SectionHeading eyebrow="Open now" title="Active campaigns" />
        <div className="mt-10 grid gap-8 md:grid-cols-2">
          {active.map((c) => (
            <CampaignCard key={c.slug} campaign={c} />
          ))}
        </div>

        {other.length > 0 ? (
          <div className="mt-16">
            <SectionHeading eyebrow="Archive" title="Other campaigns" />
            <div className="mt-10 grid gap-8 md:grid-cols-2">
              {other.map((c) => (
                <CampaignCard key={c.slug} campaign={c} />
              ))}
            </div>
          </div>
        ) : null}

        <div className="mt-12 max-w-3xl">
          <InfoNote>
            Funding targets and totals raised are published only once the organisation has confirmed them. Where no
            figure is shown, none has been published yet — please contact the office to discuss what is needed.
          </InfoNote>
        </div>
      </Section>
    </>
  );
}
