import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHero, Section, InfoNote } from "@/components/site/primitives";
import { org } from "@/content/site";

const title = "Privacy & Photo Consent | Dr. Annie Besant Special (MR) School";
const description =
  "How Dr. Annie Besant Special (ID) School handles personal information, learner photographs and stories — and how to request a change or removal.";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/privacy" }],
  }),
  component: Privacy,
});

const sections = [
  {
    h: "Dignity comes before fundraising",
    p: [
      "This website deliberately avoids pity-based imagery. Learners are shown at work, learning and performing — never as objects of sympathy.",
      "Photographs used across the site are illustrative images of the organisation's activities, environments and products. Individual learners are not identified unless the organisation has published their story itself.",
    ],
  },
  {
    h: "Photographs and stories of learners",
    p: [
      "A photograph or story that identifies a learner is published only where consent has been given by the learner and their parent or guardian, and recorded by the office.",
      "Consent can be withdrawn at any time. On request, the organisation will remove the image or story from this website.",
      "Stories on this site are limited to accounts the organisation has already made public.",
    ],
  },
  {
    h: "Information you send us",
    p: [
      "Enquiry, volunteer, in-kind and partnership forms collect only the details needed to reply to you: name, contact details and the content of your message.",
      "These details are used to respond to your enquiry and to keep a record of the conversation. They are not sold, and they are not shared with third parties for marketing.",
    ],
  },
  {
    h: "Donations and financial information",
    p: [
      "Donations are made by direct bank transfer to the organisation's published account. This website does not collect or store card, bank or payment credentials.",
      "Receipts and 80G documentation are issued by the office directly to the donor.",
    ],
  },
  {
    h: "Analytics",
    p: [
      "Basic, aggregated interaction events — such as which calls to action are used — may be recorded to understand how the site is used. No personal profile is built from them.",
    ],
  },
  {
    h: "Children's information",
    p: [
      "Records relating to learners are held by the school office and are not published on this website. The register of beneficiaries is available for inspection at the office by families and authorised officials.",
    ],
  },
];

function Privacy() {
  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "Privacy & photo consent" }]}
        eyebrow="Privacy"
        title="Privacy and photo consent."
        lead="How the organisation handles personal information, and the standard it holds itself to when showing learners on this website."
      />

      <Section>
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:items-start">
          <div className="space-y-10">
            {sections.map((s) => (
              <section key={s.h}>
                <h2 className="font-display text-2xl text-foreground">{s.h}</h2>
                {s.p.map((para) => (
                  <p key={para} className="mt-3 prose-body">
                    {para}
                  </p>
                ))}
              </section>
            ))}

            <section>
              <h2 className="font-display text-2xl text-foreground">Requests, corrections and removals</h2>
              <p className="mt-3 prose-body">
                To ask what information is held about you, to correct it, or to have a photograph or story removed,
                contact the office:
              </p>
              <ul className="mt-4 space-y-2 text-sm">
                <li>
                  <a
                    href={`mailto:${org.emails[1]}`}
                    className="break-all font-semibold text-primary hover:underline"
                  >
                    {org.emails[1]}
                  </a>
                </li>
                <li>
                  <a
                    href={`tel:${org.phones[0]?.replace(/\s/g, "")}`}
                    className="font-semibold text-primary hover:underline"
                  >
                    {org.phones[0]}
                  </a>
                </li>
              </ul>
              <p className="mt-4 prose-body">
                Or use the{" "}
                <Link to="/contact" className="font-semibold text-primary hover:underline">
                  contact form
                </Link>
                .
              </p>
            </section>
          </div>

          <aside className="lg:sticky lg:top-28">
            <InfoNote>
              This page describes the organisation's practice as reflected on this website. It is not a substitute for a
              formally adopted policy document; the office can confirm the current signed policy on request.
            </InfoNote>
          </aside>
        </div>
      </Section>
    </>
  );
}
