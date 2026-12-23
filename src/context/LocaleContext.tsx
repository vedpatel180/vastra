import React, { createContext, useContext, useEffect, useState } from 'react';
import { TRANSLATIONS } from '../data/translations';
import { formatMoney } from '../utils/pricing';
import type { CurrencyCode, LanguageCode } from '../types';

interface LocaleContextValue {
  language: LanguageCode;
  currency: CurrencyCode;
  setLanguage: (lang: LanguageCode) => void;
  setCurrency: (curr: CurrencyCode) => void;
  t: (key: string, fallback?: string) => string;
  formatPrice: (amountInr: number) => string;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);
const LANG_KEY = 'vastra_language';
const CURR_KEY = 'vastra_currency';

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>(() => {
    try {
      const saved = localStorage.getItem(LANG_KEY) as LanguageCode | null;
      if (saved && saved in TRANSLATIONS) return saved;
      return 'en';
    } catch {
      return 'en';
    }
  });

  const [currency, setCurrencyState] = useState<CurrencyCode>(() => {
    try {
      const saved = localStorage.getItem(CURR_KEY) as CurrencyCode | null;
      if (saved && ['INR', 'USD', 'EUR', 'GBP', 'AED'].includes(saved)) return saved;
      return 'INR';
    } catch {
      return 'INR';
    }
  });

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem(LANG_KEY, language);
    } catch {
      // Ignore
    }
  }, [language]);

  useEffect(() => {
    try {
      localStorage.setItem(CURR_KEY, currency);
    } catch {
      // Ignore
    }
  }, [currency]);

  const setLanguage = (lang: LanguageCode) => setLanguageState(lang);
  const setCurrency = (curr: CurrencyCode) => setCurrencyState(curr);

  const t = (key: string, fallback?: string): string => {
    return TRANSLATIONS[language]?.[key] ?? TRANSLATIONS.en[key] ?? fallback ?? key;
  };

  const formatPrice = (amountInr: number): string => {
    return formatMoney(amountInr, currency);
  };

  return (
    <LocaleContext.Provider
      value={{ language, currency, setLanguage, setCurrency, t, formatPrice }}
    >
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error('useLocale must be used inside LocaleProvider');
  return ctx;
}
