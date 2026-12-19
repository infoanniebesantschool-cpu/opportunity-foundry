import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { InfoNote, PageHero, Section } from "@/components/site/primitives";
import { StoryCard } from "@/components/site/cards";
import { getStories } from "@/lib/cms";

const title = "Stories | Dr. Annie Besant Special School, Narmadapuram";
const description =
  "Real accounts from the organisation's own record: the first four enrolments, the handloom project, and temple flowers turned into work.";

export const Route = createFileRoute("/stories/")({
  loader: async () => ({ stories: await getStories() }),
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: "/stories" },
    ],
    links: [{ rel: "canonical", href: "/stories" }],
  }),
  component: Stories,
});

function Stories() {
  const { stories } = Route.useLoaderData();
  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "Stories" }]}
        eyebrow="Stories"
        title="Starting point, journey, skills, confidence, participation."
        lead="We publish only accounts the organisation has already made public. Individual learner stories are added when photo and story consent is documented."
      >
        <Button asChild size="lg">
          <Link to="/donate">Help create more opportunities</Link>
        </Button>
      </PageHero>

      <Section>
        {stories.length === 0 ? (
          <InfoNote>No stories have been published yet. Please check back soon.</InfoNote>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {stories.map((s) => (
              <StoryCard key={s.slug} story={s} />
            ))}
          </div>
        )}
        <div className="mt-10 max-w-3xl">
          <InfoNote>
            We do not publish learners' medical details, family circumstances or identifying information. Photographs of
            identifiable individuals are used only where the organisation holds consent.
          </InfoNote>
        </div>
      </Section>
    </>
  );
}
