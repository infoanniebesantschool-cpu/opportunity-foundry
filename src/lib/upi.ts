export const PRESET_DONATION_AMOUNTS = [500, 1000, 2500, 5000, 10000] as const;

export const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
export const UTR_REGEX = /^[0-9]{12}$/;

const REF_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/**
 * Generates a unique client-side donation reference code formatted as ABS-YYYYMMDD-XXXX
 * so bank statement transaction notes (`tn` / `tr`) can be reconciled cleanly.
 */
export function generateReferenceCode(now = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  let suffix = "";
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    const bytes = new Uint8Array(4);
    crypto.getRandomValues(bytes);
    for (const byte of bytes) {
      suffix += REF_ALPHABET[byte % REF_ALPHABET.length];
    }
  } else {
    for (let i = 0; i < 4; i++) {
      suffix += REF_ALPHABET[Math.floor(Math.random() * REF_ALPHABET.length)];
    }
  }

  return `ABS-${year}${month}${day}-${suffix}`;
}

/**
 * Builds an NPCI-compliant `upi://pay` deep link with exact amount and reference code.
 * Avoids `+` space encoding and preserves `@` in `pa` for maximum compatibility across
 * GPay, PhonePe, Paytm, and BHIM.
 */
export function buildUpiDeepLink(params: {
  upiId: string;
  payeeName: string;
  amount: number;
  referenceCode: string;
  donorName: string;
}): string {
  const pa = params.upiId.trim();
  const pn = encodeURIComponent(params.payeeName.trim());
  const am = params.amount.toFixed(2);
  const safeDonor = params.donorName
    .trim()
    .replace(/[^a-zA-Z0-9\s-]/g, "")
    .replace(/\s+/g, " ")
    .slice(0, 24);
  const note = safeDonor ? `Donation ${params.referenceCode} ${safeDonor}` : `Donation ${params.referenceCode}`;
  const tn = encodeURIComponent(note);
  const tr = encodeURIComponent(params.referenceCode.trim());

  return `upi://pay?pa=${pa}&pn=${pn}&am=${am}&cu=INR&tn=${tn}&tr=${tr}`;
}
