import { Link } from "@tanstack/react-router";
import { ArrowRight, FileText, Newspaper } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Section, SectionHeading } from "@/components/site/primitives";
import { formatBlogDate, type JournalEntry } from "@/lib/blog-types";
import { useLanguage } from "@/lib/i18n";

export function JournalEntryCard({ entry }: { entry: JournalEntry }) {
  const { t } = useLanguage();
  const isBlog = entry.type === "blog";

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-border bg-card shadow-soft transition-shadow hover:shadow-lift">
      {entry.image ? (
        <img
          src={entry.image}
          alt={entry.imageAlt || entry.title}
          loading="lazy"
          decoding="async"
          className="aspect-[16/10] w-full object-cover"
        />
      ) : (
        <div
          aria-hidden="true"
          className="flex aspect-[16/10] w-full items-center justify-center bg-sand text-muted-foreground/50"
        >
          {isBlog ? <FileText className="size-10" /> : <Newspaper className="size-10" />}
        </div>
      )}

      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={isBlog ? "default" : "secondary"} className="text-[0.68rem]">
            {isBlog ? t.updates.article : t.updates.newsSnippet}
          </Badge>
          {entry.category ? (
            <span className="text-xs font-semibold uppercase tracking-[0.08em] text-primary">
              {entry.category}
            </span>
          ) : null}
        </div>

        {entry.published ? (
          <p className="mt-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            <time dateTime={entry.published}>{formatBlogDate(entry.published)}</time>
          </p>
        ) : null}

        <h3 className="mt-2 font-display text-xl leading-snug text-foreground">
          <Link
            to="/blog/$slug"
            params={{ slug: entry.slug }}
            className="after:absolute after:inset-0 hover:underline"
          >
            {entry.title}
          </Link>
        </h3>

        {entry.excerpt ? (
          <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
            {entry.excerpt}
          </p>
        ) : null}

        <span className="mt-auto inline-flex items-center gap-1 pt-5 text-sm font-semibold text-primary">
          {isBlog ? t.updates.readArticle : t.updates.readUpdate}
          <ArrowRight
            aria-hidden="true"
            className="size-4 transition-transform group-hover:translate-x-0.5"
          />
        </span>
      </div>
    </article>
  );
}

/**
 * Compact "Latest News & Updates" homepage/landing widget showcasing the most
 * recent published blog articles and news snippets from the shared CMS layer.
 */
export function LatestUpdatesSection({
  entries,
  tone = "default",
}: {
  entries: JournalEntry[];
  tone?: "default" | "sand" | "ink" | "card";
}) {
  const { t } = useLanguage();
  if (entries.length === 0) return null;

  return (
    <Section tone={tone}>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHeading
          eyebrow={t.updates.eyebrow}
          title={t.updates.title}
          lead={t.updates.lead}
        />
        <Button asChild variant="outline">
          <Link to="/blog">
            {t.updates.allBtn}
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </div>
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {entries.slice(0, 3).map((entry) => (
          <JournalEntryCard key={`${entry.type}-${entry.slug}`} entry={entry} />
        ))}
      </div>
    </Section>
  );
}
