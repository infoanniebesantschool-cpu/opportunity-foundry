import { useState } from "react";
import { CheckCircle2, Loader2, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useSiteContent } from "@/hooks/useSiteContent";
import { track } from "@/lib/analytics";

const methods = [
  "UPI / QR scan",
  "NEFT / RTGS",
  "IMPS",
  "Cheque or demand draft",
  "Cash at office",
  "Other",
];

const empty = {
  donor_name: "",
  contact: "",
  pan: "",
  amount: "",
  utr: "",
  transaction_date: "",
  method: methods[0] as string,
  notes: "",
  /** Honeypot: real visitors never see or fill this. */
  website: "",
};

type Errors = Partial<Record<keyof typeof empty, string>>;

function validate(values: typeof empty): Errors {
  const e: Errors = {};
  if (!values.donor_name.trim()) e.donor_name = "Please enter the name the receipt should be issued to";
  if (!values.contact.trim()) e.contact = "Please enter a mobile number or email so we can send the receipt";
  else if (
    !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(values.contact.trim()) &&
    !/^[0-9+\-\s()]{7,15}$/.test(values.contact.trim())
  )
    e.contact = "Enter a valid mobile number or email address";
  if (!values.pan.trim()) e.pan = "PAN is required to issue an 80G receipt";
  else if (!/^[A-Za-z]{5}[0-9]{4}[A-Za-z]$/.test(values.pan.trim())) e.pan = "Enter a valid PAN (e.g. ABCDE1234F)";
  const amount = Number(values.amount);
  if (!values.amount.trim()) e.amount = "Please enter the amount you transferred";
  else if (!Number.isFinite(amount) || amount <= 0) e.amount = "Enter an amount greater than zero";
  if (!values.utr.trim()) e.utr = "Enter the UTR / reference number from your payment confirmation";
  else if (values.utr.trim().length < 6) e.utr = "That looks too short — enter the full UTR / reference number";
  return e;
}

export function ReceiptForm() {
  const { content, whatsappUrl } = useSiteContent();
  const corporateEmail = content.donate_details.corporateEmail || content.contact_info.emails[0] || "";
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState<{ donorName: string; amount: number; utr: string } | null>(null);

  const set = (key: keyof typeof empty) => (value: string) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      document.getElementById("receipt-details")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    setBusy(true);
    const donorName = values.donor_name.trim();
    const amount = Number(values.amount);
    const utr = values.utr.trim();
    const { error } = await supabase.from("donation_receipts").insert({
      donor_name: donorName,
      contact: values.contact.trim(),
      pan: values.pan.trim().toUpperCase(),
      amount,
      utr,
      transaction_date: values.transaction_date || null,
      method: values.method,
      notes: values.notes.trim() || null,
      website: values.website,
    });
    setBusy(false);
    if (error) {
      toast.error("We couldn't send that just now. Please use WhatsApp or email instead.");
      return;
    }
    track("receipt_submission", { amount, method: values.method });
    setSubmitted({ donorName, amount, utr });
    setValues(empty);
  };

  if (submitted) {
    return (
      <div className="rounded-xl border border-leaf/35 bg-leaf/10 p-7">
        <h3 className="flex items-center gap-2 font-display text-xl text-foreground">
          <CheckCircle2 aria-hidden="true" className="size-5 text-leaf" />
          Thank you — the office has your details
        </h3>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Your submission is with the office. 80G receipts are issued by the team, so please allow a few working days.
          If it is urgent, send the same details{corporateEmail ? ` to ${corporateEmail}` : ""} or on WhatsApp.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button asChild size="sm" variant="outline">
            <a
              href={whatsappUrl(
                `Hello, I have just submitted my donation details on the website (name: ${submitted.donorName}, amount: ₹${submitted.amount.toLocaleString("en-IN")}, UTR: ${submitted.utr}). Please confirm the 80G receipt.`,
              )}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle aria-hidden="true" />
              Follow up on WhatsApp
            </a>
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setSubmitted(null)}>
            Submit another contribution
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={(e) => void submit(e)} className="rounded-xl border border-border bg-card p-6 md:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        {[
          { k: "donor_name", label: "Full name", type: "text", required: true, ph: "As it should appear on the receipt" },
          { k: "contact", label: "Mobile or email", type: "text", required: true, ph: "Where we should send the receipt" },
          { k: "pan", label: "PAN number", type: "text", required: true, ph: "ABCDE1234F" },
          { k: "amount", label: "Amount contributed (₹)", type: "number", required: true, ph: "e.g. 5000" },
          { k: "utr", label: "UTR / reference number", type: "text", required: true, ph: "From your payment confirmation" },
          { k: "transaction_date", label: "Date of payment", type: "date", required: false, ph: "" },
        ].map((f) => (
          <div key={f.k}>
            <Label htmlFor={`r-${f.k}`}>
              {f.label}
              {f.required ? <span className="text-destructive"> *</span> : <span className="ml-1 text-xs font-normal text-muted-foreground">(optional)</span>}
            </Label>
            <Input
              id={`r-${f.k}`}
              type={f.type}
              inputMode={f.k === "amount" ? "numeric" : undefined}
              className="mt-2 h-11"
              maxLength={200}
              placeholder={f.ph}
              autoComplete={f.k === "donor_name" ? "name" : f.k === "contact" ? "email tel" : "off"}
              aria-invalid={Boolean(errors[f.k as keyof typeof errors])}
              aria-describedby={errors[f.k as keyof typeof errors] ? `r-${f.k}-error` : undefined}
              value={values[f.k as keyof typeof values]}
              onChange={(e) => set(f.k as keyof typeof empty)(e.target.value)}
            />
            {errors[f.k as keyof typeof errors] ? (
              <p id={`r-${f.k}-error`} className="mt-2 text-sm font-medium text-destructive">
                {errors[f.k as keyof typeof errors]}
              </p>
            ) : null}
          </div>
        ))}

        <div className="sm:col-span-2">
          <Label htmlFor="r-method">How did you pay?</Label>
          <select
            id="r-method"
            className="mt-2 h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
            value={values.method}
            onChange={(e) => set("method")(e.target.value)}
          >
            {methods.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <Label htmlFor="r-notes">Anything else we should know? (optional)</Label>
          <Textarea
            id="r-notes"
            rows={3}
            maxLength={1000}
            className="mt-2"
            placeholder="For example: this gift is in memory of someone, or you would like the receipt addressed differently."
            value={values.notes}
            onChange={(e) => set("notes")(e.target.value)}
          />
        </div>

        <div aria-hidden="true" className="hidden">
          <Label htmlFor="r-website">Leave this field empty</Label>
          <Input
            id="r-website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={values.website}
            onChange={(e) => set("website")(e.target.value)}
          />
        </div>
      </div>

      <p className="mt-6 text-xs leading-relaxed text-muted-foreground">
        We use these details only to issue your 80G receipt and thank you properly. Nothing is shared with third
        parties, and we never ask for card numbers, CVVs or OTPs.
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <Button type="submit" size="lg" disabled={busy}>
          {busy ? <Loader2 aria-hidden="true" className="animate-spin" /> : null}
          Submit details for my receipt
        </Button>
        <Button asChild size="lg" variant="outline">
          <a href={whatsappUrl(`Hello, I would like to submit my donation details for the 80G receipt.\n\nName: ${values.donor_name}`)} target="_blank" rel="noopener noreferrer">
            <MessageCircle aria-hidden="true" />
            Send on WhatsApp instead
          </a>
        </Button>
      </div>
    </form>
  );
}
