import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import { mediaUrl } from "@/lib/cms";
import { hasConfirmedPrice } from "@/lib/product-pricing";
import {
  PRODUCT_BY_HANDLE_QUERY,
  SHOPIFY_STOREFRONT_TOKEN,
  SHOPIFY_STOREFRONT_URL,
  STOREFRONT_QUERY,
  type ShopifyProduct,
} from "@/lib/shopify";

export const PUBLIC_SITE_ORIGIN = "https://anniebesantschool.in";

export function getProductPublicUrl(handle: string): string {
  return `${PUBLIC_SITE_ORIGIN}/product/${encodeURIComponent(handle)}`;
}

export function isShopifyVariantId(variantId: string): boolean {
  return variantId.startsWith("gid://shopify/");
}

export type CmsProductImage = {
  url: string;
  altText?: string | null;
};

export type CmsProductVariant = {
  id: string;
  title: string;
  price: string;
  currencyCode: string;
  sku: string | null;
  availableForSale: boolean;
  selectedOptions: Array<{ name: string; value: string }>;
};

export type CmsProductRow = {
  id: string;
  handle: string;
  title: string;
  description: string;
  category: string;
  price: number;
  currency_code: string;
  sku: string | null;
  available_for_sale: boolean;
  images: Json;
  variants: Json;
  shopify_product_id: string | null;
  sort_order: number;
  published: boolean;
  created_at: string;
  updated_at: string;
};

export type ShopProduct = ShopifyProduct & {
  source?: "cms" | "shopify";
  category?: string;
  cmsId?: string;
  published?: boolean;
  sortOrder?: number;
};

export type ShopConfig = {
  hiddenShopifyHandles: string[];
};

const DEFAULT_SHOP_CONFIG: ShopConfig = {
  hiddenShopifyHandles: [],
};

export function parseProductImages(raw: Json | unknown): CmsProductImage[] {
  if (!Array.isArray(raw)) return [];
  const parsed: CmsProductImage[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const rec = item as Record<string, unknown>;
    const url = typeof rec["url"] === "string" ? rec["url"].trim() : "";
    if (!url) continue;
    const altText = typeof rec["altText"] === "string" ? rec["altText"] : null;
    parsed.push({ url, altText });
  }
  return parsed;
}

export function normalizePriceAmount(raw: string | number | null | undefined): string {
  const num = typeof raw === "number" ? raw : Number(raw);
  if (!Number.isFinite(num) || num <= 0) return "0.00";
  return num.toFixed(2);
}

export function parseProductVariants(
  raw: Json | unknown,
  fallback: {
    productId: string;
    price: number;
    currencyCode: string;
    sku: string | null;
    availableForSale: boolean;
  },
): CmsProductVariant[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    return [
      {
        id: `cms-variant:${fallback.productId}:default`,
        title: "Default Title",
        price: normalizePriceAmount(fallback.price),
        currencyCode: fallback.currencyCode || "INR",
        sku: fallback.sku ?? null,
        availableForSale: Boolean(fallback.availableForSale),
        selectedOptions: [],
      },
    ];
  }

  const list: CmsProductVariant[] = [];
  raw.forEach((item, idx) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) return;
    const rec = item as Record<string, unknown>;
    const title =
      typeof rec["title"] === "string" && rec["title"].trim()
        ? rec["title"].trim()
        : `Option ${idx + 1}`;
    const id =
      typeof rec["id"] === "string" && rec["id"].trim()
        ? rec["id"].trim()
        : `cms-variant:${fallback.productId}:${idx}`;
    const priceRaw = rec["price"];
    const price = normalizePriceAmount(
      typeof priceRaw === "string" || typeof priceRaw === "number" ? priceRaw : fallback.price,
    );
    const currencyCode =
      typeof rec["currencyCode"] === "string" && rec["currencyCode"].trim()
        ? rec["currencyCode"].trim().toUpperCase()
        : fallback.currencyCode || "INR";
    const sku =
      typeof rec["sku"] === "string" && rec["sku"].trim() ? rec["sku"].trim() : null;
    const availableForSale =
      typeof rec["availableForSale"] === "boolean"
        ? rec["availableForSale"]
        : Boolean(fallback.availableForSale);
    const rawOptions = Array.isArray(rec["selectedOptions"]) ? rec["selectedOptions"] : [];
    const selectedOptions = rawOptions
      .filter(
        (opt): opt is { name: string; value: string } =>
          Boolean(opt) &&
          typeof opt === "object" &&
          typeof (opt as Record<string, unknown>)["name"] === "string" &&
          typeof (opt as Record<string, unknown>)["value"] === "string",
      )
      .map((opt) => ({ name: opt.name, value: opt.value }));

    list.push({
      id,
      title,
      price,
      currencyCode,
      sku,
      availableForSale,
      selectedOptions:
        selectedOptions.length > 0 ? selectedOptions : [{ name: "Option", value: title }],
    });
  });

  if (list.length === 0) {
    return parseProductVariants([], fallback);
  }
  return list;
}

