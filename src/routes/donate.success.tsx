import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { CheckCircle2, Facebook, Linkedin, Mail, MessageCircle, Twitter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InfoNote, Section } from "@/components/site/primitives";
import { org } from "@/content/site";
import { track } from "@/lib/analytics";

const searchSchema = z.object({
  amount: z.coerce.number().optional(),
  frequency: z.string().optional(),
  purpose: z.string().optional(),
  name: z.string().optional(),
  reference: z.string().optional(),
});

export const Route = createFileRoute("/donate/success")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Thank you for standing with us | Dr. Annie Besant Special School" },
      { name: "description", content: "Confirmation of your contribution to Dr. Annie Besant Special School." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Success,
});

const shareText =
  "I've supported Dr. Annie Besant Special School's work toward education and skill development for people with intellectual disabilities. Learn more about their work and how you can support it.";

function Success() {
  const s = Route.useSearch();
  const url = typeof window !== "undefined" ? window.location.origin : org.website;
  const enc = encodeURIComponent;

  const shares = [
    { icon: MessageCircle, label: "WhatsApp", href: `https://wa.me/?text=${enc(`${shareText} ${url}`)}` },
    { icon: Facebook, label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}` },
    { icon: Linkedin, label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}` },
    { icon: Twitter, label: "X", href: `https://twitter.com/intent/tweet?text=${enc(shareText)}&url=${enc(url)}` },
    { icon: Mail, label: "Email", href: `mailto:?subject=${enc("Dr. Annie Besant Special School")}&body=${enc(`${shareText} ${url}`)}` },
  ];

  return (
    <Section>
      <div className="mx-auto max-w-2xl text-center">
        <CheckCircle2 aria-hidden="true" className="mx-auto size-12 text-leaf" />
        <h1 className="mt-6 font-display text-4xl text-foreground">Thank you for standing with us.</h1>
        <p className="mt-4 prose-body">
          {s.name ? `${s.name}, your ` : "Your "}support helps create the conditions in which ability grows — teaching,
          care, materials and the transport that gets learners through the gate.
        </p>
      </div>

      <dl className="mx-auto mt-10 max-w-2xl divide-y divide-border rounded-lg border border-border bg-card p-7 text-sm">
        {[
          ["Amount", s.amount ? `₹${s.amount.toLocaleString("en-IN")}` : "Not recorded"],
          ["Frequency", s.frequency === "monthly" ? "Monthly" : "One-time"],
          ["Purpose", s.purpose ?? "Where it is most needed"],
          ["Date", new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })],
          ["Reference", s.reference ?? "Will be issued by the office"],
          ["Receipt", "The office will confirm and issue your receipt"],
        ].map(([k, v]) => (
          <div key={k} className="flex flex-wrap justify-between gap-2 py-3">
            <dt className="text-muted-foreground">{k}</dt>
            <dd className="text-right font-medium text-foreground">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="mx-auto mt-6 max-w-2xl">
        <InfoNote>
          Contributions submitted via Direct UPI or Bank Transfer are reconciled by the office against the school's bank
          statement before your official receipt and 80G documentation are emailed. If you haven't shared your UTR or
          transfer reference yet, please{" "}
          <Link to="/donate" className="font-semibold text-primary underline">
            submit it on the Donate page
          </Link>{" "}
          or contact the office directly.
        </InfoNote>
      </div>

      <div className="mx-auto mt-8 flex max-w-2xl flex-wrap justify-center gap-3">
        <Button asChild>
          <Link to="/what-we-do">See the work you're supporting</Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/impact">Explore our impact</Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/contact">Contact the office</Link>
        </Button>
      </div>

      <div className="mx-auto mt-12 max-w-2xl rounded-lg border border-border bg-sand p-7 text-center">
        <h2 className="font-display text-xl text-foreground">Share Dr. Annie Besant Special School</h2>
        <p className="mt-2 text-sm text-muted-foreground">Telling one more person is worth a great deal here.</p>
        <ul className="mt-5 flex flex-wrap justify-center gap-2">
          {shares.map((sh) => (
            <li key={sh.label}>
              <Button asChild variant="outline" size="sm" onClick={() => track("share_click", { channel: sh.label })}>
                <a href={sh.href} target="_blank" rel="noreferrer noopener">
                  <sh.icon aria-hidden="true" />
                  {sh.label}
                </a>
              </Button>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
