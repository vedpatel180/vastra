import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { CalendarClock, SlidersHorizontal, X } from 'lucide-react';
import { fetchProducts, getCategoriesSync } from '../data/api';
import { ProductCard } from '../components/ProductCard';
import { ProductGridSkeleton } from '../components/LoadingSkeleton';
import { EmptyState } from '../components/EmptyState';
import { useLocale } from '../context/LocaleContext';
import { useStore } from '../context/StoreContext';
import { canMeetDeadline } from '../utils/deadline';
import type { Category, Product } from '../types';

export function CategoryPage() {
  const { slug = 'all' } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const { t, formatPrice } = useLocale();
  const { eventDate, setEventDate } = useStore();

  const [products, setProducts] = useState<Product[]>([]);
  const categories: Category[] = getCategoriesSync();
  const [loading, setLoading] = useState(true);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const [selectedSub, setSelectedSub] = useState<string>('');
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [maxPriceInr, setMaxPriceInr] = useState<number>(25000);
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc' | 'rating' | 'delivery'>('featured');
  const [deadlineOpen, setDeadlineOpen] = useState<boolean>(
    searchParams.get('deadline') === '1' || Boolean(eventDate)
  );

  useEffect(() => {
    setSelectedSub('');
    setSelectedColors([]);
    setSelectedSizes([]);
  }, [slug]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchProducts(140).then((prods) => {
      if (!active) return;
      setProducts(prods);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const currentCat = categories.find((c) => c.slug === slug);

  const scopedProducts = useMemo(() => {
    if (slug === 'all') return products;
    return products.filter((p) => p.category === slug);
  }, [products, slug]);

  const availableColors = useMemo(() => {
    const map = new Map<string, string>();
    scopedProducts.forEach((p) => map.set(p.colorName, p.colorHex));
    return Array.from(map.entries());
  }, [scopedProducts]);

  const availableSizes = useMemo(() => {
    const set = new Set<string>();
    scopedProducts.forEach((p) => p.sizes.forEach((s) => set.add(s)));
    return Array.from(set);
  }, [scopedProducts]);

  const availableSubs = useMemo(() => {
    const set = new Set<string>();
    scopedProducts.forEach((p) => set.add(p.subcategory));
    return Array.from(set);
  }, [scopedProducts]);

  const filtered = useMemo(() => {
    let list = scopedProducts.filter((p) => p.priceInr <= maxPriceInr);
    if (selectedSub) list = list.filter((p) => p.subcategory === selectedSub);
    if (selectedColors.length > 0) {
      list = list.filter((p) => selectedColors.includes(p.colorName));
    }
    if (selectedSizes.length > 0) {
      list = list.filter((p) => p.sizes.some((s) => selectedSizes.includes(s)));
    }
    if (eventDate) {
      list = list.filter((p) => canMeetDeadline(p, eventDate));
    }

    const sorted = [...list];
    switch (sortBy) {
      case 'price_asc':
        sorted.sort((a, b) => a.priceInr - b.priceInr);
        break;
      case 'price_desc':
        sorted.sort((a, b) => b.priceInr - a.priceInr);
        break;
      case 'rating':
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      case 'delivery':
        sorted.sort((a, b) => a.deliveryDays - b.deliveryDays);
        break;
      default:
        sorted.sort((a, b) => Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)));
    }
    return sorted;
  }, [scopedProducts, maxPriceInr, selectedSub, selectedColors, selectedSizes, eventDate, sortBy]);

  const toggleColor = (c: string) =>
    setSelectedColors((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));

  const toggleSize = (s: string) =>
    setSelectedSizes((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));

  const clearAll = () => {
    setSelectedSub('');
    setSelectedColors([]);
    setSelectedSizes([]);
    setMaxPriceInr(25000);
    setEventDate('');
  };

  const todayIso = new Date().toISOString().slice(0, 10);

  const FilterPanel = (
    <div className="space-y-8">
      {/* Deadline Mode */}
      <div className="border-b border-[#1A1918]/10 dark:border-[#F3F2EE]/10 pb-6">
        <button
          type="button"
          onClick={() => setDeadlineOpen((v) => !v)}
          className="w-full flex items-center justify-between text-left cursor-pointer"
        >
          <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#A62639] dark:text-[#D94F62]">
            <CalendarClock className="w-4 h-4" />
            {t('filter.deadline')}
          </span>
        </button>
        {(deadlineOpen || eventDate) && (
          <div className="mt-3 space-y-2.5">
            <label htmlFor="event-date-input" className="block text-xs text-[#5F5C56] dark:text-[#A9A59E]">
              {t('filter.deadlineHint')}
            </label>
            <input
              id="event-date-input"
              type="date"
              min={todayIso}
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#1A1918]/20 dark:border-[#F3F2EE]/20 bg-transparent text-[#1A1918] dark:text-[#F3F2EE]"
            />
            {eventDate && (
              <button
                type="button"
                onClick={() => setEventDate('')}
                className="text-xs underline text-[#5F5C56] dark:text-[#A9A59E] hover:text-[#1A1918] dark:hover:text-[#F3F2EE] cursor-pointer"
              >
                Clear event date
              </button>
            )}
          </div>
        )}
      </div>

      {/* Subcategories */}
      <div className="border-b border-[#1A1918]/10 dark:border-[#F3F2EE]/10 pb-6">
        <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#1A1918] dark:text-[#F3F2EE]">
          {t('filter.subcategory')}
        </h3>
        <div className="mt-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => setSelectedSub('')}
            className={`text-left text-sm cursor-pointer ${
              selectedSub === ''
                ? 'font-semibold text-[#A62639] dark:text-[#D94F62]'
                : 'text-[#5F5C56] dark:text-[#A9A59E] hover:text-[#1A1918] dark:hover:text-[#F3F2EE]'
            }`}
          >
            All styles
          </button>
          {availableSubs.map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => setSelectedSub(sub)}
              className={`text-left text-sm cursor-pointer ${
                selectedSub === sub
                  ? 'font-semibold text-[#A62639] dark:text-[#D94F62]'
                  : 'text-[#5F5C56] dark:text-[#A9A59E] hover:text-[#1A1918] dark:hover:text-[#F3F2EE]'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>
      </div>

      {/* Max Price */}
      <div className="border-b border-[#1A1918]/10 dark:border-[#F3F2EE]/10 pb-6">
        <div className="flex items-center justify-between">
          <label htmlFor="price-range" className="text-xs font-semibold uppercase tracking-[0.1em] text-[#1A1918] dark:text-[#F3F2EE]">
            {t('filter.price')}
          </label>
          <span className="text-xs font-mono tabular-nums text-[#5F5C56] dark:text-[#A9A59E]">
            {formatPrice(maxPriceInr)}
          </span>
        </div>
        <input
          id="price-range"
          type="range"
          min={2500}
          max={25000}
          step={500}
          value={maxPriceInr}
          onChange={(e) => setMaxPriceInr(Number(e.target.value))}
          className="mt-3 w-full accent-[#A62639] dark:accent-[#D94F62]"
        />
      </div>

      {/* Colors */}
      <div className="border-b border-[#1A1918]/10 dark:border-[#F3F2EE]/10 pb-6">
        <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#1A1918] dark:text-[#F3F2EE]">
          {t('filter.color')}
        </h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {availableColors.map(([name, hex]) => {
            const active = selectedColors.includes(name);
            return (
              <button
                key={name}
                type="button"
                onClick={() => toggleColor(name)}
                aria-pressed={active}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs border transition-colors cursor-pointer ${
                  active
                    ? 'border-[#A62639] text-[#A62639] dark:border-[#D94F62] dark:text-[#D94F62] font-medium'
                    : 'border-[#1A1918]/15 dark:border-[#F3F2EE]/15 text-[#5F5C56] dark:text-[#A9A59E]'
                }`}
              >
                <span className="w-2.5 h-2.5 border border-black/20" style={{ backgroundColor: hex }} />
                {name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sizes */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#1A1918] dark:text-[#F3F2EE]">
          {t('filter.size')}
        </h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {availableSizes.slice(0, 12).map((sz) => {
            const active = selectedSizes.includes(sz);
            return (
              <button
                key={sz}
                type="button"
                onClick={() => toggleSize(sz)}
                aria-pressed={active}
                className={`px-2.5 py-1 text-xs border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#1A1918] text-[#F7F6F3] border-[#1A1918] dark:bg-[#F3F2EE] dark:text-[#121211]'
                    : 'border-[#1A1918]/15 dark:border-[#F3F2EE]/15 text-[#5F5C56] dark:text-[#A9A59E]'
                }`}
              >
                {sz}
              </button>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        onClick={clearAll}
        className="text-xs font-medium underline text-[#5F5C56] dark:text-[#A9A59E] hover:text-[#1A1918] dark:hover:text-[#F3F2EE] cursor-pointer"
      >
        {t('filter.clear')}
      </button>
    </div>
  );

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-14">
      {/* Header & department switcher */}
      <div className="border-b border-[#1A1918]/10 dark:border-[#F3F2EE]/10 pb-8">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#5F5C56] dark:text-[#A9A59E]">
          <Link to="/" className="hover:text-[#1A1918] dark:hover:text-[#F3F2EE]">Home</Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#1A1918] dark:text-[#F3F2EE] capitalize">{currentCat?.label ?? 'All Collections'}</span>
        </div>
        <h1 className="mt-3 font-display text-4xl sm:text-5xl font-medium text-[#1A1918] dark:text-[#F3F2EE]">
          {currentCat ? t(currentCat.nameKey, currentCat.label) : 'All Collections'}
        </h1>
        <p className="mt-2 text-sm text-[#5F5C56] dark:text-[#A9A59E] max-w-xl">
          {currentCat?.tagline ?? 'Complete seasonal archive across handloom ethnicwear, tailored menswear, contemporary separates, footwear, and accessories.'}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-4 text-sm">
          <Link
            to="/category/all"
            className={`pb-1 border-b whitespace-nowrap ${
              slug === 'all'
                ? 'border-[#A62639] text-[#A62639] dark:border-[#D94F62] dark:text-[#D94F62] font-medium'
                : 'border-transparent text-[#5F5C56] dark:text-[#A9A59E] hover:text-[#1A1918] dark:hover:text-[#F3F2EE]'
            }`}
          >
            All
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              to={`/category/${cat.slug}`}
              className={`pb-1 border-b whitespace-nowrap ${
                slug === cat.slug
                  ? 'border-[#A62639] text-[#A62639] dark:border-[#D94F62] dark:text-[#D94F62] font-medium'
                  : 'border-transparent text-[#5F5C56] dark:text-[#A9A59E] hover:text-[#1A1918] dark:hover:text-[#F3F2EE]'
              }`}
            >
              {t(cat.nameKey, cat.label)}
            </Link>
          ))}
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between gap-4 py-5">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setShowMobileFilters((v) => !v)}
            className="lg:hidden inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium border border-[#1A1918]/20 dark:border-[#F3F2EE]/20 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            {t('filter.title')}
          </button>
          <p className="text-xs text-[#5F5C56] dark:text-[#A9A59E] tabular-nums" data-testid="category-result-count">
            {filtered.length} {t('filter.results')}
            {eventDate ? ` · Arriving safely before ${eventDate}` : ''}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="sort-select" className="text-xs text-[#5F5C56] dark:text-[#A9A59E]">
            {t('filter.sort')}
          </label>
          <select
            id="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="px-2.5 py-1.5 text-xs border border-[#1A1918]/20 dark:border-[#F3F2EE]/20 bg-[#F7F6F3] dark:bg-[#1A1A18] text-[#1A1918] dark:text-[#F3F2EE] cursor-pointer"
          >
            <option value="featured">Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
            <option value="delivery">Fastest Delivery</option>
          </select>
        </div>
      </div>

      {/* Main grid + sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-10 items-start">
        <aside className="hidden lg:block sticky top-28">{FilterPanel}</aside>

        {showMobileFilters && (
          <div className="lg:hidden fixed inset-0 z-50 bg-black/45 flex justify-end">
            <div className="w-full max-w-xs h-full bg-[#F7F6F3] dark:bg-[#121211] p-6 overflow-y-auto">
              <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#1A1918]/10 dark:border-[#F3F2EE]/10">
                <h2 className="font-display text-2xl">{t('filter.title')}</h2>
                <button
                  type="button"
                  onClick={() => setShowMobileFilters(false)}
                  aria-label="Close filters"
                  className="p-1 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {FilterPanel}
              <button
                type="button"
                onClick={() => setShowMobileFilters(false)}
                className="mt-8 w-full py-2.5 text-sm font-medium bg-[#1A1918] text-[#F7F6F3] dark:bg-[#F3F2EE] dark:text-[#121211] cursor-pointer"
              >
                Show {filtered.length} {t('filter.results')}
              </button>
            </div>
          </div>
        )}

        <div>
          {loading ? (
            <ProductGridSkeleton count={6} />
          ) : filtered.length === 0 ? (
            <EmptyState
              title="No matching pieces found"
              description={
                eventDate
                  ? 'No garments in this view can reach you in time with a 2-day size exchange window before your selected event date. Try clearing the deadline or switching filters.'
                  : 'Try broadening your colour, size, or price filters.'
              }
              actionLabel={t('filter.clear')}
              onAction={clearAll}
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} showDuplicateHint />
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