export function cmsProductToShopProduct(row: CmsProductRow): ShopProduct {
  const images = parseProductImages(row.images).map((img) => ({
    node: {
      url: mediaUrl(img.url) ?? img.url,
      altText: img.altText ?? row.title,
    },
  }));

  const variants = parseProductVariants(row.variants, {
    productId: row.id,
    price: Number(row.price ?? 0),
    currencyCode: row.currency_code || "INR",
    sku: row.sku ?? null,
    availableForSale: row.available_for_sale,
  });

  const pricedVariants = variants.filter((v) => hasConfirmedPrice(v.price));
  const minVariant =
    pricedVariants.length > 0
      ? pricedVariants.reduce((min, v) =>
          Number(v.price) < Number(min.price) ? v : min,
        )
      : variants[0];

  const optionMap = new Map<string, Set<string>>();
  for (const v of variants) {
    for (const opt of v.selectedOptions) {
      if (!optionMap.has(opt.name)) optionMap.set(opt.name, new Set());
      optionMap.get(opt.name)?.add(opt.value);
    }
  }

  return {
    source: "cms",
    cmsId: row.id,
    category: row.category || "Vocational Crafts",
    published: row.published,
    sortOrder: row.sort_order,
    node: {
      id: row.shopify_product_id || `cms:${row.id}`,
      title: row.title,
      description: row.description ?? "",
      handle: row.handle,
      priceRange: {
        minVariantPrice: {
          amount: minVariant?.price ?? "0.00",
          currencyCode: minVariant?.currencyCode ?? (row.currency_code || "INR"),
        },
      },
      images: { edges: images },
      variants: {
        edges: variants.map((v) => ({
          node: {
            id: v.id,
            title: v.title,
            price: { amount: v.price, currencyCode: v.currencyCode },
            sku: v.sku,
            availableForSale: v.availableForSale,
            selectedOptions: v.selectedOptions,
          },
        })),
      },
      options: Array.from(optionMap.entries()).map(([name, values]) => ({
        name,
        values: Array.from(values),
      })),
    },
  };
}

export async function getShopConfig(): Promise<ShopConfig> {
  try {
    const { data, error } = await supabase
      .from("site_content")
      .select("content")
      .eq("section_key", "shop_config")
      .maybeSingle();
    if (error || !data?.content || typeof data.content !== "object" || Array.isArray(data.content)) {
      return DEFAULT_SHOP_CONFIG;
    }
    const rec = data.content as Record<string, unknown>;
    const rawHandles = Array.isArray(rec["hiddenShopifyHandles"]) ? rec["hiddenShopifyHandles"] : [];
    const hiddenShopifyHandles = rawHandles.filter(
      (h): h is string => typeof h === "string" && h.trim().length > 0,
    );
    return { hiddenShopifyHandles };
  } catch {
    return DEFAULT_SHOP_CONFIG;
  }
}

export async function saveShopConfig(config: ShopConfig, updatedBy?: string): Promise<void> {
  const uniqueHandles = Array.from(
    new Set(config.hiddenShopifyHandles.map((h) => h.trim()).filter(Boolean)),
  );
  const { error } = await supabase.from("site_content").upsert(
    {
      section_key: "shop_config",
      content: { hiddenShopifyHandles: uniqueHandles } as unknown as NonNullable<Json>,
      updated_by: updatedBy ?? null,
    },
    { onConflict: "section_key" },
  );
  if (error) throw new Error(error.message);
}

