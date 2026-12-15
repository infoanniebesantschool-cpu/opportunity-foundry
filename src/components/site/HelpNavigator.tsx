import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Building2,
  ChevronLeft,
  GraduationCap,
  Heart,
  MapPin,
  MessageCircle,
  Phone,
  ShoppingBag,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useSiteContent } from "@/hooks/useSiteContent";

const topics = [
  { id: "admissions", label: "Admissions & programs", hint: "Education, support and visits", icon: GraduationCap },
  { id: "donations", label: "Donations & 80G", hint: "Ways to give and receipts", icon: Heart },
  { id: "csr", label: "Corporate CSR", hint: "Projects and due diligence", icon: Building2 },
  { id: "shop", label: "School shop", hint: "Learner-made products", icon: ShoppingBag },
  { id: "contact", label: "Contact & campus", hint: "Address and how to reach us", icon: MapPin },
] as const;

type TopicId = (typeof topics)[number]["id"];
type InternalPath = "/programs" | "/contact" | "/donate" | "/csr" | "/transparency" | "/shop";

type TopicLink = { label: string; to: InternalPath };

const topicAnswers: Record<TopicId, { body: string; links: TopicLink[] }> = {
  admissions: {
    body:
      "Dr. Annie Besant Special School supports children and young people with intellectual and developmental disabilities through special education, residential care, rehabilitation, therapy and vocational skills. Contact the team for admissions guidance or to arrange a visit; please call before visiting because office hours are not published online.",
    links: [
      { label: "Explore programs", to: "/programs" },
      { label: "Ask about admissions", to: "/contact" },
    ],
  },
  donations: {
    body:
      "The Donate page has the current UPI/QR and bank-transfer information, along with guidance about 80G receipts. If you need help before making a donation or requesting a receipt, contact the office.",
    links: [{ label: "Donation options", to: "/donate" }],
  },
  csr: {
    body:
      "Explore the school's CSR project modules, eligibility information and due-diligence checklist. Some registration numbers and documents are shared by the office on request, so please contact the team for the latest formal documents.",
    links: [
      { label: "CSR partnerships", to: "/csr" },
      { label: "Transparency checklist", to: "/transparency" },
    ],
  },
  shop: {
    body:
      "Learners create handloom goods from reused cloth, incense, Holi colours, candles, paper bags and other crafts. Products are made in small batches; check each listing for current availability and price information.",
    links: [{ label: "Browse the shop", to: "/shop" }],
  },
  contact: {
    body: "Call the office before visiting; published office hours are not currently available.",
    links: [{ label: "Contact the school", to: "/contact" }],
  },
};

const whatsappMessage =
  "Hello, I have a question about Dr. Annie Besant Special School. Could you please help me?";

