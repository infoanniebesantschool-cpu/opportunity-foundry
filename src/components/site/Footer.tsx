import { Link } from "@tanstack/react-router";
import { Mail, MapPin, Phone } from "lucide-react";
import { useSiteContent } from "@/hooks/useSiteContent";

const columns = [
  {
    title: "The organisation",
    links: [
      { to: "/about", label: "About us" },
      { to: "/what-we-do", label: "What we do" },
      { to: "/programs", label: "Programs" },
      { to: "/impact", label: "Impact" },
      { to: "/stories", label: "Stories" },
    ],
  },
  {
    title: "Support",
    links: [
      { to: "/donate", label: "Give" },
      { to: "/campaigns", label: "Campaigns" },
      { to: "/csr", label: "CSR & partnerships" },
      { to: "/volunteer", label: "Volunteer" },
      { to: "/give-in-kind", label: "Give in kind" },
    ],
  },
  {
    title: "Stay informed",
    links: [
      { to: "/blog", label: "Blog & news" },
      { to: "/news", label: "Announcements" },
      { to: "/events", label: "Events & activities" },
      { to: "/gallery", label: "Gallery" },
      { to: "/transparency", label: "Transparency" },
      { to: "/resources", label: "Resources" },
    ],
  },
] as const;

export function Footer() {
  const { content } = useSiteContent();
  const c = content.contact_info;
  const primaryEmail = c.emails[1] ?? c.emails[0] ?? "";

  return (
    <footer className="mt-24 bg-ink text-ink-foreground">
      <div className="container-page grid gap-12 py-16 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <p className="font-display text-xl font-semibold">{c.orgName}</p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink-foreground/70">{c.summary}</p>

          <address className="mt-6 space-y-3 text-sm not-italic text-ink-foreground/80">
            <p className="flex gap-3">
              <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-gold" />
              <span>
                {c.addressLine1}
                <br />
                {c.addressLine2}
                <br />
                {c.region} – {c.postalCode}, {c.country}
              </span>
            </p>
            <p className="flex gap-3">
              <Phone aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-gold" />
              <span className="flex flex-col">
                {c.phones.slice(0, 2).map((p) => (
                  <a key={p} href={`tel:${p.replace(/\s/g, "")}`} className="hover:text-gold">
                    {p}
                  </a>
                ))}
              </span>
            </p>
            {primaryEmail ? (
              <p className="flex gap-3">
                <Mail aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-gold" />
                <a href={`mailto:${primaryEmail}`} className="break-all hover:text-gold">
                  {primaryEmail}
                </a>
              </p>
            ) : null}
          </address>
        </div>

        {columns.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="font-sans text-xs font-bold uppercase tracking-[0.14em] text-gold">{col.title}</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {col.links.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="text-ink-foreground/75 transition-colors hover:text-ink-foreground">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="border-t border-ink-foreground/15">
        <div className="container-page flex flex-col gap-3 py-6 text-xs text-ink-foreground/60 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {c.legalName}. A registered non-profit voluntary organisation.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link to="/privacy" className="hover:text-ink-foreground">
              Privacy & photo consent
            </Link>
            <Link to="/transparency" className="hover:text-ink-foreground">
              Transparency
            </Link>
            <Link to="/contact" className="hover:text-ink-foreground">
              Contact
            </Link>
            <Link to="/admin" className="hover:text-ink-foreground">
              Staff editor
            </Link>
          </div>
        </div>
      </div>
      <div className="h-16 lg:hidden" aria-hidden="true" />
    </footer>
  );
}
