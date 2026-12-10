import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Building2, HandCoins, HandHeart, HeartHandshake, ShieldCheck, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Section, SectionHeading, StatCard } from "@/components/site/primitives";
import { CampaignCard, ProgramCard, StoryCard } from "@/components/site/cards";
import { LatestUpdatesSection } from "@/components/site/LatestUpdatesSection";
import { approach, campaigns, facts, images, org, pillars, stories } from "@/content/site";
import { getPublishedJournalEntries } from "@/lib/cms";
import { getPage } from "@/lib/cms";
import { track } from "@/lib/analytics";

const title = "Dr. Annie Besant Special School | Special Education & Skill Development, Narmadapuram";
const description =
  "Dr. Annie Besant Special School, Narmadapuram: education, rehabilitation and vocational skill development for children and young people with intellectual disabilities since 2002.";

export const Route = createFileRoute("/")({
  loader: async () => {
    const entries = await getPublishedJournalEntries();
    return { latestEntries: entries.slice(0, 3) };
  },
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: "/" },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
  component: Home,
});

const ways = [
  {
    icon: HandCoins,
    title: "Give",
    text: "A one-time or monthly contribution towards education, care and skills.",
    to: "/donate" as const,
    cta: "Support our work",
  },
  {
    icon: HandHeart,
    title: "Sponsor",
    text: "Back a specific need — vocational material, transport, residential care.",
    to: "/get-involved" as const,
    cta: "Fund a need",
  },
  {
    icon: Building2,
    title: "Partner",
    text: "Explore a CSR or institutional partnership with measurable, reported outcomes.",
    to: "/csr" as const,
    cta: "Partner with us",
  },
  {
    icon: Users,
    title: "Volunteer",
    text: "Teaching, workshop skills, professional expertise, marketing or events.",
    to: "/volunteer" as const,
    cta: "Become a volunteer",
  },
];