export function HelpNavigator() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTopic, setActiveTopic] = useState<TopicId | null>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const { content, primaryPhone, primaryPhoneHref, whatsappUrl, mapsLinkUrl } = useSiteContent();
  const contact = content.contact_info;
  const selectedTopic = topics.find((topic) => topic.id === activeTopic);
  const answer = activeTopic ? topicAnswers[activeTopic] : null;

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        setActiveTopic(null);
        launcherRef.current?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const closePanel = () => {
    setIsOpen(false);
    setActiveTopic(null);
  };

  const chooseTopic = (topicId: TopicId) => {
    setActiveTopic(topicId);
  };

  return (
    <div className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] right-4 z-[45] lg:bottom-6 lg:right-6">
      <section
        id="school-help-panel"
        role="dialog"
        aria-modal="false"
        aria-labelledby="school-help-title"
        aria-hidden={!isOpen}
        className={`${isOpen ? "flex" : "hidden"} absolute bottom-[calc(100%+0.75rem)] right-0 max-h-[min(36.5rem,calc(100dvh-8.5rem))] w-[min(24rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-lift`}
      >
        <header className="flex items-start justify-between gap-3 border-b border-border bg-primary px-4 py-3.5 text-primary-foreground">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary-foreground/75">
              Dr. Annie Besant Special School
            </p>
            <h2 id="school-help-title" className="mt-1 font-display text-xl font-semibold">
              {selectedTopic ? selectedTopic.label : "How can we help?"}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              closePanel();
              launcherRef.current?.focus();
            }}
            aria-label="Close help assistant"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-full text-primary-foreground transition-colors hover:bg-primary-foreground/10 focus-visible:outline-primary-foreground"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto p-4" aria-live="polite" aria-atomic="true">
          {selectedTopic && answer ? (
            <div>
              <button
                type="button"
                onClick={() => setActiveTopic(null)}
                className="mb-3 inline-flex min-h-11 items-center gap-1 rounded-md pr-2 text-sm font-semibold text-primary hover:underline"
              >
                <ChevronLeft aria-hidden="true" className="size-4" />
                Back to topics
              </button>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {activeTopic === "contact"
                  ? `${contact.addressLine1}, ${contact.addressLine2}, ${contact.region} ${contact.postalCode}. ${answer.body}`
                  : answer.body}
              </p>
              {activeTopic === "contact" && (
                <div className="mt-3 flex flex-wrap gap-2">
                  <a
                    href={primaryPhoneHref}
                    className="inline-flex min-h-11 items-center gap-2 rounded-md border border-border bg-background px-3 text-sm font-semibold text-foreground hover:bg-secondary"
                  >
                    <Phone aria-hidden="true" className="size-4" />
                    Call {primaryPhone}
                  </a>
                  <a
                    href={mapsLinkUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex min-h-11 items-center gap-2 rounded-md border border-border bg-background px-3 text-sm font-semibold text-foreground hover:bg-secondary"
                  >
                    <MapPin aria-hidden="true" className="size-4" />
                    Directions
                    <ArrowUpRight aria-hidden="true" className="size-3.5" />
                  </a>
                </div>
              )}
              <div className="mt-4 flex flex-wrap gap-2">
                {answer.links.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={closePanel}
                    className="inline-flex min-h-11 items-center justify-center rounded-md bg-primary px-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          ) : (
            <div>
              <p className="mb-2.5 text-sm leading-relaxed text-muted-foreground">
                Choose a topic to find the right information or contact the school team.
              </p>
              <div className="space-y-2">
                {topics.map((topic) => (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => chooseTopic(topic.id)}
                    className="grid min-h-14 w-full grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-3 rounded-lg border border-border bg-background px-3 py-2 text-left transition-colors hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="inline-flex size-10 items-center justify-center rounded-full bg-accent text-primary">
                      <topic.icon aria-hidden="true" className="size-5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-foreground">{topic.label}</span>
                      <span className="mt-0.5 block text-xs text-muted-foreground">{topic.hint}</span>
                    </span>
                    <ArrowUpRight aria-hidden="true" className="size-4 text-muted-foreground" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-border bg-secondary/60 p-3">
          <a
            href={whatsappUrl(whatsappMessage)}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-leaf px-3 text-sm font-semibold text-leaf-foreground transition-colors hover:bg-leaf/90"
          >
            <MessageCircle aria-hidden="true" className="size-4" />
            Chat with staff on WhatsApp
          </a>
          <p className="mt-2 text-center text-xs text-muted-foreground">A school team member can help with personal questions.</p>
        </div>
      </section>

      <button
        ref={launcherRef}
        type="button"
        aria-label={isOpen ? "Close help assistant" : "Open help assistant"}
        aria-expanded={isOpen}
        aria-controls="school-help-panel"
        onClick={() => {
          if (isOpen) {
            closePanel();
          } else {
            setIsOpen(true);
          }
        }}
        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-primary-foreground/20 bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-lift transition-transform hover:-translate-y-0.5 hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring"
      >
        {isOpen ? <X aria-hidden="true" className="size-5" /> : <MessageCircle aria-hidden="true" className="size-5" />}
        <span>{isOpen ? "Close" : "Need help?"}</span>
      </button>
    </div>
  );
}