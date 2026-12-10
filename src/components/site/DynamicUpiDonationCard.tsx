import { useMemo, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Loader2,
  QrCode,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { CopyButton } from "@/components/site/CopyButton";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { org } from "@/content/site";
import { useSiteContent } from "@/hooks/useSiteContent";
import { supabase } from "@/integrations/supabase/client";
import { track } from "@/lib/analytics";
import {
  buildUpiDeepLink,
  generateReferenceCode,
  PAN_REGEX,
  PRESET_DONATION_AMOUNTS,
  UTR_REGEX,
} from "@/lib/upi";

type Step = 1 | 2 | 3;

type DonorState = {
  name: string;
  email: string;
  phone: string;
  wants80g: boolean;
  pan: string;
  address: string;
};

type FormField = "amount" | "name" | "email" | "phone" | "pan" | "address";
type FormErrors = Partial<Record<FormField, string>>;

type SubmittedReceipt = {
  referenceCode: string;
  amount: number;
  utrNumber: string;
  donorName: string;
  donorEmail: string;
  wants80g: boolean;
  donorPan: string | null;
};

const initialDonor: DonorState = {
  name: "",
  email: "",
  phone: "",
  wants80g: false,
  pan: "",
  address: "",
};

const emailSchema = z.string().email();

export function DynamicUpiDonationCard() {
  const { content } = useSiteContent();
  const donateDetails = content.donate_details;
  const upiId = (donateDetails.upiId || org.bank.upiId || "").trim();
  const payeeName = (donateDetails.accountName || org.bank.accountName).trim();

  const [step, setStep] = useState<Step>(1);
  const [selectedPreset, setSelectedPreset] = useState<number | null>(1000);
  const [customAmount, setCustomAmount] = useState("");
  const [donor, setDonor] = useState<DonorState>(initialDonor);
  const [errors, setErrors] = useState<FormErrors>({});

  const [referenceCode, setReferenceCode] = useState("");
  const [showMobileQr, setShowMobileQr] = useState(false);

  const [utr, setUtr] = useState("");
  const [utrError, setUtrError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<SubmittedReceipt | null>(null);

  const finalAmount = useMemo(() => {
    if (selectedPreset !== null) return selectedPreset;
    const parsed = Number(customAmount);
    return Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed * 100) / 100 : 0;
  }, [selectedPreset, customAmount]);

  const upiDeepLink = useMemo(() => {
    if (!upiId || !finalAmount || !referenceCode) return "";
    return buildUpiDeepLink({
      upiId,
      payeeName,
      amount: finalAmount,
      referenceCode,
      donorName: donor.name,
    });
  }, [upiId, payeeName, finalAmount, referenceCode, donor.name]);

  function validateStep1(): boolean {
    const nextErrors: FormErrors = {};

    if (!finalAmount || finalAmount < 1) {
      nextErrors.amount = "Please select or enter an amount of at least ₹1.";
    }
    if (!donor.name.trim()) {
      nextErrors.name = "Full name is required.";
    }
    if (!emailSchema.safeParse(donor.email.trim()).success) {
      nextErrors.email = "Enter a valid email address.";
    }
    const digitsOnly = donor.phone.replace(/\D/g, "");
    if (digitsOnly.length < 10 || digitsOnly.length > 15) {
      nextErrors.phone = "Enter a valid 10-digit mobile number.";
    }

    if (donor.wants80g) {
      const normalizedPan = donor.pan.trim().toUpperCase();
      if (!PAN_REGEX.test(normalizedPan)) {
        nextErrors.pan = "Enter a valid 10-character PAN (e.g. ABCDE1234F).";
      }
      if (!donor.address.trim() || donor.address.trim().length < 8) {
        nextErrors.address = "Full postal address is required for 80G Form 10BD/10BE compliance.";
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleContinueToPay(e: React.FormEvent) {
    e.preventDefault();
    if (!validateStep1()) return;

    const code = referenceCode || generateReferenceCode();
    setReferenceCode(code);
    setUtrError(null);
    track("donation_start", { amount: finalAmount, wants_80g: donor.wants80g, method: "dynamic_upi" });
    setStep(2);
  }

  async function handleConfirmDonation(e: React.FormEvent) {
    e.preventDefault();
    const cleanedUtr = utr.trim();
    if (!UTR_REGEX.test(cleanedUtr)) {
      setUtrError("Please enter a valid 12-digit numeric UTR / UPI Reference Number.");
      return;
    }

    setUtrError(null);
    setSubmitting(true);

    const activeRefCode = referenceCode || generateReferenceCode();
    const normalizedPan = donor.wants80g ? donor.pan.trim().toUpperCase() : null;
    const normalizedAddress = donor.wants80g ? donor.address.trim() : null;

    const { error } = await supabase.from("donations").insert({
      reference_code: activeRefCode,
      amount: finalAmount,
      donor_name: donor.name.trim(),
      donor_email: donor.email.trim(),
      donor_phone: donor.phone.trim(),
      wants_80g: donor.wants80g,
      donor_pan: normalizedPan,
      donor_address: normalizedAddress,
      utr_number: cleanedUtr,
    });

    setSubmitting(false);

    if (error) {
      const msg = error.message.toLowerCase();
      if (error.code === "23505" && (msg.includes("utr") || msg.includes("donations_utr_number_key"))) {
        const duplicateMessage = "This UTR has already been submitted";
        setUtrError(duplicateMessage);
        toast.error(duplicateMessage);
        return;
      }
      if (error.code === "23505" && msg.includes("reference_code")) {
        const retryRef = generateReferenceCode();
        setReferenceCode(retryRef);
        toast.error("Please try submitting again — reference code refreshed.");
        return;
      }
      toast.error(error.message || "Could not record your donation right now. Please try again.");
      return;
    }

    track("donation_complete", {
      amount: finalAmount,
      wants_80g: donor.wants80g,
      method: "dynamic_upi",
    });

    setSubmitted({
      referenceCode: activeRefCode,
      amount: finalAmount,
      utrNumber: cleanedUtr,
      donorName: donor.name.trim(),
      donorEmail: donor.email.trim(),
      wants80g: donor.wants80g,
      donorPan: normalizedPan,
    });
    setStep(3);
    toast.success("Donation details submitted for verification!");
  }

  function handleReset() {
    setStep(1);
    setSelectedPreset(1000);
    setCustomAmount("");
    setDonor(initialDonor);
    setErrors({});
    setReferenceCode("");
    setShowMobileQr(false);
    setUtr("");
    setUtrError(null);
    setSubmitted(null);
  }

  const stepsMeta = [
    { num: 1, label: "Amount & Details" },
    { num: 2, label: "Pay via UPI & UTR" },
    { num: 3, label: "Confirmation" },
  ] as const;

  return (
    <div className="rounded-xl border border-border bg-card p-6 shadow-soft md:p-8">
      {/* Header badge */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div>
          <p className="eyebrow flex items-center gap-1.5 text-leaf">
            <Sparkles aria-hidden="true" className="size-3.5" />
            Zero-Fee Direct UPI Donation
          </p>
          <h2 className="mt-1 font-display text-2xl text-foreground">100% reaches the school</h2>
        </div>
        <span className="rounded-full border border-leaf/30 bg-leaf/10 px-3 py-1 text-xs font-semibold text-leaf">
          0% gateway fee
        </span>
      </div>

      {/* Step progress indicator */}
      <ol className="grid grid-cols-3 gap-2 text-xs font-semibold" aria-label="Donation steps">
        {stepsMeta.map((item) => {
          const isCurrent = step === item.num;
          const isCompleted = step > item.num;
          return (
            <li
              key={item.num}
              aria-current={isCurrent ? "step" : undefined}
              className={`rounded-md px-2.5 py-2 text-center transition-colors ${
                isCurrent
                  ? "bg-primary text-primary-foreground"
                  : isCompleted
                    ? "bg-leaf/15 text-leaf"
                    : "bg-secondary text-secondary-foreground"
              }`}
            >
              {item.num}. {item.label}
            </li>
          );
        })}
      </ol>

      {/* STEP 1: Amount & Donor Details */}
      {step === 1 ? (
        <form noValidate onSubmit={handleContinueToPay} className="mt-7 space-y-6">
          <fieldset>
            <legend className="text-sm font-semibold text-foreground">Choose contribution amount (INR)</legend>
            <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-5">
              {PRESET_DONATION_AMOUNTS.map((preset) => {
                const active = selectedPreset === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setSelectedPreset(preset);
                      setCustomAmount("");
                      setErrors((prev) => ({ ...prev, amount: "" }));
                    }}
                    className={`min-h-11 rounded-md border px-2 text-sm font-semibold transition-colors ${
                      active
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-input bg-background text-foreground hover:bg-secondary"
                    }`}
                  >
                    ₹{preset.toLocaleString("en-IN")}
                  </button>
                );
              })}
            </div>

            <div className="mt-3">
              <Label htmlFor="upi-custom-amount">Or enter custom amount (₹ INR)</Label>
              <Input
                id="upi-custom-amount"
                inputMode="numeric"
                className="mt-1.5 h-11"
                placeholder="e.g. 7500"
                value={customAmount}
                aria-invalid={Boolean(errors.amount)}
                onChange={(e) => {
                  const cleaned = e.target.value.replace(/[^0-9]/g, "");
                  setCustomAmount(cleaned);
                  setSelectedPreset(null);
                  setErrors((prev) => ({ ...prev, amount: "" }));
                }}
              />
              {errors.amount ? (
                <p className="mt-1.5 text-sm font-medium text-destructive">{errors.amount}</p>
              ) : null}
            </div>
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label htmlFor="donor-full-name">
                Full Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="donor-full-name"
                type="text"
                autoComplete="name"
                className="mt-1.5 h-11"
                placeholder="As it should appear on your receipt"
                value={donor.name}
                aria-invalid={Boolean(errors.name)}
                onChange={(e) => {
                  setDonor((d) => ({ ...d, name: e.target.value }));
                  setErrors((prev) => ({ ...prev, name: "" }));
                }}
              />
              {errors.name ? <p className="mt-1.5 text-sm font-medium text-destructive">{errors.name}</p> : null}
            </div>

            <div>
              <Label htmlFor="donor-email">
                Email Address <span className="text-destructive">*</span>
              </Label>
              <Input
                id="donor-email"
                type="email"
                autoComplete="email"
                className="mt-1.5 h-11"
                placeholder="you@example.com"
                value={donor.email}
                aria-invalid={Boolean(errors.email)}
                onChange={(e) => {
                  setDonor((d) => ({ ...d, email: e.target.value }));
                  setErrors((prev) => ({ ...prev, email: "" }));
                }}
              />
              {errors.email ? <p className="mt-1.5 text-sm font-medium text-destructive">{errors.email}</p> : null}
            </div>

            <div>
              <Label htmlFor="donor-phone">
                Mobile Number <span className="text-destructive">*</span>
              </Label>
              <Input
                id="donor-phone"
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                className="mt-1.5 h-11"
                placeholder="+91 98765 43210"
                value={donor.phone}
                aria-invalid={Boolean(errors.phone)}
                onChange={(e) => {
                  setDonor((d) => ({ ...d, phone: e.target.value }));
                  setErrors((prev) => ({ ...prev, phone: "" }));
                }}
              />
              {errors.phone ? <p className="mt-1.5 text-sm font-medium text-destructive">{errors.phone}</p> : null}
            </div>
          </div>

          {/* 80G Toggle & Conditional Fields */}
          <div className="rounded-lg border border-border bg-muted/35 p-4">
            <div className="flex items-start gap-3">
              <Checkbox
                id="wants-80g"
                checked={donor.wants80g}
                onCheckedChange={(checked) => {
                  const isChecked = checked === true;
                  setDonor((d) => ({ ...d, wants80g: isChecked }));
                  if (!isChecked) {
                    setErrors((prev) => ({ ...prev, pan: "", address: "" }));
                  }
                }}
                className="mt-0.5"
              />
              <div className="space-y-1">
                <Label htmlFor="wants-80g" className="cursor-pointer text-sm font-semibold text-foreground">
                  I need an 80G tax-exemption receipt
                </Label>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Income Tax rules (Form 10BD/10BE) require your PAN and full postal address to issue an 80G
                  certificate.
                </p>
              </div>
            </div>

            {donor.wants80g ? (
              <div className="mt-4 grid gap-4 border-t border-border pt-4">
                <div>
                  <Label htmlFor="donor-pan">
                    PAN Number <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="donor-pan"
                    type="text"
                    maxLength={10}
                    className="mt-1.5 h-11 font-mono uppercase"
                    placeholder="ABCDE1234F"
                    value={donor.pan}
                    aria-invalid={Boolean(errors.pan)}
                    onChange={(e) => {
                      const upper = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10);
                      setDonor((d) => ({ ...d, pan: upper }));
                      setErrors((prev) => ({ ...prev, pan: "" }));
                    }}
                  />
                  {errors.pan ? <p className="mt-1.5 text-sm font-medium text-destructive">{errors.pan}</p> : null}
                </div>

                <div>
                  <Label htmlFor="donor-address">
                    Full Postal Address <span className="text-destructive">*</span>
                  </Label>
                  <Textarea
                    id="donor-address"
                    rows={3}
                    className="mt-1.5"
                    placeholder="House/Flat No., Street, City, State, PIN Code"
                    value={donor.address}
                    aria-invalid={Boolean(errors.address)}
                    onChange={(e) => {
                      setDonor((d) => ({ ...d, address: e.target.value }));
                      setErrors((prev) => ({ ...prev, address: "" }));
                    }}
                  />
                  {errors.address ? (
                    <p className="mt-1.5 text-sm font-medium text-destructive">{errors.address}</p>
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>

          <Button type="submit" size="lg" className="w-full">
            Continue to UPI Payment {finalAmount > 0 ? `(₹${finalAmount.toLocaleString("en-IN")})` : ""}
          </Button>
        </form>
      ) : null}

      {/* STEP 2: Dynamic UPI Payment (Desktop QR + Mobile Intent) + UTR Confirmation */}
      {step === 2 ? (
        <div className="mt-7 space-y-6">
          {/* Summary Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-muted/40 px-4 py-3 text-sm">
            <div>
              <span className="text-muted-foreground">Contributing </span>
              <strong className="text-base font-bold text-foreground">
                ₹{finalAmount.toLocaleString("en-IN")}
              </strong>
              <span className="text-muted-foreground"> as {donor.name.trim()}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded bg-background px-2 py-0.5 font-mono text-xs font-semibold text-foreground border border-border">
                Ref: {referenceCode}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs"
                onClick={() => setStep(1)}
              >
                <ArrowLeft aria-hidden="true" className="size-3.5" />
                Edit
              </Button>
            </div>
          </div>

          {!upiId ? (
            <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-foreground">
              UPI ID is currently not configured. Please use the Bank Transfer tab instead.
            </div>
          ) : (
            <>
              {/* Mobile UPI Intent Primary Action */}
              <div className="space-y-3 md:hidden">
                <a
                  href={upiDeepLink}
                  onClick={() =>
                    track("donation_step", {
                      step: "upi_intent_click",
                      amount: finalAmount,
                      reference: referenceCode,
                    })
                  }
                  className="flex w-full items-center justify-center gap-2.5 rounded-lg bg-primary px-5 py-4 text-center text-base font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
                >
                  <Smartphone aria-hidden="true" className="size-5 shrink-0" />
                  Pay ₹{finalAmount.toLocaleString("en-IN")} via UPI App
                </a>
                <p className="text-center text-xs text-muted-foreground">
                  Opens GPay, PhonePe, Paytm, or BHIM with ₹{finalAmount.toLocaleString("en-IN")} &amp; reference{" "}
                  <span className="font-mono font-medium text-foreground">{referenceCode}</span> pre-filled.
                </p>

                <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-sand px-4 py-3">
                  <div className="min-w-0">
                    <p className="eyebrow">Or copy UPI ID</p>
                    <p className="truncate font-mono text-sm font-semibold text-foreground">{upiId}</p>
                  </div>
                  <CopyButton value={upiId} label="UPI ID" />
                </div>

                {/* Expandable QR on mobile */}
                <div className="rounded-lg border border-border bg-background">
                  <button
                    type="button"
                    onClick={() => setShowMobileQr((v) => !v)}
                    aria-expanded={showMobileQr}
                    className="flex w-full items-center justify-between px-4 py-3 text-sm font-medium text-foreground"
                  >
                    <span className="flex items-center gap-2">
                      <QrCode aria-hidden="true" className="size-4 text-muted-foreground" />
                      Scan QR from another phone
                    </span>
                    {showMobileQr ? (
                      <ChevronUp aria-hidden="true" className="size-4 text-muted-foreground" />
                    ) : (
                      <ChevronDown aria-hidden="true" className="size-4 text-muted-foreground" />
                    )}
                  </button>
                  {showMobileQr ? (
                    <div className="border-t border-border p-5 text-center">
                      <div className="mx-auto inline-flex rounded-xl border border-border bg-white p-4 shadow-sm">
                        <QRCodeSVG
                          value={upiDeepLink}
                          size={210}
                          level="M"
                          bgColor="#FFFFFF"
                          fgColor="#111111"
                        />
                      </div>
                      <p className="mt-3 text-xs text-muted-foreground">
                        Paying <strong className="text-foreground">{payeeName}</strong> ·{" "}
                        <span className="font-mono">₹{finalAmount.toFixed(2)}</span>
                      </p>
                    </div>
                  ) : null}
                </div>
              </div>

              {/* Desktop Dynamic QR Code */}
              <div className="hidden rounded-xl border border-border bg-background p-6 text-center md:block">
                <p className="eyebrow">Scan with any UPI app</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Amount (₹{finalAmount.toLocaleString("en-IN")}) and reference code are pre-filled automatically.
                </p>

                <div className="mx-auto mt-5 inline-flex rounded-xl border border-border bg-white p-4 shadow-sm">
                  <QRCodeSVG
                    value={upiDeepLink}
                    size={220}
                    level="M"
                    bgColor="#FFFFFF"
                    fgColor="#111111"
                  />
                </div>

                <p className="mt-3 text-xs font-medium text-foreground">
                  Payee: {payeeName}
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-center gap-3 rounded-lg border border-border bg-sand px-4 py-3 text-left">
                  <div className="min-w-0">
                    <p className="eyebrow">UPI ID</p>
                    <p className="font-mono text-sm font-semibold text-foreground">{upiId}</p>
                  </div>
                  <CopyButton value={upiId} label="UPI ID" />
                </div>
              </div>
            </>
          )}

          {/* Step 3 inline: 12-digit UTR Submission */}
          <form
            noValidate
            onSubmit={handleConfirmDonation}
            className="space-y-4 rounded-xl border border-primary/25 bg-muted/25 p-5"
          >
            <div>
              <h3 className="font-display text-lg text-foreground">Confirm your payment (12-digit UTR)</h3>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                After completing your UPI payment, enter the 12-digit UPI Reference / UTR number below so our office can
                reconcile it and issue your confirmation{donor.wants80g ? " & 80G receipt" : ""}.
              </p>
            </div>

            <div>
              <Label htmlFor="utr-number">
                12-digit UPI Reference / UTR Number <span className="text-destructive">*</span>
              </Label>
              <Input
                id="utr-number"
                type="text"
                inputMode="numeric"
                maxLength={12}
                className="mt-1.5 h-11 bg-background font-mono text-base tracking-wider"
                placeholder="e.g. 412345678901"
                value={utr}
                aria-invalid={Boolean(utrError)}
                aria-describedby="utr-help"
                onChange={(e) => {
                  const digits = e.target.value.replace(/\D/g, "").slice(0, 12);
                  setUtr(digits);
                  setUtrError(null);
                }}
              />
              {utrError ? (
                <p className="mt-1.5 text-sm font-medium text-destructive">{utrError}</p>
              ) : null}

              <div id="utr-help" className="mt-2.5 rounded-md border border-border bg-background/80 p-3 text-xs text-muted-foreground">
                <p className="flex items-center gap-1.5 font-semibold text-foreground">
                  <HelpCircle aria-hidden="true" className="size-3.5 text-gold" />
                  Where to find your 12-digit UTR:
                </p>
                <ul className="mt-1.5 list-disc space-y-0.5 pl-4">
                  <li>
                    <strong className="text-foreground">Google Pay (GPay):</strong> Open payment → <em>UPI transaction ID</em>
                  </li>
                  <li>
                    <strong className="text-foreground">PhonePe:</strong> History → Tap transaction → <em>UTR</em>
                  </li>
                  <li>
                    <strong className="text-foreground">Paytm:</strong> Balance &amp; History → Tap payment → <em>UPI Ref. No.</em>
                  </li>
                </ul>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <Button type="button" variant="outline" onClick={() => setStep(1)} disabled={submitting}>
                Back
              </Button>
              <Button type="submit" size="lg" className="flex-1" disabled={submitting || !upiId}>
                {submitting ? <Loader2 aria-hidden="true" className="size-4 animate-spin" /> : null}
                Confirm Donation
              </Button>
            </div>
          </form>
        </div>
      ) : null}

      {/* STEP 3: Confirmation Summary */}
      {step === 3 && submitted ? (
        <div className="mt-7 space-y-6">
          <div className="rounded-xl border border-leaf/35 bg-leaf/10 p-6 text-center">
            <CheckCircle2 aria-hidden="true" className="mx-auto size-11 text-leaf" />
            <h3 className="mt-3 font-display text-2xl text-foreground">
              Thank you, {submitted.donorName}!
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Your contribution has been recorded and is queued for verification against our bank statement.
            </p>
          </div>

          <dl className="divide-y divide-border rounded-lg border border-border bg-background px-5 text-sm">
            <div className="flex flex-wrap justify-between gap-2 py-3">
              <dt className="text-muted-foreground">Reference Code</dt>
              <dd className="font-mono font-semibold text-foreground">{submitted.referenceCode}</dd>
            </div>
            <div className="flex flex-wrap justify-between gap-2 py-3">
              <dt className="text-muted-foreground">Amount</dt>
              <dd className="font-semibold text-foreground">₹{submitted.amount.toLocaleString("en-IN")}</dd>
            </div>
            <div className="flex flex-wrap justify-between gap-2 py-3">
              <dt className="text-muted-foreground">12-digit UTR</dt>
              <dd className="font-mono font-semibold text-foreground">{submitted.utrNumber}</dd>
            </div>
            <div className="flex flex-wrap justify-between gap-2 py-3">
              <dt className="text-muted-foreground">80G Tax Receipt</dt>
              <dd className="font-medium text-foreground">
                {submitted.wants80g ? `Requested (PAN: ${submitted.donorPan})` : "Not requested"}
              </dd>
            </div>
          </dl>

          <div className="flex items-start gap-3 rounded-lg border border-gold/40 bg-gold/10 p-4 text-sm text-foreground/90">
            <ShieldCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-gold" />
            <p className="leading-relaxed">
              {submitted.wants80g
                ? `Your official 80G receipt will be emailed to ${submitted.donorEmail} once our office verifies your UTR against the bank statement.`
                : `A confirmation acknowledgment will be emailed to ${submitted.donorEmail} once our office verifies your UTR against the bank statement.`}
            </p>
          </div>

          <Button type="button" variant="outline" className="w-full" onClick={handleReset}>
            Make another donation
          </Button>
        </div>
      ) : null}
    </div>
  );
}
