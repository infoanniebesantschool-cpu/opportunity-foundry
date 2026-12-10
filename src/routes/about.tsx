import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PageHero, Section, SectionHeading } from "@/components/site/primitives";
import { approach, org, staffRoles, timeline } from "@/content/site";
import { useSiteContent } from "@/hooks/useSiteContent";

const title = "About Us | Dr. Annie Besant Special School, Narmadapuram";
const description =
  "Our story since 1985, the founding of the special school in 2002, our mission, values, approach and the milestones along the way.";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: "/about" },
    ],
    links: [{ rel: "canonical", href: "/about" }],
  }),
  component: About,
});

const values = [
  { title: "Dignity first", text: "Learners are people with abilities, not cases to be pitied." },
  { title: "Reach the unreached", text: "Annual village surveys since 2001 to find children nobody has counted." },
  { title: "Skills that earn", text: "Training is judged by whether it leads to real work and real income." },
  { title: "Families included", text: "Health evaluation, awareness camps and insurance support for parents too." },
  { title: "Community, not separation", text: "Public performances, stalls and shared classes at the academy." },
  { title: "Say only what is verified", text: "We publish facts we can support, and mark the rest as pending." },
];

function About() {
  const { content, campusImage } = useSiteContent();
  const { about, contact_info } = content;

  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "About" }]}
        eyebrow={about.eyebrow}
        title={about.title}
        lead={about.lead}
      >
        <Button asChild size="lg">
          <Link to="/what-we-do">See what we do</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link to="/contact">Talk to us</Link>
        </Button>
      </PageHero>

      <Section>
        <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
          <div>
            <SectionHeading eyebrow={about.storyEyebrow} title={about.storyTitle} />
            <div className="mt-8 space-y-5 prose-body">
              {about.storyParagraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </div>

          <div className="space-y-8">
            <img
              src={campusImage}
              alt={about.campusImageAlt}
              loading="lazy"
              width={1600}
              height={900}
              className="w-full rounded-lg object-cover shadow-soft"
            />
            <div className="rounded-lg border border-border bg-card p-7">
              <h2 className="font-display text-xl text-foreground">Mission</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{about.mission}</p>
              <h2 className="mt-7 font-display text-xl text-foreground">Vision</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{about.vision}</p>
              <h2 className="mt-7 font-display text-xl text-foreground">Philosophy</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{about.philosophy}</p>
            </div>
          </div>
        </div>
      </Section>

      <Section tone="sand">
        <SectionHeading eyebrow="Values" title="What guides the work." />
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {values.map((v) => (
            <div key={v.title} className="rounded-lg border border-border bg-card p-7">
              <h3 className="font-display text-lg text-foreground">{v.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{v.text}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHeading
          eyebrow="Our approach"
          title="Understand, teach, practise, skill, encourage."
          lead="The sequence the organisation follows from first contact to independence."
        />
        <ol className="mt-14 space-y-0 border-l border-border pl-8 md:pl-10">
          {approach.map((a, i) => (
            <li key={a.step} className="relative pb-10 last:pb-0">
              <span
                aria-hidden="true"
                className="absolute -left-[2.55rem] mt-1 grid size-8 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground md:-left-[3.05rem]"
              >
                {i + 1}
              </span>
              <h3 className="font-display text-xl text-foreground">{a.step}</h3>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">{a.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section tone="ink">
        <SectionHeading invert eyebrow="History" title="Milestones" />
        <ol className="mt-12 grid gap-px overflow-hidden rounded-lg bg-ink-foreground/15 sm:grid-cols-2 lg:grid-cols-3">
          {timeline.map((t, i) => (
            <li key={`${t.year}-${i}`} className="bg-ink p-6">
              <p className="font-display text-2xl font-semibold text-gold">{t.year}</p>
              <p className="mt-2 text-sm leading-relaxed text-ink-foreground/75">{t.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section>
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <SectionHeading
              eyebrow="The team"
              title="Who works here."
              lead="The organisation maintains a regular staff team across teaching, therapy, care, administration and transport."
            />
            <ul className="mt-8 flex flex-wrap gap-2">
              {staffRoles.map((r) => (
                <li
                  key={r}
                  className="rounded-full border border-border bg-secondary px-4 py-2 text-sm text-secondary-foreground"
                >
                  {r}
                </li>
              ))}
            </ul>
            <p className="mt-6 rounded-md border border-dashed border-border bg-muted/60 px-4 py-3 text-sm leading-relaxed text-muted-foreground">
              Named leadership profiles and staff qualifications have not been published by the organisation. This page
              is built so they can be added without redesign.
            </p>
          </div>
          <div className="rounded-lg border border-border bg-card p-8">
            <h2 className="font-display text-2xl text-foreground">Registration</h2>
            <dl className="mt-6 space-y-4 text-sm">
              <div>
                <dt className="font-semibold text-foreground">Registered name</dt>
                <dd className="mt-1 text-muted-foreground">{contact_info.legalName}</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Registered with</dt>
                <dd className="mt-1 text-muted-foreground">{org.registeredWith}</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Special school established</dt>
                <dd className="mt-1 text-muted-foreground">{org.established}</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Address</dt>
                <dd className="mt-1 text-muted-foreground">
                  {contact_info.addressLine1}, {contact_info.addressLine2}, {contact_info.region} – {contact_info.postalCode}
                </dd>
              </div>
            </dl>
            <Button asChild variant="outline" className="mt-8">
              <Link to="/transparency">Transparency & documents</Link>
            </Button>
          </div>
        </div>
      </Section>
    </>
  );
}
