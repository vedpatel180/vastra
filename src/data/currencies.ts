import type { CurrencyCode } from '../types';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  label: string;
  rateFromInr: number;
  locale: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  INR: { code: 'INR', symbol: '₹', label: 'INR (₹)', rateFromInr: 1, locale: 'en-IN' },
  USD: { code: 'USD', symbol: '$', label: 'USD ($)', rateFromInr: 0.0119, locale: 'en-US' },
  EUR: { code: 'EUR', symbol: '€', label: 'EUR (€)', rateFromInr: 0.011, locale: 'de-DE' },
  GBP: { code: 'GBP', symbol: '£', label: 'GBP (£)', rateFromInr: 0.0094, locale: 'en-GB' },
  AED: { code: 'AED', symbol: 'د.إ', label: 'AED', rateFromInr: 0.0437, locale: 'en-AE' },
};

export const CURRENCY_LIST: CurrencyConfig[] = Object.values(CURRENCIES);
