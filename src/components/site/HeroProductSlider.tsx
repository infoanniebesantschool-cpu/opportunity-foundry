import { useCallback, useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play, ShoppingBag } from "lucide-react";
import { images } from "@/content/site";
import { useLanguage } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export type HeroShopSlide = {
  handle: string;
  title: string;
  category: string;
  caption: string;
  imageUrl: string;
  alt: string;
  objectPositionClass?: string;
};

/**
 * Hand-picked, visually cohesive product photographs from /shop.
 * Excludes inventory/cluttered backgrounds and duplicate product shots.
 */
const CURATED_HERO_SHOP_SLIDES: HeroShopSlide[] = [
  {
    handle: "decorative-tree-candles",
    title: "Decorative Tree Candles",
    category: "Festive & Candles",
    caption: "Hand-poured, textured tree candles crafted in our festive vocational unit.",
    imageUrl: "https://cdn.shopify.com/s/files/1/0858/4616/3712/files/02.jpg?v=1791523454",
    alt: "Handcrafted decorative tree-shaped candles in sage, forest green, plum, rose and cream",
    objectPositionClass: "object-center",
  },
  {
    handle: "woven-flap-pouches",
    title: "Woven Flap Pouches",
    category: "Handloom",
    caption: "Handloom-woven pouches in warm saffron and rust tones with dark trim and floral buttons.",
    imageUrl: "https://cdn.shopify.com/s/files/1/0858/4616/3712/files/25.jpg?v=1791523477",
    alt: "Handwoven fabric flap pouches with dark borders and decorative floral buttons",
    objectPositionClass: "object-[center_18%]",
  },
  {
    handle: "printed-handbags-with-statement-handles",
    title: "Printed Handbags with Statement Handles",
    category: "Vocational Crafts",
    caption: "Deep navy printed fabric handbags finished with folk embroidery and curved wooden handles.",
    imageUrl: "https://cdn.shopify.com/s/files/1/0858/4616/3712/files/27.jpg?v=1791523481",
    alt: "Printed navy and cream handbags with curved wooden handles and floral embroidery",
    objectPositionClass: "object-[center_22%]",
  },
  {
    handle: "round-fabric-mats-bold-colours",
    title: "Round Fabric Mats — Bold Colours",
    category: "Handloom",
    caption: "Quilted circular table mats in vibrant crimson, botanical terracotta and indigo prints.",
    imageUrl: "https://cdn.shopify.com/s/files/1/0858/4616/3712/files/16.jpg?v=1791523464",
    alt: "Round quilted fabric mats in crimson, earthy botanical terracotta and indigo mandala print",
    objectPositionClass: "object-center",
  },
  {
    handle: "woven-panel-tote-bags",
    title: "Woven-Panel Tote Bags",
    category: "Handloom",
    caption: "Everyday tote bags combining textured handloom panels with patterned fabric trim.",
    imageUrl: "https://cdn.shopify.com/s/files/1/0858/4616/3712/files/23.jpg?v=1791523474",
    alt: "Three tote bags with warm terracotta and mustard handwoven panels and geometric trim",
    objectPositionClass: "object-center",
  },
  {
    handle: "neutral-fabric-pouches-mini-bags",
    title: "Neutral Fabric Pouches & Mini Bags",
    category: "Vocational Crafts",
    caption: "Textured cream quilted zip pouches paired with an embroidered everyday mini bag.",
    imageUrl: "https://cdn.shopify.com/s/files/1/0858/4616/3712/files/17.jpg?v=1791523467",
    alt: "Textured cream quilted fabric pouches with black piping and an embroidered mini bag",
    objectPositionClass: "object-[center_25%]",
  },
];

const AUTOPLAY_INTERVAL_MS = 4000;

