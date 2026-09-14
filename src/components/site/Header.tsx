import { Link } from "@tanstack/react-router";
import { Menu, Heart, Phone } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { CartDrawer } from "@/components/shop/CartDrawer";
import { org, primaryPhoneHref } from "@/content/site";
import logoAsset from "@/assets/annie-besant-logo.jpg.asset.json";


const nav = [
  { to: "/about", label: "About" },
  { to: "/what-we-do", label: "What We Do" },
  { to: "/programs", label: "Programs" },
  { to: "/impact", label: "Impact" },
  { to: "/stories", label: "Stories" },
  { to: "/shop", label: "Shop" },
  { to: "/get-involved", label: "Get Involved" },
  { to: "/resources", label: "Resources" },
] as const;

function Wordmark() {
  return (
    <Link to="/" className="flex items-center gap-3" aria-label={`${org.shortName} — home`}>
      <img
        src={logoAsset.url}
        alt={`${org.shortName} logo`}
        width={40}
        height={40}
        className="size-10 shrink-0 rounded-sm object-contain"
      />

      <span className="leading-tight">
        <span className="block font-display text-[0.95rem] font-semibold text-foreground sm:text-base">
          Dr. Annie Besant Special (MR) School
        </span>
        <span className="block text-[0.7rem] tracking-wide text-muted-foreground">
          Narmadapuram, Madhya Pradesh · Est. 2002
        </span>
      </span>
    </Link>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <div className="container-page flex h-[4.5rem] items-center justify-between gap-4">
        <Wordmark />

        <nav aria-label="Primary" className="hidden items-center gap-1 xl:flex">
          {nav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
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
              <Button variant="outline" size="icon" className="min-h-11 min-w-11 xl:hidden" aria-label="Open menu">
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
