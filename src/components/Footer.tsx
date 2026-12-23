import React from 'react';
import { Link } from 'react-router-dom';
import { useLocale } from '../context/LocaleContext';

export function Footer() {
  const { t } = useLocale();

  return (
    <footer className="mt-24 border-t border-[#1A1918]/12 dark:border-[#F3F2EE]/12 bg-[#EFECE6] dark:bg-[#161614]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <p className="font-display text-2xl font-semibold tracking-[0.14em] text-[#1A1918] dark:text-[#F3F2EE]">
            VASTRA
          </p>
          <p className="mt-3 text-sm leading-relaxed text-[#5F5C56] dark:text-[#A9A59E] max-w-xs">
            {t('brand.tagline')}. Quiet tailoring, regional Indian handlooms, and thoughtful wardrobe tools.
          </p>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#1A1918] dark:text-[#F3F2EE]">
            Departments
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-[#5F5C56] dark:text-[#A9A59E]">
            <li><Link to="/category/women" className="hover:text-[#1A1918] dark:hover:text-[#F3F2EE]">{t('cat.women')}</Link></li>
            <li><Link to="/category/men" className="hover:text-[#1A1918] dark:hover:text-[#F3F2EE]">{t('cat.men')}</Link></li>
            <li><Link to="/category/ethnic" className="hover:text-[#1A1918] dark:hover:text-[#F3F2EE]">{t('cat.ethnic')}</Link></li>
            <li><Link to="/category/western" className="hover:text-[#1A1918] dark:hover:text-[#F3F2EE]">{t('cat.western')}</Link></li>
            <li><Link to="/category/footwear" className="hover:text-[#1A1918] dark:hover:text-[#F3F2EE]">{t('cat.footwear')}</Link></li>
            <li><Link to="/category/accessories" className="hover:text-[#1A1918] dark:hover:text-[#F3F2EE]">{t('cat.accessories')}</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#1A1918] dark:text-[#F3F2EE]">
            Styling Tools
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-[#5F5C56] dark:text-[#A9A59E]">
            <li><Link to="/wardrobe" className="hover:text-[#1A1918] dark:hover:text-[#F3F2EE]">{t('sig.wardrobe.title')}</Link></li>
            <li><Link to="/occasion-room" className="hover:text-[#1A1918] dark:hover:text-[#F3F2EE]">{t('sig.occasion.title')}</Link></li>
            <li><Link to="/category/all?deadline=1" className="hover:text-[#1A1918] dark:hover:text-[#F3F2EE]">{t('sig.deadline.title')}</Link></li>
            <li><Link to="/search" className="hover:text-[#1A1918] dark:hover:text-[#F3F2EE]">{t('nav.search')}</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#1A1918] dark:text-[#F3F2EE]">
            Client Care
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-[#5F5C56] dark:text-[#A9A59E]">
            <li><Link to="/orders" className="hover:text-[#1A1918] dark:hover:text-[#F3F2EE]">Order Tracking</Link></li>
            <li><Link to="/returns" className="hover:text-[#1A1918] dark:hover:text-[#F3F2EE]">Returns & Exchanges</Link></li>
            <li><Link to="/profile" className="hover:text-[#1A1918] dark:hover:text-[#F3F2EE]">Member Profile</Link></li>
            <li><Link to="/login" className="hover:text-[#1A1918] dark:hover:text-[#F3F2EE]">{t('nav.login')}</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#1A1918]/10 dark:border-[#F3F2EE]/10 px-4 sm:px-6 lg:px-10 py-5 max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#5F5C56] dark:text-[#A9A59E]">
        <span>© {new Date().getFullYear()} VASTRA Apparel House Pvt. Ltd. All rights reserved.</span>
        <span>Demo storefront · Data stays locally in your browser.</span>
      </div>
    </footer>
  );
}
