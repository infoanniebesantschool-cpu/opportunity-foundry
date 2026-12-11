import { Link } from "@tanstack/react-router";
import { Heart, Mail, MapPin, Menu, Phone, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { CartDrawer } from "@/components/shop/CartDrawer";
import { org } from "@/content/site";
import { useSiteContent } from "@/hooks/useSiteContent";
import logoAsset from "@/assets/annie-besant-logo.jpg.asset.json";

const nav = [
  { to: "/about", label: "About" },
  { to: "/what-we-do", label: "What We Do" },
  { to: "/programs", label: "Programs" },
  { to: "/impact", label: "Impact" },
  { to: "/stories", label: "Stories" },
  { to: "/blog", label: "Blog & News" },
  { to: "/shop", label: "Shop" },
  { to: "/get-involved", label: "Get Involved" },
  { to: "/resources", label: "Resources" },
] as const;

const logoUrl = `https://project--34a3bcea-ba38-4f49-93ae-6674cd9bc8dd-dev.lovable.app${logoAsset.url}`;

function Wordmark() {
  const { content } = useSiteContent();
  const c = content.contact_info;

  return (
    <Link to="/" className="flex min-w-0 items-center gap-3" aria-label={`${c.shortName} — home`}>
      <img
        src={logoUrl}
        alt={`${c.shortName} logo`}
        width={40}
        height={40}
        className="size-12 shrink-0 rounded-sm object-contain sm:size-16"
      />

      <span className="min-w-0 leading-tight">
        <span className="block font-display text-base font-semibold text-foreground sm:text-xl">
          {c.shortName}
        </span>
        <span className="mt-0.5 block text-[0.7rem] font-medium text-foreground/80 sm:text-xs">
          ({org.descriptor})
        </span>
        <span className="mt-1 hidden text-xs font-semibold text-primary sm:text-sm md:block">
          {c.headerTagline}
        </span>
        <span className="mt-1 hidden text-[0.68rem] leading-snug text-muted-foreground sm:text-[0.7rem] md:block">
          Registered with {org.registeredWith}
        </span>
      </span>
    </Link>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);
  const { content, primaryPhone, primaryPhoneHref } = useSiteContent();
  const c = content.contact_info;
  const headerEmails = c.headerEmails.length > 0 ? c.headerEmails : c.emails.slice(0, 2);

  return (
    <header className="relative z-50 border-b border-border bg-background">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <div className="hidden bg-ink text-ink-foreground md:block">
        <div className="container-page grid gap-2 py-2 text-[0.68rem] leading-snug sm:text-xs lg:grid-cols-[1fr_auto] lg:items-center">
          <div className="flex min-w-0 items-start gap-2">
            <MapPin aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-gold" />
            <span>
              {c.addressLine1}, {c.addressLine2}, {c.region} – {c.postalCode}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <ShieldCheck aria-hidden="true" className="size-3.5 text-gold" />
              Society Reg No: {c.societyRegistration}
            </span>
            <a className="inline-flex items-center gap-1.5 hover:underline" href={primaryPhoneHref}>
              <Phone aria-hidden="true" className="size-3.5 text-gold" />
              {primaryPhone}
            </a>
            <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
              <Mail aria-hidden="true" className="size-3.5 text-gold" />
              {headerEmails.map((email) => (
                <a key={email} href={`mailto:${email}`} className="hover:underline">
                  {email}
                </a>
              ))}
            </span>
          </div>
        </div>
      </div>

      <div className="container-page flex min-h-[5.5rem] items-center justify-between gap-4 py-3">
        <Wordmark />

        <nav aria-label="Primary" className="hidden items-center gap-1 2xl:flex">
          {nav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="rounded-md px-2.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              activeProps={{ className: "bg-secondary text-foreground" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm" className="hidden lg:inline-flex">
            <Link to="/contact">Contact Us</Link>
          </Button>
          <Button asChild size="sm" className="hidden sm:inline-flex">
            <Link to="/donate">
              <Heart aria-hidden="true" />
              Support Our Work
            </Link>
          </Button>

          <CartDrawer />

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="min-h-11 min-w-11 2xl:hidden" aria-label="Open menu">
                <Menu aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[min(22rem,88vw)] overflow-y-auto">
              <SheetTitle className="px-4 pt-4 font-display text-lg">Menu</SheetTitle>
              <nav aria-label="Mobile" className="flex flex-col gap-1 p-4">
                {nav.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className="rounded-md px-3 py-3 text-base font-medium text-foreground transition-colors hover:bg-secondary"
                    activeProps={{ className: "bg-secondary" }}
                  >
                    {item.label}
                  </Link>
                ))}
                <div className="my-2 h-px bg-border" />
                {[
                  { to: "/csr", label: "CSR & Partnerships" },
                  { to: "/volunteer", label: "Volunteer" },
                  { to: "/campaigns", label: "Campaigns" },
                  { to: "/transparency", label: "Transparency" },
                  { to: "/contact", label: "Contact" },
                ].map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className="rounded-md px-3 py-3 text-base text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                  >
                    {item.label}
                  </Link>
                ))}
                <Button asChild className="mt-3">
                  <Link to="/donate" onClick={() => setOpen(false)}>
                    <Heart aria-hidden="true" />
                    Support Our Work
                  </Link>
                </Button>
                <Button asChild variant="outline" className="mt-2">
                  <a href={primaryPhoneHref}>
                    <Phone aria-hidden="true" />
                    Call the office
                  </a>
                </Button>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
