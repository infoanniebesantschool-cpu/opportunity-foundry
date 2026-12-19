import { createFileRoute, Link } from "@tanstack/react-router";
import { BadgeCheck, FileCheck2, Handshake, Mail, MessageCircle, Phone, ShieldCheck, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EnquiryForm } from "@/components/site/EnquiryForm";
import { InfoNote, PageHero, Section, SectionHeading } from "@/components/site/primitives";
import { compliance, csrGrantPackages, csrWhatsappMessage, org } from "@/content/site";
import { useSiteContent } from "@/hooks/useSiteContent";

const title = "CSR Implementing Partner | Schedule VII | Dr. Annie Besant Special School";
const description =
  "A registered grassroots Implementing Partner for corporate CSR under the Companies Act, 2013 (Schedule VII) — ready-to-fund disability inclusion projects in Narmadapuram with full compliance reporting.";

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

const onRequest = "Available on request from the office";

const whyPartner = [
  {
    icon: Handshake,
    title: "Grassroots Implementing Partner",
    text: `Working since 2002 and registered with the ${org.registeredWith}.`,
  },
  {
    icon: ShieldCheck,
    title: "12A & 80G active",
    text: "Income Tax exemption status is valid and active, supporting your CSR file and tax documentation.",
  },
  {
    icon: Target,
    title: "Schedule VII aligned",
    text: "Every project maps to Schedule VII items for special education, livelihoods and healthcare.",
  },
  {
    icon: FileCheck2,
    title: "Audit-ready reporting",
    text: "Utilisation certificates, photo documentation and impact reports agreed before work begins.",
  },
];

