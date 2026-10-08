/** Unpriced catalogue items must never be offered as free products. */
export function hasConfirmedPrice(amount: string | number): boolean {
  const value = typeof amount === "number" ? amount : Number(amount);
  return Number.isFinite(value) && value > 0;
}