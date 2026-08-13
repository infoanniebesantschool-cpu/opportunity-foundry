import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PageHero, Section, SectionHeading } from "@/components/site/primitives";
import { approach, images, org, staffRoles, timeline } from "@/content/site";

const title = "About Us | Dr. Annie Besant Special (ID) School, Narmadapuram";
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
  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "About" }]}
        eyebrow="About us"
        title="Four decades of education, two decades of inclusion."
        lead={org.summary}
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
            <SectionHeading eyebrow="Our story" title="It began with a school, and a challenge nobody expected." />
            <div className="mt-8 space-y-5 prose-body">
              <p>
                The institution's journey began with Pritish Chandra Dutta — known locally as a father to the poor and a
                freedom fighter — and his wife, the social worker Smt. Arti Dutta. Together they founded Dr. Annie Besant
                Hr. Sec. School in 1985, named for Annie Besant, who though foreign-born devoted herself to Indian
                society.
              </p>
              <p>
                The school was started to educate children from middle-class families. Seeing the children's interest in
                music and dance, the Dr. Annie Besant Sangeet Academy followed in 2000, affiliated to Prayag Sangeet
                Samiti, Allahabad. Cultural programmes since then have given students a stage and a live audience.
              </p>
              <p>
                Then some children with significant intellectual disabilities came to the school to study. The
                institution treated it as a challenge rather than a problem, and in 2002 began a new journey for the
                welfare of children with intellectual disabilities. Finding those children in the surrounding society
                turned out to be the hardest part.
              </p>
              <p>
                From 2001, door-to-door surveys began in interior villages — and they have continued every year since. In
                2003 the organisation received affiliation from the Department of Social Justice and was registered as a
                special school. The first learners were Ruchita Bareley, Roshni Sharma, Priyanka Parey and Sheelu
                Sarathe; their parents, as the organisation puts it, jolted a society that had been taught to hide
                disability.
              </p>
              <p>
                The purpose has not changed since: to help learners become self-dependent, to bring them into the
                mainstream of social life, and to provide rehabilitation — work the organisation describes as going on
                round the clock.
              </p>
            </div>
          </div>

          <div className="space-y-8">
            <img
              src={images.campus}
              alt="The organisation's campus building with a ramped, accessible entrance and courtyard"
              loading="lazy"
              width={1600}
              height={900}
              className="w-full rounded-lg object-cover shadow-soft"
            />
            <div className="rounded-lg border border-border bg-card p-7">
              <h2 className="font-display text-xl text-foreground">Mission</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                The all-round development and rehabilitation of children and young people with intellectual and
                developmental disabilities — through education, skill training and awareness — so that they can join the
                mainstream of society.
              </p>
              <h2 className="mt-7 font-display text-xl text-foreground">Vision</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                A community in which every individual with an intellectual disability is identified early, taught well,
                skilled for work, and included as a contributor.
              </p>
              <h2 className="mt-7 font-display text-xl text-foreground">Philosophy</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Begin with what a person can do. Build from there — patiently, with the family alongside.
              </p>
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
                <dd className="mt-1 text-muted-foreground">{org.legalName}</dd>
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
                  {org.address.line1}, {org.address.line2}, {org.address.region} – {org.address.postalCode}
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
