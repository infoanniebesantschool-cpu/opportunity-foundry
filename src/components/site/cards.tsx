import { Link } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, CalendarPlus } from "lucide-react";
import type { Campaign, EventItem, NewsItem, Pillar, Story } from "@/content/site";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useSiteContent } from "@/hooks/useSiteContent";
import { downloadEventIcs } from "@/lib/calendar";
import { useLanguage } from "@/lib/i18n";

export function ProgramCard({ pillar }: { pillar: Pillar }) {
  const { t } = useLanguage();
  const localized = t.home.pillarText[pillar.slug];
  const displayTitle = localized?.title ?? pillar.title;
  const displayShort = localized?.short ?? pillar.short;

  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card shadow-soft transition-shadow hover:shadow-lift">
      <div className="aspect-[4/3] overflow-hidden bg-muted">
        <img
          src={pillar.image}
          alt={pillar.imageAlt}
          loading="lazy"
          width={1200}
          height={900}
          className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-display text-xl text-foreground">{displayTitle}</h3>
        <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{displayShort}</p>
        <Link
          to="/programs/$slug"
          params={{ slug: pillar.slug }}
          className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          {t.cards.learnMore}
          <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-0.5" />
          <span className="sr-only">about {displayTitle}</span>
        </Link>
      </div>
    </article>
  );
}

export function StoryCard({ story }: { story: Story }) {
  const { t } = useLanguage();
  const localized = t.home.storyText[story.slug];
  const displayTitle = localized?.title ?? story.title;
  const displaySummary = localized?.summary ?? story.summary;

  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card shadow-soft transition-shadow hover:shadow-lift">
      <div className="aspect-[16/10] overflow-hidden bg-muted">
        <img
          src={story.image}
          alt={story.imageAlt}
          loading="lazy"
          width={1200}
          height={750}
          className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-display text-xl text-foreground">{displayTitle}</h3>
        <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{displaySummary}</p>
        <Link
          to="/stories/$slug"
          params={{ slug: story.slug }}
          className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          {t.cards.readStory}
          <ArrowRight aria-hidden="true" className="size-4" />
          <span className="sr-only">: {displayTitle}</span>
        </Link>
      </div>
    </article>
  );
}

export function NewsCard({ item }: { item: NewsItem }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-lg border border-border bg-card shadow-soft transition-shadow hover:shadow-lift">
      {item.image ? (
        <div className="aspect-[16/10] overflow-hidden bg-muted">
          <img
            src={item.image}
            alt={item.imageAlt || item.title}
            loading="lazy"
            decoding="async"
            className="size-full object-cover"
          />
        </div>
      ) : null}
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center gap-3">
          <Badge variant="secondary">{item.category}</Badge>
          <time dateTime={item.date} className="text-xs text-muted-foreground">
            {new Date(item.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
          </time>
        </div>
        <h3 className="mt-4 font-display text-xl text-foreground">{item.title}</h3>
        <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{item.summary}</p>
        <Link
          to="/news/$slug"
          params={{ slug: item.slug }}
          className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          Read more
          <ArrowRight aria-hidden="true" className="size-4" />
          <span className="sr-only">: {item.title}</span>
        </Link>
      </div>
    </article>
  );
}

export function EventCard({ item }: { item: EventItem }) {
  const { content } = useSiteContent();
  const c = content.contact_info;
  const location = `${c.shortName}, ${c.addressLine1}, ${c.addressLine2}, ${c.region} ${c.postalCode}`;

  return (
    <article className="flex flex-col overflow-hidden rounded-lg border border-border bg-card shadow-soft">
      <div className="aspect-[16/9] overflow-hidden bg-muted">
        <img
          src={item.image}
          alt={item.imageAlt}
          loading="lazy"
          width={1200}
          height={675}
          className="size-full object-cover"
        />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant="secondary">{item.category}</Badge>
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <CalendarDays aria-hidden="true" className="size-3.5" />
            {item.date
              ? new Date(item.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })
              : (item.recurrence ?? "Dates to be announced")}
          </span>
        </div>
        <h3 className="mt-4 font-display text-lg text-foreground">{item.title}</h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{item.description}</p>
        {item.date ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-5 w-fit"
            onClick={() => downloadEventIcs(item, location)}
          >
            <CalendarPlus aria-hidden="true" />
            Add to calendar
          </Button>
        ) : null}
      </div>
    </article>
  );
}

export function CampaignCard({ campaign }: { campaign: Campaign }) {
  const { t } = useLanguage();
  const localized = t.home.campaignText[campaign.slug];
  const displayTitle = localized?.title ?? campaign.title;
  const displaySummary = localized?.summary ?? campaign.summary;
  const pct =
    campaign.goal && campaign.raised != null ? Math.min(100, Math.round((campaign.raised / campaign.goal) * 100)) : null;

  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card shadow-soft transition-shadow hover:shadow-lift">
      <div className="aspect-[16/9] overflow-hidden bg-muted">
        <img
          src={campaign.image}
          alt={campaign.imageAlt}
          loading="lazy"
          width={1200}
          height={675}
          className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <Badge variant={campaign.status === "active" ? "default" : "secondary"} className="w-fit capitalize">
          {campaign.status === "active" ? t.cards.statusActive : campaign.status}
        </Badge>
        <h3 className="mt-4 font-display text-xl text-foreground">{displayTitle}</h3>
        <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{displaySummary}</p>

        <div className="mt-5">
          {pct != null ? (
            <>
              <Progress value={pct} aria-label={`${pct}% of the goal raised`} />
              <p className="mt-2 text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">₹{campaign.raised?.toLocaleString("en-IN")}</span> raised
                of ₹{campaign.goal?.toLocaleString("en-IN")}
              </p>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">{t.cards.noTargetNote}</p>
          )}
        </div>

        <Link
          to="/campaign/$slug"
          params={{ slug: campaign.slug }}
          className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          {t.cards.seeCampaign}
          <ArrowRight aria-hidden="true" className="size-4" />
          <span className="sr-only">: {displayTitle}</span>
        </Link>
      </div>
    </article>
  );
}
