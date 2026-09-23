import { useCallback, useEffect, useState } from "react";
import { Inbox, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

const STATUSES = ["new", "receipt_issued", "archived"] as const;
type Status = (typeof STATUSES)[number];

type Receipt = {
  id: string;
  donor_name: string;
  contact: string;
  pan: string | null;
  amount: number;
  utr: string;
  transaction_date: string | null;
  method: string;
  notes: string | null;
  status: string;
  created_at: string;
};

const money = (value: number) => `₹${Number(value).toLocaleString("en-IN")}`;
const when = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });

export function ReceiptsInbox() {
  const [rows, setRows] = useState<Receipt[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("donation_receipts")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) toast.error(error.message);
    setRows((data as Receipt[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const setStatus = async (id: string, status: Status) => {
    const { error } = await supabase.from("donation_receipts").update({ status }).eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, status } : r)));
    toast.success("Updated.");
  };

  const remove = async (id: string) => {
    if (!window.confirm("Delete this submission permanently?")) return;
    const { error } = await supabase.from("donation_receipts").delete().eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    setRows((rs) => rs.filter((r) => r.id !== id));
    toast.success("Deleted.");
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-display text-2xl text-foreground">
          <Inbox aria-hidden="true" className="size-5 text-gold" />
          80G receipt submissions
        </h2>
        <Button size="sm" variant="outline" onClick={() => void load()} disabled={loading}>
          Refresh
        </Button>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        Details donors sent after paying by UPI or bank transfer. Issue the receipt, then mark it as issued.
      </p>

      <ul className="mt-6 space-y-4">
        {loading ? <li className="text-sm text-muted-foreground">Loading…</li> : null}
        {!loading && rows.length === 0 ? (
          <li className="rounded-lg border border-dashed border-border bg-card p-6 text-sm text-muted-foreground">
            No submissions yet.
          </li>
        ) : null}
        {rows.map((r) => (
          <li key={r.id} className="rounded-lg border border-border bg-card p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="font-semibold text-foreground">
                  {r.donor_name} <span className="font-mono text-base text-primary">{money(r.amount)}</span>
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {when(r.created_at)} · {r.method}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <label className="sr-only" htmlFor={`status-${r.id}`}>
                  Status for {r.donor_name}
                </label>
                <select
                  id={`status-${r.id}`}
                  className="h-9 rounded-md border border-input bg-background px-2 text-sm"
                  value={STATUSES.includes(r.status as Status) ? r.status : "new"}
                  onChange={(e) => void setStatus(r.id, e.target.value as Status)}
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s === "new" ? "New" : s === "receipt_issued" ? "Receipt issued" : "Archived"}
                    </option>
                  ))}
                </select>
                <Button size="sm" variant="ghost" aria-label={`Delete submission from ${r.donor_name}`} onClick={() => void remove(r.id)}>
                  <Trash2 aria-hidden="true" />
                </Button>
              </div>
            </div>

            <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">UTR / reference</dt>
                <dd className="break-all text-right font-mono text-foreground">{r.utr}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">PAN</dt>
                <dd className="text-right font-mono text-foreground">{r.pan ?? "—"}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Send receipt to</dt>
                <dd className="break-all text-right text-foreground">{r.contact}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Payment date</dt>
                <dd className="text-right text-foreground">{r.transaction_date ?? "—"}</dd>
              </div>
            </dl>
            {r.notes ? <p className="mt-3 text-sm leading-relaxed text-muted-foreground">“{r.notes}”</p> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
