import { createFileRoute, Link } from "@tanstack/react-router";
import { Building2, Gift, HandCoins, HandHeart, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InfoNote, PageHero, Section, SectionHeading } from "@/components/site/primitives";
import { needs } from "@/content/site";

const title = "Get Involved | Give, Sponsor, Partner or Volunteer";
const description =
  "Four ways to support Dr. Annie Besant Special (MR) School: give, sponsor a specific need, partner through CSR, or volunteer your time and skills.";

export const Route = createFileRoute("/get-involved")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: "/get-involved" },
    ],
    links: [{ rel: "canonical", href: "/get-involved" }],
  }),
  component: GetInvolved,
});

const paths = [
  { icon: HandCoins, title: "Give", text: "A one-time or monthly contribution.", to: "/donate" as const, cta: "Support our work" },
  { icon: HandHeart, title: "Sponsor", text: "Back a specific need, program or project.", to: "/donate" as const, cta: "Fund a need" },
  { icon: Building2, title: "Partner", text: "CSR and institutional partnerships.", to: "/csr" as const, cta: "Partner with us" },
  { icon: Users, title: "Volunteer", text: "Give time, expertise and skills.", to: "/volunteer" as const, cta: "Become a volunteer" },
  { icon: Gift, title: "Give in kind", text: "Equipment, materials or professional services.", to: "/give-in-kind" as const, cta: "Enquire about in-kind giving" },
];

function GetInvolved() {
  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "Get Involved" }]}
        eyebrow="Get involved"
        title="There are many ways to make a difference."
        lead="Money, materials, expertise or time — each of these keeps something running here."
      />

      <Section>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {paths.map((p) => (
            <div key={p.title} className="flex flex-col rounded-lg border border-border bg-card p-7 shadow-soft">
              <p.icon aria-hidden="true" className="size-7 text-gold" />
              <h2 className="mt-5 font-display text-xl text-foreground">{p.title}</h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{p.text}</p>
              <Button asChild variant="outline" className="mt-6 w-full">
                <Link to={p.to}>{p.cta}</Link>
              </Button>
            </div>
          ))}
        </div>
      </Section>

      <Section tone="sand">
        <SectionHeading
          eyebrow="Fund a need"
          title="What would you like to support?"
          lead="Choose an area, or let the organisation direct your contribution to where it is most needed."
        />
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {needs.map((n) => (
            <article key={n.slug} className="flex flex-col overflow-hidden rounded-lg border border-border bg-card shadow-soft">
              <div className="aspect-[16/9] overflow-hidden bg-muted">
                <img src={n.image} alt={n.imageAlt} loading="lazy" width={1200} height={675} className="size-full object-cover" />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <h3 className="font-display text-lg text-foreground">{n.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{n.description}</p>
                <p className="mt-3 text-xs text-muted-foreground">
                  {n.cost ? `Indicative cost: ₹${n.cost.toLocaleString("en-IN")}` : "Cost not published yet."}
                </p>
                <Button asChild variant="outline" className="mt-5 w-full">
                  <Link to="/donate" search={{ purpose: n.slug }}>
                    Support this
                  </Link>
                </Button>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-10 max-w-3xl">
          <InfoNote>
            Unless you choose a specific purpose, your contribution may be used where it is most needed. The organisation
            has not published per-item costs, so we do not claim what any amount pays for.
          </InfoNote>
        </div>
      </Section>
    </>
  );
}
