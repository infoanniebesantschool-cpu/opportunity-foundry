import { createFileRoute } from "@tanstack/react-router";
import { PageHero, Section, SectionHeading } from "@/components/site/primitives";
import { ProductCard } from "@/components/shop/ProductCard";
import { fetchProducts } from "@/lib/shopify";

export const Route = createFileRoute("/shop/")({
  loader: async () => ({ products: await fetchProducts(50) }),
  component: Shop,
  errorComponent: () => (
    <Section>
      <SectionHeading title="The shop is unavailable right now" lead="Please try again in a few minutes, or contact the office to order directly." />
    </Section>
  ),
  head: () => ({
    meta: [
      { title: "Shop — Handmade by our vocational units | Dr. Annie Besant Special (MR) School" },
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
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.node.id} product={product} />
            ))}
          </div>
        )}
      </Section>
    </>
  );
}
