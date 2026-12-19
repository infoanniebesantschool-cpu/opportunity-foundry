import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  type ErrorComponentProps,
  useNavigate,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { MobileCtaBar } from "@/components/site/MobileCtaBar";
import { DonationModal } from "@/components/site/DonationModal";
import { HelpNavigator } from "@/components/site/HelpNavigator";
import { Toaster } from "@/components/ui/sonner";
import { org } from "@/content/site";
import { PUBLIC_SITE_ORIGIN } from "@/lib/shop";
import { useCartSync } from "@/hooks/useCartSync";
import { SiteContentProvider } from "@/hooks/useSiteContent";
import { LanguageProvider } from "@/lib/i18n";
import { supabase } from "@/integrations/supabase/client";
import { getPages } from "@/lib/cms";

function NotFoundComponent() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-24">
      <div className="max-w-lg text-center">
        <p className="eyebrow">404</p>
        <h1 className="mt-3 font-display text-4xl text-foreground">Looks like this page took a different path.</h1>
        <p className="mt-4 prose-body">
          The page you were looking for isn't here. It may have moved, or the link may be out of date. Everything about
          our work, programs and how to support us is a click away.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center justify-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Back to home
          </Link>
          <Link
            to="/contact"
            className="inline-flex min-h-11 items-center justify-center rounded-md border border-input bg-background px-5 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
          >
            Talk to us
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-24">
      <div className="max-w-md text-center">
        <h1 className="font-display text-2xl text-foreground">This page didn't load</h1>
        <p className="mt-3 prose-body">
          Something went wrong at our end. Try again, or contact the office directly and we'll help.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex min-h-11 items-center justify-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex min-h-11 items-center justify-center rounded-md border border-input bg-background px-5 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  loader: async () => {
    const cmsPages = await getPages().catch(() => ({}));
    return { cmsPages };
  },
  staleTime: 60_000,
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "author", content: org.legalName },
      { property: "og:site_name", content: org.name },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "en_IN" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "theme-color", content: "#1c3552" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,700&family=Manrope:wght@400;500;600;700;800&family=Noto+Sans+Devanagari:wght@400;500;600;700&display=swap",
      },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": ["NGO", "EducationalOrganization"],
          name: org.name,
          alternateName: org.legalName,
          description: org.summary,
          foundingDate: "2002",
          url: PUBLIC_SITE_ORIGIN,
          email: org.emails[1],
          telephone: org.phones[0],
          address: {
            "@type": "PostalAddress",
            streetAddress: `${org.address.line1}, ${org.address.line2}`,
            addressLocality: "Narmadapuram",
            addressRegion: org.address.region,
            postalCode: org.address.postalCode,
            addressCountry: "IN",
          },
          sameAs: [org.social.facebook, org.social.twitter],
        }),
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const { cmsPages } = Route.useLoaderData();
  const navigate = useNavigate();
  useCartSync();

  useEffect(() => {
    const isRecoveryHash =
      typeof window !== "undefined" && window.location.hash.includes("type=recovery");
    if (isRecoveryHash && window.location.pathname !== "/admin/reset") {
      void navigate({ to: "/admin/reset", replace: true });
    }

    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY" && window.location.pathname !== "/admin/reset") {
        void navigate({ to: "/admin/reset", replace: true });
      }
    });
    return () => sub.subscription.unsubscribe();
  }, [navigate]);

  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <SiteContentProvider initialCmsPages={cmsPages}>
          <Header />
          <main id="main">
            {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
            <Outlet />
          </main>
          <Footer />
          <MobileCtaBar />
          <DonationModal />
          <HelpNavigator />
          <Toaster />
        </SiteContentProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}
