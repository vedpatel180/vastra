import React from 'react';
import { Link } from 'react-router-dom';
import { useLocale } from '../context/LocaleContext';

export function NotFoundPage() {
  const { t } = useLocale();

  return (
    <main className="min-h-[60vh] flex flex-col items-center justify-center px-6 py-24 text-center">
      <p className="font-mono text-xs tracking-[0.16em] uppercase text-[#A62639] dark:text-[#D94F62]">
        404
      </p>
      <h1 className="mt-3 font-display text-5xl sm:text-6xl font-medium text-[#1A1918] dark:text-[#F3F2EE]">
        Page not found
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-[#5F5C56] dark:text-[#A9A59E]">
        The look or collection you were searching for has moved or is no longer available.
      </p>
      <Link
        to="/"
        className="mt-8 px-6 py-3 text-sm font-medium bg-[#1A1918] text-[#F7F6F3] dark:bg-[#F3F2EE] dark:text-[#121211] hover:opacity-90 transition-opacity"
      >
        {t('common.backHome')}
      </Link>
    </main>
  );
}
