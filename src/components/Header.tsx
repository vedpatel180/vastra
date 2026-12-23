import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Heart, Menu, Moon, Search, ShoppingBag, Sun, User, X } from 'lucide-react';
import { useLocale } from '../context/LocaleContext';
import { useTheme } from '../context/ThemeContext';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { LANGUAGE_LABELS } from '../data/translations';
import { CURRENCY_LIST } from '../data/currencies';
import type { CurrencyCode, LanguageCode } from '../types';

export function Header() {
  const { language, currency, setLanguage, setCurrency, t } = useLocale();
  const { theme, toggleTheme } = useTheme();
  const { cartCount, wishlist } = useStore();
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { to: '/category/women', label: t('nav.women') },
    { to: '/category/men', label: t('nav.men') },
    { to: '/category/ethnic', label: t('nav.ethnic') },
    { to: '/wardrobe', label: t('nav.wardrobe') },
    { to: '/occasion-room', label: t('nav.occasion') },
  ];

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `whitespace-nowrap shrink-0 text-sm transition-colors border-b pb-0.5 ${
      isActive
        ? 'border-[#A62639] text-[#1A1918] dark:border-[#D94F62] dark:text-[#F3F2EE] font-medium'
        : 'border-transparent text-[#5F5C56] dark:text-[#A9A59E] hover:text-[#1A1918] dark:hover:text-[#F3F2EE]'
    }`;

  return (
    <header className="sticky top-0 z-40 w-full bg-[#F7F6F3] dark:bg-[#121211] border-b border-[#1A1918]/10 dark:border-[#F3F2EE]/12">
      {/* Slim Utility Strip (Language, Currency, Theme) */}
      <div className="h-7 border-b border-[#1A1918]/8 dark:border-[#F3F2EE]/8 px-4 sm:px-6 lg:px-10 max-w-[1440px] mx-auto flex items-center justify-between text-[11px] text-[#5F5C56] dark:text-[#A9A59E]">
        <span className="hidden sm:inline truncate">
          Complimentary express shipping above ₹2,999 · 2-day size exchanges
        </span>
        <span className="sm:hidden truncate">VASTRA · India</span>
        <div className="flex items-center gap-3 shrink-0">
          <label className="sr-only" htmlFor="header-lang">Language</label>
          <select
            id="header-lang"
            value={language}
            onChange={(e) => setLanguage(e.target.value as LanguageCode)}
            className="bg-transparent text-[11px] font-medium text-[#1A1918] dark:text-[#F3F2EE] focus:outline-none cursor-pointer"
          >
            {(Object.keys(LANGUAGE_LABELS) as LanguageCode[]).map((code) => (
              <option key={code} value={code} className="bg-[#F7F6F3] dark:bg-[#1A1A18]">
                {LANGUAGE_LABELS[code]}
              </option>
            ))}
          </select>
          <span aria-hidden="true" className="opacity-35">|</span>
          <label className="sr-only" htmlFor="header-curr">Currency</label>
          <select
            id="header-curr"
            value={currency}
            onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
            className="bg-transparent text-[11px] font-medium text-[#1A1918] dark:text-[#F3F2EE] focus:outline-none cursor-pointer"
          >
            {CURRENCY_LIST.map((c) => (
              <option key={c.code} value={c.code} className="bg-[#F7F6F3] dark:bg-[#1A1A18]">
                {c.label}
              </option>
            ))}
          </select>
          <span aria-hidden="true" className="opacity-35">|</span>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="flex items-center gap-1 hover:text-[#1A1918] dark:hover:text-[#F3F2EE] cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>
        </div>
      </div>

      {/* Main 3-Zone Navigation Bar */}
      <div className="h-14 px-4 sm:px-6 lg:px-10 max-w-[1440px] mx-auto flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="md:hidden p-1.5 -ml-1.5 text-[#1A1918] dark:text-[#F3F2EE] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <Link
            to="/"
            className="font-display text-2xl sm:text-[26px] font-semibold tracking-[0.14em] text-[#1A1918] dark:text-[#F3F2EE] whitespace-nowrap shrink-0"
          >
            VASTRA
          </Link>
        </div>

        {/* Zone 2: 5 Clean Single-Line Nav Links */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-7">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Utility Action Icons */}
        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          <Link
            to="/search"
            aria-label={t('nav.search')}
            className="p-1.5 text-[#1A1918] dark:text-[#F3F2EE] hover:text-[#A62639] dark:hover:text-[#D94F62] transition-colors"
          >
            <Search className="w-[18px] h-[18px] stroke-[1.6]" />
          </Link>
          <Link
            to="/wishlist"
            aria-label={`${t('nav.wishlist')} (${wishlist.length})`}
            className="relative p-1.5 text-[#1A1918] dark:text-[#F3F2EE] hover:text-[#A62639] dark:hover:text-[#D94F62] transition-colors"
          >
            <Heart className="w-[18px] h-[18px] stroke-[1.6]" />
            {wishlist.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 text-[10px] font-medium tabular-nums text-[#A62639] dark:text-[#D94F62]">
                {wishlist.length}
              </span>
            )}
          </Link>
          <Link
            to={user ? '/profile' : '/login'}
            aria-label={user ? `${t('nav.account')} (${user.name})` : t('nav.login')}
            className="p-1.5 text-[#1A1918] dark:text-[#F3F2EE] hover:text-[#A62639] dark:hover:text-[#D94F62] transition-colors"
          >
            <User className="w-[18px] h-[18px] stroke-[1.6]" />
          </Link>
          <Link
            to="/cart"
            aria-label={`${t('nav.cart')} (${cartCount})`}
            className="relative flex items-center gap-1.5 pl-1.5 pr-1 py-1.5 text-sm font-medium text-[#1A1918] dark:text-[#F3F2EE] hover:text-[#A62639] dark:hover:text-[#D94F62] transition-colors whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="w-[18px] h-[18px] stroke-[1.6]" />
            <span className="tabular-nums text-xs" data-testid="header-cart-count">
              {cartCount}
            </span>
          </Link>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[#1A1918]/10 dark:border-[#F3F2EE]/10 bg-[#F7F6F3] dark:bg-[#121211] px-4 py-4 flex flex-col gap-3"
        >
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className="py-2 text-base font-medium text-[#1A1918] dark:text-[#F3F2EE] border-b border-[#1A1918]/8 dark:border-[#F3F2EE]/8"
            >
              {item.label}
            </Link>
          ))}
          <div className="pt-2 flex flex-wrap gap-4 text-sm text-[#5F5C56] dark:text-[#A9A59E]">
            <Link to="/category/western" onClick={() => setMobileOpen(false)}>
              {t('cat.western')}
            </Link>
            <Link to="/category/footwear" onClick={() => setMobileOpen(false)}>
              {t('cat.footwear')}
            </Link>
            <Link to="/category/accessories" onClick={() => setMobileOpen(false)}>
              {t('cat.accessories')}
            </Link>
            <Link to="/orders" onClick={() => setMobileOpen(false)}>
              Orders
            </Link>
            <Link to="/returns" onClick={() => setMobileOpen(false)}>
              Returns
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
