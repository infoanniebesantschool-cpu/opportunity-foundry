import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Check,
  Copy,
  ExternalLink,
  ImagePlus,
  Loader2,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { uploadSiteAsset } from "@/hooks/useSiteContent";
import { supabase } from "@/integrations/supabase/client";

type AssetItem = {
  path: string;
  name: string;
  folder: string;
  publicUrl: string;
  size: number | null;
  createdAt: string | null;
};

const FOLDERS = ["general", "hero", "about", "qr", "blog", "news", "gallery", "products"] as const;

function formatBytes(bytes: number | null): string {
  if (!bytes || bytes <= 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

async function listFolderRecursive(prefix = ""): Promise<AssetItem[]> {
  const { data, error } = await supabase.storage.from("site-assets").list(prefix, {
    limit: 200,
    sortBy: { column: "created_at", order: "desc" },
  });

  if (error) {
    throw new Error(error.message);
  }

  const results: AssetItem[] = [];
  const subfolders: string[] = [];

  for (const entry of data ?? []) {
    if (!entry.name || entry.name === ".emptyFolderPlaceholder") continue;
    const fullPath = prefix ? `${prefix}/${entry.name}` : entry.name;

    if (entry.id === null) {
      subfolders.push(fullPath);
    } else {
      const { data: urlData } = supabase.storage.from("site-assets").getPublicUrl(fullPath);
      const metadata = entry.metadata as { size?: number } | null;
      results.push({
        path: fullPath,
        name: entry.name,
        folder: prefix || "root",
        publicUrl: urlData.publicUrl,
        size: typeof metadata?.size === "number" ? metadata.size : null,
        createdAt: entry.created_at ?? null,
      });
    }
  }

  if (subfolders.length > 0) {
    const nested = await Promise.all(subfolders.map((folder) => listFolderRecursive(folder)));
    for (const group of nested) {
      results.push(...group);
    }
  }

  return results;
}

export function MediaLibrary() {
  const [assets, setAssets] = useState<AssetItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadFolder, setUploadFolder] = useState<(typeof FOLDERS)[number]>("general");
  const [folderFilter, setFolderFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const items = await listFolderRecursive("");
      items.sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));
      setAssets(items);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not load site-assets bucket.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const folders = useMemo(() => {
    const set = new Set<string>(assets.map((a) => a.folder));
    return ["all", ...Array.from(set).sort()];
  }, [assets]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return assets.filter((a) => {
      if (folderFilter !== "all" && a.folder !== folderFilter) return false;
      if (!q) return true;
      return a.name.toLowerCase().includes(q) || a.folder.toLowerCase().includes(q);
    });
  }, [assets, folderFilter, search]);

  const handleUploadFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    let successCount = 0;
    try {
      for (const file of Array.from(files)) {
        await uploadSiteAsset(file, uploadFolder);
        successCount += 1;
      }
      toast.success(
        successCount === 1 ? "Image uploaded to site-assets." : `${successCount} images uploaded.`,
      );
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleCopy = async (asset: AssetItem) => {
    try {
      await navigator.clipboard.writeText(asset.publicUrl);
      setCopiedPath(asset.path);
      toast.success("Public URL copied to clipboard.");
      window.setTimeout(() => {
        setCopiedPath((prev) => (prev === asset.path ? null : prev));
      }, 2000);
    } catch {
      toast.error("Could not copy URL automatically.");
    }
  };

  const handleDelete = async (asset: AssetItem) => {
    if (!window.confirm(`Delete "${asset.name}" permanently from site-assets?`)) return;
    const { error } = await supabase.storage.from("site-assets").remove([asset.path]);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Image deleted.");
    setAssets((prev) => prev.filter((item) => item.path !== asset.path));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl text-foreground">Media Library</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Upload, preview, copy public URLs, or delete images stored in the{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 text-xs">site-assets</code> bucket.
          </p>
        </div>
        <Button size="sm" variant="outline" onClick={() => void load()} disabled={loading}>
          <RefreshCw aria-hidden="true" className={loading ? "animate-spin" : ""} />
          Refresh
        </Button>
      </div>

      {/* Upload Box */}
      <div className="rounded-xl border border-border bg-card p-5 shadow-soft">
        <div className="grid gap-4 sm:grid-cols-[180px_1fr] sm:items-end">
          <div className="space-y-2">
            <Label htmlFor="media-upload-folder">Upload folder</Label>
            <select
              id="media-upload-folder"
              value={uploadFolder}
              onChange={(e) => setUploadFolder(e.target.value as (typeof FOLDERS)[number])}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              {FOLDERS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="media-upload-input">Upload image(s)</Label>
              {uploading ? (
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                  <Loader2 aria-hidden="true" className="size-3.5 animate-spin" />
                  Uploading…
                </span>
              ) : null}
            </div>
            <Input
              id="media-upload-input"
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
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {folders.map((folder) => (
            <button
              key={folder}
              type="button"
              onClick={() => setFolderFilter(folder)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                folderFilter === folder
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
              }`}
            >
              {folder === "all" ? `All (${assets.length})` : folder}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-2.5 top-2.5 size-4 text-muted-foreground"
          />
          <Input
            type="search"
            aria-label="Search media files"
            placeholder="Search filename…"
            className="h-9 pl-8 text-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="rounded-lg border border-border bg-card p-8 text-center text-sm text-muted-foreground">
          Loading images from site-assets…
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-card p-10 text-center">
          <ImagePlus aria-hidden="true" className="mb-2 size-8 text-muted-foreground" />
          <p className="text-sm font-medium text-foreground">No images found in site-assets</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Upload images above or from the Page Content / Donation editors.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((asset) => {
            const isCopied = copiedPath === asset.path;
            return (
              <div
                key={asset.path}
                className="flex flex-col overflow-hidden rounded-lg border border-border bg-card shadow-soft"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-muted">
                  <img
                    src={asset.publicUrl}
                    alt={asset.name}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="secondary" className="text-[0.68rem]">
                        {asset.folder}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {formatBytes(asset.size)}
                      </span>
                    </div>
                    <p className="mt-2 truncate text-sm font-medium text-foreground" title={asset.name}>
                      {asset.name}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      onClick={() => void handleCopy(asset)}
                    >
                      {isCopied ? (
                        <Check aria-hidden="true" className="size-3.5 text-leaf" />
                      ) : (
                        <Copy aria-hidden="true" className="size-3.5" />
                      )}
                      {isCopied ? "Copied" : "Copy URL"}
                    </Button>
                    <Button asChild size="sm" variant="ghost">
                      <a
                        href={asset.publicUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${asset.name}`}
                      >
                        <ExternalLink aria-hidden="true" className="size-4" />
                      </a>
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="text-destructive hover:text-destructive"
                      aria-label={`Delete ${asset.name}`}
                      onClick={() => void handleDelete(asset)}
                    >
                      <Trash2 aria-hidden="true" className="size-4" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
