import { createFileRoute, Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EnquiryForm } from "@/components/site/EnquiryForm";
import { InfoNote, PageHero, Section, SectionHeading } from "@/components/site/primitives";
import { inKindItems } from "@/content/site";
import { useSiteContent } from "@/hooks/useSiteContent";

const title = "Give in Kind | Materials, equipment and expertise";
const description =
  "Donate materials, equipment, waste cloth, assistive devices or professional services to Dr. Annie Besant Special School, Narmadapuram.";

export const Route = createFileRoute("/give-in-kind")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/give-in-kind" }],
  }),
  component: GiveInKind,
});

function GiveInKind() {
  const { content, primaryPhone, primaryPhoneHref, whatsappUrl } = useSiteContent();
  const c = content.contact_info;
  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "Give in kind" }]}
        eyebrow="In-kind giving"
        title="Some of the most useful gifts are not money."
        lead="Old saris become bedsheets on the handloom. A working computer becomes a skills class. Tell us what you have and the team will say honestly whether it can be used."
      >
        <Button asChild size="lg">
          <a href="#in-kind-form">Offer an in-kind gift</a>
        </Button>
        <Button asChild variant="outline" size="lg">
          <a
            href={whatsappUrl("Hello, I would like to donate materials or equipment to Dr. Annie Besant Special School.")}
            target="_blank"
            rel="noreferrer noopener"
          >
            Ask on WhatsApp
          </a>
        </Button>
      </PageHero>

      <Section>
        <SectionHeading
          eyebrow="What helps"
          title="Items the organisation can put to use"
          lead="Waste cloth in particular feeds the handloom project directly — old saris, kurtis, bedsheets and similar material."
        />
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {inKindItems.map((item) => (
            <li key={item} className="flex items-start gap-3 rounded-lg border border-border bg-card p-5 shadow-soft">
              <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-leaf" />
              <span className="text-sm leading-relaxed text-foreground">{item}</span>
            </li>
          ))}
        </ul>
        <div className="mt-10 max-w-3xl">
          <InfoNote>
            Please check with the office before sending anything. Storage is limited, and items that cannot be used
            become a cost rather than a help.
          </InfoNote>
        </div>
      </Section>

      <Section tone="sand" id="in-kind-form">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-start">
          <div>
            <SectionHeading eyebrow="Offer a gift" title="Tell us what you would like to give." />
            <address className="mt-8 space-y-2 text-sm not-italic leading-relaxed text-muted-foreground">
              <p className="font-semibold text-foreground">Delivery address</p>
              <p>
                {c.addressLine1}
                <br />
                {c.addressLine2}
                <br />
                {c.region} – {c.postalCode}, {c.country}
              </p>
              <p>
                <a
                  href={primaryPhoneHref}
                  className="font-semibold text-primary hover:underline"
                >
                  {primaryPhone}
                </a>
              </p>
            </address>
            <p className="mt-6 text-sm text-muted-foreground">
              Would rather give funds?{" "}
              <Link to="/donate" className="font-semibold text-primary hover:underline">
                See the donate page
              </Link>
              .
            </p>
          </div>

          <div className="rounded-lg border border-border bg-card p-6 shadow-soft md:p-8">
            <EnquiryForm
              enquiryType="in_kind"
              event="in_kind_enquiry"
              submitLabel="Send in-kind offer"
              successTitle="Thank you — your offer has been received."
              successBody={`Our office has logged your message. For quick coordination, you can also call ${primaryPhone} to confirm delivery or collection.`}
              fields={[
                { name: "name", label: "Your name", required: true, maxLength: 100 },
                { name: "email", label: "Email", type: "email" },
                { name: "phone", label: "Phone", type: "tel", required: true },
                { name: "category", label: "Type of gift", type: "select", required: true, options: inKindItems },
                { name: "quantity", label: "Quantity / condition", maxLength: 120 },
                {
                  name: "message",
                  label: "Describe what you would like to give",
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
