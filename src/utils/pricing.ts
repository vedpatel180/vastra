import { CURRENCIES } from '../data/currencies';
import type { Coupon, CurrencyCode } from '../types';

export const FREE_SHIPPING_THRESHOLD_INR = 2999;
export const FLAT_SHIPPING_INR = 149;

export function convertFromInr(amountInr: number, currency: CurrencyCode): number {
  const cfg = CURRENCIES[currency] ?? CURRENCIES.INR;
  return amountInr * cfg.rateFromInr;
}

export function formatMoney(amountInr: number, currency: CurrencyCode): string {
  const cfg = CURRENCIES[currency] ?? CURRENCIES.INR;
  const converted = convertFromInr(amountInr, currency);
  const digits = currency === 'INR' ? 0 : 2;
  return new Intl.NumberFormat(cfg.locale, {
    style: 'currency',
    currency: cfg.code,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(converted);
}

export function calculateDiscount(subtotalInr: number, coupon: Coupon | null): number {
  if (!coupon || subtotalInr < coupon.minOrderInr) return 0;
  if (coupon.discountType === 'flat') {
    return Math.min(subtotalInr, coupon.value);
  }
  const raw = Math.round((subtotalInr * coupon.value) / 100);
  if (coupon.maxDiscountInr) {
    return Math.min(raw, coupon.maxDiscountInr);
  }
  return Math.min(raw, subtotalInr);
}

export function calculateCartTotals(
  subtotalInr: number,
  coupon: Coupon | null
): { subtotalInr: number; discountInr: number; shippingInr: number; totalInr: number } {
  const discountInr = calculateDiscount(subtotalInr, coupon);
  const afterDiscount = Math.max(0, subtotalInr - discountInr);
  const shippingInr =
    subtotalInr === 0 || afterDiscount >= FREE_SHIPPING_THRESHOLD_INR ? 0 : FLAT_SHIPPING_INR;
  return {
    subtotalInr,
    discountInr,
    shippingInr,
    totalInr: afterDiscount + shippingInr,
  };
}

export function calculateCostPerWear(priceInr: number, expectedWears: number): number {
  const wears = Math.max(1, Math.round(expectedWears));
  return Math.round(priceInr / wears);
}
