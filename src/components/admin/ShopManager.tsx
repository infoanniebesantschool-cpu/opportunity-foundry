import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  ExternalLink,
  ImagePlus,
  Loader2,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { PrivateCmsMediaPreview } from "@/components/admin/PrivateCmsMediaPreview";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import { slugify } from "@/lib/blog-types";
import { hasConfirmedPrice } from "@/lib/product-pricing";
import {
  cmsProductToShopProduct,
  fetchShopifyCatalogueSafe,
  getShopConfig,
  normalizePriceAmount,
  parseProductImages,
  parseProductVariants,
  saveShopConfig,
  uploadProductImage,
  type CmsProductImage,
  type CmsProductRow,
  type ShopProduct,
} from "@/lib/shop";
import { formatMoney } from "@/lib/shopify";

const PRODUCT_CATEGORIES = [
  "Handloom",
  "Incense & Natural",
  "Festive & Candles",
  "Paper & Stationery",
  "Bamboo & Crafts",
  "Vocational Crafts",
] as const;

type VariantDraft = {
  id: string;
  title: string;
  price: string;
  currencyCode: string;
  sku: string;
  availableForSale: boolean;
};

type ProductDraft = {
  cmsId?: string;
  source: "cms" | "shopify";
  originalHandle?: string;
  shopifyProductId: string | null;
  title: string;
  handle: string;
  category: string;
  description: string;
  price: string;
  currencyCode: string;
  sku: string;
  availableForSale: boolean;
  published: boolean;
  sortOrder: number;
  images: CmsProductImage[];
  variants: VariantDraft[];
};

type ManagedShopItem = {
  key: string;
  source: "cms" | "shopify";
  cmsRow?: CmsProductRow;
  product: ShopProduct;
  published: boolean;
  availableForSale: boolean;
  priceAmount: string;
  currencyCode: string;
  sku: string | null;
  category: string;
  sortOrder: number;
};

type FilterMode = "all" | "published" | "draft" | "unpriced" | "sold_out";

const MIGRATION_SQL_SNIPPET = `-- Run in Supabase SQL Editor (from supabase/migrations/20261210140000_create_cms_products.sql)
create table if not exists public.cms_products (
  id uuid primary key default gen_random_uuid(),
  handle text not null unique,
  title text not null check (length(trim(title)) > 0),
  description text not null default '',
  category text not null default 'Vocational Crafts',
  price numeric(10, 2) not null default 0 check (price >= 0),
  currency_code text not null default 'INR',
  sku text,
  available_for_sale boolean not null default true,
  images jsonb not null default '[]'::jsonb,
  variants jsonb not null default '[]'::jsonb,
  shopify_product_id text,
  sort_order int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);`;

function emptyDraft(nextSortOrder = 0): ProductDraft {
  return {
    source: "cms",
    shopifyProductId: null,
    title: "",
    handle: "",
    category: "Vocational Crafts",
    description: "",
    price: "0",
    currencyCode: "INR",
    sku: "",
    availableForSale: true,
    published: true,
    sortOrder: nextSortOrder,
    images: [],
    variants: [],
  };
}

function isMissingTableError(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    lower.includes("cms_products") &&
    (lower.includes("does not exist") ||
      lower.includes("schema cache") ||
      lower.includes("could not find the table"))
  );
}

function shopifyProductToDraft(product: ShopProduct, sortOrder: number): ProductDraft {
  const node = product.node;
  const variants = node.variants.edges.map((e) => e.node);
  const firstVariant = variants[0];
  const hasMultipleRealVariants =
    variants.length > 1 ||
    (variants.length === 1 && firstVariant && firstVariant.title !== "Default Title");

  return {
    source: "shopify",
    originalHandle: node.handle,
    shopifyProductId: node.id,
    title: node.title,
    handle: node.handle,
    category: product.category || "Vocational Crafts",
    description: node.description ?? "",
    price: firstVariant?.price.amount ?? node.priceRange.minVariantPrice.amount ?? "0",
    currencyCode: firstVariant?.price.currencyCode ?? node.priceRange.minVariantPrice.currencyCode ?? "INR",
    sku: firstVariant?.sku ?? "",
    availableForSale: variants.some((v) => v.availableForSale),
    published: true,
    sortOrder,
    images: node.images.edges.map((e) => ({
      url: e.node.url,
      altText: e.node.altText ?? node.title,
    })),
    variants: hasMultipleRealVariants
      ? variants.map((v, idx) => ({
          id: `cms-variant:imported:${idx}-${crypto.randomUUID().slice(0, 6)}`,
          title: v.title,
          price: v.price.amount,
          currencyCode: v.price.currencyCode,
          sku: v.sku ?? "",
          availableForSale: v.availableForSale,
        }))
      : [],
  };
}

