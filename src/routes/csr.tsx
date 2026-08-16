import { createFileRoute, Link } from "@tanstack/react-router";
import { BarChart3, FileCheck2, Handshake, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EnquiryForm } from "@/components/site/EnquiryForm";
import { InfoNote, PageHero, Section, SectionHeading } from "@/components/site/primitives";
import { csrProjects, org } from "@/content/site";

const title = "CSR & Partnerships | Fund disability inclusion in Narmadapuram";
const description =
  "Partner with Dr. Annie Besant Special (ID) School on vocational training, transport, residential care and educator development — with clear objectives, impact and reporting.";

export const Route = createFileRoute("/csr")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/csr" }],
  }),
  component: Csr,
});

const whyPartner = [
  {
    icon: Handshake,
    title: "An established, registered partner",
    text: `Working since 2002 and registered in 2003 with the ${org.registeredWith}.`,
  },
  {
    icon: ShieldCheck,
    title: "80G eligible",
    text: "The organisation states donations are eligible for a 50% tax rebate under Section 80G.",
  },
  {
    icon: BarChart3,
    title: "Measurable, physical outcomes",
    text: "Places filled, learners transported, products made and sold — outcomes you can see on site.",
  },
  {
    icon: FileCheck2,
    title: "Reporting you can file",
    text: "Utilisation reporting and documentation agreed with each partner before work begins.",
  },
];

function Csr() {
  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "CSR & Partnerships" }]}
        eyebrow="For companies & institutions"
        title="A CSR partner where the outcome is visible on the ground."
        lead="Disability inclusion in a district where this is the only residential institution of its kind. Choose a project, agree the reporting, and visit the campus whenever you want to."
      >
        <Button asChild size="lg">
          <a href="#partner-enquiry">Start a partnership conversation</a>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link to="/transparency">See governance & credentials</Link>
        </Button>
      </PageHero>

      <Section tone="sand">
        <SectionHeading eyebrow="Why partner" title="What you get as a partner" />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {whyPartner.map((w) => (
            <div key={w.title} className="rounded-lg border border-border bg-card p-6 shadow-soft">
              <w.icon aria-hidden="true" className="size-6 text-primary" />
              <h3 className="mt-4 font-display text-lg text-foreground">{w.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{w.text}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHeading
          eyebrow="Project catalogue"
          title="Projects available for partnership"
          lead="Each outline states the objective, what it covers, the intended impact and how it will be reported. Budgets are confirmed with the organisation before any commitment."
        />
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {csrProjects.map((p) => (
            <article key={p.slug} className="flex flex-col rounded-lg border border-border bg-card p-6 shadow-soft">
              <h3 className="font-display text-xl text-foreground">{p.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{p.description}</p>
              <dl className="mt-5 space-y-3 border-t border-border pt-5 text-sm">
                <div>
                  <dt className="font-semibold text-foreground">Objective</dt>
                  <dd className="mt-1 text-muted-foreground">{p.objective}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-foreground">Impact</dt>
                  <dd className="mt-1 text-muted-foreground">{p.impact}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-foreground">Reporting</dt>
                  <dd className="mt-1 text-muted-foreground">{p.reporting}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-foreground">Budget</dt>
                  <dd className="mt-1 text-muted-foreground">
                    {p.budget != null
                      ? `₹${p.budget.toLocaleString("en-IN")}`
                      : "Not published — confirmed with the organisation."}
                  </dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      </Section>

      <Section tone="sand" id="partner-enquiry">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-start">
          <div>
            <SectionHeading
              eyebrow="Partner enquiry"
              title="Tell us what you are looking to fund."
              lead="The director will respond with a scoped outline, the documents you need for your CSR file, and an invitation to visit."
            />
            <div className="mt-8 space-y-3 text-sm text-muted-foreground">
              <p>
                Prefer to write directly?{" "}
                <a href={`mailto:${org.emails[0]}`} className="font-semibold text-primary hover:underline">
                  {org.emails[0]}
                </a>
              </p>
              <p>
                Or call{" "}
                <a href={`tel:${org.phones[0]?.replace(/\s/g, "")}`} className="font-semibold text-primary hover:underline">
                  {org.phones[0]}
                </a>
              </p>
            </div>
            <div className="mt-8">
              <InfoNote>
                Registration numbers and certificates are issued by the office on request. This website publishes only
                what the organisation has already made public.
              </InfoNote>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-6 shadow-soft md:p-8">
            <EnquiryForm
              event="csr_enquiry_submit"
              submitLabel="Send partnership enquiry"
              successTitle="Thank you — your enquiry has been noted."
              successBody={`Please also email ${org.emails[0]} or call ${org.phones[0]} so the director can respond to you directly.`}
              fields={[
                { name: "organisation", label: "Organisation", required: true, maxLength: 120 },
                { name: "name", label: "Contact person", required: true, maxLength: 100 },
                { name: "email", label: "Work email", type: "email", required: true },
                { name: "phone", label: "Phone", type: "tel", required: true },
                {
                  name: "project",
                  label: "Project of interest",
                  type: "select",
                  options: [...csrProjects.map((p) => p.title), "Not sure yet"],
                },
                { name: "budget", label: "Indicative budget", maxLength: 60 },
                {
                  name: "message",
                  label: "What would you like to achieve?",
                  type: "textarea",
                  required: true,
                  maxLength: 1000,
                },
              ]}
            />
          </div>
        </div>
      </Section>
    </>
  );
}