export function HeroProductSlider({
  slides = CURATED_HERO_SHOP_SLIDES,
  fallbackCaption,
}: {
  slides?: HeroShopSlide[];
  fallbackCaption?: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const { t } = useLanguage();
  const count = slides.length;
  const safeIndex = count > 0 ? activeIndex % count : 0;
  const activeSlide = slides[safeIndex];
  const localizedActive = activeSlide ? t.slider.slides[activeSlide.handle] : undefined;

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(media.matches);
    const onChange = (event: MediaQueryListEvent) => setPrefersReducedMotion(event.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const goToNext = useCallback(() => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev + 1) % count);
  }, [count]);

  const goToPrev = useCallback(() => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  useEffect(() => {
    if (count <= 1 || isPaused || userPaused || prefersReducedMotion) return;
    const timer = window.setInterval(goToNext, AUTOPLAY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [count, goToNext, isPaused, prefersReducedMotion, userPaused]);

  if (!activeSlide) return null;

  return (
    <div
      className="relative isolate"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
    >
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="Handmade products from our vocational shop"
        className="group relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-ink-foreground/10 bg-ink-foreground/5 shadow-lift"
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") {
            e.preventDefault();
            goToPrev();
          } else if (e.key === "ArrowRight") {
            e.preventDefault();
            goToNext();
          }
        }}
        onTouchStart={(e) => setTouchStartX(e.touches[0]?.clientX ?? null)}
        onTouchEnd={(e) => {
          if (touchStartX === null) return;
          const endX = e.changedTouches[0]?.clientX;
          if (typeof endX === "number") {
            const delta = endX - touchStartX;
            if (delta > 40) goToPrev();
            else if (delta < -40) goToNext();
          }
          setTouchStartX(null);
        }}
      >
        {slides.map((slide, index) => {
          const isActive = index === safeIndex;
          const src = failedUrls[slide.imageUrl] ? images.crafts : slide.imageUrl;

          return (
            <Link
              key={slide.handle}
              to="/product/$handle"
              params={{ handle: slide.handle }}
              tabIndex={isActive ? 0 : -1}
              aria-hidden={!isActive}
              aria-label={`View ${slide.title} in shop`}
              className={cn(
                "absolute inset-0 block transition-opacity duration-700 ease-out",
                isActive ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0",
              )}
            >
              <img
                src={src}
                alt={slide.alt}
                width={1600}
                height={1200}
                fetchPriority={index === 0 ? "high" : "auto"}
                loading={index === 0 ? "eager" : "lazy"}
                onError={() =>
                  setFailedUrls((prev) => (prev[slide.imageUrl] ? prev : { ...prev, [slide.imageUrl]: true }))
                }
                className={cn(
                  "size-full object-cover transition-transform duration-[4000ms] ease-out",
                  slide.objectPositionClass ?? "object-center",
                  isActive && !prefersReducedMotion ? "scale-[1.03]" : "scale-100",
                )}
              />
            </Link>
          );
        })}

        {/* Subtle bottom scrim for legibility of product label and controls */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-28 bg-gradient-to-t from-black/70 via-black/30 to-transparent"
        />

        {/* Top-left shop badge + top-right pause toggle */}
        <Link
          to="/shop"
          className="absolute left-3.5 top-3.5 z-30 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/45 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm transition-colors hover:bg-black/65"
        >
          <ShoppingBag aria-hidden="true" className="size-3.5 text-gold" />
          {t.slider.badge}
        </Link>
        {count > 1 && !prefersReducedMotion ? (
          <button
            type="button"
            onClick={() => setUserPaused((p) => !p)}
            aria-label={userPaused ? t.slider.play : t.slider.pause}
            aria-pressed={userPaused}
            className="absolute right-3.5 top-3.5 z-30 inline-flex size-8 items-center justify-center rounded-full border border-white/20 bg-black/45 text-white backdrop-blur-sm transition-colors hover:bg-black/70"
          >
            {userPaused ? <Play aria-hidden="true" className="size-3.5" /> : <Pause aria-hidden="true" className="size-3.5" />}
          </button>
        ) : null}

        {/* Bottom bar: active product title + pagination dots */}
        <div className="absolute inset-x-0 bottom-0 z-30 flex items-end justify-between gap-3 p-4">
          <Link
            to="/product/$handle"
            params={{ handle: activeSlide.handle }}
            className="min-w-0 text-white hover:underline"
          >
            <p className="text-[11px] font-semibold uppercase tracking-wider text-gold">
              {localizedActive?.category ?? activeSlide.category}
            </p>
            <p className="truncate font-display text-base leading-snug sm:text-lg">
              {localizedActive?.title ?? activeSlide.title}
            </p>
          </Link>

          {count > 1 ? (
            <div className="flex shrink-0 items-center gap-0.5 pb-0.5" role="group" aria-label="Choose slide">
              {slides.map((slide, index) => {
                const isActive = index === safeIndex;
                return (
                  <button
                    key={slide.handle}
                    type="button"
                    aria-pressed={isActive}
                    aria-label={`Show ${slide.title} (${index + 1} of ${count})`}
                    onClick={() => setActiveIndex(index)}
                    className="flex min-h-7 min-w-5 items-center justify-center px-0.5"
                  >
                    <span
                      className={cn(
                        "block h-2 rounded-full transition-all duration-300",
                        isActive ? "w-6 bg-gold" : "w-2 bg-white/55 hover:bg-white/85",
                      )}
                    />
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>

        {/* Prev / Next arrow controls */}
        {count > 1 ? (
          <>
            <button
              type="button"
              onClick={goToPrev}
              aria-label={t.slider.prev}
              className="absolute left-3 top-1/2 z-30 flex size-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/45 text-white opacity-90 backdrop-blur-sm transition-all hover:bg-black/70 focus-visible:opacity-100 md:opacity-0 md:group-hover:opacity-100"
            >
              <ChevronLeft aria-hidden="true" className="size-4" />
            </button>
            <button
              type="button"
              onClick={goToNext}
              aria-label={t.slider.next}
              className="absolute right-3 top-1/2 z-30 flex size-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/45 text-white opacity-90 backdrop-blur-sm transition-all hover:bg-black/70 focus-visible:opacity-100 md:opacity-0 md:group-hover:opacity-100"
            >
              <ChevronRight aria-hidden="true" className="size-4" />
            </button>
          </>
        ) : null}
      </div>

      {/* Caption strip below hero frame */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-md border border-ink-foreground/15 bg-ink-foreground/5 px-4 py-3 text-sm text-ink-foreground/80">
        <p className="min-w-0 flex-1">{localizedActive?.caption ?? activeSlide.caption ?? fallbackCaption}</p>
        <Link
          to="/shop"
          className="inline-flex shrink-0 items-center gap-1 font-semibold text-gold hover:underline"
        >
          {t.slider.visitShop}
          <ArrowRight aria-hidden="true" className="size-3.5" />
        </Link>
      </div>
    </div>
  );
}
