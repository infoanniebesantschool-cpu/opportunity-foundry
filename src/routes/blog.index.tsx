import { useMemo } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { z } from "zod";
import { JournalEntryCard } from "@/components/site/LatestUpdatesSection";
import { InfoNote, PageHero, Section } from "@/components/site/primitives";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { PostType } from "@/lib/blog-types";
import { getPublishedJournalEntries } from "@/lib/cms";

const title = "Blog & News | Dr. Annie Besant Special School";
const description =
  "Articles, stories, classroom updates and official announcements from Dr. Annie Besant Special School, Narmadapuram.";

const searchSchema = z.object({
  type: z.enum(["all", "blog", "news"]).optional(),
  q: z.string().optional(),
});

export const Route = createFileRoute("/blog/")({
  validateSearch: searchSchema,
  loader: async () => ({ entries: await getPublishedJournalEntries() }),
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/blog" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/blog" }],
  }),
  errorComponent: () => (
    <Section>
      <InfoNote>
        The blog and news feed could not be loaded right now. Please refresh the page in a moment.
      </InfoNote>
    </Section>
  ),
  component: Blog,
});

function Blog() {
  const { entries } = Route.useLoaderData();
  const searchParams = Route.useSearch();
  const navigate = useNavigate({ from: "/blog/" });

  const filter: "all" | PostType = searchParams.type ?? "all";
  const query = searchParams.q ?? "";

  const updateSearch = (patch: { type?: "all" | PostType; q?: string }) => {
    void navigate({
      search: (prev) => {
        const nextType = patch.type !== undefined ? patch.type : prev.type;
        const nextQ = patch.q !== undefined ? patch.q : prev.q;
        return {
          type: nextType && nextType !== "all" ? nextType : undefined,
          q: nextQ && nextQ.length > 0 ? nextQ : undefined,
        };
      },
      replace: true,
    });
  };

  const counts = useMemo(
    () => ({
      all: entries.length,
      blog: entries.filter((e) => e.type === "blog").length,
      news: entries.filter((e) => e.type === "news").length,
    }),
    [entries],
  );

  const visibleEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((entry) => {
      if (filter !== "all" && entry.type !== filter) return false;
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.category.toLowerCase().includes(q) ||
        entry.excerpt.toLowerCase().includes(q)
      );
    });
  }, [entries, filter, query]);

  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "Blog & News" }]}
        eyebrow="Blog & News"
        title="From our journal & news desk"
        lead="Long-form stories, classroom milestones, admissions notices and official school announcements."
      />
      <Section>
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Tabs value={filter} onValueChange={(v) => updateSearch({ type: v as "all" | PostType })}>
            <TabsList className="h-auto flex-wrap p-1">
              <TabsTrigger value="all">All ({counts.all})</TabsTrigger>
              <TabsTrigger value="blog">Articles ({counts.blog})</TabsTrigger>
              <TabsTrigger value="news">News Snippets ({counts.news})</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="relative w-full sm:w-72">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-2.5 size-4 text-muted-foreground"
            />
            <Input
              type="search"
              aria-label="Search articles and news"
              placeholder="Search articles & news…"
              className="h-9 pl-9"
              value={query}
              onChange={(e) => updateSearch({ q: e.target.value })}
            />
          </div>
        </div>

        {visibleEntries.length === 0 ? (
          <InfoNote>
            {entries.length === 0
              ? "No blog posts or news snippets have been published yet."
              : "No matching articles or news snippets found."}
          </InfoNote>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visibleEntries.map((entry) => (
              <JournalEntryCard key={`${entry.type}-${entry.slug}`} entry={entry} />
            ))}
          </div>
        )}
      </Section>
    </>
  );
}