function Csr() {
  const { content, primaryPhone, primaryPhoneHref, whatsappUrl } = useSiteContent();
  const c = content.contact_info;
  const email = content.donate_details.corporateEmail || c.emails[0] || org.corporateEmail || org.emails[0];
  const societyReg = c.societyRegistration || compliance.societyRegistrationNumber;
  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "CSR & Partnerships" }]}
        eyebrow="CSR Implementing Partner · Companies Act, 2013"
        title="Fund disability inclusion with a certified grassroots Implementing Partner."
        lead={`${c.shortName} (${org.descriptor}) is eligible to receive corporate CSR funds under Schedule VII — with transparent compliance, measurable outcomes and a campus you can visit.`}
      >
        <Button asChild size="lg">
          <a href="#csr-application">Apply for a CSR partnership</a>
        </Button>
        <Button asChild variant="outline" size="lg">
          <a href="#compliance">View compliance details</a>
        </Button>
      </PageHero>

      <Section tone="sand">
        <SectionHeading eyebrow="Why partner" title="Built for CSR committees and auditors" />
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
          eyebrow="Ready-to-fund projects"
          title="Grant modules for your CSR committee"
          lead="Each module is scoped, Schedule VII mapped and reportable. Budgets are confirmed with the director before commitment."
        />
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {csrGrantPackages.map((p) => (
            <article key={p.slug} className="flex flex-col rounded-lg border border-border bg-card p-6 shadow-soft">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">{p.scheduleVii}</p>
              <h3 className="mt-3 font-display text-xl text-foreground">{p.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{p.summary}</p>
              <ul className="mt-5 flex-1 space-y-2 border-t border-border pt-5 text-sm">
                {p.covers.map((c) => (
                  <li key={c} className="flex gap-2 text-foreground">
                    <BadgeCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-leaf" />
                    {c}
                  </li>
                ))}
              </ul>
              <Button asChild variant="outline" className="mt-6">
                <a href="#csr-application">Fund this module</a>
              </Button>
            </article>
          ))}
        </div>
      </Section>

      <Section tone="sand" id="compliance">
        <SectionHeading
          eyebrow="Statutory compliance"
          title="Due-diligence dashboard"
          lead="Numbers not yet published online are marked clearly — the office shares certified copies on request."
        />
        <div className="mt-10 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <dl className="grid gap-4 sm:grid-cols-2">
            {[
              ["Legal entity", c.legalName || compliance.legalEntity],
              ["Society registration no.", societyReg],
              ["MCA CSR-1 registration no.", compliance.csr1Number],
              ["NITI Aayog Darpan ID", compliance.darpanId],
              ["Income Tax 12A", compliance.incomeTax12A],
              ["Income Tax 80G", compliance.incomeTax80G],
            ].map(([k, v]) => (
              <div key={k} className="rounded-lg border border-border bg-card p-5 shadow-soft">
                <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">{k}</dt>
                <dd className={v ? "mt-2 font-medium text-foreground" : "mt-2 text-sm italic text-muted-foreground"}>
                  {v ?? onRequest}
                </dd>
              </div>
            ))}
          </dl>
          <div className="rounded-lg border border-border bg-card p-6 shadow-soft">
            <h3 className="font-display text-lg text-foreground">Documents</h3>
            <ul className="mt-4 space-y-3">
              {compliance.documents.map((d) => (
                <li key={d.label} className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3 last:border-0">
                  <span className="text-sm text-foreground">{d.label}</span>
                  {d.url ? (
                    <a href={d.url} className="text-sm font-semibold text-primary hover:underline">
                      Download
                    </a>
                  ) : (
                    <span className="text-xs text-muted-foreground">Coming soon</span>
                  )}
                </li>
              ))}
            </ul>
            <Button asChild variant="outline" className="mt-5 w-full">
              <Link to="/transparency">Full transparency page</Link>
            </Button>
          </div>
        </div>
      </Section>

      <Section id="csr-application">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-start">
          <div>
            <SectionHeading
              eyebrow="CSR application"
              title="Tell us what your committee wants to fund."
              lead="The director responds with a scoped proposal, the compliance pack for your CSR file, and an invitation to visit."
            />
            <div className="mt-8 space-y-4 rounded-lg border border-border bg-card p-6 text-sm shadow-soft">
              <p className="font-display text-lg text-foreground">Direct CSR desk</p>
              <a href={`mailto:${email}`} className="flex items-center gap-2 font-semibold text-primary hover:underline">
                <Mail aria-hidden="true" className="size-4" /> {email}
              </a>
              <a href={primaryPhoneHref} className="flex items-center gap-2 font-semibold text-primary hover:underline">
                <Phone aria-hidden="true" className="size-4" /> {primaryPhone}
              </a>
              <a
                href={whatsappUrl(csrWhatsappMessage)}
                target="_blank"
                rel="noreferrer noopener"
                className="flex items-center gap-2 font-semibold text-leaf hover:underline"
              >
                <MessageCircle aria-hidden="true" className="size-4" /> WhatsApp the CSR desk
              </a>
            </div>
            <div className="mt-6">
              <InfoNote>For contributions above ₹50,000, the office prepares institutional documentation and an MoU.</InfoNote>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-6 shadow-soft md:p-8">
            <EnquiryForm
              enquiryType="csr"
              event="csr_enquiry"
              submitLabel="Submit CSR application"
              successTitle="Thank you — your CSR application has been received."
              successBody={`Our office has logged your submission. For urgent proposals, you can also email ${email} or call ${primaryPhone}.`}
              fields={[
                { name: "organisation", label: "Company / Foundation", required: true, maxLength: 120 },
                { name: "name", label: "Contact person", required: true, maxLength: 100 },
                { name: "designation", label: "Designation", maxLength: 100 },
                { name: "email", label: "Work email", type: "email", required: true },
                { name: "phone", label: "Phone", type: "tel", required: true },
                {
                  name: "project",
                  label: "Grant module of interest",
                  type: "select",
                  options: [...csrGrantPackages.map((p) => p.title), "Custom / not sure yet"],
                },
                { name: "budget", label: "Indicative CSR budget", maxLength: 60 },
                { name: "fy", label: "Financial year", placeholder: "e.g. FY 2026–27", maxLength: 30 },
                { name: "message", label: "Objectives & reporting needs", type: "textarea", required: true, maxLength: 1000 },
              ]}
            />
          </div>
        </div>
      </Section>
    </>
  );
}
