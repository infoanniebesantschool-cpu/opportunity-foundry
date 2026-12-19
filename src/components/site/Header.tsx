import { Link } from "@tanstack/react-router";
import { ChevronDown, Heart, Mail, MapPin, Menu, Phone, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { CartDrawer } from "@/components/shop/CartDrawer";
import { org } from "@/content/site";
import { useSiteContent } from "@/hooks/useSiteContent";
import logoAsset from "@/assets/annie-besant-logo.jpg.asset.json";

const primaryNav = [
  { to: "/about", label: "About" },
  { to: "/programs", label: "Programs" },
  { to: "/impact", label: "Impact" },
  { to: "/blog", label: "Blog & News" },
  { to: "/shop", label: "Shop" },
] as const;

const moreNav = [
  { to: "/what-we-do", label: "What We Do" },
  { to: "/stories", label: "Stories" },
  { to: "/get-involved", label: "Get Involved" },
  { to: "/resources", label: "Resources" },
] as const;

const secondaryNav = [
  { to: "/csr", label: "CSR & Partnerships" },
  { to: "/volunteer", label: "Volunteer" },
  { to: "/campaigns", label: "Campaigns" },
  { to: "/events", label: "Events" },
  { to: "/gallery", label: "Gallery" },
  { to: "/transparency", label: "Transparency" },
  { to: "/contact", label: "Contact" },
] as const;

const mobileNav = [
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

const logoUrl = logoAsset.url;

function Wordmark() {
  const { content } = useSiteContent();
  const c = content.contact_info;

  return (
    <Link to="/" className="flex min-w-0 items-center gap-2.5 sm:gap-3" aria-label={`${c.shortName} — home`}>
      <img
        src={logoUrl}
        alt={`${c.shortName} logo`}
        width={64}
        height={64}
        className="size-11 shrink-0 rounded-sm object-contain sm:size-12"
      />

      <span className="min-w-0 leading-tight">
        <span className="block truncate font-display text-base font-semibold text-foreground sm:text-lg">
          {c.shortName}
        </span>
        <span className="mt-0.5 block truncate text-[0.68rem] font-medium text-muted-foreground sm:text-xs">
          ({org.descriptor})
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
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:text-primary-foreground"
      >
        Skip to content
      </a>

      {/* Non-sticky institutional info bar */}
      <div className="hidden bg-ink text-ink-foreground md:block">
        <div className="container-page grid gap-2 py-2 text-[0.68rem] leading-snug sm:text-xs lg:grid-cols-[1fr_auto] lg:items-center">
          <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-0.5">
            <span className="inline-flex min-w-0 items-start gap-2">
              <MapPin aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-gold" />
              <span>
                {c.addressLine1}, {c.addressLine2}, {c.region} – {c.postalCode}
              </span>
            </span>
            <span className="hidden text-ink-foreground/60 xl:inline">· Registered with {org.registeredWith}</span>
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

      {/* Sticky main navigation bar */}
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="container-page flex min-h-16 items-center justify-between gap-3 py-2.5 sm:min-h-[4.5rem]">
          <Wordmark />

          <nav aria-label="Primary" className="hidden items-center gap-0.5 lg:flex xl:gap-1">
            {primaryNav.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="whitespace-nowrap rounded-md px-2.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                activeProps={{ className: "bg-secondary text-foreground" }}
              >
                {item.label}
              </Link>
            ))}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  More
                  <ChevronDown aria-hidden="true" className="size-3.5" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                {moreNav.map((item) => (
                  <DropdownMenuItem key={item.to} asChild>
                    <Link to={item.to} className="w-full cursor-pointer">
                      {item.label}
                    </Link>
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                {secondaryNav.map((item) => (
                  <DropdownMenuItem key={item.to} asChild>
                    <Link to={item.to} className="w-full cursor-pointer">
                      {item.label}
                    </Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <Button asChild variant="outline" size="sm" className="hidden xl:inline-flex">
              <Link to="/contact">Contact</Link>
            </Button>
            <Button asChild size="sm" className="hidden whitespace-nowrap sm:inline-flex">
              <Link to="/donate">
                <Heart aria-hidden="true" />
                Support Our Work
              </Link>
            </Button>

            <CartDrawer />

            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="min-h-11 min-w-11 lg:hidden"
                  aria-label="Open menu"
                >
                  <Menu aria-hidden="true" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[min(22rem,88vw)] overflow-y-auto">
                <SheetTitle className="px-4 pt-4 font-display text-lg">Menu</SheetTitle>
                <nav aria-label="Mobile" className="flex flex-col gap-1 p-4">
                  {mobileNav.map((item) => (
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
                  {secondaryNav.map((item) => (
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
    </>
  );
}