function cmsRowToDraft(row: CmsProductRow): ProductDraft {
  const images = parseProductImages(row.images);
  const parsedVariants = parseProductVariants(row.variants, {
    productId: row.id,
    price: Number(row.price ?? 0),
    currencyCode: row.currency_code || "INR",
    sku: row.sku ?? null,
    availableForSale: row.available_for_sale,
  });

  const hasCustomVariants =
    Array.isArray(row.variants) &&
    row.variants.length > 0;

  return {
    cmsId: row.id,
    source: "cms",
    originalHandle: row.handle,
    shopifyProductId: row.shopify_product_id,
    title: row.title,
    handle: row.handle,
    category: row.category || "Vocational Crafts",
    description: row.description ?? "",
    price: String(Number(row.price ?? 0)),
    currencyCode: row.currency_code || "INR",
    sku: row.sku ?? "",
    availableForSale: row.available_for_sale,
    published: row.published,
    sortOrder: row.sort_order,
    images,
    variants: hasCustomVariants
      ? parsedVariants.map((v) => ({
          id: v.id,
          title: v.title,
          price: v.price,
          currencyCode: v.currencyCode,
          sku: v.sku ?? "",
          availableForSale: v.availableForSale,
        }))
      : [],
  };
}

export function ShopManager() {
  const [items, setItems] = useState<ManagedShopItem[]>([]);
  const [hiddenHandles, setHiddenHandles] = useState<string[]>([]);
  const [shopifyHandles, setShopifyHandles] = useState<Set<string>>(new Set());
  const [tableMissing, setTableMissing] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  const [filter, setFilter] = useState<FilterMode>("all");
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState<ProductDraft | null>(null);
  const [handleManuallyEdited, setHandleManuallyEdited] = useState(false);
  const [imageUrlInput, setImageUrlInput] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [cmsRes, config, shopifyList] = await Promise.all([
        supabase
          .from("cms_products")
          .select("*")
          .order("sort_order", { ascending: true })
          .order("created_at", { ascending: false }),
        getShopConfig(),
        fetchShopifyCatalogueSafe(50),
      ]);

      if (cmsRes.error) {
        if (isMissingTableError(cmsRes.error.message)) {
          setTableMissing(true);
        } else {
          toast.error(`Could not load CMS products: ${cmsRes.error.message}`);
        }
      } else {
        setTableMissing(false);
      }

      const cmsRows = !cmsRes.error && cmsRes.data ? (cmsRes.data as CmsProductRow[]) : [];
      const hiddenSet = new Set(config.hiddenShopifyHandles);
      setHiddenHandles(config.hiddenShopifyHandles);
      setShopifyHandles(new Set(shopifyList.map((s) => s.node.handle)));

      const cmsManagedItems: ManagedShopItem[] = cmsRows.map((row) => {
        const product = cmsProductToShopProduct(row);
        const firstVariant = product.node.variants.edges[0]?.node;
        const priceAmount = product.node.priceRange.minVariantPrice.amount;
        return {
          key: `cms:${row.id}`,
          source: "cms",
          cmsRow: row,
          product,
          published: row.published,
          availableForSale: row.available_for_sale,
          priceAmount,
          currencyCode: firstVariant?.price.currencyCode ?? row.currency_code ?? "INR",
          sku: row.sku ?? firstVariant?.sku ?? null,
          category: row.category || "Vocational Crafts",
          sortOrder: row.sort_order,
        };
      });

      const cmsHandleSet = new Set(cmsRows.map((r) => r.handle));
      const shopifyOnlyItems: ManagedShopItem[] = shopifyList
        .filter((sp) => !cmsHandleSet.has(sp.node.handle) && !hiddenSet.has(sp.node.handle))
        .map((sp, idx) => {
          const variant = sp.node.variants.edges[0]?.node;
          const price = variant?.price ?? sp.node.priceRange.minVariantPrice;
          return {
            key: `shopify:${sp.node.id}`,
            source: "shopify",
            product: sp,
            published: true,
            availableForSale: sp.node.variants.edges.some((e) => e.node.availableForSale),
            priceAmount: price.amount,
            currencyCode: price.currencyCode,
            sku: variant?.sku ?? null,
            category: "Shopify Catalogue",
            sortOrder: 1000 + idx,
          };
        });

      setItems([...cmsManagedItems, ...shopifyOnlyItems]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load shop products.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const counts = useMemo(() => {
    let published = 0;
    let draftCount = 0;
    let unpriced = 0;
    let soldOut = 0;
    let readyForSale = 0;

    for (const item of items) {
      const priced = hasConfirmedPrice(item.priceAmount);
      if (item.published) published += 1;
      else draftCount += 1;
      if (!priced) unpriced += 1;
      if (!item.availableForSale) soldOut += 1;
      if (item.published && priced && item.availableForSale) readyForSale += 1;
    }

    return {
      all: items.length,
      published,
      draft: draftCount,
      unpriced,
      soldOut,
      readyForSale,
    };
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (filter === "published" && !item.published) return false;
      if (filter === "draft" && item.published) return false;
      if (filter === "unpriced" && hasConfirmedPrice(item.priceAmount)) return false;
      if (filter === "sold_out" && item.availableForSale) return false;
      if (!q) return true;
      return (
        item.product.node.title.toLowerCase().includes(q) ||
        item.product.node.handle.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.sku ?? "").toLowerCase().includes(q) ||
        item.product.node.description.toLowerCase().includes(q)
      );
    });
  }, [filter, items, search]);

  const openNewEditor = () => {
    setHandleManuallyEdited(false);
    setImageUrlInput("");
    const maxSort = items.reduce((max, i) => (i.source === "cms" ? Math.max(max, i.sortOrder) : max), -1);
    setDraft(emptyDraft(maxSort + 1));
  };

  const openEditEditor = (item: ManagedShopItem) => {
    setHandleManuallyEdited(true);
    setImageUrlInput("");
    if (item.cmsRow) {
      setDraft(cmsRowToDraft(item.cmsRow));
    } else {
      setDraft(shopifyProductToDraft(item.product, items.filter((i) => i.source === "cms").length));
    }
  };

  const handleTitleChange = (title: string) => {
    setDraft((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        title,
        handle: handleManuallyEdited ? prev.handle : slugify(title),
      };
    });
  };

  const syncHiddenHandle = async (handle: string, shouldHide: boolean) => {
    if (!shopifyHandles.has(handle)) return;
    const current = await getShopConfig();
    const set = new Set(current.hiddenShopifyHandles);
    if (shouldHide) set.add(handle);
    else set.delete(handle);
    const { data: userData } = await supabase.auth.getUser();
    await saveShopConfig({ hiddenShopifyHandles: Array.from(set) }, userData.user?.id);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;

    const cleanTitle = draft.title.trim();
    const cleanHandle = slugify(draft.handle.trim() || cleanTitle);
    const parsedPrice = Number(draft.price);

    if (!cleanTitle) {
      toast.error("Please enter a product title.");
      return;
    }
    if (!cleanHandle) {
      toast.error("Please enter a valid URL handle.");
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      toast.error("Price must be 0 or greater.");
      return;
    }

    for (const v of draft.variants) {
      const vp = Number(v.price);
      if (!v.title.trim()) {
        toast.error("Every variant must have a name.");
        return;
      }
      if (!Number.isFinite(vp) || vp < 0) {
        toast.error(`Variant "${v.title}" must have a price of 0 or greater.`);
        return;
      }
    }

    setSaving(true);
    try {
      const normalizedVariants = draft.variants.map((v, idx) => ({
        id: v.id || `cms-variant:${cleanHandle}:${idx}`,
        title: v.title.trim(),
        price: normalizePriceAmount(v.price),
        currencyCode: (v.currencyCode || draft.currencyCode || "INR").toUpperCase(),
        sku: v.sku.trim() || null,
        availableForSale: Boolean(v.availableForSale),
        selectedOptions: [{ name: "Option", value: v.title.trim() }],
      }));

      const payload = {
        title: cleanTitle,
        handle: cleanHandle,
        description: draft.description.trim(),
        category: draft.category.trim() || "Vocational Crafts",
        price: Number(parsedPrice.toFixed(2)),
        currency_code: (draft.currencyCode || "INR").trim().toUpperCase() || "INR",
        sku: draft.sku.trim() || null,
        available_for_sale: draft.availableForSale,
        images: draft.images.map((img) => ({
          url: img.url.trim(),
          altText: img.altText?.trim() || cleanTitle,
        })) as unknown as NonNullable<Json>,
        variants: normalizedVariants as unknown as NonNullable<Json>,
        shopify_product_id: draft.shopifyProductId,
        sort_order: Number.isFinite(draft.sortOrder) ? draft.sortOrder : 0,
        published: draft.published,
      };

      if (draft.cmsId) {
        const { error } = await supabase
          .from("cms_products")
          .update(payload)
          .eq("id", draft.cmsId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("cms_products").insert(payload);
        if (error) throw error;
      }

      if (draft.originalHandle && draft.originalHandle !== cleanHandle) {
        await syncHiddenHandle(draft.originalHandle, true);
      }
      await syncHiddenHandle(cleanHandle, !draft.published);

      toast.success(draft.published ? "Product saved and live on /shop." : "Product saved as draft.");
      setDraft(null);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save product.");
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublished = async (item: ManagedShopItem) => {
    if (item.source === "shopify" && !item.cmsRow) {
      // Import to CMS as draft (unpublished) and hide Shopify fallback.
      const imported = shopifyProductToDraft(item.product, 0);
      const { error } = await supabase.from("cms_products").insert({
        title: imported.title,
        handle: imported.handle,
        description: imported.description,
        category: imported.category,
        price: Number(imported.price) || 0,
        currency_code: imported.currencyCode,
        sku: imported.sku || null,
        available_for_sale: imported.availableForSale,
        images: imported.images as unknown as NonNullable<Json>,
        variants: imported.variants.map((v) => ({
          ...v,
          price: normalizePriceAmount(v.price),
          sku: v.sku || null,
          selectedOptions: [{ name: "Option", value: v.title }],
        })) as unknown as NonNullable<Json>,
        shopify_product_id: imported.shopifyProductId,
        sort_order: 0,
        published: false,
      });
      if (error) {
        toast.error(error.message);
        return;
      }
      await syncHiddenHandle(item.product.node.handle, true);
      toast.success("Moved to drafts.");
      await load();
      return;
    }

    if (!item.cmsRow) return;
    const nextPublished = !item.cmsRow.published;
    const { error } = await supabase
      .from("cms_products")
      .update({ published: nextPublished })
      .eq("id", item.cmsRow.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    await syncHiddenHandle(item.cmsRow.handle, !nextPublished);
    toast.success(nextPublished ? "Product published on /shop." : "Moved to drafts.");
    await load();
  };

  const handleDelete = async (item: ManagedShopItem) => {
    if (!window.confirm(`Delete "${item.product.node.title}" from the shop?`)) return;

    try {
      if (item.cmsRow) {
        const { error } = await supabase.from("cms_products").delete().eq("id", item.cmsRow.id);
        if (error) throw error;
      }
      await syncHiddenHandle(item.product.node.handle, true);
      toast.success("Product removed from shop.");
      if (draft?.cmsId && draft.cmsId === item.cmsRow?.id) {
        setDraft(null);
      }
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete product.");
    }
  };

  const handleImportShopify = async () => {
    setImporting(true);
    try {
      const shopifyList = await fetchShopifyCatalogueSafe(50);
      if (shopifyList.length === 0) {
        toast.info("No live Shopify products found to import.");
        return;
      }

      const payload = shopifyList.map((sp, idx) => {
        const d = shopifyProductToDraft(sp, idx);
        return {
          title: d.title,
          handle: d.handle,
          description: d.description,
          category: "Vocational Crafts",
          price: Number(d.price) || 0,
          currency_code: d.currencyCode || "INR",
          sku: d.sku || null,
          available_for_sale: d.availableForSale,
          images: d.images as unknown as NonNullable<Json>,
          variants: d.variants.map((v) => ({
            ...v,
            price: normalizePriceAmount(v.price),
            sku: v.sku || null,
            selectedOptions: [{ name: "Option", value: v.title }],
          })) as unknown as NonNullable<Json>,
          shopify_product_id: d.shopifyProductId,
          sort_order: idx,
          published: true,
        };
      });

      const { error } = await supabase
        .from("cms_products")
        .upsert(payload, { onConflict: "handle", ignoreDuplicates: true });
      if (error) throw error;

      toast.success(`Imported ${payload.length} Shopify products into CMS.`);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not import Shopify catalogue.");
    } finally {
      setImporting(false);
    }
  };

  const handleRestoreHiddenShopify = async () => {
    try {
      const { data: userData } = await supabase.auth.getUser();
      await saveShopConfig({ hiddenShopifyHandles: [] }, userData.user?.id);
      toast.success("Restored hidden Shopify items.");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not restore hidden items.");
    }
  };

  const handleUploadFiles = async (files: FileList | null) => {
    if (!files || files.length === 0 || !draft) return;
    setUploading(true);
    try {
      const uploaded: CmsProductImage[] = [];
      for (const file of Array.from(files)) {
        const url = await uploadProductImage(file);
        uploaded.push({ url, altText: draft.title || file.name });
      }
      setDraft((prev) =>
        prev ? { ...prev, images: [...prev.images, ...uploaded] } : prev,
      );
      toast.success(
        uploaded.length === 1 ? "Product image uploaded." : `${uploaded.length} images uploaded.`,
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleAddImageUrl = () => {
    const url = imageUrlInput.trim();
    if (!url || !draft) return;
    setDraft((prev) =>
      prev ? { ...prev, images: [...prev.images, { url, altText: prev.title || "" }] } : prev,
    );
    setImageUrlInput("");
  };

  const moveImage = (index: number, direction: -1 | 1) => {
    setDraft((prev) => {
      if (!prev) return prev;
      const target = index + direction;
      if (target < 0 || target >= prev.images.length) return prev;
      const copy = [...prev.images];
      const [moved] = copy.splice(index, 1);
      if (moved) copy.splice(target, 0, moved);
      return { ...prev, images: copy };
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2 font-display text-2xl text-foreground">
            <ShoppingBag aria-hidden="true" className="size-6 text-primary" />
            Shop Products
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Add, edit, price, or remove products for sale on{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 text-xs">/shop</code>. Set price to{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 text-xs">0</code> while a price is still
            pending.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="outline" onClick={() => void load()} disabled={loading}>
            <RefreshCw aria-hidden="true" className={`size-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => void handleImportShopify()}
            disabled={importing || tableMissing}
          >
            {importing ? <Loader2 aria-hidden="true" className="size-4 animate-spin" /> : <Package aria-hidden="true" className="size-4" />}
            Import Shopify Catalogue
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link to="/shop" target="_blank">
              <ExternalLink aria-hidden="true" className="size-4" />
              View /shop
            </Link>
          </Button>
          <Button size="sm" onClick={openNewEditor} disabled={tableMissing}>
            <Plus aria-hidden="true" className="size-4" />
            Add Product
          </Button>
        </div>
      </div>

      {tableMissing ? (
        <div className="space-y-3 rounded-xl border border-destructive/40 bg-destructive/5 p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-destructive" />
            <div className="space-y-1">
              <h3 className="font-semibold text-foreground">
                Database table <code className="rounded bg-muted px-1 py-0.5 text-xs">public.cms_products</code> is not created yet
              </h3>
              <p className="text-sm text-muted-foreground">
                Apply the migration{" "}
                <code className="rounded bg-muted px-1.5 py-0.5 text-xs">
                  supabase/migrations/20261210140000_create_cms_products.sql
                </code>{" "}
                in your Supabase SQL Editor, then click Refresh.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(MIGRATION_SQL_SNIPPET);
                  setCopiedSql(true);
                  toast.success("SQL snippet copied.");
                  window.setTimeout(() => setCopiedSql(false), 2000);
                } catch {
                  toast.error("Could not copy automatically.");
                }
              }}
            >
              {copiedSql ? <Check aria-hidden="true" className="size-3.5" /> : <Copy aria-hidden="true" className="size-3.5" />}
              {copiedSql ? "Copied" : "Copy table SQL"}
            </Button>
          </div>
        </div>
      ) : null}

      {/* Summary metrics */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="eyebrow">Total Products</p>
          <p className="mt-1 font-display text-2xl text-foreground">{counts.all}</p>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="eyebrow">Live &amp; Purchasable</p>
          <p className="mt-1 font-display text-2xl text-leaf">{counts.readyForSale}</p>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="eyebrow">Price Pending / Drafts</p>
          <p className="mt-1 font-display text-2xl text-foreground">
            {counts.unpriced} <span className="font-sans text-sm font-normal text-muted-foreground">unpriced · {counts.draft} draft</span>
          </p>
        </div>
      </div>

      {/* Editor Form */}
      {draft ? (
        <form
          onSubmit={handleSave}
          className="space-y-6 rounded-xl border border-border bg-card p-6 shadow-soft"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div className="flex items-center gap-2">
              <h3 className="font-display text-xl text-foreground">
                {draft.cmsId ? "Edit Product" : draft.source === "shopify" ? "Edit & Import Shopify Product" : "New Product"}
              </h3>
              {draft.source === "shopify" ? (
                <Badge variant="secondary">Importing from Shopify</Badge>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2.5 rounded-md border border-border bg-muted/30 px-3 py-1.5">
                <Switch
                  id="shop-editor-stock"
                  checked={draft.availableForSale}
                  onCheckedChange={(checked) =>
                    setDraft((d) => (d ? { ...d, availableForSale: checked } : d))
                  }
                />
                <Label htmlFor="shop-editor-stock" className="cursor-pointer text-sm font-medium">
                  {draft.availableForSale ? "In stock" : "Sold out"}
                </Label>
              </div>
              <div className="flex items-center gap-2.5 rounded-md border border-border bg-muted/30 px-3 py-1.5">
                <Switch
                  id="shop-editor-published"
                  checked={draft.published}
                  onCheckedChange={(checked) =>
                    setDraft((d) => (d ? { ...d, published: checked } : d))
                  }
                />
                <Label htmlFor="shop-editor-published" className="cursor-pointer text-sm font-semibold">
                  {draft.published ? "Published (live)" : "Draft (hidden)"}
                </Label>
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="shop-title">Product title</Label>
              <Input
                id="shop-title"
                required
                placeholder="e.g. Handwoven Sari Cotton Table Mat"
                value={draft.title}
                onChange={(e) => handleTitleChange(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="shop-handle">URL handle (slug)</Label>
                <button
                  type="button"
                  onClick={() => {
                    setHandleManuallyEdited(false);
                    setDraft((d) => (d ? { ...d, handle: slugify(d.title) } : d));
                  }}
                  className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                >
                  <RefreshCw aria-hidden="true" className="size-3" />
                  Sync from title
                </button>
              </div>
              <Input
                id="shop-handle"
                required
                placeholder="handwoven-sari-table-mat"
                value={draft.handle}
                onChange={(e) => {
                  setHandleManuallyEdited(true);
                  setDraft((d) => (d ? { ...d, handle: e.target.value } : d));
                }}
              />
              <p className="text-xs text-muted-foreground">
                Product page: /product/{draft.handle || "your-handle"}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="shop-category">Category / Vocational unit</Label>
              <Input
                id="shop-category"
                list="shop-category-suggestions"
                placeholder="Vocational Crafts"
                value={draft.category}
                onChange={(e) => setDraft((d) => (d ? { ...d, category: e.target.value } : d))}
              />
              <datalist id="shop-category-suggestions">
                {PRODUCT_CATEGORIES.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>

            <div className="grid grid-cols-[1fr_100px] gap-3">
              <div className="space-y-2">
                <Label htmlFor="shop-price">Price</Label>
                <Input
                  id="shop-price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={draft.price}
                  onChange={(e) => setDraft((d) => (d ? { ...d, price: e.target.value } : d))}
                />
                <p className="text-xs text-muted-foreground">
                  Set to <code>0</code> if price is pending (disables Add to bag).
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="shop-currency">Currency</Label>
                <Input
                  id="shop-currency"
                  maxLength={5}
                  value={draft.currencyCode}
                  onChange={(e) =>
                    setDraft((d) => (d ? { ...d, currencyCode: e.target.value.toUpperCase() } : d))
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="shop-sku">SKU (optional)</Label>
                <Input
                  id="shop-sku"
                  placeholder="e.g. ABSS-HND-01"
                  value={draft.sku}
                  onChange={(e) => setDraft((d) => (d ? { ...d, sku: e.target.value } : d))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="shop-sort">Sort order</Label>
                <Input
                  id="shop-sort"
                  type="number"
                  value={draft.sortOrder}
                  onChange={(e) =>
                    setDraft((d) => (d ? { ...d, sortOrder: Number(e.target.value) || 0 } : d))
                  }
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="shop-description">Description</Label>
            <Textarea
              id="shop-description"
              rows={4}
              placeholder="Describe materials, dimensions, who makes it, and how proceeds support vocational training."
              value={draft.description}
              onChange={(e) => setDraft((d) => (d ? { ...d, description: e.target.value } : d))}
            />
          </div>

          {/* Images Section */}
          <div className="space-y-4 rounded-lg border border-border bg-muted/20 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <Label className="text-sm font-semibold">Product Photographs</Label>
                <p className="text-xs text-muted-foreground">
                  First image is the primary card photo. Upload files or paste URLs from Media Library.
                </p>
              </div>
              {uploading ? (
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                  <Loader2 aria-hidden="true" className="size-3.5 animate-spin" />
                  Uploading…
                </span>
              ) : null}
            </div>

            {draft.images.length > 0 ? (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {draft.images.map((img, idx) => {
                  return (
                    <div
                      key={`${img.url}-${idx}`}
                      className="flex flex-col gap-2 rounded-lg border border-border bg-background p-3"
                    >
                      <div className="relative aspect-[4/3] overflow-hidden rounded bg-muted">
                        <PrivateCmsMediaPreview
                          path={img.url}
                          alt={img.altText ?? draft.title}
                          className="size-full object-cover"
                        />
                        {idx === 0 ? (
                          <Badge className="absolute left-2 top-2 text-[0.65rem]">Primary</Badge>
                        ) : null}
                      </div>
                      <Input
                        className="h-8 text-xs"
                        placeholder="Image alt text"
                        value={img.altText ?? ""}
                        onChange={(e) =>
                          setDraft((d) =>
                            d
                              ? {
                                  ...d,
                                  images: d.images.map((im, i) =>
                                    i === idx ? { ...im, altText: e.target.value } : im,
                                  ),
                                }
                              : d,
                          )
                        }
                      />
                      <div className="flex items-center justify-between gap-1">
                        <div className="flex gap-1">
                          <Button
                            type="button"
                            size="icon"
                            variant="outline"
                            className="size-7"
                            aria-label="Move image earlier"
                            disabled={idx === 0}
                            onClick={() => moveImage(idx, -1)}
                          >
                            <ArrowUp aria-hidden="true" className="size-3.5" />
                          </Button>
                          <Button
                            type="button"
                            size="icon"
                            variant="outline"
                            className="size-7"
                            aria-label="Move image later"
                            disabled={idx === draft.images.length - 1}
                            onClick={() => moveImage(idx, 1)}
                          >
                            <ArrowDown aria-hidden="true" className="size-3.5" />
                          </Button>
                        </div>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          className="h-7 px-2 text-xs text-destructive hover:text-destructive"
                          onClick={() =>
                            setDraft((d) =>
                              d ? { ...d, images: d.images.filter((_, i) => i !== idx) } : d,
                            )
                          }
                        >
                          <Trash2 aria-hidden="true" className="size-3.5" />
                          Remove
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-md border border-dashed border-border bg-background py-6 text-xs text-muted-foreground">
                <ImagePlus aria-hidden="true" className="mb-1.5 size-5" />
                No product photos yet
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="shop-image-upload" className="text-xs">
                  Upload image(s)
                </Label>
                <Input
                  id="shop-image-upload"
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={uploading}
                  onChange={(e) => {
                    void handleUploadFiles(e.target.files);
                    e.target.value = "";
                  }}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="shop-image-url" className="text-xs">
                  Or add image URL
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="shop-image-url"
                    placeholder="https://… or /api/public/media/…"
                    value={imageUrlInput}
                    onChange={(e) => setImageUrlInput(e.target.value)}
                  />
                  <Button type="button" variant="outline" onClick={handleAddImageUrl}>
                    Add
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Variants Section */}
          <div className="space-y-3 rounded-lg border border-border bg-muted/20 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <Label className="text-sm font-semibold">Options / Variants (optional)</Label>
                <p className="text-xs text-muted-foreground">
                  Add variants if the product comes in multiple sizes, colours, or packs. Leave empty to use the single price above.
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  setDraft((d) =>
                    d
                      ? {
                          ...d,
                          variants: [
                            ...d.variants,
                            {
                              id: `cms-variant:${crypto.randomUUID().slice(0, 8)}`,
                              title: "",
                              price: d.price || "0",
                              currencyCode: d.currencyCode || "INR",
                              sku: "",
                              availableForSale: true,
                            },
                          ],
                        }
                      : d,
                  )
                }
              >
                <Plus aria-hidden="true" className="size-3.5" />
                Add Variant
              </Button>
            </div>

            {draft.variants.length > 0 ? (
              <div className="space-y-2.5">
                {draft.variants.map((variant, idx) => (
                  <div
                    key={variant.id}
                    className="grid gap-3 rounded-md border border-border bg-background p-3 sm:grid-cols-[1.5fr_1fr_1fr_auto_auto] sm:items-end"
                  >
                    <div className="space-y-1">
                      <Label className="text-xs">Option name</Label>
                      <Input
                        placeholder="e.g. Medium / Saffron"
                        value={variant.title}
                        onChange={(e) =>
                          setDraft((d) =>
                            d
                              ? {
                                  ...d,
                                  variants: d.variants.map((v, i) =>
                                    i === idx ? { ...v, title: e.target.value } : v,
                                  ),
                                }
                              : d,
                          )
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Price ({variant.currencyCode})</Label>
                      <Input
                        type="number"
                        min="0"
                        step="0.01"
                        value={variant.price}
                        onChange={(e) =>
                          setDraft((d) =>
                            d
                              ? {
                                  ...d,
                                  variants: d.variants.map((v, i) =>
                                    i === idx ? { ...v, price: e.target.value } : v,
                                  ),
                                }
                              : d,
                          )
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">SKU</Label>
                      <Input
                        placeholder="Optional"
                        value={variant.sku}
                        onChange={(e) =>
                          setDraft((d) =>
                            d
                              ? {
                                  ...d,
                                  variants: d.variants.map((v, i) =>
                                    i === idx ? { ...v, sku: e.target.value } : v,
                                  ),
                                }
                              : d,
                          )
                        }
                      />
                    </div>
                    <div className="flex items-center gap-2 pb-1.5">
                      <Switch
                        checked={variant.availableForSale}
                        onCheckedChange={(checked) =>
                          setDraft((d) =>
                            d
                              ? {
                                  ...d,
                                  variants: d.variants.map((v, i) =>
                                    i === idx ? { ...v, availableForSale: checked } : v,
                                  ),
                                }
                              : d,
                          )
                        }
                      />
                      <span className="text-xs text-muted-foreground">
                        {variant.availableForSale ? "In stock" : "Out"}
                      </span>
                    </div>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="text-destructive hover:text-destructive"
                      aria-label="Remove variant"
                      onClick={() =>
                        setDraft((d) =>
                          d
                            ? { ...d, variants: d.variants.filter((_, i) => i !== idx) }
                            : d,
                        )
                      }
                    >
                      <Trash2 aria-hidden="true" className="size-4" />
                    </Button>
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-border pt-4">
            <Button type="submit" disabled={saving || uploading}>
              {saving ? <Loader2 aria-hidden="true" className="animate-spin" /> : null}
              {saving ? "Saving…" : draft.published ? "Save & Publish" : "Save Draft"}
            </Button>
            <Button type="button" variant="outline" onClick={() => setDraft(null)}>
              Cancel
            </Button>
          </div>
        </form>
      ) : null}

      {/* Filter bar */}
      <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: "all", label: `All (${counts.all})` },
              { id: "published", label: `Published (${counts.published})` },
              { id: "draft", label: `Drafts (${counts.draft})` },
              { id: "unpriced", label: `Price Pending (${counts.unpriced})` },
              { id: "sold_out", label: `Sold Out (${counts.soldOut})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                filter === tab.id
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-2.5 top-2.5 size-4 text-muted-foreground"
          />
          <Input
            type="search"
            aria-label="Search shop products"
            placeholder="Search title, handle, SKU…"
            className="h-9 pl-8 text-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {hiddenHandles.length > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-muted/30 px-4 py-3 text-xs text-muted-foreground">
          <span>
            {hiddenHandles.length} Shopify catalogue item{hiddenHandles.length === 1 ? " is" : "s are"} currently hidden from /shop.
          </span>
          <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={() => void handleRestoreHiddenShopify()}>
            <RotateCcw aria-hidden="true" className="size-3.5" />
            Restore hidden Shopify items
          </Button>
        </div>
      ) : null}

      {/* Product List */}
      <ul className="divide-y divide-border rounded-lg border border-border bg-card">
        {loading ? (
          <li className="flex items-center gap-2 p-6 text-sm text-muted-foreground">
            <Loader2 aria-hidden="true" className="size-4 animate-spin" />
            Loading shop products…
          </li>
        ) : null}
        {!loading && filteredItems.length === 0 ? (
          <li className="p-8 text-center text-sm text-muted-foreground">
            No products match the current filter. Click <strong>Add Product</strong> to create one.
          </li>
        ) : null}
        {filteredItems.map((item) => {
          const thumb = item.product.node.images.edges[0]?.node.url;
          const cmsThumb =
            item.source === "cms" ? parseProductImages(item.cmsRow?.images ?? [])[0]?.url : null;
          const priced = hasConfirmedPrice(item.priceAmount);
          const variantCount = item.product.node.variants.edges.length;

          return (
            <li
              key={item.key}
              className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-start gap-4">
                {thumb ? (
                  item.source === "cms" && cmsThumb ? (
                    <PrivateCmsMediaPreview
                      path={cmsThumb}
                      alt={item.product.node.title}
                      className="size-16 shrink-0 rounded-md border border-border object-cover"
                    />
                  ) : (
                    <img
                      src={thumb}
                      alt={item.product.node.title}
                      className="size-16 shrink-0 rounded-md border border-border object-cover"
                    />
                  )
                ) : (
                  <div className="flex size-16 shrink-0 items-center justify-center rounded-md border border-dashed border-border bg-muted text-muted-foreground">
                    <ShoppingBag aria-hidden="true" className="size-5" />
                  </div>
                )}

                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-foreground">{item.product.node.title}</span>
                    <Badge variant={item.published ? "default" : "secondary"}>
                      {item.published ? "Published" : "Draft"}
                    </Badge>
                    <Badge variant={priced ? "outline" : "secondary"}>
                      {priced ? formatMoney(item.priceAmount, item.currencyCode) : "Price pending"}
                    </Badge>
                    {!item.availableForSale ? (
                      <Badge variant="destructive">Sold out</Badge>
                    ) : null}
                    <Badge variant="outline" className="text-[0.68rem]">
                      {item.source === "cms" ? "CMS" : "Shopify"}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    /product/{item.product.node.handle} · {item.category}
                    {item.sku ? ` · SKU: ${item.sku}` : ""}
                    {variantCount > 1 ? ` · ${variantCount} variants` : ""}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button size="sm" variant="outline" onClick={() => openEditEditor(item)} disabled={tableMissing}>
                  <Pencil aria-hidden="true" className="size-3.5" />
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => void handleTogglePublished(item)}
                  disabled={tableMissing}
                >
                  {item.published ? "Unpublish" : "Publish"}
                </Button>
                {item.published ? (
                  <Button asChild size="sm" variant="ghost">
                    <Link to="/product/$handle" params={{ handle: item.product.node.handle }} target="_blank">
                      <ExternalLink aria-hidden="true" className="size-3.5" />
                    </Link>
                  </Button>
                ) : null}
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-destructive hover:text-destructive"
                  aria-label={`Delete ${item.product.node.title}`}
                  onClick={() => void handleDelete(item)}
                  disabled={tableMissing}
                >
                  <Trash2 aria-hidden="true" className="size-4" />
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
