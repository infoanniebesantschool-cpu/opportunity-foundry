import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Building2, HandCoins, HandHeart, HeartHandshake, ShieldCheck, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Section, SectionHeading, StatCard } from "@/components/site/primitives";
import { CampaignCard, ProgramCard, StoryCard } from "@/components/site/cards";
import { LatestUpdatesSection } from "@/components/site/LatestUpdatesSection";
import { HeroProductSlider } from "@/components/site/HeroProductSlider";
import { approach, campaigns, org } from "@/content/site";
import { useSiteContent } from "@/hooks/useSiteContent";
import { useLanguage } from "@/lib/i18n";
import { getPrograms, getPublishedJournalEntries, getStories } from "@/lib/cms";
import { track } from "@/lib/analytics";

const title = "Dr. Annie Besant Special School | Special Education & Skill Development, Narmadapuram";
const description =
  "Dr. Annie Besant Special School, Narmadapuram: education, rehabilitation and vocational skill development for children and young people with intellectual disabilities since 2002.";

export const Route = createFileRoute("/")({
  loader: async () => {
    const [entries, pillars, stories] = await Promise.all([
      getPublishedJournalEntries(),
      getPrograms(),
      getStories(),
    ]);
    return { latestEntries: entries.slice(0, 3), pillars, stories };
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
  const { latestEntries, pillars, stories } = Route.useLoaderData();
  const { content, whoWeSupportImage } = useSiteContent();
  const { locale, t } = useLanguage();
  const isHi = locale === "hi";
  const { hero, stats } = content;
  const featured = campaigns[0];

  const localizedWays = [
    {
      icon: HandCoins,
      title: t.home.ways.give.title,
      text: t.home.ways.give.text,
      to: "/donate" as const,
      cta: t.home.ways.give.cta,
    },
    {
      icon: HandHeart,
      title: t.home.ways.sponsor.title,
      text: t.home.ways.sponsor.text,
      to: "/get-involved" as const,
      cta: t.home.ways.sponsor.cta,
    },
    {
      icon: Building2,
      title: t.home.ways.partner.title,
      text: t.home.ways.partner.text,
      to: "/csr" as const,
      cta: t.home.ways.partner.cta,
    },
    {
      icon: Users,
      title: t.home.ways.volunteer.title,
      text: t.home.ways.volunteer.text,
      to: "/volunteer" as const,
      cta: t.home.ways.volunteer.cta,
    },
  ];

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-ink text-ink-foreground">
        <div className="container-page grid items-center gap-12 py-16 md:py-24 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
          <div>
            <p className="eyebrow text-gold">
              {isHi ? t.home.heroEyebrow : hero.eyebrow}
            </p>
            <h1 className="mt-5 text-balance font-display text-4xl leading-[1.08] md:text-6xl">
              {isHi ? t.home.heroTitle : hero.title}
            </h1>
            <p className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-ink-foreground/80">
              {isHi ? t.home.heroLead : hero.lead}
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button asChild size="lg" variant="secondary">
                <Link to="/what-we-do">
                  {t.home.exploreWork}
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                className="bg-gold text-gold-foreground hover:bg-gold/90"
                onClick={() => track("donate_cta_click", { source: "hero" })}
              >
                <Link to="/donate">{t.home.supportMission}</Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="ghost"
                className="text-ink-foreground hover:bg-ink-foreground/10 hover:text-ink-foreground"
              >
                <Link to="/contact">{t.home.talkToUs}</Link>
              </Button>
            </div>
          </div>

          <HeroProductSlider fallbackCaption={hero.imageCaption} />
        </div>
      </section>

      {/* WHO WE ARE */}
      <Section>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          <SectionHeading
            eyebrow={isHi ? t.home.whoWeAreEyebrow : hero.whoWeAreEyebrow}
            title={isHi ? t.home.whoWeAreTitle : hero.whoWeAreTitle}
            lead={isHi ? t.home.whoWeAreLead : hero.whoWeAreLead}
          />
          <div className="space-y-5 prose-body">
            {isHi ? (
              <>
                <p>{t.home.whoWeAreP1}</p>
                <p>{t.home.whoWeAreP2}</p>
              </>
            ) : (
              hero.whoWeAreParagraphs.map((paragraph, idx) => <p key={idx}>{paragraph}</p>)
            )}
            <Link to="/about" className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline">
              {t.home.readStory}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </div>

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.items.map((f, idx) => (
            <StatCard
              key={`${f.label}-${idx}`}
              value={f.value}
              label={t.home.statLabels[f.label] ?? f.label}
            />
          ))}
        </div>
      </Section>

      {/* WHAT WE DO */}
      <Section tone="sand">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            eyebrow={t.home.whatWeDoEyebrow}
            title={t.home.whatWeDoTitle}
            lead={t.home.whatWeDoLead}
          />
          <Button asChild variant="outline">
            <Link to="/programs">{t.home.allPrograms}</Link>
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
            src={whoWeSupportImage}
            alt={hero.whoWeSupportImageAlt}
            loading="lazy"
            width={1200}
            height={900}
            className="aspect-[4/3] w-full rounded-lg object-cover shadow-soft"
          />
          <div>
            <SectionHeading
              eyebrow={isHi ? t.home.whoWeSupportEyebrow : hero.whoWeSupportEyebrow}
              title={isHi ? t.home.whoWeSupportTitle : hero.whoWeSupportTitle}
              lead={isHi ? t.home.whoWeSupportLead : hero.whoWeSupportLead}
            />
            <ul className="mt-8 space-y-4">
              {(isHi ? t.home.whoWeSupportBullets : hero.whoWeSupportBullets).map((text, idx) => (
                <li key={idx} className="flex gap-3 text-[0.975rem] leading-relaxed text-muted-foreground">
                  <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-gold" />
                  {text}
                </li>
              ))}
            </ul>
            {(isHi ? t.home.whoWeSupportQuote : hero.whoWeSupportQuote) ? (
              <p className="mt-8 border-l-2 border-gold pl-5 font-display text-lg italic leading-relaxed text-foreground">
                {isHi ? t.home.whoWeSupportQuote : hero.whoWeSupportQuote}
              </p>
            ) : null}
          </div>
        </div>
      </Section>

      {/* APPROACH */}
      <Section tone="ink">
        <SectionHeading
          invert
          eyebrow={t.home.approachEyebrow}
          title={t.home.approachTitle}
          lead={t.home.approachLead}
        />
        <ol className="mt-14 grid gap-px overflow-hidden rounded-lg bg-ink-foreground/15 md:grid-cols-2 lg:grid-cols-4">
          {(isHi && t.home.approachSteps.length > 0 ? t.home.approachSteps : approach).map((a, i) => (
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
            eyebrow={t.home.storiesEyebrow}
            title={t.home.storiesTitle}
            lead={t.home.storiesLead}
          />
          <Button asChild variant="outline">
            <Link to="/stories">{t.home.allStories}</Link>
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
              <SectionHeading
                eyebrow={t.home.currentCampaign}
                title={t.home.campaignText[featured.slug]?.title ?? featured.title}
                lead={t.home.campaignText[featured.slug]?.summary ?? featured.summary}
              />
              <p className="mt-6 prose-body">
                {t.home.campaignText[featured.slug]?.why ?? featured.why}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg">
                  <Link to="/campaign/$slug" params={{ slug: featured.slug }}>
                    {t.home.seeCampaign}
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link to="/campaigns">{t.home.allCampaigns}</Link>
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
          eyebrow={t.home.getInvolvedEyebrow}
          title={t.home.getInvolvedTitle}
          lead={t.home.getInvolvedLead}
        />
        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {localizedWays.map((w) => (
            <div
              key={w.to}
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
            eyebrow={t.home.transparencyEyebrow}
            title={t.home.transparencyTitle}
            lead={t.home.transparencyLead}
          />
          <div className="space-y-5">
            {(isHi && t.home.credentialsText.length > 0 ? t.home.credentialsText : org.credentials).map((c) => (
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
              <Link to="/transparency">{t.home.seeTransparency}</Link>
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
            {isHi ? t.home.closingCtaTitle : hero.closingCtaTitle}
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-pretty leading-relaxed text-ink-foreground/75">
            {isHi ? t.home.closingCtaDesc : hero.closingCtaDescription}
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Button
              asChild
              size="lg"
              className="bg-gold text-gold-foreground hover:bg-gold/90"
              onClick={() => track("donate_cta_click", { source: "home_footer_cta" })}
            >
              <Link to="/donate">{t.supportOurWork}</Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link to="/get-involved">{t.home.otherWays}</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
