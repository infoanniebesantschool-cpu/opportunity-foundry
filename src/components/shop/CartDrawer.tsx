import { useEffect, useState } from "react";
import { ShoppingBag, Minus, Plus, Trash2, ExternalLink, Loader2, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useSiteContent } from "@/hooks/useSiteContent";
import { isShopifyVariantId } from "@/lib/shop";
import { useCartStore } from "@/stores/cartStore";
import { formatMoney } from "@/lib/shopify";

export function CartDrawer() {
  const [isOpen, setIsOpen] = useState(false);
  const { items, isLoading, isSyncing, updateQuantity, removeItem, clearCart, getCheckoutUrl, syncCart } =
    useCartStore();
  const { primaryPhone, whatsappUrl } = useSiteContent();

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + parseFloat(item.price.amount) * item.quantity, 0);
  const currency = items[0]?.price.currencyCode ?? "INR";
  const hasLocalItems = items.some((item) => !isShopifyVariantId(item.variantId));
  const hasShopifyItems = items.some((item) => isShopifyVariantId(item.variantId));
  const checkoutUrl = getCheckoutUrl();

  const orderLines = items.map((item, index) => {
    const variantSuffix =
      item.variantTitle && item.variantTitle !== "Default Title" ? ` (${item.variantTitle})` : "";
    const lineTotal = formatMoney(parseFloat(item.price.amount) * item.quantity, item.price.currencyCode);
    return `${index + 1}. ${item.product.node.title}${variantSuffix} × ${item.quantity} = ${lineTotal}`;
  });
  const whatsappOrderHref = whatsappUrl(
    `Hello, I would like to place an order from the school shop:\n${orderLines.join("\n")}\nTotal: ${formatMoney(totalPrice, currency)}`,
  );

  useEffect(() => {
    if (isOpen) syncCart();
  }, [isOpen, syncCart]);

  const handleCheckout = () => {
    const checkoutUrl = getCheckoutUrl();
    if (checkoutUrl) {
      window.open(checkoutUrl, "_blank");
      setIsOpen(false);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="relative min-h-11 min-w-11"
          aria-label={`Shopping bag, ${totalItems} item${totalItems === 1 ? "" : "s"}`}
        >
          <ShoppingBag aria-hidden="true" />
          {totalItems > 0 ? (
            <Badge className="absolute -right-2 -top-2 flex size-5 items-center justify-center rounded-full p-0 text-xs">
              {totalItems}
            </Badge>
          ) : null}
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="flex h-full w-full flex-col sm:max-w-lg">
        <SheetHeader className="flex-shrink-0">
          <SheetTitle className="font-display text-xl">Your bag</SheetTitle>
          <SheetDescription>
            {totalItems === 0
              ? "Your bag is empty"
              : `${totalItems} item${totalItems !== 1 ? "s" : ""} — every purchase funds our vocational units.`}
          </SheetDescription>
        </SheetHeader>

        <div className="flex min-h-0 flex-1 flex-col pt-6">
          {items.length === 0 ? (
            <div className="flex flex-1 items-center justify-center">
              <div className="text-center">
                <ShoppingBag aria-hidden="true" className="mx-auto mb-4 size-12 text-muted-foreground" />
                <p className="text-muted-foreground">Your bag is empty</p>
              </div>
            </div>
          ) : (
            <>
              <div className="min-h-0 flex-1 overflow-y-auto pr-2">
                <ul className="space-y-4">
                  {items.map((item) => {
                    const image = item.product.node.images?.edges?.[0]?.node;
                    return (
                      <li key={item.variantId} className="flex gap-4 p-2">
                        <div className="size-16 flex-shrink-0 overflow-hidden rounded-md bg-secondary">
                          {image ? (
                            <img
                              src={image.url}
                              alt={image.altText ?? item.product.node.title}
                              className="size-full object-cover"
                            />
                          ) : null}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="truncate font-medium text-foreground">{item.product.node.title}</h3>
                          {item.selectedOptions.length > 0 ? (
                            <p className="text-sm text-muted-foreground">
                              {item.selectedOptions.map((option) => option.value).join(" • ")}
                            </p>
                          ) : null}
                          <p className="font-semibold">{formatMoney(item.price.amount, item.price.currencyCode)}</p>
                        </div>
                        <div className="flex flex-shrink-0 flex-col items-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8"
                            aria-label={`Remove ${item.product.node.title}`}
                            onClick={() => removeItem(item.variantId)}
                          >
                            <Trash2 aria-hidden="true" className="size-4" />
                          </Button>
                          <div className="flex items-center gap-1">
                            <Button
                              variant="outline"
                              size="icon"
                              className="size-8"
                              aria-label="Decrease quantity"
                              onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                            >
                              <Minus aria-hidden="true" className="size-3" />
                            </Button>
                            <span className="w-8 text-center text-sm">{item.quantity}</span>
                            <Button
                              variant="outline"
                              size="icon"
                              className="size-8"
                              aria-label="Increase quantity"
                              onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                            >
                              <Plus aria-hidden="true" className="size-3" />
                            </Button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="flex-shrink-0 space-y-3 border-t border-border bg-background pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-lg font-semibold">Total</span>
                  <span className="text-xl font-bold">{formatMoney(totalPrice, currency)}</span>
                </div>
                {hasLocalItems ? (
                  <>
                    <Button asChild className="w-full" size="lg" disabled={items.length === 0}>
                      <a href={whatsappOrderHref} target="_blank" rel="noopener noreferrer">
                        <MessageCircle aria-hidden="true" className="mr-2 size-4" />
                        Order via WhatsApp
                      </a>
                    </Button>
                    {hasShopifyItems && checkoutUrl ? (
                      <Button
                        onClick={handleCheckout}
                        variant="outline"
                        className="w-full"
                        disabled={isLoading || isSyncing}
                      >
                        <ExternalLink aria-hidden="true" className="mr-2 size-4" />
                        Checkout Shopify items
                      </Button>
                    ) : null}
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Confirmed directly by our office ({primaryPhone}).</span>
                      <button
                        type="button"
                        onClick={clearCart}
                        className="font-medium text-primary hover:underline"
                      >
                        Clear bag
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <Button
                      onClick={handleCheckout}
                      className="w-full"
                      size="lg"
                      disabled={items.length === 0 || isLoading || isSyncing || !checkoutUrl}
                    >
                      {isLoading || isSyncing ? (
                        <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                      ) : (
                        <>
                          <ExternalLink aria-hidden="true" className="mr-2 size-4" />
                          Secure checkout
                        </>
                      )}
                    </Button>
                    <p className="text-center text-xs text-muted-foreground">
                      Payment and delivery are handled securely by Shopify.
                    </p>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
