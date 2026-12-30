/**
 * Single Source of Truth Pricing Engine (IQD — Iraqi Dinar)
 * Guarantees zero mismatch between preview pill, CTA button, cart drawer, and checkout!
 */

export function formatIQD(amount: number): string {
  const safe = Math.max(0, Math.round(amount));
  return `${safe.toLocaleString('en-US')} د.ع`;
}

export function sumCartTotal(items: { unitPrice: number; qty: number }[]): number {
  return items.reduce((sum, item) => sum + Math.max(0, Math.round(item.unitPrice)) * Math.max(0, item.qty), 0);
}

export function sumCartCount(items: { qty: number }[]): number {
  return items.reduce((sum, item) => sum + Math.max(0, item.qty), 0);
}

export function computeLayeredPrice(basePrice: number, extraPrices: number[]): number {
  const extras = extraPrices.reduce((acc, p) => acc + Math.max(0, Math.round(p)), 0);
  return Math.max(0, Math.round(basePrice)) + extras;
}
