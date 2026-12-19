import { useMemo } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Gift, MessageCircle, Search, X } from "lucide-react";
import { z } from "zod";
import { PageHero, Section, SectionHeading } from "@/components/site/primitives";
import { ProductCard } from "@/components/shop/ProductCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSiteContent } from "@/hooks/useSiteContent";
import { getShopProducts } from "@/lib/shop";

const shopSearchSchema = z.object({
  category: z.string().optional(),
  q: z.string().optional(),
});

export const Route = createFileRoute("/shop/")({
  validateSearch: shopSearchSchema,
  loader: async () => ({ products: await getShopProducts(50) }),
  component: Shop,
  errorComponent: () => (
    <Section>
      <SectionHeading
        title="The shop is unavailable right now"
        lead="Please try again in a few minutes, or contact the office to order directly."
      />
    </Section>
  ),
  head: () => ({
    meta: [
      { title: "Shop — Handmade by our vocational units | Dr. Annie Besant Special School" },
      {
        name: "description",
        content:
          "Buy handloom, incense and seasonal crafts made by young people in our vocational training units. Every order funds skills, wages and independence.",
      },
      { property: "og:title", content: "Shop handmade goods made by our students" },
      {
        property: "og:description",
        content:
          "Handloom, incense and crafts made in our vocational units. Every order supports skills and independence.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});

function Shop() {
  const { products } = Route.useLoaderData();
  const { category, q } = Route.useSearch();
  const navigate = useNavigate({ from: "/shop/" });
  const { whatsappUrl } = useSiteContent();

  const categoryFilter = category && category.trim() ? category : "all";
  const query = q ?? "";

  const updateSearch = (patch: { category?: string; q?: string }) => {
    void navigate({
      search: (prev) => {
        const nextCategory = patch.category !== undefined ? patch.category : prev.category;
        const nextQ = patch.q !== undefined ? patch.q : prev.q;
        return {
          category: nextCategory && nextCategory !== "all" ? nextCategory : undefined,
          q: nextQ && nextQ.length > 0 ? nextQ : undefined,
        };
      },
      replace: true,
    });
  };

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const p of products) {
      if (p.category) set.add(p.category);
    }
    return Array.from(set);
  }, [products]);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== "all" && p.category !== categoryFilter) return false;
      if (!normalizedQuery) return true;
      return (
        p.node.title.toLowerCase().includes(normalizedQuery) ||
        p.node.description.toLowerCase().includes(normalizedQuery) ||
        (p.category ?? "").toLowerCase().includes(normalizedQuery)
      );
    });
  }, [categoryFilter, products, query]);

  const bulkWhatsappHref = whatsappUrl(
    "Hello, I am interested in bulk / corporate gifting hampers made by the vocational units at Dr. Annie Besant Special School. Could you share options, lead times and pricing?",
  );

  const hasFilters = categoryFilter !== "all" || query.trim().length > 0;

  return (
    <>
      <PageHero
        eyebrow="Skills you can hold"
        title="Shop handmade goods from our vocational units"
        lead="Handloom, incense and seasonal crafts are made by young people learning a trade. Every order pays for materials, training and stipends."
        breadcrumbs={[{ label: "Shop" }]}
      />
      <Section>
        {products.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border p-12 text-center">
            <h2 className="font-display text-xl text-foreground">No products found</h2>
            <p className="mt-3 text-muted-foreground">
              Our shop is being stocked. Please check back soon or contact the office to order directly.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {products.length > 3 || categories.length > 1 ? (
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                {categories.length > 1 ? (
                  <div className="flex flex-wrap gap-2" role="group" aria-label="Filter products by category">
                    <button
                      type="button"
                      aria-pressed={categoryFilter === "all"}
                      onClick={() => updateSearch({ category: "all" })}
                      className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                        categoryFilter === "all"
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                      }`}
                    >
                      All ({products.length})
                    </button>
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        aria-pressed={categoryFilter === cat}
                        onClick={() => updateSearch({ category: cat })}
                        className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                          categoryFilter === cat
                            ? "bg-primary text-primary-foreground"
                            : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div />
                )}

                <div className="relative w-full sm:w-64">
                  <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute left-2.5 top-2.5 size-4 text-muted-foreground"
                  />
                  <Input
                    type="search"
                    aria-label="Search shop products"
                    placeholder="Search products…"
                    className="h-9 pl-8 text-sm"
                    value={query}
                    onChange={(e) => updateSearch({ q: e.target.value })}
                  />
                </div>
              </div>
            ) : null}

            {filteredProducts.length === 0 ? (
              <div className="space-y-4 rounded-lg border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
                <p>No products match your search. Try clearing the filter.</p>
                {hasFilters ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => updateSearch({ category: "all", q: "" })}
                  >
                    <X aria-hidden="true" className="size-3.5" />
                    Clear filters
                  </Button>
                ) : null}
              </div>
            ) : (
              <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.node.id} product={product} />
                ))}
              </div>
            )}
          </div>
        )}
      </Section>

      <Section tone="sand">
        <div className="flex flex-col gap-6 rounded-xl border border-border bg-card p-6 shadow-soft md:flex-row md:items-center md:justify-between md:p-8">
          <div className="max-w-2xl">
            <p className="eyebrow inline-flex items-center gap-1.5 text-primary">
              <Gift aria-hidden="true" className="size-3.5 text-gold" />
              Bulk &amp; corporate gifting
            </p>
            <h2 className="mt-2 font-display text-2xl text-foreground">
              Ordering festive hampers, Diwali gifts, or conference kits?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Our vocational units prepare custom small-batch orders of handloom mats, pouches, candles, incense, and
              paper bags. Reach out early so learners can craft your order with care.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Button asChild size="lg">
              <a href={bulkWhatsappHref} target="_blank" rel="noopener noreferrer">
                <MessageCircle aria-hidden="true" />
                Request quote on WhatsApp
              </a>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/contact">Contact the office</Link>
            </Button>
          </div>
        </div>
      </Section>
    </>
  );
}
