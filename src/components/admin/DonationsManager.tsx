import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BadgeCheck,
  CheckCircle2,
  Download,
  Loader2,
  RefreshCw,
  Search,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { isOwnDonationSubmission, type DonationReviewActor } from "@/lib/donation-review";

type DonationRow = Tables<"donations">;
type DonationStatus = "pending_verification" | "verified" | "rejected";
type FilterStatus = "all" | DonationStatus;

const STATUS_LABEL: Record<DonationStatus, string> = {
  pending_verification: "Pending",
  verified: "Verified",
  rejected: "Rejected",
};

const formatInr = (value: number) => `₹${Number(value).toLocaleString("en-IN")}`;
const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
const formatCsvDate = (iso: string | null) =>
  iso ? new Date(iso).toISOString().slice(0, 10) : "";

function csvCell(value: unknown): string {
  const str = String(value ?? "");
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function DonationsManager() {
  const [rows, setRows] = useState<DonationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterStatus>("pending_verification");
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const [reviewActor, setReviewActor] = useState<DonationReviewActor | null>(null);

  useEffect(() => {
    let active = true;
    void supabase.auth.getUser().then(({ data }) => {
      if (!active) return;
      setReviewActor(
        data.user
          ? { id: data.user.id, email: data.user.email ?? null }
          : null,
      );
    });
    return () => {
      active = false;
    };
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("donations")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      toast.error(error.message);
    } else {
      const list = data ?? [];
      setRows(list);
      setNotesDraft((prev) => {
        const next = { ...prev };
        for (const item of list) {
          if (!(item.id in next)) {
            next[item.id] = item.admin_notes ?? "";
          }
        }
        return next;
      });
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const counts = useMemo(() => {
    let pending = 0;
    let verified = 0;
    let rejected = 0;
    let verifiedAmount = 0;
    let pendingAmount = 0;

    for (const r of rows) {
      if (r.status === "pending_verification") {
        pending += 1;
        pendingAmount += Number(r.amount);
      } else if (r.status === "verified") {
        verified += 1;
        verifiedAmount += Number(r.amount);
      } else if (r.status === "rejected") {
        rejected += 1;
      }
    }
    return {
      all: rows.length,
      pending,
      verified,
      rejected,
      verifiedAmount,
      pendingAmount,
    };
  }, [rows]);

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (filter !== "all" && r.status !== filter) return false;
      if (!q) return true;
      return (
        r.donor_name.toLowerCase().includes(q) ||
        r.utr_number.toLowerCase().includes(q) ||
        r.reference_code.toLowerCase().includes(q) ||
        r.donor_email.toLowerCase().includes(q) ||
        (r.donor_pan ?? "").toLowerCase().includes(q)
      );
    });
  }, [rows, filter, query]);

  async function updateStatus(row: DonationRow, status: DonationStatus) {
    if (isOwnDonationSubmission(row, reviewActor)) {
      toast.error("You cannot review your own donation.");
      return;
    }

    setBusyId(row.id);
    const verifiedAt = status === "verified" ? new Date().toISOString() : null;
    const adminNotes = (notesDraft[row.id] ?? row.admin_notes ?? "").trim() || null;

    const { data: updatedRow, error } = await supabase
      .from("donations")
      .update({
        status,
        verified_at: verifiedAt,
        admin_notes: adminNotes,
      })
      .eq("id", row.id)
      .select("id")
      .maybeSingle();

    setBusyId(null);

    if (error) {
      toast.error(error.message);
      return;
    }

    if (!updatedRow) {
      toast.error("This donation was not changed. Refresh the list and check your access.");
      return;
    }

    setRows((prev) =>
      prev.map((item) =>
        item.id === row.id
          ? { ...item, status, verified_at: verifiedAt, admin_notes: adminNotes }
          : item,
      ),
    );

    toast.success(
      status === "verified"
        ? `Verified donation ${row.reference_code}`
        : status === "rejected"
          ? `Rejected donation ${row.reference_code}`
          : `Moved ${row.reference_code} back to pending`,
    );
  }

  function exportCsv() {
    if (filteredRows.length === 0) {
      toast.error("No donations in the current view to export.");
      return;
    }

    const headers = [
      "Name",
      "PAN",
      "Address",
      "Amount",
      "UTR",
      "Date",
      "Reference Code",
      "Email",
      "Phone",
      "80G Requested",
      "Status",
      "Verified Date",
      "Admin Notes",
    ];

    const lines = [
      headers.map(csvCell).join(","),
      ...filteredRows.map((r) =>
        [
          r.donor_name,
          r.donor_pan ?? "",
          r.donor_address ?? "",
          Number(r.amount).toFixed(2),
          r.utr_number,
          formatCsvDate(r.created_at),
          r.reference_code,
          r.donor_email,
          r.donor_phone,
          r.wants_80g ? "Yes" : "No",
          STATUS_LABEL[(r.status as DonationStatus) ?? "pending_verification"] ?? r.status,
          formatCsvDate(r.verified_at),
          r.admin_notes ?? "",
        ]
          .map(csvCell)
          .join(","),
      ),
    ];

    const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const stamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `donations-form10bd-${filter}-${stamp}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast.success(`Exported ${filteredRows.length} record(s) for CA / Form 10BD.`);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2 font-display text-2xl text-foreground">
            <BadgeCheck aria-hidden="true" className="size-6 text-leaf" />
            Donations &amp; 80G Verification
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Reconcile incoming UPI UTRs against your Canara Bank statement and export verified records for Form 10BD /
            10BE filing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="outline" onClick={() => void load()} disabled={loading}>
            <RefreshCw aria-hidden="true" className={`size-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button size="sm" onClick={exportCsv} disabled={filteredRows.length === 0}>
            <Download aria-hidden="true" className="size-4" />
            Export CSV (Form 10BD)
          </Button>
        </div>
      </div>

      {/* Summary metrics */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="eyebrow">Pending Verification</p>
          <p className="mt-1 font-display text-2xl text-foreground">
            {counts.pending}{" "}
            <span className="font-sans text-sm font-normal text-muted-foreground">
              ({formatInr(counts.pendingAmount)})
            </span>
          </p>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="eyebrow">Verified Donations</p>
          <p className="mt-1 font-display text-2xl text-leaf">
            {counts.verified}{" "}
            <span className="font-sans text-sm font-normal text-muted-foreground">
              ({formatInr(counts.verifiedAmount)})
            </span>
          </p>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="eyebrow">Rejected</p>
          <p className="mt-1 font-display text-2xl text-foreground">{counts.rejected}</p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter donations by status">
          {(
            [
              { key: "pending_verification", label: `Pending (${counts.pending})` },
              { key: "verified", label: `Verified (${counts.verified})` },
              { key: "rejected", label: `Rejected (${counts.rejected})` },
              { key: "all", label: `All (${counts.all})` },
            ] as const
          ).map((tab) => (
            <Button
              key={tab.key}
              type="button"
              size="sm"
              variant={filter === tab.key ? "default" : "outline"}
              onClick={() => setFilter(tab.key)}
            >
              {tab.label}
            </Button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search aria-hidden="true" className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
          <Input
            type="search"
            className="h-9 pl-9"
            placeholder="Search name, UTR, ref, PAN…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Donation list */}
      {loading ? (
        <div className="flex items-center gap-2 py-8 text-sm text-muted-foreground">
          <Loader2 aria-hidden="true" className="size-4 animate-spin" />
          Loading donations…
        </div>
      ) : filteredRows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
          No donations match the current filter.
        </div>
      ) : (
        <ul className="space-y-4">
          {filteredRows.map((row) => {
            const isBusy = busyId === row.id;
            const isOwnSubmission = isOwnDonationSubmission(row, reviewActor);
            const status = row.status as DonationStatus;

            return (
              <li key={row.id} className="rounded-xl border border-border bg-card p-5 shadow-soft">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-foreground">{row.donor_name}</span>
                      <span className="font-mono text-base font-bold text-primary">
                        {formatInr(row.amount)}
                      </span>
                      <Badge
                        variant={
                          status === "verified"
                            ? "default"
                            : status === "rejected"
                              ? "destructive"
                              : "secondary"
                        }
                      >
                        {STATUS_LABEL[status] ?? row.status}
                      </Badge>
                      {row.wants_80g ? (
                        <Badge variant="outline" className="border-gold/50 text-foreground">
                          80G Requested
                        </Badge>
                      ) : null}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Ref: <span className="font-mono font-medium text-foreground">{row.reference_code}</span> ·{" "}
                      Submitted {formatDateTime(row.created_at)}
                      {row.verified_at ? ` · Verified ${formatDateTime(row.verified_at)}` : ""}
                    </p>
                  </div>

                  {/* Action buttons */}
                  <div className="flex flex-wrap items-center gap-2">
                    {isOwnSubmission ? (
                      <p className="w-full text-xs text-muted-foreground">
                        You cannot review or edit your own donation submission.
                      </p>
                    ) : null}
                    {status !== "verified" ? (
                      <Button
                        type="button"
                        size="sm"
                        disabled={isBusy || isOwnSubmission}
                        onClick={() => void updateStatus(row, "verified")}
                      >
                        {isBusy ? (
                          <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                        ) : (
                          <CheckCircle2 aria-hidden="true" className="size-4" />
                        )}
                        Verify
                      </Button>
                    ) : null}

                    {status !== "rejected" ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
                        disabled={isBusy || isOwnSubmission}
                        onClick={() => void updateStatus(row, "rejected")}
                      >
                        <XCircle aria-hidden="true" className="size-4" />
                        Reject
                      </Button>
                    ) : null}

                    {status !== "pending_verification" ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        disabled={isBusy || isOwnSubmission}
                        onClick={() => void updateStatus(row, "pending_verification")}
                      >
                        Reset to Pending
                      </Button>
                    ) : null}
                  </div>
                </div>

                <dl className="mt-4 grid gap-x-6 gap-y-2 border-t border-border pt-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <dt className="text-xs text-muted-foreground">12-digit UTR</dt>
                    <dd className="font-mono font-semibold text-foreground">{row.utr_number}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Email</dt>
                    <dd className="break-all text-foreground">{row.donor_email}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Mobile</dt>
                    <dd className="text-foreground">{row.donor_phone}</dd>
                  </div>
                  {row.wants_80g ? (
                    <>
                      <div>
                        <dt className="text-xs text-muted-foreground">PAN Number</dt>
                        <dd className="font-mono font-medium text-foreground">{row.donor_pan ?? "—"}</dd>
                      </div>
                      <div className="sm:col-span-2">
                        <dt className="text-xs text-muted-foreground">Postal Address (Form 10BD)</dt>
                        <dd className="text-foreground">{row.donor_address ?? "—"}</dd>
                      </div>
                    </>
                  ) : null}
                </dl>

                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border/60 pt-3">
                  <label htmlFor={`note-${row.id}`} className="text-xs text-muted-foreground">
                    Admin note:
                  </label>
                  <Input
                    id={`note-${row.id}`}
                    className="h-8 max-w-md flex-1 text-xs"
                    placeholder="Optional reconciliation note (saved on Verify / Reject)"
                    value={notesDraft[row.id] ?? ""}
                    disabled={isOwnSubmission}
                    onChange={(e) =>
                      setNotesDraft((prev) => ({ ...prev, [row.id]: e.target.value }))
                    }
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