function Home() {
  const { latestEntries } = Route.useLoaderData();
  const { data: homePage } = useQuery({
    queryKey: ["cms-page", "home"],
    queryFn: () => getPage("home"),
    staleTime: 30_000,
  });
  const featured = campaigns[0];

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-ink text-ink-foreground">
        <div className="container-page grid items-center gap-12 py-16 md:py-24 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
          <div>
            <p className="eyebrow text-gold">
              {homePage?.hero_eyebrow || "Narmadapuram, Madhya Pradesh · Since 2002"}
            </p>
            <h1 className="mt-5 text-balance font-display text-4xl leading-[1.08] md:text-6xl">
              {homePage?.hero_title || "Creating opportunities to learn, work and live with dignity."}
            </h1>
            <p className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-ink-foreground/80">
              {homePage?.hero_lead ||
                "Dr. Annie Besant Special School supports children and young people with intellectual disabilities through special education, residential care, rehabilitation and real vocational skills — the kind that lead to work, income and a place in community life."}
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button asChild size="lg" variant="secondary">
                <Link to="/what-we-do">
                  Explore our work
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                className="bg-gold text-gold-foreground hover:bg-gold/90"
                onClick={() => track("donate_cta_click", { source: "hero" })}
              >
                <Link to="/donate">Support our mission</Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="ghost"
                className="text-ink-foreground hover:bg-ink-foreground/10 hover:text-ink-foreground"
              >
                <Link to="/contact">Talk to us</Link>
              </Button>
            </div>
          </div>

          <div className="relative">
            <img
              src={images.heroHandloom}
              alt="Hands weaving strips of recycled sari fabric into a colourful rug on a wooden handloom"
              width={1600}
              height={1104}
              fetchPriority="high"
              className="aspect-[4/3] w-full rounded-lg object-cover shadow-lift"
            />
            <div className="mt-4 rounded-md border border-ink-foreground/15 bg-ink-foreground/5 px-4 py-3 text-sm text-ink-foreground/75">
              Our handloom project turns discarded cloth into bedsheets, mats and covers that people buy — training that
              becomes earning.
            </div>
          </div>
        </div>
      </section>

      {/* WHO WE ARE */}
      <Section>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          <SectionHeading
            eyebrow="Who we are"
            title="A registered institution, not a campaign."
            lead={org.summary}
          />
          <div className="space-y-5 prose-body">
            <p>
              The organisation's roots go back to 1985. In 2002 it began a new journey for children with intellectual
              disabilities, and in 2003 was registered with the Department of Social Justice, Government of Madhya
              Pradesh.
            </p>
            <p>
              Since 2001 the team has carried out door-to-door surveys in interior villages every year, because many
              families were never told that education was an option. The special school and the residential facility are
              partially funded by the state government; the rest is met by donors.
            </p>
            <Link to="/about" className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline">
              Read our full story
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </div>

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {facts.map((f) => (
            <StatCard key={f.label} value={f.value} label={f.label} />
          ))}
        </div>
      </Section>

      {/* WHAT WE DO */}
      <Section tone="sand">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            eyebrow="What we do"
            title="Six areas of work, one direction."
            lead="Education, care and skills that move a young person from learning towards independence."
          />
          <Button asChild variant="outline">
            <Link to="/programs">All programs</Link>
          </Button>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {pillars.map((p) => (
            <ProgramCard key={p.slug} pillar={p} />
          ))}
        </div>
      </Section>

      {/* WHO WE SUPPORT */}
      <Section>
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <img
            src={images.classroom}
            alt="A special-education classroom with low tables, picture cards, wooden blocks and an abacus"
            loading="lazy"
            width={1200}
            height={900}
            className="aspect-[4/3] w-full rounded-lg object-cover shadow-soft"
          />
          <div>
            <SectionHeading
              eyebrow="Who we support"
              title="Supporting every individual's potential."
              lead="Children and young people with intellectual and developmental disabilities, primarily from lower-income families and weaker sections of society in and around Narmadapuram."
            />
            <ul className="mt-8 space-y-4">
              {[
                "A sanctioned intake of 75 learners — 50 day scholars and 25 residential places.",
                "Most day scholars travel from nearby villages in a modified van run by the school.",
                "Families are involved throughout: health evaluation, awareness camps and Niramaya insurance support.",
                "Learners with and without disabilities study together at the Sangeet Academy.",
              ].map((t) => (
                <li key={t} className="flex gap-3 text-[0.975rem] leading-relaxed text-muted-foreground">
                  <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-gold" />
                  {t}
                </li>
              ))}
            </ul>
            <p className="mt-8 border-l-2 border-gold pl-5 font-display text-lg italic leading-relaxed text-foreground">
              Every individual is different. Our approach begins with understanding each person's abilities, needs and
              potential.
            </p>
          </div>
        </div>
      </Section>

      {/* APPROACH */}
      <Section tone="ink">
        <SectionHeading
          invert
          eyebrow="Our approach"
          title="From identification to independence."
          lead="A sequence the organisation has followed for more than two decades — not a slogan."
        />
        <ol className="mt-14 grid gap-px overflow-hidden rounded-lg bg-ink-foreground/15 md:grid-cols-2 lg:grid-cols-4">
          {approach.map((a, i) => (
            <li key={a.step} className="bg-ink p-7">
              <span className="font-display text-sm font-semibold text-gold">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-3 font-display text-xl text-ink-foreground">{a.step}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-foreground/70">{a.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      {/* STORIES */}
      <Section>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            eyebrow="Stories"
            title="Impact is more than a number."
            lead="Accounts drawn from the organisation's own record of its work."
          />
          <Button asChild variant="outline">
            <Link to="/stories">All stories</Link>
          </Button>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {stories.map((s) => (
            <StoryCard key={s.slug} story={s} />
          ))}
        </div>
      </Section>

      {/* CURRENT CAMPAIGN */}
      {featured ? (
        <Section tone="sand">
          <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-16">
            <div>
              <SectionHeading eyebrow="Current campaign" title={featured.title} lead={featured.summary} />
              <p className="mt-6 prose-body">{featured.why}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg">
                  <Link to="/campaign/$slug" params={{ slug: featured.slug }}>
                    See this campaign
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link to="/campaigns">All campaigns</Link>
                </Button>
              </div>
            </div>
            <CampaignCard campaign={featured} />
          </div>
        </Section>
      ) : null}

      {/* WAYS TO HELP */}
      <Section>
        <SectionHeading
          align="center"
          eyebrow="Get involved"
          title="There are many ways to make a difference."
          lead="Choose the one that fits how you want to contribute."
        />
        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {ways.map((w) => (
            <div
              key={w.title}
              className="flex flex-col rounded-lg border border-border bg-card p-7 shadow-soft transition-shadow hover:shadow-lift"
            >
              <w.icon aria-hidden="true" className="size-7 text-gold" />
              <h3 className="mt-5 font-display text-xl text-foreground">{w.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{w.text}</p>
              <Button asChild variant="outline" className="mt-6 w-full">
                <Link to={w.to}>{w.cta}</Link>
              </Button>
            </div>
          ))}
        </div>
      </Section>

      {/* TRANSPARENCY */}
      <Section tone="sand">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
          <SectionHeading
            eyebrow="Transparency"
            title="Give with confidence."
            lead="We publish what we can verify, and say plainly when something has not been published yet."
          />
          <div className="space-y-5">
            {org.credentials.map((c) => (
              <div key={c.label} className="rounded-lg border border-border bg-card p-6">
                <div className="flex items-start gap-3">
                  <ShieldCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-leaf" />
                  <div>
                    <h3 className="font-display text-lg text-foreground">{c.label}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{c.detail}</p>
                  </div>
                </div>
              </div>
            ))}
            <Button asChild variant="outline">
              <Link to="/transparency">See transparency & documents</Link>
            </Button>
          </div>
        </div>
      </Section>

      {/* LATEST NEWS & BLOG UPDATES */}
      <LatestUpdatesSection entries={latestEntries} />

      {/* CLOSING CTA */}
      <section className="bg-ink py-20 text-ink-foreground md:py-28">
        <div className="container-page max-w-3xl text-center">
          <HeartHandshake aria-hidden="true" className="mx-auto size-9 text-gold" />
          <h2 className="mt-6 text-balance font-display text-3xl leading-tight md:text-[2.6rem]">
            There is ability here. Support helps create the conditions in which it grows.
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-pretty leading-relaxed text-ink-foreground/75">
            Your contribution goes towards teaching, care, vocational materials and the transport that gets learners
            through the gate each morning.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Button
              asChild
              size="lg"
              className="bg-gold text-gold-foreground hover:bg-gold/90"
              onClick={() => track("donate_cta_click", { source: "home_footer_cta" })}
            >
              <Link to="/donate">Support our work</Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link to="/get-involved">Other ways to help</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
