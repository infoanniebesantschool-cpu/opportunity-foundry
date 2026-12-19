import { createFileRoute, Link } from "@tanstack/react-router";
import { FileText, Landmark, ScrollText, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InfoNote, PageHero, Section, SectionHeading, StatCard } from "@/components/site/primitives";
import { compliance, org, resources, staffRoles } from "@/content/site";
import { useSiteContent } from "@/hooks/useSiteContent";

const title = "Transparency & Governance | Dr. Annie Besant Special School";
const description =
  "Registration, 80G status, banking details, staffing and published documents for Dr. Anni Besant Special Samiti, Narmadapuram — stated plainly, with nothing invented.";

export const Route = createFileRoute("/transparency")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/transparency" }],
  }),
  component: Transparency,
});

function Transparency() {
  const { content } = useSiteContent();
  const { donate_details, contact_info, stats } = content;
  const societyReg = contact_info.societyRegistration || compliance.societyRegistrationNumber;

  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "Transparency" }]}
        eyebrow="Transparency & governance"
        title="What we can prove, and what we have not published yet."
        lead="This page lists only the credentials and figures the organisation has actually made public. Where something has not been published, we say so instead of filling the gap."
      >
        <Button asChild size="lg">
          <Link to="/contact">Request documents</Link>
        </Button>
      </PageHero>

      <Section>
        <SectionHeading eyebrow="At a glance" title="The organisation in numbers" />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {stats.items.map((f, idx) => (
            <StatCard key={`${f.label}-${idx}`} value={f.value} label={f.label} />
          ))}
        </div>
      </Section>

      <Section tone="sand" id="compliance">
        <SectionHeading eyebrow="Statutory compliance" title="CSR compliance dashboard" />
        <div className="mt-10 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <dl className="grid gap-4 sm:grid-cols-2">
            {[
              ["Legal entity", contact_info.legalName || compliance.legalEntity],
              ["Society registration no.", societyReg],
              ["MCA CSR-1 registration no.", compliance.csr1Number],
              ["NITI Aayog Darpan ID", compliance.darpanId],
              ["Income Tax 12A", compliance.incomeTax12A],
              ["Income Tax 80G", compliance.incomeTax80G],
            ].map(([k, v]) => (
              <div key={k} className="rounded-lg border border-border bg-card p-5 shadow-soft">
                <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">{k}</dt>
                <dd className={v ? "mt-2 font-medium text-foreground" : "mt-2 text-sm italic text-muted-foreground"}>
                  {v ?? "Available on request from the office"}
                </dd>
              </div>
            ))}
          </dl>
          <div className="rounded-lg border border-border bg-card p-6 shadow-soft">
            <h3 className="font-display text-lg text-foreground">Download documents</h3>
            <ul className="mt-4 space-y-3">
              {compliance.documents.map((d) => (
                <li key={d.label} className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3 last:border-0">
                  <span className="text-sm text-foreground">{d.label}</span>
                  {d.url ? (
                    <a href={d.url} className="text-sm font-semibold text-primary hover:underline">Download</a>
                  ) : (
                    <span className="text-xs text-muted-foreground">Coming soon</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section>
        <div className="grid gap-12 lg:grid-cols-2 lg:items-start">
          <div>
            <SectionHeading eyebrow="Legal standing" title="Registration & credentials" />
            <dl className="mt-8 space-y-6">
              <div className="rounded-lg border border-border bg-card p-6 shadow-soft">
                <dt className="flex items-center gap-2 font-display text-lg text-foreground">
                  <ScrollText aria-hidden="true" className="size-5 text-primary" />
                  Legal name
                </dt>
                <dd className="mt-2 text-sm leading-relaxed text-muted-foreground">{contact_info.legalName}</dd>
              </div>
              {org.credentials.map((c) => (
                <div key={c.label} className="rounded-lg border border-border bg-card p-6 shadow-soft">
                  <dt className="flex items-center gap-2 font-display text-lg text-foreground">
                    <FileText aria-hidden="true" className="size-5 text-primary" />
                    {c.label}
                  </dt>
                  <dd className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {c.detail}
                    {c.registrationNumber ? (
                      <span className="mt-2 block font-medium text-foreground">
                        Registration number: {c.registrationNumber}
                      </span>
                    ) : (
                      <span className="mt-2 block text-xs">
                        The registration number has not been published online. Request a copy of the certificate from
                        the office.
                      </span>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div>
            <SectionHeading eyebrow="Money" title="Where funds go and how to send them" />
            <div className="mt-8 rounded-lg border border-border bg-card p-6 shadow-soft">
              <h3 className="flex items-center gap-2 font-display text-lg text-foreground">
                <Landmark aria-hidden="true" className="size-5 text-primary" />
                Official bank account
              </h3>
              <dl className="mt-4 space-y-3 text-sm">
                {[
                  ["Account name", donate_details.accountName],
                  ["Bank", donate_details.bankName],
                  ["Account number", donate_details.accountNumber],
                  ["IFSC", donate_details.ifsc],
                  ["Branch", donate_details.branch],
                ].map(([k, v]) => (
                  <div key={k} className="flex flex-col gap-0.5 border-b border-border pb-3 last:border-0 last:pb-0">
                    <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">{k}</dt>
                    <dd className="font-medium text-foreground">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
              The special school and the residential facility are partially funded by the state government. The balance
              of running costs is met through donations, product sales and partnerships.
            </p>
            <div className="mt-6">
              <InfoNote>
                Audited financial statements and annual reports have not been published online yet. Please contact the
                office if you need a copy for due diligence.
              </InfoNote>
            </div>
          </div>
        </div>
      </Section>

      <Section tone="sand">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-start">
          <div>
            <SectionHeading eyebrow="People" title="Who works here" />
            <p className="mt-5 prose-body">
              The organisation employs a regular staff team across teaching, therapy, care, administration and
              transport.
            </p>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {staffRoles.map((r) => (
                <li key={r} className="flex items-start gap-3 rounded-md border border-border bg-card px-4 py-3">
                  <Users aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span className="text-sm text-foreground">{r}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <SectionHeading eyebrow="Documents" title="Published documents" />
            <ul className="mt-8 space-y-4">
              {resources.map((r) => (
                <li key={r.title} className="rounded-lg border border-border bg-card p-5 shadow-soft">
                  <p className="font-semibold text-foreground">{r.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{r.description}</p>
                  {r.url ? (
                    <a href={r.url} className="mt-3 inline-block text-sm font-semibold text-primary hover:underline">
                      Open
                    </a>
                  ) : (
                    <p className="mt-3 text-xs text-muted-foreground">
                      Not yet published online — request a copy from the office.
                    </p>
                  )}
                </li>
              ))}
            </ul>
            <Button asChild variant="outline" className="mt-8">
              <Link to="/resources">Go to resources</Link>
            </Button>
          </div>
        </div>
      </Section>
    </>
  );
}