/**
 * Fetches products directly from Shopify Storefront API without showing toast errors
 * or crashing if the store is offline / unpaid (402).
 */
export async function fetchShopifyCatalogueSafe(first = 50): Promise<ShopProduct[]> {
  try {
    const response = await fetch(SHOPIFY_STOREFRONT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Storefront-Access-Token": SHOPIFY_STOREFRONT_TOKEN,
      },
      body: JSON.stringify({ query: STOREFRONT_QUERY, variables: { first } }),
    });
    if (!response.ok) return [];
    const data = await response.json();
    if (data?.errors) return [];
    const edges = (data?.data?.products?.edges ?? []) as ShopifyProduct[];
    return edges.map((p) => ({ ...p, source: "shopify" as const }));
  } catch {
    return [];
  }
}

export async function fetchShopifyProductByHandleSafe(handle: string): Promise<ShopProduct | null> {
  try {
    const response = await fetch(SHOPIFY_STOREFRONT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Storefront-Access-Token": SHOPIFY_STOREFRONT_TOKEN,
      },
      body: JSON.stringify({ query: PRODUCT_BY_HANDLE_QUERY, variables: { handle } }),
    });
    if (!response.ok) return null;
    const data = await response.json();
    if (data?.errors) return null;
    const node = data?.data?.product as ShopifyProduct["node"] | null | undefined;
    return node ? { node, source: "shopify" } : null;
  } catch {
    return null;
  }
}

/**
 * Public shop catalogue loader: merges published `cms_products` with any non-hidden
 * Shopify storefront items. CMS items always take precedence by `handle`.
 */
export async function getShopProducts(first = 50): Promise<ShopProduct[]> {
  const [cmsRes, config, shopifyProducts] = await Promise.all([
    supabase
      .from("cms_products")
      .select("*")
      .eq("published", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false }),
    getShopConfig(),
    fetchShopifyCatalogueSafe(first),
  ]);

  const cmsRows = !cmsRes.error && cmsRes.data ? (cmsRes.data as CmsProductRow[]) : [];
  const cmsProducts = cmsRows.map(cmsProductToShopProduct);

  const seenHandles = new Set(cmsProducts.map((p) => p.node.handle));
  const hiddenHandles = new Set(config.hiddenShopifyHandles);

  const merged: ShopProduct[] = [...cmsProducts];
  for (const sp of shopifyProducts) {
    if (seenHandles.has(sp.node.handle) || hiddenHandles.has(sp.node.handle)) continue;
    merged.push(sp);
  }

  return merged;
}

export async function getShopProductByHandle(handle: string): Promise<ShopProduct | null> {
  try {
    const { data, error } = await supabase
      .from("cms_products")
      .select("*")
      .eq("handle", handle)
      .eq("published", true)
      .maybeSingle();

    if (!error && data) {
      return cmsProductToShopProduct(data as CmsProductRow);
    }
  } catch {
    // Fall through to Shopify lookup if cms_products is not yet migrated.
  }

  const config = await getShopConfig();
  if (config.hiddenShopifyHandles.includes(handle)) {
    return null;
  }

  return fetchShopifyProductByHandleSafe(handle);
}

export async function uploadProductImage(file: File): Promise<string> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
  const path = `products/${crypto.randomUUID()}-${safeName}`;

  const { error: siteAssetsError } = await supabase.storage
    .from("site-assets")
    .upload(path, file, { upsert: false });

  if (!siteAssetsError) {
    const { data } = supabase.storage.from("site-assets").getPublicUrl(path);
    return data.publicUrl;
  }

  const fallbackPath = `cms_products/${crypto.randomUUID()}-${safeName}`;
  const { error: fallbackError } = await supabase.storage
    .from("cms-media")
    .upload(fallbackPath, file, { upsert: false });

  if (fallbackError) {
    throw new Error(fallbackError.message);
  }
  return fallbackPath;
}
