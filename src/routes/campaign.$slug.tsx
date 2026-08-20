import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Breadcrumbs, InfoNote, Section, SectionHeading } from "@/components/site/primitives";
import { campaigns } from "@/content/site";

export const Route = createFileRoute("/campaign/$slug")({
  loader: ({ params }) => {
    const campaign = campaigns.find((c) => c.slug === params.slug);
    if (!campaign) throw notFound();
    return { campaign };
  },
  head: ({ loaderData }) => {
    const c = loaderData?.campaign;
    const title = c ? `${c.title} | Campaign` : "Campaign";
    const description = c?.summary ?? "A fundraising campaign at Dr. Annie Besant Special (MR) School.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: CampaignDetail,
});

function CampaignDetail() {
  const { campaign } = Route.useLoaderData();
  const pct =
    campaign.goal && campaign.raised != null ? Math.min(100, Math.round((campaign.raised / campaign.goal) * 100)) : null;

  return (
    <>
      <div className="border-b border-border bg-sand">
        <div className="container-page py-10 md:py-14">
          <Breadcrumbs items={[{ label: "Campaigns", to: "/campaigns" }, { label: campaign.title }]} />
          <div className="mt-8 grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-start">
            <div>
              <Badge variant={campaign.status === "active" ? "default" : "secondary"} className="capitalize">
                {campaign.status}
              </Badge>
              <h1 className="mt-4 text-balance font-display text-4xl leading-[1.1] text-foreground md:text-5xl">
                {campaign.title}
              </h1>
              <p className="mt-5 prose-body text-pretty">{campaign.summary}</p>
            </div>

            <div className="rounded-lg border border-border bg-card p-6 shadow-soft">
              {pct != null ? (
                <>
                  <Progress value={pct} aria-label={`${pct}% of the goal raised`} />
                  <p className="mt-3 text-sm text-muted-foreground">
                    <span className="font-display text-2xl font-semibold text-foreground">
                      ₹{campaign.raised?.toLocaleString("en-IN")}
                    </span>{" "}
                    raised of ₹{campaign.goal?.toLocaleString("en-IN")}
                  </p>
                </>
              ) : (
                <p className="text-sm leading-relaxed text-muted-foreground">
                  No funding target has been published for this campaign yet. Contributions still go directly to this
                  part of the work.
                </p>
              )}
              {campaign.supporters != null ? (
                <p className="mt-2 text-sm text-muted-foreground">{campaign.supporters} supporters so far</p>
              ) : null}
              <Button asChild size="lg" className="mt-6 w-full">
                <Link to="/donate">Support this campaign</Link>
              </Button>
              <Button asChild variant="outline" className="mt-3 w-full">
                <Link to="/contact">Talk to the office first</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <Section>
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr] lg:items-start">
          <div className="space-y-10">
            <img
              src={campaign.image}
              alt={campaign.imageAlt}
              width={1200}
              height={675}
              className="aspect-[16/9] w-full rounded-lg object-cover"
            />

            <div>
              <h2 className="font-display text-2xl text-foreground">The problem</h2>
              <p className="mt-3 prose-body">{campaign.problem}</p>
            </div>
            <div>
              <h2 className="font-display text-2xl text-foreground">Why it matters</h2>
              <p className="mt-3 prose-body">{campaign.why}</p>
            </div>
            <div>
              <h2 className="font-display text-2xl text-foreground">What we are doing</h2>
              <p className="mt-3 prose-body">{campaign.doing}</p>
            </div>
            <div>
              <h2 className="font-display text-2xl text-foreground">The impact of your support</h2>
              <p className="mt-3 prose-body">{campaign.impact}</p>
            </div>

            {campaign.updates.length > 0 ? (
              <div>
                <h2 className="font-display text-2xl text-foreground">Updates</h2>
                <ol className="mt-5 space-y-5 border-l border-border pl-6">
                  {campaign.updates.map((u) => (
                    <li key={u.title}>
                      {u.date ? (
                        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                          {new Date(u.date).getFullYear()}
                        </p>
                      ) : null}
                      <p className="mt-1 font-semibold text-foreground">{u.title}</p>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{u.text}</p>
                    </li>
                  ))}
                </ol>
              </div>
            ) : null}

            {campaign.faqs.length > 0 ? (
              <div>
                <h2 className="font-display text-2xl text-foreground">Questions</h2>
                <Accordion type="single" collapsible className="mt-4">
                  {campaign.faqs.map((f) => (
                    <AccordionItem key={f.q} value={f.q}>
                      <AccordionTrigger className="text-left">{f.q}</AccordionTrigger>
                      <AccordionContent>{f.a}</AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            ) : null}
          </div>

          <aside className="space-y-6 lg:sticky lg:top-28">
            <div className="rounded-lg border border-border bg-card p-6 shadow-soft">
              <h2 className="font-display text-lg text-foreground">Other campaigns</h2>
              <ul className="mt-4 space-y-3 text-sm">
                {campaigns
                  .filter((c) => c.slug !== campaign.slug)
                  .map((c) => (
                    <li key={c.slug}>
                      <Link
                        to="/campaign/$slug"
                        params={{ slug: c.slug }}
                        className="font-semibold text-primary hover:underline"
                      >
                        {c.title}
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
            <InfoNote>
              Donations are made by bank transfer to the organisation's published account. Ask the office for a receipt
              and 80G certificate for your records.
            </InfoNote>
          </aside>
        </div>
      </Section>
    </>
  );
}
