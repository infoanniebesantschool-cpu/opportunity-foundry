import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { ArrowRight, HeartHandshake, Landmark, QrCode, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CopyButton } from "@/components/site/CopyButton";
import { useSiteContent } from "@/hooks/useSiteContent";
import { track } from "@/lib/analytics";

const WELCOME_DELAY_MS = 3500;
const MOBILE_MIN_ENGAGEMENT_MS = 1500;
const RAPID_SCROLL_MIN_Y = 200;
const RAPID_SCROLL_DELTA = 120;
const RAPID_SCROLL_WINDOW_MS = 250;

const STORAGE_KEYS = {
  dismissed: "abs_donation_modal_dismissed",
  welcomeFired: "abs_donation_modal_welcome_fired",
  exitFired: "abs_donation_modal_exit_fired",
} as const;

function getSessionFlag(key: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.sessionStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

function setSessionFlag(key: string): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(key, "1");
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }
}

function isMobileViewport(): boolean {
  if (typeof window === "undefined") return false;
  return window.innerWidth < 1024 || window.matchMedia("(pointer: coarse)").matches;
}

function isExcludedPath(pathname: string): boolean {
  return pathname.startsWith("/donate") || pathname.startsWith("/admin");
}

export interface DonationModalProps {
  /** Optional controlled open state when triggered manually. */
  open?: boolean;
  /** Optional controlled open-state callback. */
  onOpenChange?: (open: boolean) => void;
}

/**
 * Global donation appeal modal showcasing the official UPI QR code,
 * copyable UPI ID, and direct bank transfer details from `org.bank`.
 */
