import { createFileRoute } from "@tanstack/react-router";
import { InfoNote, PageHero, Section } from "@/components/site/primitives";
import { NewsCard } from "@/components/site/cards";
import { getNews } from "@/lib/cms";

const title = "News & Announcements | Dr. Annie Besant Special (MR) School";
const description =
  "Announcements, admissions information, project updates and organisational news from Dr. Annie Besant Special (ID) School, Narmadapuram.";

export const Route = createFileRoute("/news/")({
  loader: async () => ({ news: await getNews() }),
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: "/news" },
    ],
    links: [{ rel: "canonical", href: "/news" }],
  }),
  errorComponent: () => (
    <Section>
      <InfoNote>News could not be loaded right now. Please refresh the page.</InfoNote>
    </Section>
  ),
  component: News,
});

function News() {
  const { news } = Route.useLoaderData();
  const sorted = [...news].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "News" }]}
        eyebrow="News"
        title="Announcements and updates"
        lead="Admissions information, project news and organisational updates."
      />
      <Section>
        {sorted.length === 0 ? (
          <InfoNote>No news has been published yet.</InfoNote>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {sorted.map((n) => (
              <NewsCard key={n.slug} item={n} />
            ))}
          </div>
        )}
      </Section>
    </>
  );
}
