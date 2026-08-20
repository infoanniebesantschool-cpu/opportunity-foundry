import { createFileRoute, Link } from "@tanstack/react-router";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EnquiryForm } from "@/components/site/EnquiryForm";
import { InfoNote, PageHero, Section, SectionHeading } from "@/components/site/primitives";
import { mapsEmbed, mapsLink, org, whatsappLink } from "@/content/site";
import { track } from "@/lib/analytics";

const title = "Contact | Visit, call or write to Dr. Annie Besant Special (MR) School";
const description =
  "Reach Dr. Annie Besant Special (MR) School in Narmadapuram, Madhya Pradesh — phone, WhatsApp, email, campus address and an enquiry form for families, donors and partners.";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/contact" }],
  }),
  component: Contact,
});

function Contact() {
  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "Contact" }]}
        eyebrow="Contact"
        title="Talk to the people who run the school."
        lead="Families, donors, partners and volunteers all reach the same office. Call, message on WhatsApp, write, or simply come and see the campus."
      >
        <Button asChild size="lg">
          <a
            href={whatsappLink()}
            target="_blank"
            rel="noreferrer noopener"
            onClick={() => track("whatsapp_click", { source: "contact_hero" })}
          >
            <MessageCircle aria-hidden="true" />
            Message on WhatsApp
          </a>
        </Button>
        <Button asChild variant="outline" size="lg">
          <a
            href={`tel:${org.phones[0]?.replace(/\s/g, "")}`}
            onClick={() => track("phone_click", { source: "contact_hero" })}
          >
            <Phone aria-hidden="true" />
            {org.phones[0]}
          </a>
        </Button>
      </PageHero>

      <Section>
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="rounded-lg border border-border bg-card p-6 shadow-soft">
            <Phone aria-hidden="true" className="size-5 text-primary" />
            <h2 className="mt-4 font-display text-lg text-foreground">Phone</h2>
            <ul className="mt-3 space-y-1.5 text-sm">
              {org.phones.map((p) => (
                <li key={p}>
                  <a
                    href={`tel:${p.replace(/\s/g, "")}`}
                    className="font-medium text-primary hover:underline"
                    onClick={() => track("phone_click", { source: "contact_page" })}
                  >
                    {p}
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              For Niramaya insurance assistance: {org.niramayaPhone}
            </p>
          </div>

          <div className="rounded-lg border border-border bg-card p-6 shadow-soft">
            <Mail aria-hidden="true" className="size-5 text-primary" />
            <h2 className="mt-4 font-display text-lg text-foreground">Email</h2>
            <ul className="mt-3 space-y-1.5 text-sm">
              {org.emails.map((e) => (
                <li key={e}>
                  <a href={`mailto:${e}`} className="break-all font-medium text-primary hover:underline">
                    {e}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-lg border border-border bg-card p-6 shadow-soft">
            <MapPin aria-hidden="true" className="size-5 text-primary" />
            <h2 className="mt-4 font-display text-lg text-foreground">Campus</h2>
            <address className="mt-3 text-sm not-italic leading-relaxed text-muted-foreground">
              {org.address.line1}
              <br />
              {org.address.line2}
              <br />
              {org.address.region} – {org.address.postalCode}, {org.address.country}
            </address>
            <a
              href={mapsLink}
              target="_blank"
              rel="noreferrer noopener"
              className="mt-3 inline-block text-sm font-semibold text-primary hover:underline"
            >
              Open in Google Maps
            </a>
            {org.hours ? (
              <p className="mt-3 text-sm text-muted-foreground">{org.hours}</p>
            ) : (
              <p className="mt-3 text-xs text-muted-foreground">
                Office hours have not been published — please call before visiting.
              </p>
            )}
          </div>
        </div>
      </Section>

      <Section tone="sand">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-start">
          <div>
            <SectionHeading
              eyebrow="Send a message"
              title="Tell us what you need and we will point you to the right person."
              lead="Enrolment, donations, partnerships, volunteering or a campus visit — one form reaches the office."
            />
            <div className="mt-8 space-y-4">
              <InfoNote>
                For enrolment, keep the document checklist ready:{" "}
                <Link to="/news/$slug" params={{ slug: "enrolments-2026-27" }} className="font-semibold text-primary hover:underline">
                  see what is required
                </Link>
                .
              </InfoNote>
              <div className="overflow-hidden rounded-lg border border-border">
                <iframe
                  title="Map showing the location of Dr. Annie Besant Special (MR) School in Narmadapuram"
                  src={mapsEmbed}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-72 w-full border-0"
                />
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-6 shadow-soft md:p-8">
            <EnquiryForm
              event="contact_submit"
              submitLabel="Send message"
              successTitle="Thank you — your message has been noted."
              successBody={`For anything urgent, please call ${org.phones[0]} or message the office on WhatsApp.`}
              fields={[
                { name: "name", label: "Your name", required: true, maxLength: 100 },
                { name: "email", label: "Email", type: "email" },
                { name: "phone", label: "Phone", type: "tel", required: true },
                {
                  name: "topic",
                  label: "What is this about?",
                  type: "select",
                  required: true,
                  options: [
                    "Enrolment / admission",
                    "Donation or 80G receipt",
                    "CSR or partnership",
                    "Volunteering",
                    "In-kind giving",
                    "Visit the campus",
                    "Something else",
                  ],
                },
                { name: "message", label: "Message", type: "textarea", required: true, maxLength: 1000 },
              ]}
            />
          </div>
        </div>
      </Section>
    </>
  );
}
