import type { Product } from '../types';

export function daysUntilDate(isoDate: string, referenceNow: Date = new Date()): number {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return -1;
  const target = new Date(y, m - 1, d);
  const start = new Date(
    referenceNow.getFullYear(),
    referenceNow.getMonth(),
    referenceNow.getDate()
  );
  return Math.floor((target.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
}

export function canMeetDeadline(
  product: Pick<Product, 'deliveryDays' | 'exchangeDays'>,
  eventDateIso?: string,
  referenceNow: Date = new Date()
): boolean {
  if (!eventDateIso) return true;
  const daysLeft = daysUntilDate(eventDateIso, referenceNow);
  if (daysLeft < 0) return false;
  return product.deliveryDays + product.exchangeDays <= daysLeft;
}

export function getDeadlineBufferDays(
  product: Pick<Product, 'deliveryDays' | 'exchangeDays'>,
  eventDateIso: string,
  referenceNow: Date = new Date()
): number {
  const daysLeft = daysUntilDate(eventDateIso, referenceNow);
  return daysLeft - (product.deliveryDays + product.exchangeDays);
}

export function formatEstimatedDate(daysFromNow: number, locale = 'en-IN'): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toLocaleDateString(locale, { day: 'numeric', month: 'short' });
}
