import { createFileRoute, Link } from "@tanstack/react-router";
import { Download, FileQuestion } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { AdmissionChecklist } from "@/components/site/AdmissionChecklist";
import { InfoNote, PageHero, Section, SectionHeading } from "@/components/site/primitives";
import { faqs, resources } from "@/content/site";
import { useSiteContent } from "@/hooks/useSiteContent";
import { useLanguage } from "@/lib/i18n";

const title = "Resources | Documents, checklists and answers for families";
const description =
  "Enrolment checklists, policies, registrations and frequently asked questions for families, donors and partners of Dr. Annie Besant Special School.";

export const Route = createFileRoute("/resources")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/resources" }],
  }),
  component: Resources,
});

const categories = Array.from(new Set(resources.map((r) => r.category)));

function Resources() {
  const { primaryPhone, primaryPhoneHref } = useSiteContent();
  const { t } = useLanguage();
  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "Resources" }]}
        eyebrow="Resources"
        title="Documents, checklists and straight answers."
        lead="Everything a family, donor or partner might need in one place — and an honest note wherever a document has not been published yet."
      >
        <Button asChild size="lg">
          <Link to="/contact">Ask the office</Link>
        </Button>
      </PageHero>

      <Section>
        {categories.map((cat) => (
          <div key={cat} className="mb-14 last:mb-0">
            <SectionHeading eyebrow="Documents & guides" title={cat} as="h2" />
            <ul className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {resources
                .filter((r) => r.category === cat)
                .map((r) => (
                  <li key={r.title} className="flex flex-col rounded-lg border border-border bg-card p-6 shadow-soft">
                    {r.url ? (
                      <Download aria-hidden="true" className="size-5 text-primary" />
                    ) : (
                      <FileQuestion aria-hidden="true" className="size-5 text-muted-foreground" />
                    )}
                    <h3 className="mt-4 font-display text-lg text-foreground">{r.title}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{r.description}</p>
                    {r.url ? (
                      <a href={r.url} className="mt-4 text-sm font-semibold text-primary hover:underline">
                        Open resource
                        <span className="sr-only">: {r.title}</span>
                      </a>
                    ) : (
                      <p className="mt-4 text-xs text-muted-foreground">
                        Not published online yet — request a copy from the office.
                      </p>
                    )}
                  </li>
                ))}
            </ul>
          </div>
        ))}

        <div className="max-w-3xl">
          <InfoNote>
            Additional documents are added here as soon as the office publishes them. Contact the school office if you
            need a certified copy right away.
          </InfoNote>
        </div>
      </Section>

      <Section id="admission-checklist" tone="sand">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:items-start">
          <SectionHeading
            eyebrow={t.checklist.eyebrow}
            title={t.checklist.title}
            lead={t.checklist.lead}
          />
          <AdmissionChecklist />
        </div>
      </Section>

      <Section>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:items-start">
          <SectionHeading eyebrow="FAQ" title="Frequently asked questions" />
          <Accordion type="single" collapsible>
            {faqs.map((f) => (
              <AccordionItem key={f.q} value={f.q}>
                <AccordionTrigger className="text-left font-display text-base">{f.q}</AccordionTrigger>
                <AccordionContent className="prose-body text-sm">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
        <p className="mt-10 text-sm text-muted-foreground">
          Still unsure? Call{" "}
          <a href={primaryPhoneHref} className="font-semibold text-primary hover:underline">
            {primaryPhone}
          </a>{" "}
          or{" "}
          <Link to="/contact" className="font-semibold text-primary hover:underline">
            send a message
          </Link>
          .
        </p>
      </Section>
    </>
  );
}
