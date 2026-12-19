import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { InfoNote, PageHero, Section } from "@/components/site/primitives";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { getGallery } from "@/lib/cms";

const title = "Gallery | Dr. Annie Besant Special School, Narmadapuram";
const description =
  "Photographs of learning, skill development, vocational work and the campus at Dr. Annie Besant Special School.";

export const Route = createFileRoute("/gallery")({
  loader: async () => ({ gallery: await getGallery() }),
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: "/gallery" },
    ],
    links: [{ rel: "canonical", href: "/gallery" }],
  }),
  errorComponent: () => (
    <Section>
      <InfoNote>The gallery could not be loaded right now. Please refresh the page.</InfoNote>
    </Section>
  ),
  component: Gallery,
});

function Gallery() {
  const { gallery } = Route.useLoaderData();
  const [filter, setFilter] = useState("All");
  const [open, setOpen] = useState<number | null>(null);
  const categories = ["All", ...Array.from(new Set(gallery.map((g) => g.category)))];
  const items = filter === "All" ? gallery : gallery.filter((g) => g.category === filter);
  const active = open != null ? items[open] : null;

  useEffect(() => {
    if (open == null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        setOpen((o) => (o == null ? o : Math.max(0, o - 1)));
      } else if (e.key === "ArrowRight") {
        setOpen((o) => (o == null ? o : Math.min(items.length - 1, o + 1)));
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [items.length, open]);

  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "Gallery" }]}
        eyebrow="Gallery"
        title="The work, as it looks"
        lead="Learning, skill development, vocational activity and the campus."
      />
      <Section>
        <div role="group" aria-label="Filter gallery" className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <Button
              key={c}
              variant={filter === c ? "default" : "outline"}
              size="sm"
              aria-pressed={filter === c}
              onClick={() => {
                setFilter(c);
                setOpen(null);
              }}
            >
              {c}
            </Button>
          ))}
        </div>

        {items.length === 0 ? (
          <div className="mt-10 max-w-3xl">
            <InfoNote>No photographs have been published yet.</InfoNote>
          </div>
        ) : (
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((g, i) => (
              <li key={g.src + g.caption}>
                <button
                  type="button"
                  onClick={() => setOpen(i)}
                  className="group block w-full overflow-hidden rounded-lg border border-border bg-card text-left shadow-soft transition-shadow hover:shadow-lift"
                >
                  <span className="block aspect-[4/3] overflow-hidden bg-muted">
                    <img
                      src={g.src}
                      alt={g.alt}
                      loading="lazy"
                      width={1200}
                      height={900}
                      className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </span>
                  <span className="block p-5 text-sm leading-relaxed text-muted-foreground">{g.caption}</span>
                </button>
              </li>
            ))}
          </ul>
        )}

        <Dialog open={active != null} onOpenChange={(o) => !o && setOpen(null)}>
          <DialogContent className="max-w-4xl">
            {active ? (
              <>
                <DialogTitle className="font-display text-lg">{active.caption}</DialogTitle>
                <DialogDescription className="sr-only">{active.alt}</DialogDescription>
                <img src={active.src} alt={active.alt} className="w-full rounded-md object-contain" />
                <div className="flex items-center justify-between gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={open === 0}
                    onClick={() => setOpen((o) => (o == null ? o : Math.max(0, o - 1)))}
                  >
                    Previous
                  </Button>
                  <span className="text-xs font-medium text-muted-foreground" aria-live="polite">
                    {(open ?? 0) + 1} / {items.length}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={open === items.length - 1}
                    onClick={() => setOpen((o) => (o == null ? o : Math.min(items.length - 1, o + 1)))}
                  >
                    Next
                  </Button>
                </div>
              </>
            ) : null}
          </DialogContent>
        </Dialog>
      </Section>
    </>
  );
}
