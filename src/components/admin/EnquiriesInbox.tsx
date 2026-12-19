import { useCallback, useEffect, useMemo, useState } from "react";
import { Mail, MessageSquareText, Phone, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";

const STATUSES = ["new", "in_progress", "resolved", "archived"] as const;
type Status = (typeof STATUSES)[number];

const TYPE_LABELS: Record<string, string> = {
  contact: "Contact",
  csr: "CSR Partnership",
  volunteer: "Volunteer",
  in_kind: "Give in Kind",
};

const STATUS_LABELS: Record<Status, string> = {
  new: "New",
  in_progress: "In progress",
  resolved: "Resolved",
  archived: "Archived",
};

type EnquiryRow = {
  id: string;
  enquiry_type: string;
  name: string;
  email: string | null;
  phone: string | null;
  organisation: string | null;
  topic: string | null;
  message: string;
  details: Json;
  status: string;
  admin_notes: string | null;
  created_at: string;
};

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });

function formatDetails(details: Json): Array<[string, string]> {
  if (!details || typeof details !== "object" || Array.isArray(details)) return [];
  return Object.entries(details)
    .filter(([, value]) => value !== null && value !== undefined && String(value).trim() !== "")
    .map(([key, value]) => [key, String(value)]);
}

export function EnquiriesInbox() {
  const [rows, setRows] = useState<EnquiryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("enquiries")
      .select("id, enquiry_type, name, email, phone, organisation, topic, message, details, status, admin_notes, created_at")
      .order("created_at", { ascending: false });
    if (error) {
      toast.error(error.message);
      setRows([]);
    } else {
      const list = (data ?? []) as EnquiryRow[];
      setRows(list);
      setNoteDrafts(
        Object.fromEntries(list.map((r) => [r.id, r.admin_notes ?? ""])),
      );
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (typeFilter !== "all" && r.enquiry_type !== typeFilter) return false;
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        (r.email ?? "").toLowerCase().includes(q) ||
        (r.phone ?? "").toLowerCase().includes(q) ||
        (r.organisation ?? "").toLowerCase().includes(q) ||
        (r.topic ?? "").toLowerCase().includes(q) ||
        r.message.toLowerCase().includes(q)
      );
    });
  }, [query, rows, statusFilter, typeFilter]);

  const updateRow = async (id: string, patch: { status?: Status; admin_notes?: string | null }) => {
    const { error } = await supabase.from("enquiries").update(patch).eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));
    toast.success("Enquiry updated.");
  };

  const remove = async (id: string, name: string) => {
    if (!window.confirm(`Delete enquiry from ${name} permanently?`)) return;
    const { error } = await supabase.from("enquiries").delete().eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    setRows((rs) => rs.filter((r) => r.id !== id));
    toast.success("Enquiry deleted.");
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-display text-2xl text-foreground">
          <MessageSquareText aria-hidden="true" className="size-5 text-gold" />
          Enquiries Inbox
        </h2>
        <Button size="sm" variant="outline" onClick={() => void load()} disabled={loading}>
          Refresh
        </Button>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        Messages submitted through Contact, CSR Partnerships, Volunteer, and Give in Kind forms.
      </p>

      <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          <select
            aria-label="Filter by enquiry type"
            className="h-9 rounded-md border border-input bg-background px-2.5 text-sm"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="all">All types ({rows.length})</option>
            {Object.entries(TYPE_LABELS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter by enquiry status"
            className="h-9 rounded-md border border-input bg-background px-2.5 text-sm"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-2.5 top-2.5 size-4 text-muted-foreground"
          />
          <Input
            type="search"
            aria-label="Search enquiries"
            placeholder="Search name, email, phone, topic…"
            className="h-9 pl-8 text-sm"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      <ul className="mt-6 space-y-4">
        {loading ? <li className="text-sm text-muted-foreground">Loading…</li> : null}
        {!loading && filtered.length === 0 ? (
          <li className="rounded-lg border border-dashed border-border bg-card p-6 text-sm text-muted-foreground">
            {rows.length === 0 ? "No enquiries yet." : "No enquiries match your current filters."}
          </li>
        ) : null}
        {filtered.map((r) => {
          const extraDetails = formatDetails(r.details);
          const currentNote = noteDrafts[r.id] ?? "";
          return (
            <li key={r.id} className="rounded-lg border border-border bg-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-foreground">{r.name}</p>
                    <Badge variant="secondary">{TYPE_LABELS[r.enquiry_type] ?? r.enquiry_type}</Badge>
                    {r.organisation ? (
                      <span className="text-xs text-muted-foreground">· {r.organisation}</span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {when(r.created_at)}
                    {r.topic ? ` · ${r.topic}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <label className="sr-only" htmlFor={`enquiry-status-${r.id}`}>
                    Status for {r.name}
                  </label>
                  <select
                    id={`enquiry-status-${r.id}`}
                    className="h-9 rounded-md border border-input bg-background px-2 text-sm"
                    value={STATUSES.includes(r.status as Status) ? r.status : "new"}
                    onChange={(e) => void updateRow(r.id, { status: e.target.value as Status })}
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {STATUS_LABELS[s]}
                      </option>
                    ))}
                  </select>
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label={`Delete enquiry from ${r.name}`}
                    onClick={() => void remove(r.id, r.name)}
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
                {r.phone ? (
                  <a href={`tel:${r.phone.replace(/\s/g, "")}`} className="inline-flex items-center gap-1.5 text-primary hover:underline">
                    <Phone aria-hidden="true" className="size-3.5" />
                    {r.phone}
                  </a>
                ) : null}
                {r.email ? (
                  <a href={`mailto:${r.email}`} className="inline-flex items-center gap-1.5 break-all text-primary hover:underline">
                    <Mail aria-hidden="true" className="size-3.5" />
                    {r.email}
                  </a>
                ) : null}
              </div>

              <p className="mt-3 whitespace-pre-line rounded-md bg-muted/40 p-3 text-sm leading-relaxed text-foreground">
                {r.message}
              </p>

              {extraDetails.length > 0 ? (
                <dl className="mt-3 grid gap-x-6 gap-y-1.5 text-xs sm:grid-cols-2">
                  {extraDetails.map(([label, value]) => (
                    <div key={label} className="flex justify-between gap-3">
                      <dt className="text-muted-foreground">{label}</dt>
                      <dd className="text-right font-medium text-foreground">{value}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}

              <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-end">
                <Textarea
                  rows={2}
                  aria-label={`Staff notes for ${r.name}`}
                  placeholder="Optional staff follow-up note…"
                  className="text-sm"
                  value={currentNote}
                  onChange={(e) => setNoteDrafts((prev) => ({ ...prev, [r.id]: e.target.value }))}
                />
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="shrink-0"
                  disabled={currentNote.trim() === (r.admin_notes ?? "").trim()}
                  onClick={() => void updateRow(r.id, { admin_notes: currentNote.trim() || null })}
                >
                  Save note
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
