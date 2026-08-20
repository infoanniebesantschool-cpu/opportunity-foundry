import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { Banknote, Landmark, Loader2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { InfoNote, PageHero, Section, SectionHeading } from "@/components/site/primitives";
import { donationAmounts, needs, org } from "@/content/site";
import { track } from "@/lib/analytics";

const title = "Donate | Help Create Opportunities, Skills and Independence";
const description =
  "Support education, care and vocational skills for children and young people with intellectual disabilities at Dr. Annie Besant Special (MR) School, Narmadapuram.";

const searchSchema = z.object({ purpose: z.string().optional() });

export const Route = createFileRoute("/donate/")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: "/donate" },
    ],
    links: [{ rel: "canonical", href: "/donate" }],
  }),
  component: Donate,
});

function Donate() {
  const search = Route.useSearch();
  const navigate = useNavigate();

  const [frequency, setFrequency] = useState<"one-time" | "monthly">("one-time");
  const [amount, setAmount] = useState<number | null>(1000);
  const [custom, setCustom] = useState("");
  const [purpose, setPurpose] = useState(search.purpose ?? "where-needed");
  const [step, setStep] = useState(1);
  const [donor, setDonor] = useState({ name: "", email: "", phone: "", pan: "", address: "", city: "", state: "", country: "India" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const finalAmount = amount ?? Number(custom || 0);

  function validateDonor() {
    const e: Record<string, string> = {};
    if (!donor.name.trim()) e['name'] = "Name is required";
    if (!z.string().email().safeParse(donor.email.trim()).success) e['email'] = "Enter a valid email address";
    if (!/^[0-9+\-\s()]{7,20}$/.test(donor.phone.trim())) e['phone'] = "Enter a valid mobile number";
    if (donor.pan.trim() && !/^[A-Za-z]{5}[0-9]{4}[A-Za-z]$/.test(donor.pan.trim())) e['pan'] = "Enter a valid PAN (e.g. ABCDE1234F)";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "Donate" }]}
        eyebrow="Give with purpose"
        title="Help create opportunities, skills and independence."
        lead="Your contribution supports special education, residential care, rehabilitation and the vocational workshop where training turns into earning."
      />

      <Section>
        <div className="grid gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
          <div className="rounded-lg border border-border bg-card p-7 shadow-soft md:p-9">
            <ol className="flex items-center gap-2 text-xs font-semibold" aria-label="Donation steps">
              {["Amount", "Your details", "Payment"].map((s, i) => (
                <li
                  key={s}
                  aria-current={step === i + 1 ? "step" : undefined}
                  className={`flex-1 rounded-md px-3 py-2 text-center ${
                    step === i + 1 ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"
                  }`}
                >
                  {i + 1}. {s}
                </li>
              ))}
            </ol>

            {step === 1 ? (
              <div className="mt-8">
                <fieldset>
                  <legend className="text-sm font-semibold text-foreground">How would you like to give?</legend>
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    {(["one-time", "monthly"] as const).map((f) => (
                      <button
                        key={f}
                        type="button"
                        aria-pressed={frequency === f}
                        onClick={() => setFrequency(f)}
                        className={`min-h-14 rounded-md border px-4 text-sm font-semibold transition-colors ${
                          frequency === f ? "border-primary bg-primary text-primary-foreground" : "border-input bg-background text-foreground hover:bg-secondary"
                        }`}
                      >
                        {f === "one-time" ? "One-time" : "Monthly — become a regular supporter"}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <fieldset className="mt-8">
                  <legend className="text-sm font-semibold text-foreground">Choose your contribution</legend>
                  <div className="mt-3 grid grid-cols-3 gap-3">
                    {donationAmounts.map((a) => (
                      <button
                        key={a}
                        type="button"
                        aria-pressed={amount === a}
                        onClick={() => {
                          setAmount(a);
                          setCustom("");
                        }}
                        className={`min-h-12 rounded-md border text-sm font-semibold transition-colors ${
                          amount === a ? "border-primary bg-primary text-primary-foreground" : "border-input bg-background text-foreground hover:bg-secondary"
                        }`}
                      >
                        ₹{a.toLocaleString("en-IN")}
                      </button>
                    ))}
                  </div>
                  <div className="mt-4">
                    <Label htmlFor="custom-amount">Or enter another amount (₹)</Label>
                    <Input
                      id="custom-amount"
                      inputMode="numeric"
                      className="mt-2 h-11"
                      value={custom}
                      placeholder="e.g. 7500"
                      onChange={(e) => {
                        setCustom(e.target.value.replace(/[^0-9]/g, ""));
                        setAmount(null);
                      }}
                    />
                  </div>
                </fieldset>

                <div className="mt-8">
                  <Label htmlFor="purpose">What would you like to support?</Label>
                  <select
                    id="purpose"
                    className="mt-2 h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
                    value={purpose}
                    onChange={(e) => {
                      setPurpose(e.target.value);
                      void navigate({ to: "/donate", search: { purpose: e.target.value }, replace: true });
                    }}
                  >
                    <option value="where-needed">Where it is most needed</option>
                    {needs.map((n) => (
                      <option key={n.slug} value={n.slug}>
                        {n.title}
                      </option>
                    ))}
                  </select>
                  <p className="mt-2 text-xs text-muted-foreground">
                    We do not claim what a particular amount pays for — the organisation has not published per-item costs.
                  </p>
                </div>

                <Button
                  size="lg"
                  className="mt-8 w-full"
                  disabled={!finalAmount}
                  onClick={() => {
                    track("donation_start", { amount: finalAmount, frequency, purpose });
                    setStep(2);
                  }}
                >
                  Continue
                </Button>
              </div>
            ) : null}

            {step === 2 ? (
              <form
                noValidate
                className="mt-8 space-y-5"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!validateDonor()) return;
                  track("donation_step", { step: 2 });
                  setStep(3);
                }}
              >
                <div className="grid gap-5 sm:grid-cols-2">
                  {[
                    { k: "name", label: "Full name", required: true, type: "text" },
                    { k: "email", label: "Email", required: true, type: "email" },
                    { k: "phone", label: "Mobile", required: true, type: "tel" },
                    { k: "pan", label: "PAN (for 80G receipt)", required: false, type: "text" },
                    { k: "address", label: "Address", required: false, type: "text" },
                    { k: "city", label: "City", required: false, type: "text" },
                    { k: "state", label: "State", required: false, type: "text" },
                    { k: "country", label: "Country", required: false, type: "text" },
                  ].map((f) => (
                    <div key={f.k}>
                      <Label htmlFor={`d-${f.k}`}>
                        {f.label}
                        {f.required ? <span className="text-destructive"> *</span> : <span className="ml-1 text-xs font-normal text-muted-foreground">(optional)</span>}
                      </Label>
                      <Input
                        id={`d-${f.k}`}
                        type={f.type}
                        className="mt-2 h-11"
                        maxLength={200}
                        aria-invalid={!!errors[f.k]}
                        aria-describedby={errors[f.k] ? `d-${f.k}-error` : undefined}
                        value={donor[f.k as keyof typeof donor]}
                        onChange={(e) => setDonor((d) => ({ ...d, [f.k]: e.target.value }))}
                      />
                      {errors[f.k] ? (
                        <p id={`d-${f.k}-error`} className="mt-2 text-sm font-medium text-destructive">
                          {errors[f.k]}
                        </p>
                      ) : null}
                    </div>
                  ))}
                </div>
                <div className="flex gap-3">
                  <Button type="button" variant="outline" onClick={() => setStep(1)}>
                    Back
                  </Button>
                  <Button type="submit" size="lg" className="flex-1">
                    Continue to payment
                  </Button>
                </div>
              </form>
            ) : null}

            {step === 3 ? (
              <div className="mt-8">
                <dl className="rounded-md border border-border bg-muted/50 p-5 text-sm">
                  <div className="flex justify-between py-1">
                    <dt className="text-muted-foreground">Amount</dt>
                    <dd className="font-semibold text-foreground">₹{finalAmount.toLocaleString("en-IN")}</dd>
                  </div>
                  <div className="flex justify-between py-1">
                    <dt className="text-muted-foreground">Frequency</dt>
                    <dd className="font-semibold text-foreground">{frequency === "monthly" ? "Monthly" : "One-time"}</dd>
                  </div>
                  <div className="flex justify-between py-1">
                    <dt className="text-muted-foreground">Purpose</dt>
                    <dd className="font-semibold text-foreground">
                      {needs.find((n) => n.slug === purpose)?.title ?? "Where it is most needed"}
                    </dd>
                  </div>
                </dl>

                <div className="mt-6">
                  <InfoNote>
                    An online payment gateway has not been connected yet. The organisation will select a compliant Indian
                    gateway (UPI, cards, net banking) and it will plug into this step. In the meantime you can transfer
                    directly to the organisation's bank account using the details alongside, then record your gift below
                    so the office can issue a receipt.
                  </InfoNote>
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <Button type="button" variant="outline" onClick={() => setStep(2)}>
                    Back
                  </Button>
                  <Button
                    size="lg"
                    className="flex-1"
                    disabled={submitting}
                    onClick={() => {
                      setSubmitting(true);
                      track("donation_complete", { amount: finalAmount, frequency, purpose, method: "bank_transfer_declared" });
                      void navigate({
                        to: "/donate/success",
                        search: {
                          amount: finalAmount,
                          frequency,
                          purpose: needs.find((n) => n.slug === purpose)?.title ?? "Where it is most needed",
                          name: donor.name,
                        },
                      });
                    }}
                  >
                    {submitting ? <Loader2 aria-hidden="true" className="animate-spin" /> : null}
                    I've made this contribution
                  </Button>
                </div>
              </div>
            ) : null}
          </div>

          <aside className="space-y-6">
            <div className="rounded-lg border border-border bg-card p-7">
              <h2 className="flex items-center gap-2 font-display text-lg text-foreground">
                <Landmark aria-hidden="true" className="size-5 text-gold" />
                Bank transfer details
              </h2>
              <dl className="mt-4 space-y-2.5 text-sm">
                {[
                  ["Account name", org.bank.accountName],
                  ["Bank", org.bank.bankName],
                  ["Account number", org.bank.accountNumber],
                  ["IFSC (NEFT/RTGS)", org.bank.ifsc],
                  ["Branch", org.bank.branch],
                ].map(([k, v]) => (
                  <div key={k} className="flex flex-wrap justify-between gap-2">
                    <dt className="text-muted-foreground">{k}</dt>
                    <dd className="text-right font-medium text-foreground">{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
                These are the details published by the organisation. Never send donations to a personal number or account.
              </p>
            </div>

            <div className="rounded-lg border border-border bg-card p-7">
              <h2 className="flex items-center gap-2 font-display text-lg text-foreground">
                <ShieldCheck aria-hidden="true" className="size-5 text-leaf" />
                Donate with confidence
              </h2>
              <ul className="mt-4 space-y-3 text-sm leading-relaxed text-muted-foreground">
                {org.credentials.map((c) => (
                  <li key={c.label}>
                    <strong className="text-foreground">{c.label}:</strong> {c.detail}
                  </li>
                ))}
              </ul>
              <Button asChild variant="outline" className="mt-5 w-full">
                <Link to="/transparency">See transparency & documents</Link>
              </Button>
            </div>

            <div className="rounded-lg border border-border bg-card p-7">
              <h2 className="flex items-center gap-2 font-display text-lg text-foreground">
                <Banknote aria-hidden="true" className="size-5 text-gold" />
                Giving a larger amount?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Program and project sponsorship is handled as a conversation, not a checkout.
              </p>
              <div className="mt-5 flex flex-col gap-2">
                <Button asChild variant="outline">
                  <Link to="/csr">Sponsor a program or project</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link to="/give-in-kind">Give equipment or materials</Link>
                </Button>
              </div>
            </div>
          </aside>
        </div>
      </Section>

      <Section tone="sand">
        <SectionHeading
          eyebrow="Monthly giving"
          title="Regular support is what keeps a school running."
          lead="A monthly contribution lets the organisation plan — teaching, care, transport and workshop materials all recur every single month."
        />
        <p className="mt-8 max-w-3xl prose-body">
          The organisation intends to build a recurring supporter community with impact updates, stories and the annual
          report. The name and any details of that programme will be confirmed by the organisation before launch — we do
          not promise benefits that cannot yet be delivered.
        </p>
      </Section>
    </>
  );
}
