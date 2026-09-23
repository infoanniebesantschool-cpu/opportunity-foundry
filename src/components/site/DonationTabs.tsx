import { useEffect, useState } from "react";
import { Check, Copy, Landmark, MessageCircle, QrCode, ShieldCheck, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { org, whatsappLink } from "@/content/site";
import { track } from "@/lib/analytics";

/** Clipboard with a fallback for browsers that block the async API. */
async function copyText(text: string) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to the legacy path below
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "-1000px";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

function CopyButton({
  value,
  label,
  variant = "outline",
  className,
}: {
  value: string;
  label: string;
  variant?: "outline" | "secondary" | "primary";
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 2400);
    return () => window.clearTimeout(t);
  }, [copied]);

  return (
    <Button
      type="button"
      size="sm"
      variant={variant}
      className={className}
      aria-label={`Copy ${label}`}
      onClick={async () => {
        const ok = await copyText(value);
        setCopied(ok);
        if (ok) {
          track("payment_details_copy", { field: label });
          toast.success(`${label} copied`);
        } else {
          toast.error("Copying was blocked — please select the text and copy it manually.");
        }
      }}
    >
      {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
      {copied ? "Copied" : "Copy"}
    </Button>
  );
}

/** One labelled value in the transfer grid, optionally copyable. */
function Detail({
  label,
  value,
  copyable = false,
  mono = false,
  pending,
}: {
  label: string;
  value: string | null;
  copyable?: boolean;
  mono?: boolean;
  pending?: string;
}) {
  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <p className="eyebrow">{label}</p>
      {value ? (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <p
            className={
              mono
                ? "break-all font-mono text-base font-semibold text-foreground"
                : "break-words text-base font-semibold text-foreground"
            }
          >
            {value}
          </p>
          {copyable ? <CopyButton value={value} label={label} /> : null}
        </div>
      ) : (
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {pending ?? "Not published yet — please confirm with the office."}
        </p>
      )}
    </div>
  );
}

const receiptPrefill = `Hello, here are my donation details for the 80G receipt.

Name:
PAN:
Amount:
UTR / reference number:
Date:
Method: UPI / QR scan`;

export function DonationTabs() {
  const { bank } = org;

  return (
    <Tabs defaultValue="upi" className="mt-10">
      <TabsList className="h-auto w-full flex-col gap-1.5 p-1.5 sm:grid sm:grid-cols-2">
        <TabsTrigger value="upi" className="h-auto w-full whitespace-normal py-3 text-sm leading-snug sm:text-sm">
          <Smartphone aria-hidden="true" className="size-4 shrink-0" />
          UPI & QR scan (instant / retail)
        </TabsTrigger>
        <TabsTrigger value="bank" className="h-auto w-full whitespace-normal py-3 text-sm leading-snug sm:text-sm">
          <Landmark aria-hidden="true" className="size-4 shrink-0" />
          Direct bank transfer (NEFT / RTGS / CSR)
        </TabsTrigger>
      </TabsList>

      <TabsContent value="upi" className="mt-8">
        <div className="mx-auto max-w-xl">
          <div className="rounded-2xl border border-border bg-background p-5 shadow-soft">
            <p className="eyebrow text-center">Official Bank UPI QR code</p>
            {bank.upiQrUrl ? (
              <img
                src={bank.upiQrUrl}
                alt={`UPI QR code for ${bank.accountName}`}
                width={280}
                height={280}
                loading="lazy"
                className="mx-auto mt-4 size-64 rounded-lg object-contain"
              />
            ) : (
              <div
                role="img"
                aria-label="Space reserved for the official Bank UPI QR code"
                className="mx-auto mt-4 flex size-64 flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed border-border bg-muted/40 px-6 text-center"
              >
                <QrCode aria-hidden="true" className="size-10 text-muted-foreground" />
                <p className="text-sm font-medium text-foreground">QR code coming soon</p>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  The office has not uploaded the official QR image yet. You can pay with the UPI ID below or use the
                  bank transfer tab.
                </p>
              </div>
            )}
            <p className="mt-4 text-center text-xs leading-relaxed text-muted-foreground">
              Scan with any UPI app (GPay, PhonePe, Paytm, BHIM or your bank app). Please pay only to the account of{" "}
              {bank.accountName}.
            </p>
          </div>

          <div className="mt-6 rounded-xl border border-border bg-sand px-5 py-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="eyebrow">UPI ID</p>
                <p className="mt-1 break-all font-mono text-lg font-semibold text-foreground">
                  {bank.upiId ?? "Awaiting confirmation from the office"}
                </p>
              </div>
              {bank.upiId ? (
                <CopyButton value={bank.upiId} label="UPI ID" variant="primary" className="shrink-0" />
              ) : (
                <p className="max-w-[16rem] text-xs leading-relaxed text-muted-foreground">
                  The UPI ID is not published yet — the office will confirm it.
                </p>
              )}
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-gold/45 bg-gold/12 p-6">
            <h3 className="flex items-center gap-2 font-display text-lg text-foreground">
              <ShieldCheck aria-hidden="true" className="size-5 shrink-0 text-gold" />
              Claim your 80G Tax Receipt
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-foreground/85">
              Please share your transaction UTR, PAN number, and full name via WhatsApp or our{" "}
              <a
                href="#receipt-details"
                className="font-semibold text-primary underline underline-offset-4 hover:no-underline"
              >
                receipt submission form below
              </a>
              .
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button asChild size="sm">
                <a href={whatsappLink(receiptPrefill)} target="_blank" rel="noopener noreferrer">
                  <MessageCircle aria-hidden="true" />
                  Send on WhatsApp
                </a>
              </Button>
              <Button asChild size="sm" variant="outline">
                <a href="#receipt-details">Fill the receipt form</a>
              </Button>
            </div>
          </div>
        </div>
      </TabsContent>

      <TabsContent value="bank" className="mt-8">
        <div className="mx-auto max-w-3xl">
          <div className="grid gap-4 sm:grid-cols-2">
            <Detail label="Account name" value={bank.accountName} copyable />
            <Detail label="Bank name" value={bank.bankName} />
            <Detail label="Account number" value={bank.accountNumber} copyable mono />
            <Detail label="IFSC code" value={bank.ifsc} copyable mono />
            <Detail label="Branch" value={bank.branch} />
            <Detail label="Society PAN" value={bank.societyPan} copyable mono pending="Not published yet — email the office and we will share it for your records." />
          </div>

          <p className="mt-6 rounded-xl border border-dashed border-border bg-muted/50 px-5 py-4 text-sm leading-relaxed text-muted-foreground">
            For corporate grants or contributions above ₹50,000, please notify us at{" "}
            <a
              href={`mailto:${org.corporateEmail}?subject=${encodeURIComponent(
                "Corporate contribution — institutional documentation",
              )}`}
              className="font-semibold text-primary underline underline-offset-4 hover:no-underline"
            >
              {org.corporateEmail}
            </a>{" "}
            for institutional documentation and MoU alignment.
          </p>
        </div>
      </TabsContent>
    </Tabs>
  );
}
