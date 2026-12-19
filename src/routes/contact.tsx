import { createFileRoute, Link } from "@tanstack/react-router";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EnquiryForm } from "@/components/site/EnquiryForm";
import { InfoNote, PageHero, Section, SectionHeading } from "@/components/site/primitives";
import { useSiteContent } from "@/hooks/useSiteContent";
import { useLanguage } from "@/lib/i18n";
import { track } from "@/lib/analytics";

const title = "Contact | Visit, call or write to Dr. Annie Besant Special School";
const description =
  "Reach Dr. Annie Besant Special School in Narmadapuram, Madhya Pradesh — phone, WhatsApp, email, campus address and an enquiry form for families, donors and partners.";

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
  const { content, primaryPhone, primaryPhoneHref, mapsEmbedUrl, mapsLinkUrl, whatsappUrl } = useSiteContent();
  const { locale, t } = useLanguage();
  const isHi = locale === "hi";
  const c = content.contact_info;

  return (
    <>
      <PageHero
        breadcrumbs={[{ label: t.nav.contact }]}
        eyebrow={isHi ? t.contactPage.heroEyebrow : c.heroEyebrow}
        title={isHi ? t.contactPage.heroTitle : c.heroTitle}
        lead={isHi ? t.contactPage.heroLead : c.heroLead}
      >
        <Button asChild size="lg">
          <a
            href={whatsappUrl()}
            target="_blank"
            rel="noreferrer noopener"
            onClick={() => track("whatsapp_click", { source: "contact_hero" })}
          >
            <MessageCircle aria-hidden="true" />
            {t.contactPage.whatsappBtn}
          </a>
        </Button>
        <Button asChild variant="outline" size="lg">
          <a
            href={primaryPhoneHref}
            onClick={() => track("phone_click", { source: "contact_hero" })}
          >
            <Phone aria-hidden="true" />
            {primaryPhone}
          </a>
        </Button>
      </PageHero>

      <Section>
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="rounded-lg border border-border bg-card p-6 shadow-soft">
            <Phone aria-hidden="true" className="size-5 text-primary" />
            <h2 className="mt-4 font-display text-lg text-foreground">{t.contactPage.phoneTitle}</h2>
            <ul className="mt-3 space-y-1.5 text-sm">
              {c.phones.map((p) => (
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
              {t.contactPage.niramayaNote}: {c.niramayaPhone}
            </p>
          </div>

          <div className="rounded-lg border border-border bg-card p-6 shadow-soft">
            <Mail aria-hidden="true" className="size-5 text-primary" />
            <h2 className="mt-4 font-display text-lg text-foreground">{t.contactPage.emailTitle}</h2>
            <ul className="mt-3 space-y-1.5 text-sm">
              {c.emails.map((e) => (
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
            <h2 className="mt-4 font-display text-lg text-foreground">{t.contactPage.campusTitle}</h2>
            <address className="mt-3 text-sm not-italic leading-relaxed text-muted-foreground">
              {c.addressLine1}
              <br />
              {c.addressLine2}
              <br />
              {c.region} – {c.postalCode}, {c.country}
            </address>
            <a
              href={mapsLinkUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="mt-3 inline-block text-sm font-semibold text-primary hover:underline"
            >
              {t.contactPage.openMaps}
            </a>
            {c.hours ? (
              <p className="mt-3 text-sm text-muted-foreground">{c.hours}</p>
            ) : (
              <p className="mt-3 text-xs text-muted-foreground">{t.contactPage.hoursFallback}</p>
            )}
          </div>
        </div>
      </Section>

      <Section tone="sand">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-start">
          <div>
            <SectionHeading
              eyebrow={t.contactPage.formEyebrow}
              title={t.contactPage.formTitle}
              lead={t.contactPage.formLead}
            />
            <div className="mt-8 space-y-4">
              <InfoNote>
                {t.contactPage.checklistPrefix}{" "}
                <Link
                  to="/resources"
                  hash="admission-checklist"
                  className="font-semibold text-primary hover:underline"
                >
                  {t.contactPage.checklistLink}
                </Link>
                .
              </InfoNote>
              <div className="overflow-hidden rounded-lg border border-border">
                <iframe
                  title="Map showing the location of Dr. Annie Besant Special School in Narmadapuram"
                  src={mapsEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-72 w-full border-0"
                />
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-6 shadow-soft md:p-8">
            <EnquiryForm
              enquiryType="contact"
              event="contact_submit"
              submitLabel={t.contactPage.submitLabel}
              successTitle={t.contactPage.successTitle}
              successBody={`Our office has logged your enquiry. For anything urgent, please call ${primaryPhone} or message us on WhatsApp.`}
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
