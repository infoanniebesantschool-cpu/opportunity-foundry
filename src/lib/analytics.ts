/**
 * Analytics abstraction.
 *
 * No tracking vendor is wired up yet. Events are pushed to a dataLayer-style
 * queue so Google Tag Manager, GA4 or Meta Pixel can be connected later
 * without touching component code. Nothing personally identifying is sent.
 */

export type AnalyticsEvent =
  | "donate_cta_click"
  | "donation_start"
  | "donation_step"
  | "donation_complete"
  | "donation_abandon"
  | "campaign_view"
  | "receipt_submission"
  | "payment_details_copy"
  | "csr_enquiry"
  | "volunteer_application"
  | "in_kind_enquiry"
  | "contact_submit"
  | "whatsapp_click"
  | "phone_click"
  | "share_click"
  | "resource_download";

type Payload = Record<string, string | number | boolean | null | undefined>;

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
  }
}

export function track(event: AnalyticsEvent, payload: Payload = {}) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer ?? [];
  window.dataLayer.push({ event, ...payload, ts: Date.now() });
}
