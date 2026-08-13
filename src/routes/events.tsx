import { createFileRoute } from "@tanstack/react-router";
import { InfoNote, PageHero, Section } from "@/components/site/primitives";
import { EventCard } from "@/components/site/cards";
import { events } from "@/content/site";

const title = "Events & Activities | Annie Besant School, Narmadapuram";
const description =
  "Music examinations, cultural programmes, community awareness camps and festival product stalls run by Dr. Annie Besant Special (ID) School.";

export const Route = createFileRoute("/events")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: "/events" },
    ],
    links: [{ rel: "canonical", href: "/events" }],
  }),
  component: Events,
});

function Events() {
  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "Events" }]}
        eyebrow="Events & activities"
        title="What happens through the year"
        lead="Examinations, cultural programmes, awareness camps and stalls — the moments when learners meet the wider community."
      />
      <Section>
        {events.length === 0 ? (
          <InfoNote>No events have been published yet.</InfoNote>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {events.map((e) => (
              <EventCard key={e.slug} item={e} />
            ))}
          </div>
        )}
        <div className="mt-10 max-w-3xl">
          <InfoNote>
            Specific dates for the coming year have not been published yet. Please contact the office for current
            schedules.
          </InfoNote>
        </div>
      </Section>
    </>
  );
}
