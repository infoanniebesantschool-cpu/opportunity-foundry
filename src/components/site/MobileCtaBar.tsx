import { Link } from "@tanstack/react-router";
import { Heart, MessageCircle, Phone } from "lucide-react";
import { csrWhatsappMessage } from "@/content/site";
import { useSiteContent } from "@/hooks/useSiteContent";
import { track } from "@/lib/analytics";
import { useLanguage } from "@/lib/i18n";

export function MobileCtaBar() {
  const { primaryPhoneHref, whatsappUrl } = useSiteContent();
  const { t } = useLanguage();
  const base =
    "flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[0.7rem] font-semibold tracking-wide";

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] shadow-lift lg:hidden">
      <nav aria-label="Quick actions" className="container-page flex items-stretch gap-1 px-2">
        <Link to="/donate" className={`${base} text-primary`} onClick={() => track("donate_cta_click", { source: "mobile_bar" })}>
          <Heart aria-hidden="true" className="size-5" />
          {t.mobileBar.give}
        </Link>
        <a
          href={whatsappUrl(csrWhatsappMessage)}
          target="_blank"
          rel="noreferrer noopener"
          className={`${base} text-leaf`}
          onClick={() => track("whatsapp_click", { source: "mobile_bar" })}
        >
          <MessageCircle aria-hidden="true" className="size-5" />
          {t.mobileBar.whatsapp}
        </a>
        <a
          href={primaryPhoneHref}
          className={`${base} text-foreground`}
          onClick={() => track("phone_click", { source: "mobile_bar" })}
        >
          <Phone aria-hidden="true" className="size-5" />
          {t.mobileBar.call}
        </a>
      </nav>
    </div>
  );
}