export function DonationModal({ open: controlledOpen, onOpenChange }: DonationModalProps) {
  const pathname = useLocation({ select: (location) => location.pathname });
  const isControlled = controlledOpen !== undefined;
  const [internalOpen, setInternalOpen] = useState(false);

  const open = isControlled ? controlledOpen : internalOpen;
  const openRef = useRef(open);
  openRef.current = open;

  const { content, upiQrImage } = useSiteContent();
  const bank = content.donate_details;
  const shortName = content.contact_info.shortName;
  const popupDisabled = !isControlled && !bank.popupEnabled;
  const excluded = isExcludedPath(pathname) || popupDisabled;

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen) {
        setSessionFlag(STORAGE_KEYS.dismissed);
      }
      if (isControlled) {
        onOpenChange?.(nextOpen);
      } else {
        setInternalOpen(nextOpen);
      }
    },
    [isControlled, onOpenChange],
  );

  // Visiting /donate caps the modal for the rest of the session and closes it if open.
  useEffect(() => {
    if (isControlled) return;
    if (pathname.startsWith("/donate")) {
      setSessionFlag(STORAGE_KEYS.dismissed);
      setInternalOpen(false);
    }
  }, [isControlled, pathname]);

  // Welcome trigger: opens 3.5s after initial site landing outside excluded routes.
  useEffect(() => {
    if (isControlled || excluded || open) return;
    if (getSessionFlag(STORAGE_KEYS.dismissed) || getSessionFlag(STORAGE_KEYS.welcomeFired)) {
      return;
    }

    const timer = window.setTimeout(() => {
      if (
        openRef.current ||
        getSessionFlag(STORAGE_KEYS.dismissed) ||
        getSessionFlag(STORAGE_KEYS.welcomeFired)
      ) {
        return;
      }
      setSessionFlag(STORAGE_KEYS.welcomeFired);
      setInternalOpen(true);
    }, WELCOME_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, [excluded, isControlled, open]);

  // Exit-intent trigger: desktop top-edge mouseleave and mobile scroll-up / visibility fallback.
  useEffect(() => {
    if (isControlled || excluded) return;
    if (getSessionFlag(STORAGE_KEYS.dismissed) || getSessionFlag(STORAGE_KEYS.exitFired)) {
      return;
    }

    const mountedAt = Date.now();
    let lastScrollY = window.scrollY;
    let lastScrollAt = Date.now();

    const triggerExitIntent = () => {
      if (
        openRef.current ||
        getSessionFlag(STORAGE_KEYS.dismissed) ||
        getSessionFlag(STORAGE_KEYS.exitFired)
      ) {
        return;
      }
      setSessionFlag(STORAGE_KEYS.exitFired);
      setInternalOpen(true);
    };

    const handleMouseLeave = (event: MouseEvent) => {
      if (event.clientY <= 0) {
        triggerExitIntent();
      }
    };

    const handleScroll = () => {
      if (!isMobileViewport()) return;
      const now = Date.now();
      const currentY = window.scrollY;

      if (now - mountedAt >= MOBILE_MIN_ENGAGEMENT_MS) {
        const deltaY = lastScrollY - currentY;
        const elapsed = now - lastScrollAt;
        if (
          lastScrollY > RAPID_SCROLL_MIN_Y &&
          deltaY > RAPID_SCROLL_DELTA &&
          elapsed <= RAPID_SCROLL_WINDOW_MS
        ) {
          triggerExitIntent();
        }
      }

      lastScrollY = currentY;
      lastScrollAt = now;
    };

    const handleVisibilityChange = () => {
      if (!isMobileViewport()) return;
      if (
        document.visibilityState === "hidden" &&
        Date.now() - mountedAt >= MOBILE_MIN_ENGAGEMENT_MS
      ) {
        triggerExitIntent();
      }
    };

    document.addEventListener("mouseleave", handleMouseLeave);
    window.addEventListener("scroll", handleScroll, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [excluded, isControlled, pathname]);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[92dvh] w-[calc(100%-1.5rem)] max-w-xl gap-3 overflow-y-auto p-4 sm:gap-4 sm:p-6">
        <DialogHeader className="pr-7 text-left">
          <p className="inline-flex items-center gap-1.5 text-[0.7rem] font-bold uppercase tracking-[0.14em] text-primary">
            <HeartHandshake aria-hidden="true" className="size-3.5 text-gold" />
            Support our students · 80G tax exempt
          </p>
          <DialogTitle className="font-display text-xl leading-snug text-foreground sm:text-2xl">
            {bank.popupTitle || "Help children learn, work & live with dignity"}
          </DialogTitle>
          <DialogDescription className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
            {bank.popupDescription ||
              `Every contribution funds special education, residential care and vocational training at ${shortName}.`}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-3 sm:grid-cols-[188px_1fr] sm:items-stretch">
          {/* UPI QR Card */}
          <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-card p-3 text-center shadow-soft">
            <p className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-muted-foreground">
              Official UPI QR Code
            </p>
            {upiQrImage ? (
              <img
                src={upiQrImage}
                alt={`UPI QR code for ${bank.accountName}`}
                width={176}
                height={176}
                className="mt-2 size-36 rounded-md object-contain sm:size-40"
              />
            ) : (
              <div
                role="img"
                aria-label="Official Bank UPI QR code placeholder"
                className="mt-2 flex size-36 flex-col items-center justify-center gap-1.5 rounded-md border border-dashed border-border bg-muted/40 px-3 text-center sm:size-40"
              >
                <QrCode aria-hidden="true" className="size-8 text-muted-foreground" />
                <p className="text-xs font-medium text-muted-foreground">QR code coming soon</p>
              </div>
            )}
            <p className="mt-1.5 text-[0.68rem] leading-snug text-muted-foreground">
              Scan with GPay, PhonePe, Paytm or BHIM
            </p>
          </div>

          {/* UPI ID + Bank Transfer Details */}
          <div className="flex flex-col justify-between gap-2.5">
            <div className="rounded-lg border border-border bg-sand px-3 py-2">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                    UPI ID
                  </p>
                  <p className="break-all font-mono text-sm font-semibold text-foreground">
                    {bank.upiId ?? "Awaiting confirmation"}
                  </p>
                </div>
                {bank.upiId ? (
                  <CopyButton
                    value={bank.upiId}
                    label="UPI ID"
                    className="h-8 shrink-0 px-2.5 text-xs"
                  />
                ) : null}
              </div>
            </div>

            <div className="rounded-lg border border-border bg-card p-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                <Landmark aria-hidden="true" className="size-3.5 shrink-0 text-primary" />
                <span>Direct Bank Transfer (NEFT / RTGS)</span>
              </div>
              <dl className="mt-2 space-y-2 text-xs">
                <div>
                  <dt className="text-[0.65rem] font-semibold uppercase tracking-wider text-muted-foreground">
                    Account Name
                  </dt>
                  <dd className="mt-0.5 font-semibold text-foreground">{bank.accountName}</dd>
                </div>
                <div className="border-t border-border pt-1.5">
                  <dt className="text-[0.65rem] font-semibold uppercase tracking-wider text-muted-foreground">
                    Bank Name
                  </dt>
                  <dd className="mt-0.5 font-semibold text-foreground">{bank.bankName}</dd>
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-border pt-1.5">
                  <div className="min-w-0">
                    <dt className="text-[0.65rem] font-semibold uppercase tracking-wider text-muted-foreground">
                      Account Number
                    </dt>
                    <dd className="mt-0.5 break-all font-mono font-semibold text-foreground">
                      {bank.accountNumber}
                    </dd>
                  </div>
                  <CopyButton
                    value={bank.accountNumber}
                    label="Account number"
                    className="h-7 shrink-0 px-2.5 text-xs"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-border pt-1.5">
                  <div className="min-w-0">
                    <dt className="text-[0.65rem] font-semibold uppercase tracking-wider text-muted-foreground">
                      IFSC Code
                    </dt>
                    <dd className="mt-0.5 font-mono font-semibold text-foreground">{bank.ifsc}</dd>
                  </div>
                  <CopyButton
                    value={bank.ifsc}
                    label="IFSC code"
                    className="h-7 shrink-0 px-2.5 text-xs"
                  />
                </div>
              </dl>
            </div>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-border pt-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center justify-between gap-2 sm:justify-start">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-muted-foreground"
              onClick={() => handleOpenChange(false)}
            >
              Not now
            </Button>
            <span className="inline-flex items-center gap-1 text-[0.7rem] text-muted-foreground sm:hidden">
              <ShieldCheck aria-hidden="true" className="size-3.5 text-leaf" />
              50% 80G tax rebate
            </span>
          </div>
          <Button
            asChild
            size="default"
            className="w-full bg-gold text-gold-foreground hover:bg-gold/90 sm:w-auto"
          >
            <Link
              to="/donate"
              onClick={() => {
                track("donate_cta_click", { source: "donation_modal" });
                handleOpenChange(false);
              }}
            >
              Donate &amp; claim 80G receipt
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
