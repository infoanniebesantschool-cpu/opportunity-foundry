import { useState } from "react";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Breadcrumbs, Section, SectionHeading } from "@/components/site/primitives";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/stores/cartStore";
import { fetchProductByHandle, formatMoney } from "@/lib/shopify";
import { hasConfirmedPrice } from "@/lib/product-pricing";

export const Route = createFileRoute("/product/$handle")({
  loader: async ({ params }) => {
    const product = await fetchProductByHandle(params.handle);
    if (!product) throw notFound();
    return { product };
  },
  component: ProductPage,
  errorComponent: () => (
    <Section>
      <SectionHeading title="We couldn't load this product" lead="Please head back to the shop and try again." />
    </Section>
  ),
  notFoundComponent: () => (
    <Section>
      <SectionHeading title="Product not found" lead="This item may have sold out or been removed from the shop." />
    </Section>
  ),
  head: ({ loaderData }) => {
    const node = loaderData?.product?.node;
    const title = node ? `${node.title} | Dr. Annie Besant Special School Shop` : "Shop";
    const description = node?.description?.slice(0, 155) || "Handmade goods from our vocational training units.";
    const image = node?.images?.edges?.[0]?.node?.url;
    const productUrl = node
      ? `https://ability-unlocked-platform.lovable.app/product/${encodeURIComponent(node.handle)}`
      : "https://ability-unlocked-platform.lovable.app/shop";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "product" },
        { property: "og:url", content: productUrl },
        { name: "twitter:card", content: "summary_large_image" },
        ...(image
          ? [
              { property: "og:image", content: image },
              { name: "twitter:image", content: image },
            ]
          : []),
      ],
      links: node ? [{ rel: "canonical", href: productUrl }] : [],
    };
  },
});

function ProductPage() {
  const { product } = Route.useLoaderData();
  const node = product.node;
  const variants = node.variants.edges.map((edge) => edge.node);
  const [variantId, setVariantId] = useState(
    variants.find((v) => v.availableForSale)?.id ?? variants[0]?.id ?? "",
  );
  const variant = variants.find((v) => v.id === variantId) ?? variants[0];
  const priced = variant ? hasConfirmedPrice(variant.price.amount) : false;
  const image = node.images.edges[0]?.node;

  const addItem = useCartStore((state) => state.addItem);
  const isLoading = useCartStore((state) => state.isLoading);

  const handleAdd = async () => {
    if (!variant || !priced || !variant.availableForSale) return;
    await addItem({
      product,
      variantId: variant.id,
      variantTitle: variant.title,
      price: variant.price,
      quantity: 1,
      selectedOptions: variant.selectedOptions ?? [],
    });
    toast.success(`${node.title} added to your bag`, { position: "top-center" });
  };

  return (
    <Section>
      <Breadcrumbs items={[{ label: "Shop", to: "/shop" }, { label: node.title }]} />
      <div className="mt-10 grid gap-12 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="aspect-square overflow-hidden rounded-lg bg-secondary">
            {image ? (
              <img src={image.url} alt={image.altText ?? node.title} className="size-full object-cover" />
            ) : null}
          </div>
          {node.images.edges.length > 1 ? (
            <div className="grid grid-cols-4 gap-3">
              {node.images.edges.slice(1, 5).map((edge) => (
                <img
                  key={edge.node.url}
                  src={edge.node.url}
                  alt={edge.node.altText ?? node.title}
                  loading="lazy"
                  className="aspect-square w-full rounded-md object-cover"
                />
              ))}
            </div>
          ) : null}
        </div>

        <div>
          <h1 className="font-display text-3xl text-foreground md:text-4xl">{node.title}</h1>
          {variant ? (
            <p className="mt-4 text-2xl font-semibold text-foreground">
              {priced ? formatMoney(variant.price.amount, variant.price.currencyCode) : "Price coming soon"}
            </p>
          ) : null}
          {node.description ? (
            <p className="mt-6 whitespace-pre-line prose-body">{node.description}</p>
          ) : null}

          {variants.length > 1 ? (
            <fieldset className="mt-8">
              <legend className="text-sm font-medium text-foreground">Choose an option</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {variants.map((v) => (
                  <Button
                    key={v.id}
                    type="button"
                    variant={v.id === variantId ? "default" : "outline"}
                    disabled={!v.availableForSale}
                    onClick={() => setVariantId(v.id)}
                  >
                    {v.title}
                  </Button>
                ))}
              </div>
            </fieldset>
          ) : null}

          <Button
            size="lg"
            className="mt-8 w-full sm:w-auto"
            disabled={isLoading || !priced || !variant?.availableForSale}
            onClick={handleAdd}
          >
            {isLoading ? (
              <Loader2 aria-hidden="true" className="size-4 animate-spin" />
            ) : !priced ? (
              "Price pending"
            ) : variant?.availableForSale ? (
              "Add to bag"
            ) : (
              "Sold out"
            )}
          </Button>

          <p className="mt-6 text-sm text-muted-foreground">
            Made in our vocational training units. Proceeds fund materials, training and student stipends.
          </p>
        </div>
      </div>
    </Section>
  );
}
