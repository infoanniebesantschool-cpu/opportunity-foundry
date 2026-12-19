import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Banknote, Landmark, ShieldCheck, Smartphone } from "lucide-react";
import { z } from "zod";
import { CopyButton } from "@/components/site/CopyButton";
import { DynamicUpiDonationCard } from "@/components/site/DynamicUpiDonationCard";
import { PageHero, Section, SectionHeading } from "@/components/site/primitives";
import { ReceiptForm } from "@/components/site/ReceiptForm";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { org } from "@/content/site";
import { useSiteContent } from "@/hooks/useSiteContent";

const title = "Donate | Help Create Opportunities, Skills and Independence";
const description =
  "Support education, care and vocational skills for children and young people with intellectual disabilities at Dr. Annie Besant Special School, Narmadapuram.";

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

function BankDetail({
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
    <div className="rounded-lg border border-border bg-background p-4">
      <p className="eyebrow">{label}</p>
      {value ? (
        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
          <p
            className={
              mono
                ? "break-all font-mono text-sm font-semibold text-foreground"
                : "break-words text-sm font-semibold text-foreground"
            }
          >
            {value}
          </p>
          {copyable ? <CopyButton value={value} label={label} /> : null}
        </div>
      ) : (
        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
          {pending ?? "Not published yet — please confirm with the office."}
        </p>
      )}
    </div>
  );
}

function Donate() {
  const { content } = useSiteContent();
  const { donate_details } = content;
  const [tab, setTab] = useState<"upi" | "bank">("upi");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const syncFromHash = () => {
      if (window.location.hash === "#receipt-details") {
        setTab("bank");
        window.setTimeout(() => {
          document.getElementById("receipt-details")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 50);
      }
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, []);

  const openBankReceiptForm = () => {
    setTab("bank");
    window.setTimeout(() => {
      document.getElementById("receipt-details")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  };

  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "Donate" }]}
        eyebrow={donate_details.heroEyebrow}
        title={donate_details.heroTitle}
        lead={donate_details.heroLead}
      />

      <Section>
        <div className="grid gap-12 lg:grid-cols-[1.25fr_0.95fr] lg:gap-14">
          <div>
            <Tabs value={tab} onValueChange={(v) => setTab(v as "upi" | "bank")} className="w-full">
              <TabsList className="h-auto w-full flex-col gap-1.5 p-1.5 sm:grid sm:grid-cols-2">
                <TabsTrigger value="upi" className="h-auto w-full whitespace-normal py-2.5 text-sm leading-snug">
                  <Smartphone aria-hidden="true" className="size-4 shrink-0" />
                  Dynamic UPI &amp; QR (Zero Fee)
                </TabsTrigger>
                <TabsTrigger value="bank" className="h-auto w-full whitespace-normal py-2.5 text-sm leading-snug">
                  <Landmark aria-hidden="true" className="size-4 shrink-0" />
                  Bank Transfer (NEFT / IMPS / CSR)
                </TabsTrigger>
              </TabsList>

              <TabsContent value="upi" className="mt-6 space-y-4">
                <DynamicUpiDonationCard />
                <p className="text-center text-xs text-muted-foreground">
                  Already transferred via NEFT, RTGS, IMPS, or cheque?{" "}
                  <button
                    type="button"
                    onClick={openBankReceiptForm}
                    className="font-semibold text-primary underline underline-offset-4 hover:no-underline"
                  >
                    Submit details in the Bank Transfer &amp; 80G tab
                  </button>
                  .
                </p>
              </TabsContent>

              <TabsContent value="bank" className="mt-6 space-y-8">
                <div className="rounded-xl border border-border bg-card p-6 shadow-soft md:p-8">
                  <h2 className="font-display text-2xl text-foreground">Direct Bank Transfer</h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    Prefer net banking, NEFT, RTGS, or IMPS? Transfer directly to the society's Canara Bank account
                    below, then share your transfer reference in the{" "}
                    <a
                      href="#receipt-details"
                      className="font-semibold text-primary underline underline-offset-4 hover:no-underline"
                    >
                      80G receipt form below
                    </a>
                    .
                  </p>

                  <div className="mt-6 grid gap-3.5 sm:grid-cols-2">
                    <BankDetail label="Account name" value={donate_details.accountName} copyable />
                    <BankDetail label="Bank name" value={donate_details.bankName} />
                    <BankDetail label="Account number" value={donate_details.accountNumber} copyable mono />
                    <BankDetail label="IFSC code" value={donate_details.ifsc} copyable mono />
                    <div className="sm:col-span-2">
                      <BankDetail label="Branch" value={donate_details.branch} />
                    </div>
                    <div className="sm:col-span-2">
                      <BankDetail
                        label="Society PAN"
                        value={donate_details.societyPan}
                        copyable
                        mono
                        pending="Not published yet — email the office and we will share it for your records."
                      />
                    </div>
                  </div>

                  <p className="mt-5 rounded-lg border border-dashed border-border bg-muted/50 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
                    For corporate grants or contributions above ₹50,000, please notify us at{" "}
                    <a
                      href={`mailto:${donate_details.corporateEmail}?subject=${encodeURIComponent(
                        "Corporate contribution — institutional documentation",
                      )}`}
                      className="font-semibold text-primary underline underline-offset-4 hover:no-underline"
                    >
                      {donate_details.corporateEmail}
                    </a>{" "}
                    for institutional documentation and MoU alignment.
                  </p>
                </div>

                <div id="receipt-details" className="scroll-mt-24">
                  <SectionHeading
                    eyebrow="Bank Transfer / Offline 80G Receipt"
                    title="Already paid via NEFT, IMPS, or cheque?"
                    lead="Share your transaction reference and PAN here so the office can reconcile it and issue your 80G receipt."
                  />
                  <div className="mt-6">
                    <ReceiptForm />
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>

          <aside className="space-y-6">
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
                <Link to="/transparency">See transparency &amp; documents</Link>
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
