import { Link, useLocation } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { getPage } from "@/lib/cms";
import { cn } from "@/lib/utils";

export function Section({
  children,
  className,
  tone = "default",
  id,
}: {
  children: ReactNode;
  className?: string;
  tone?: "default" | "sand" | "ink" | "card";
  id?: string;
}) {
  const tones = {
    default: "bg-background",
    sand: "bg-sand text-sand-foreground",
    ink: "bg-ink text-ink-foreground",
    card: "bg-card",
  } as const;

  return (
    <section id={id} className={cn("py-20 md:py-28", tones[tone], className)}>
      <div className="container-page">{children}</div>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  lead,
  align = "left",
  invert = false,
  as: As = "h2",
}: {
  eyebrow?: string;
  title: string;
  lead?: string;
  align?: "left" | "center";
  invert?: boolean;
  as?: "h1" | "h2" | "h3";
}) {
  return (
    <div className={cn("max-w-3xl", align === "center" && "mx-auto text-center")}>
      {eyebrow ? (
        <p className={cn("eyebrow", invert && "text-gold")}>{eyebrow}</p>
      ) : null}
      <As
        className={cn(
          "mt-3 text-balance font-display text-3xl leading-[1.15] md:text-[2.6rem]",
          invert ? "text-ink-foreground" : "text-foreground",
        )}
      >
        {title}
      </As>
      {lead ? (
        <p className={cn("mt-5 prose-body text-pretty", invert && "text-ink-foreground/75")}>{lead}</p>
      ) : null}
    </div>
  );
}

export function Breadcrumbs({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm">
      <ol className="flex flex-wrap items-center gap-1.5 text-muted-foreground">
        <li>
          <Link to="/" className="hover:text-foreground hover:underline">
            Home
          </Link>
        </li>
        {items.map((item, i) => (
          <li key={item.label} className="flex items-center gap-1.5">
            <ChevronRight aria-hidden="true" className="size-3.5 opacity-60" />
            {item.to && i < items.length - 1 ? (
              <Link to={item.to} className="hover:text-foreground hover:underline">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-foreground">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function PageHero({
  eyebrow,
  title,
  lead,
  breadcrumbs,
  children,
}: {
  eyebrow?: string;
  title: string;
  lead?: string;
  breadcrumbs: { label: string; to?: string }[];
  children?: ReactNode;
}) {
  const { pathname } = useLocation();
  const pathParts = pathname.split("/").filter(Boolean);
  const pageSlug = pathParts.length === 1 ? pathParts[0] : null;
  const { data: cmsPage } = useQuery({
    queryKey: ["cms-page", pageSlug],
    queryFn: () => (pageSlug ? getPage(pageSlug) : Promise.resolve(null)),
    enabled: Boolean(pageSlug),
    staleTime: 30_000,
  });

  return (
    <div className="border-b border-border bg-sand">
      <div className="container-page py-10 md:py-14">
        <Breadcrumbs items={breadcrumbs} />
        <div className="mt-8 max-w-3xl">
          {cmsPage?.hero_eyebrow || eyebrow ? <p className="eyebrow">{cmsPage?.hero_eyebrow || eyebrow}</p> : null}
          <h1 className="mt-3 text-balance font-display text-4xl leading-[1.1] text-foreground md:text-5xl">
            {cmsPage?.hero_title || title}
          </h1>
          {cmsPage?.hero_lead || lead ? (
            <p className="mt-5 prose-body text-pretty">{cmsPage?.hero_lead || lead}</p>
          ) : null}
          {children ? <div className="mt-8 flex flex-wrap gap-3">{children}</div> : null}
        </div>
      </div>
    </div>
  );
}

export function StatCard({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-lg border border-border bg-card p-6 shadow-soft">
      <p className="font-display text-4xl font-semibold text-primary">{value}</p>
      <p className="mt-2 text-sm leading-snug text-muted-foreground">{label}</p>
    </div>
  );
}

export function InfoNote({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-md border border-dashed border-border bg-muted/60 px-4 py-3 text-sm leading-relaxed text-muted-foreground">
      {children}
    </p>
  );
}
