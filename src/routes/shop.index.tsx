import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { PageHero, Section, SectionHeading } from "@/components/site/primitives";
import { ProductCard } from "@/components/shop/ProductCard";
import { Input } from "@/components/ui/input";
import { getShopProducts } from "@/lib/shop";

export const Route = createFileRoute("/shop/")({
  loader: async () => ({ products: await getShopProducts(50) }),
  component: Shop,
  errorComponent: () => (
    <Section>
      <SectionHeading title="The shop is unavailable right now" lead="Please try again in a few minutes, or contact the office to order directly." />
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
        content: "Handloom, incense and crafts made in our vocational units. Every order supports skills and independence.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});

function Shop() {
  const { products } = Route.useLoaderData();
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [query, setQuery] = useState("");

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const p of products) {
      if (p.category) set.add(p.category);
    }
    return Array.from(set);
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== "all" && p.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        p.node.title.toLowerCase().includes(q) ||
        p.node.description.toLowerCase().includes(q) ||
        (p.category ?? "").toLowerCase().includes(q)
      );
    });
  }, [categoryFilter, products, query]);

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
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setCategoryFilter("all")}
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
                        onClick={() => setCategoryFilter(cat)}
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
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </div>
              </div>
            ) : null}

            {filteredProducts.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
                No products match your search. Try clearing the filter.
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
    </>
  );
}
