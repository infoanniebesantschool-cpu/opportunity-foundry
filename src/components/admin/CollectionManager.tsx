import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase as typedSupabase } from "@/integrations/supabase/client";

// The admin editor works generically across the cms_* tables, so it uses an
// untyped view of the client. Row Level Security still enforces access.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const supabase = typedSupabase as any;
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { PrivateCmsMediaPreview } from "@/components/admin/PrivateCmsMediaPreview";

export type FieldType = "text" | "textarea" | "paragraphs" | "list" | "date" | "number" | "boolean" | "image";
export type Field = { name: string; label: string; type: FieldType; help?: string };

type Row = Record<string, unknown> & { id: string };

const emptyFor = (fields: Field[]) => {
  const row: Record<string, unknown> = { published: true };
  for (const f of fields) {
    row[f.name] =
      f.type === "paragraphs" || f.type === "list"
        ? []
        : f.type === "boolean"
          ? true
          : f.type === "number"
            ? 0
            : "";
  }
  return row;
};

export function CollectionManager({
  table,
  label,
  fields,
  orderBy = "sort_order",
  ascending = true,
}: {
  table: string;
  label: string;
  fields: Field[];
  orderBy?: string;
  ascending?: boolean;
}) {
  const [rows, setRows] = useState<Row[]>([]);
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase.from(table).select("*").order(orderBy, { ascending });
    if (error) toast.error(error.message);
    setRows((data as Row[]) ?? []);
    setLoading(false);
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [table]);

  const save = async () => {
    if (!editing) return;
    setSaving(true);
    const payload = { ...editing };
    const id = payload["id"] as string | undefined;
    delete payload["id"];
    delete payload["created_at"];
    delete payload["updated_at"];
    const { error } = id
      ? await supabase.from(table).update(payload).eq("id", id)
      : await supabase.from(table).insert(payload);
    setSaving(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Saved. The website is updated.");
    setEditing(null);
    void load();
  };

  const remove = async (id: string) => {
    if (!window.confirm("Delete this item permanently?")) return;
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Deleted.");
    void load();
  };

  const upload = async (file: File, field: string) => {
    const path = `${table}/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;
    const { error } = await supabase.storage.from("cms-media").upload(path, file, { upsert: false });
    if (error) {
      toast.error(error.message);
      return;
    }
    setEditing((e) => ({ ...(e ?? {}), [field]: path }));
    toast.success("Image uploaded.");
  };

  const set = (name: string, value: unknown) => setEditing((e) => ({ ...(e ?? {}), [name]: value }));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl text-foreground">{label}</h2>
        <Button onClick={() => setEditing(emptyFor(fields))}>Add new</Button>
      </div>

      {editing ? (
        <div className="mt-6 space-y-5 rounded-lg border border-border bg-card p-6">
          {fields.map((f) => {
            const value = editing[f.name];
            const id = `${table}-${f.name}`;
            if (f.type === "boolean") {
              return (
                <div key={f.name} className="flex items-center gap-3">
                  <Switch id={id} checked={Boolean(value)} onCheckedChange={(v) => set(f.name, v)} />
                  <Label htmlFor={id}>{f.label}</Label>
                </div>
              );
            }
            if (f.type === "image") {
              const imagePath = typeof value === "string" ? value : null;
              return (
                <div key={f.name} className="space-y-2">
                  <Label htmlFor={id}>{f.label}</Label>
                  {imagePath ? (
                    <PrivateCmsMediaPreview
                      path={imagePath}
                      alt=""
                      className="h-28 w-40 rounded-md object-cover"
                    />
                  ) : (
                    <p className="text-sm text-muted-foreground">No upload yet — the original photo is used.</p>
                  )}
                  <Input
                    id={id}
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) void upload(file, f.name);
                    }}
                  />
                </div>
              );
            }
            if (f.type === "paragraphs" || f.type === "list") {
              const text = Array.isArray(value) ? (value as string[]).join("\n") : "";
              return (
                <div key={f.name} className="space-y-2">
                  <Label htmlFor={id}>{f.label}</Label>
                  <Textarea
                    id={id}
                    rows={f.type === "paragraphs" ? 8 : 4}
                    value={text}
                    onChange={(e) =>
                      set(
                        f.name,
                        e.target.value
                          .split("\n")
                          .map((l) => l.trim())
                          .filter(Boolean),
                      )
                    }
                  />
                  <p className="text-xs text-muted-foreground">
                    {f.help ?? (f.type === "paragraphs" ? "One paragraph per line." : "One item per line.")}
                  </p>
                </div>
              );
            }
            if (f.type === "textarea") {
              return (
                <div key={f.name} className="space-y-2">
                  <Label htmlFor={id}>{f.label}</Label>
                  <Textarea id={id} rows={4} value={String(value ?? "")} onChange={(e) => set(f.name, e.target.value)} />
                </div>
              );
            }
            return (
              <div key={f.name} className="space-y-2">
                <Label htmlFor={id}>{f.label}</Label>
                <Input
                  id={id}
                  type={f.type === "number" ? "number" : f.type === "date" ? "date" : "text"}
                  value={String(value ?? "")}
                  onChange={(e) => set(f.name, f.type === "number" ? Number(e.target.value) : e.target.value)}
                />
                {f.help ? <p className="text-xs text-muted-foreground">{f.help}</p> : null}
              </div>
            );
          })}
          <div className="flex gap-3">
            <Button onClick={() => void save()} disabled={saving}>
              {saving ? "Saving…" : "Save"}
            </Button>
            <Button variant="outline" onClick={() => setEditing(null)}>
              Cancel
            </Button>
          </div>
        </div>
      ) : null}

      <ul className="mt-6 divide-y divide-border rounded-lg border border-border bg-card">
        {loading ? <li className="p-5 text-sm text-muted-foreground">Loading…</li> : null}
        {!loading && rows.length === 0 ? <li className="p-5 text-sm text-muted-foreground">Nothing here yet.</li> : null}
        {rows.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <p className="font-medium text-foreground">{String(r["title"] ?? r["caption"] ?? r["slug"] ?? "Item")}</p>
              <p className="text-xs text-muted-foreground">
                {r["published"] ? "Published" : "Draft"} · {String(r["slug"] ?? "")}
              </p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => setEditing(r)}>
                Edit
              </Button>
              <Button size="sm" variant="ghost" onClick={() => void remove(r.id)}>
                Delete
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
