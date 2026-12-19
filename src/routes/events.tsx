import { useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { InfoNote, PageHero, Section, SectionHeading } from "@/components/site/primitives";
import { EventCard } from "@/components/site/cards";
import { Button } from "@/components/ui/button";
import { getEvents } from "@/lib/cms";

const title = "Events & Activities | Dr. Annie Besant Special School, Narmadapuram";
const description =
  "Music examinations, cultural programmes, community awareness camps and festival product stalls run by Dr. Annie Besant Special School.";

export const Route = createFileRoute("/events")({
  loader: async () => ({ events: await getEvents() }),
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
  errorComponent: () => (
    <Section>
      <InfoNote>Events could not be loaded right now. Please refresh the page.</InfoNote>
    </Section>
  ),
  component: Events,
});

function Events() {
  const { events } = Route.useLoaderData();

  const { upcoming, annual, past } = useMemo(() => {
    const todayIso = new Date().toISOString().slice(0, 10);
    const nextUpcoming: typeof events = [];
    const nextAnnual: typeof events = [];
    const nextPast: typeof events = [];

    for (const ev of events) {
      if (!ev.date) {
        nextAnnual.push(ev);
      } else if (ev.date.slice(0, 10) >= todayIso) {
        nextUpcoming.push(ev);
      } else {
        nextPast.push(ev);
      }
    }

    nextUpcoming.sort((a, b) => (a.date ?? "").localeCompare(b.date ?? ""));
    nextPast.sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
    return { upcoming: nextUpcoming, annual: nextAnnual, past: nextPast };
  }, [events]);

  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "Events" }]}
        eyebrow="Events & activities"
        title="What happens through the year"
        lead="Examinations, cultural programmes, awareness camps and stalls — the moments when learners meet the wider community."
      >
        <Button asChild size="lg" variant="outline">
          <Link to="/contact">Ask for upcoming dates</Link>
        </Button>
      </PageHero>

      {events.length === 0 ? (
        <Section>
          <InfoNote>No events have been published yet.</InfoNote>
        </Section>
      ) : (
        <>
          {upcoming.length > 0 ? (
            <Section>
              <SectionHeading
                eyebrow="Upcoming"
                title="Scheduled dates"
                lead="Download an .ics calendar invite for any dated event."
              />
              <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {upcoming.map((e) => (
                  <EventCard key={e.slug} item={e} />
                ))}
              </div>
            </Section>
          ) : null}

          {annual.length > 0 ? (
            <Section tone={upcoming.length > 0 ? "sand" : "default"}>
              <SectionHeading
                eyebrow="Annual calendar"
                title="Activities through the year"
                lead="Recurring milestones held at the school and across Narmadapuram."
              />
              <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {annual.map((e) => (
                  <EventCard key={e.slug} item={e} />
                ))}
              </div>
              {upcoming.length === 0 ? (
                <div className="mt-10 max-w-3xl">
                  <InfoNote>
                    Specific dates for the coming term have not been published yet. Please contact the office for the
                    latest schedule.
                  </InfoNote>
                </div>
              ) : null}
            </Section>
          ) : null}

          {past.length > 0 ? (
            <Section tone={(upcoming.length > 0) === (annual.length > 0) ? "sand" : "default"}>
              <SectionHeading
                eyebrow="Archive"
                title="Past events"
                lead="Earlier dated events held by the school."
              />
              <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {past.map((e) => (
                  <EventCard key={e.slug} item={e} />
                ))}
              </div>
            </Section>
          ) : null}
        </>
      )}
    </>
  );
}
