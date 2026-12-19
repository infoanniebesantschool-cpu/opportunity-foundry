import { Link } from "@tanstack/react-router";
import { Loader2, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useSiteContent } from "@/hooks/useSiteContent";
import { useCartStore } from "@/stores/cartStore";
import { formatMoney } from "@/lib/shopify";
import { hasConfirmedPrice } from "@/lib/product-pricing";
import { getProductPublicUrl, type ShopProduct } from "@/lib/shop";

export function ProductCard({ product }: { product: ShopProduct }) {
  const { whatsappUrl } = useSiteContent();
  const addItem = useCartStore((state) => state.addItem);
  const isLoading = useCartStore((state) => state.isLoading);

  const node = product.node;
  const image = node.images?.edges?.[0]?.node;
  const variant = node.variants?.edges?.find((v) => v.node.availableForSale)?.node
    ?? node.variants?.edges?.[0]?.node;
  const price = variant?.price ?? node.priceRange.minVariantPrice;
  const priced = hasConfirmedPrice(price.amount);
  const productReference = variant?.sku?.trim() || node.id;
  const productUrl = getProductPublicUrl(node.handle);
  const availabilityMessage = `Hi, I am interested in ${node.title}. Could you please share its current availability and price? Product SKU/ID: ${productReference}. Product page: ${productUrl}`;
  const whatsappHref = whatsappUrl(availabilityMessage);

  const handleAddToCart = async () => {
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
    <article className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card">
      <Link
        to="/product/$handle"
        params={{ handle: node.handle }}
        className="block aspect-[4/3] overflow-hidden bg-secondary"
      >
        {image ? (
          <img
            src={image.url}
            alt={image.altText ?? node.title}
            loading="lazy"
            className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : null}
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-lg text-foreground">
          <Link to="/product/$handle" params={{ handle: node.handle }} className="hover:underline">
            {node.title}
          </Link>
        </h3>
        {node.description ? (
          <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{node.description}</p>
        ) : null}
        <p className="mt-4 text-lg font-semibold text-foreground">
          {priced ? formatMoney(price.amount, price.currencyCode) : "Price coming soon"}
        </p>
        <div className="mt-5 flex gap-2">
          <Button onClick={handleAddToCart} disabled={isLoading || !priced || !variant?.availableForSale} className="flex-1">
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
          <Button asChild variant="outline">
            <Link to="/product/$handle" params={{ handle: node.handle }}>
              Details
            </Link>
          </Button>
        </div>
        <Button asChild variant="outline" className="mt-2 w-full">
          <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
            <MessageCircle aria-hidden="true" />
            Check Availability &amp; Price on WhatsApp
          </a>
        </Button>
      </div>
    </article>
  );
}
