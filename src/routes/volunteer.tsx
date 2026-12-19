import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { EnquiryForm } from "@/components/site/EnquiryForm";
import { InfoNote, PageHero, Section, SectionHeading } from "@/components/site/primitives";
import { volunteerRoles } from "@/content/site";
import { useSiteContent } from "@/hooks/useSiteContent";

const title = "Volunteer | Give time and skills at Dr. Annie Besant Special School";
const description =
  "Volunteer with Dr. Annie Besant Special School in Narmadapuram — classroom support, vocational workshops, music and art, professional expertise or product marketing.";

export const Route = createFileRoute("/volunteer")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/volunteer" }],
  }),
  component: Volunteer,
});

const steps = [
  { n: "1", t: "Tell us about you", d: "Send the short form below, or call the office." },
  { n: "2", t: "A conversation", d: "The team talks through what you would like to do and what is needed." },
  { n: "3", t: "Visit the campus", d: "Come and see the school, the workshop and the residence." },
  { n: "4", t: "Start", d: "Begin with a trained member of staff alongside you." },
];

function Volunteer() {
  const { primaryPhone, whatsappUrl } = useSiteContent();
  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "Volunteer" }]}
        eyebrow="Volunteer"
        title="Your time is one of the most useful things you can give."
        lead="Whether you can teach, weave, sing, fix accounts or sell products at a stall, there is work here that needs doing."
      >
        <Button asChild size="lg">
          <a href="#volunteer-form">Apply to volunteer</a>
        </Button>
        <Button asChild variant="outline" size="lg">
          <a href={whatsappUrl("Hello, I would like to volunteer at Dr. Annie Besant Special School.")} target="_blank" rel="noreferrer noopener">
            Ask on WhatsApp
          </a>
        </Button>
      </PageHero>

      <Section>
        <SectionHeading eyebrow="Roles" title="Where volunteers help" />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {volunteerRoles.map((r) => (
            <div key={r.title} className="rounded-lg border border-border bg-card p-6 shadow-soft">
              <h3 className="font-display text-lg text-foreground">{r.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{r.text}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section tone="sand">
        <SectionHeading eyebrow="How it works" title="Four simple steps" />
        <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s) => (
            <li key={s.n} className="rounded-lg border border-border bg-card p-6 shadow-soft">
              <span className="grid size-9 place-items-center rounded-full bg-primary font-display text-sm font-semibold text-primary-foreground">
                {s.n}
              </span>
              <h3 className="mt-4 font-display text-lg text-foreground">{s.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.d}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="volunteer-form">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-start">
          <div>
            <SectionHeading
              eyebrow="Application"
              title="Tell us how you would like to help."
              lead="Working with children and young people with intellectual disabilities requires care and consistency. The team will talk you through what to expect before you begin."
            />
            <div className="mt-8">
              <InfoNote>
                Volunteers who work directly with learners follow the organisation's safeguarding and photo-consent
                practices. Please ask the office for the current guidance.
              </InfoNote>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-6 shadow-soft md:p-8">
            <EnquiryForm
              enquiryType="volunteer"
              event="volunteer_application"
              submitLabel="Send volunteer application"
              successTitle="Thank you for offering your time."
              successBody={`Our office has logged your application. If you'd like to follow up sooner, call ${primaryPhone} or message us on WhatsApp.`}
              fields={[
                { name: "name", label: "Full name", required: true, maxLength: 100 },
                { name: "email", label: "Email", type: "email", required: true },
                { name: "phone", label: "Phone", type: "tel", required: true },
                { name: "city", label: "City / town", maxLength: 80 },
                {
                  name: "role",
                  label: "Preferred role",
                  type: "select",
                  required: true,
                  options: [...volunteerRoles.map((r) => r.title), "Wherever help is needed"],
                },
                {
                  name: "availability",
                  label: "Availability",
                  type: "select",
                  options: ["A few hours a week", "One day a week", "Weekends", "Short-term project", "Remote / online"],
                },
                {
                  name: "message",
                  label: "Experience and what you would like to do",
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
