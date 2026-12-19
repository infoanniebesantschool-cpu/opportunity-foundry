import { useEffect, useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Loader2, MessageCircle, Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import { Breadcrumbs, Section, SectionHeading } from "@/components/site/primitives";
import { ProductCard } from "@/components/shop/ProductCard";
import { Button } from "@/components/ui/button";
import { useSiteContent } from "@/hooks/useSiteContent";
import { useCartStore } from "@/stores/cartStore";
import { formatMoney } from "@/lib/shopify";
import { hasConfirmedPrice } from "@/lib/product-pricing";
import {
  getProductPublicUrl,
  getShopProductByHandle,
  getShopProducts,
  PUBLIC_SITE_ORIGIN,
} from "@/lib/shop";

export const Route = createFileRoute("/product/$handle")({
  loader: async ({ params }) => {
    const [product, allProducts] = await Promise.all([
      getShopProductByHandle(params.handle),
      getShopProducts(12),
    ]);
    if (!product) throw notFound();
    const related = allProducts
      .filter((p) => p.node.handle !== product.node.handle)
      .sort((a, b) => {
        const aSame = a.category && a.category === product.category ? 0 : 1;
        const bSame = b.category && b.category === product.category ? 0 : 1;
        return aSame - bSame;
      })
      .slice(0, 3);
    return { product, related };
  },
  component: ProductPage,
  errorComponent: () => (
    <Section>
      <SectionHeading title="We couldn't load this product" lead="Please head back to the shop and try again." />
      <Button asChild className="mt-6">
        <Link to="/shop">Back to shop</Link>
      </Button>
    </Section>
  ),
  notFoundComponent: () => (
    <Section>
      <SectionHeading title="Product not found" lead="This item may have sold out or been removed from the shop." />
      <Button asChild className="mt-6">
        <Link to="/shop">Back to shop</Link>
      </Button>
    </Section>
  ),
  head: ({ loaderData }) => {
    const node = loaderData?.product?.node;
    const title = node ? `${node.title} | Dr. Annie Besant Special School Shop` : "Shop";
    const description = node?.description?.slice(0, 155) || "Handmade goods from our vocational training units.";
    const image = node?.images?.edges?.[0]?.node?.url;
    const productUrl = node
      ? getProductPublicUrl(node.handle)
      : `${PUBLIC_SITE_ORIGIN}/shop`;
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
      scripts: node
        ? [
            {
              type: "application/ld+json",
              children: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "Product",
                name: node.title,
                description,
                url: productUrl,
                ...(image ? { image } : {}),
                ...(node.variants.edges[0]?.node &&
                hasConfirmedPrice(node.variants.edges[0].node.price.amount)
                  ? {
                      offers: {
                        "@type": "Offer",
                        price: node.variants.edges[0].node.price.amount,
                        priceCurrency: node.variants.edges[0].node.price.currencyCode,
                        availability: node.variants.edges[0].node.availableForSale
                          ? "https://schema.org/InStock"
                          : "https://schema.org/OutOfStock",
                        url: productUrl,
                      },
                    }
                  : {}),
              }),
            },
          ]
        : [],
    };
  },
});

function ProductPage() {
  const { product, related } = Route.useLoaderData();
  const { whatsappUrl } = useSiteContent();
  const node = product.node;
  const variants = node.variants.edges.map((edge) => edge.node);
  const defaultVariantId = variants.find((v) => v.availableForSale)?.id ?? variants[0]?.id ?? "";
  const [variantId, setVariantId] = useState(defaultVariantId);
  const [imageIdx, setImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setVariantId(variants.find((v) => v.availableForSale)?.id ?? variants[0]?.id ?? "");
    setImageIdx(0);
    setQuantity(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [node.id]);

  const variant = variants.find((v) => v.id === variantId) ?? variants[0];
  const priced = variant ? hasConfirmedPrice(variant.price.amount) : false;
  const canPurchase = Boolean(variant && priced && variant.availableForSale);
  const images = node.images.edges.map((e) => e.node);
  const image = images[imageIdx] ?? images[0];
  const productReference = variant?.sku?.trim() || node.id;
  const productUrl = getProductPublicUrl(node.handle);
  const availabilityMessage = `Hi, I am interested in ${node.title}. Could you please share its current availability and price? Product SKU/ID: ${productReference}. Product page: ${productUrl}`;
  const whatsappHref = whatsappUrl(availabilityMessage);

  const addItem = useCartStore((state) => state.addItem);
  const isLoading = useCartStore((state) => state.isLoading);

  const handleAdd = async () => {
    if (!variant || !priced || !variant.availableForSale) return;
    await addItem({
      product,
      variantId: variant.id,
      variantTitle: variant.title,
      price: variant.price,
      quantity,
      selectedOptions: variant.selectedOptions ?? [],
    });
    toast.success(`${quantity} × ${node.title} added to your bag`, { position: "top-center" });
  };

  return (
    <>
      <Section>
        <Breadcrumbs items={[{ label: "Shop", to: "/shop" }, { label: node.title }]} />
        <div className="mt-10 grid gap-12 lg:grid-cols-2">
          <div className="space-y-4">
            <div className="aspect-square overflow-hidden rounded-lg bg-secondary">
              {image ? (
                <img src={image.url} alt={image.altText ?? node.title} className="size-full object-cover" />
              ) : null}
            </div>
            {images.length > 1 ? (
              <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
                {images.map((img, idx) => (
                  <button
                    key={`${img.url}-${idx}`}
                    type="button"
                    aria-label={`View image ${idx + 1} of ${images.length} for ${node.title}`}
                    aria-pressed={idx === imageIdx}
                    onClick={() => setImageIdx(idx)}
                    className={`overflow-hidden rounded-md border-2 transition-colors ${
                      idx === imageIdx ? "border-primary" : "border-transparent"
                    }`}
                  >
                    <img
                      src={img.url}
                      alt={img.altText ?? node.title}
                      loading="lazy"
                      className="aspect-square w-full object-cover"
                    />
                  </button>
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

            {canPurchase ? (
              <div className="mt-8 flex items-center gap-3">
                <span className="text-sm font-medium text-foreground">Quantity</span>
                <div className="inline-flex items-center rounded-md border border-input">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-10 rounded-r-none"
                    aria-label="Decrease quantity"
                    disabled={quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  >
                    <Minus aria-hidden="true" className="size-4" />
                  </Button>
                  <span className="w-10 text-center text-sm font-semibold" aria-live="polite">
                    {quantity}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-10 rounded-l-none"
                    aria-label="Increase quantity"
                    onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                  >
                    <Plus aria-hidden="true" className="size-4" />
                  </Button>
                </div>
              </div>
            ) : null}

            <div className="mt-8 flex flex-wrap gap-3">
              <Button
                size="lg"
                className="w-full sm:w-auto"
                disabled={isLoading || !canPurchase}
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
              <Button asChild size="lg" variant="outline" className="w-full sm:w-auto">
                <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
                  <MessageCircle aria-hidden="true" />
                  Check Availability &amp; Price on WhatsApp
                </a>
              </Button>
            </div>

            <p className="mt-6 text-sm text-muted-foreground">
              Made in our vocational training units. Proceeds fund materials, training and student stipends.
            </p>
          </div>
        </div>
      </Section>

      {related.length > 0 ? (
        <Section tone="sand">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading eyebrow="Explore more" title="You may also like" />
            <Button asChild variant="outline">
              <Link to="/shop">View all products</Link>
            </Button>
          </div>
          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ProductCard key={item.node.id} product={item} />
            ))}
          </div>
        </Section>
      ) : null}
    </>
  );
}
