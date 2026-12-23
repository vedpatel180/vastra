import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertTriangle, Box, Check, Heart, Image as ImageIcon, Layers, RotateCcw, Star, Truck } from 'lucide-react';
import { fetchProductById, getProductsSync } from '../data/api';
import { GarmentArt } from '../components/GarmentArt';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { EmptyState } from '../components/EmptyState';
import { ProductCard } from '../components/ProductCard';
import { useLocale } from '../context/LocaleContext';
import { useStore } from '../context/StoreContext';
import { useTheme } from '../context/ThemeContext';
import { calculateCostPerWear } from '../utils/pricing';
import { formatEstimatedDate } from '../utils/deadline';
import { detectDuplicateInWardrobe, findWardrobeMatches } from '../utils/wardrobe';
import type { Product } from '../types';

const Product3DViewer = lazy(() => import('../components/3d/Product3DViewer'));

export function ProductDetailPage() {
  const { id = '' } = useParams<{ id: string }>();
  const { t, formatPrice } = useLocale();
  const { addToCart, toggleWishlist, isWishlisted, wardrobe } = useStore();
  const { theme } = useTheme();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState('');
  const [viewMode, setViewMode] = useState<'studio' | 'editorial' | '3d'>('studio');
  const [expectedWears, setExpectedWears] = useState(20);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setViewMode('studio');
    fetchProductById(id, 140).then((found) => {
      if (!active) return;
      setProduct(found);
      if (found) {
        setSelectedSize(found.sizes[Math.min(1, found.sizes.length - 1)] ?? found.sizes[0]);
        setExpectedWears(found.expectedWearsDefault);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [id]);

  const related = useMemo(() => {
    if (!product) return [];
    return getProductsSync()
      .filter((p) => p.category === product.category && p.id !== product.id)
      .slice(0, 3);
  }, [product]);

  if (loading) {
    return (
      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 animate-pulse">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 aspect-[4/5] bg-[#E6E3DC] dark:bg-[#232320]" />
          <div className="lg:col-span-5 space-y-4">
            <div className="h-4 w-32 bg-[#E6E3DC] dark:bg-[#232320]" />
            <div className="h-10 w-3/4 bg-[#E6E3DC] dark:bg-[#232320]" />
            <div className="h-6 w-28 bg-[#E6E3DC] dark:bg-[#232320]" />
            <div className="h-24 w-full bg-[#E6E3DC] dark:bg-[#232320]" />
          </div>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-24">
        <EmptyState
          title="Piece not found"
          description="This garment may have left the seasonal archive. Explore our current collections instead."
          actionLabel="Explore Collection"
          actionTo="/category/all"
        />
      </main>
    );
  }

  const wishlisted = isWishlisted(product.id);
  const cpwInr = calculateCostPerWear(product.priceInr, expectedWears);
  const matches = findWardrobeMatches(product, wardrobe);
  const duplicate = detectDuplicateInWardrobe(product, wardrobe);

  const handleAdd = () => {
    addToCart(product.id, selectedSize);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1600);
  };

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-14">
      <div className="flex flex-wrap items-center gap-2 text-xs text-[#5F5C56] dark:text-[#A9A59E] mb-6">
        <Link to="/" className="hover:text-[#1A1918] dark:hover:text-[#F3F2EE]">Home</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/category/${product.category}`} className="capitalize hover:text-[#1A1918] dark:hover:text-[#F3F2EE]">
          {product.category}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-[#1A1918] dark:text-[#F3F2EE]">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Left: Gallery + 360° 3D Viewer */}
        <div className="lg:col-span-7 lg:sticky lg:top-28">
          <div className="relative w-full h-[460px] sm:h-[540px] lg:h-[64vh] lg:max-h-[620px] overflow-hidden border border-[#1A1918]/10 dark:border-[#F3F2EE]/10 bg-[#EFEDE8] dark:bg-[#1B1B19]">
            {viewMode === 'studio' && (
              <GarmentArt
                type={product.garmentType}
                colorHex={product.colorHex}
                secondaryHex={product.secondaryHex}
                weavePattern={product.weavePattern}
                className="w-full h-full"
                label={`${product.name} studio render`}
              />
            )}
            {viewMode === 'editorial' && (
              <ImageWithFallback
                src={product.editorialImage}
                alt={`${product.name} editorial lookbook`}
                fallbackTitle={product.name}
                className="w-full h-full object-cover object-top"
              />
            )}
            {viewMode === '3d' && (
              <ErrorBoundary
                fallback={
                  <GarmentArt
                    type={product.garmentType}
                    colorHex={product.colorHex}
                    secondaryHex={product.secondaryHex}
                    weavePattern={product.weavePattern}
                    className="w-full h-full"
                  />
                }
              >
                <Suspense
                  fallback={
                    <div className="w-full h-full flex items-center justify-center text-sm text-[#5F5C56] dark:text-[#A9A59E]">
                      Loading 3D studio viewer...
                    </div>
                  }
                >
                  <Product3DViewer
                    garmentType={product.garmentType}
                    colorHex={product.colorHex}
                    secondaryHex={product.secondaryHex}
                    weavePattern={product.weavePattern}
                    productName={product.name}
                    isDark={theme === 'dark'}
                  />
                </Suspense>
              </ErrorBoundary>
            )}
          </div>

          {/* Gallery Mode Switcher */}
          <div className="mt-4 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setViewMode('studio')}
              aria-pressed={viewMode === 'studio'}
              className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                viewMode === 'studio'
                  ? 'bg-[#1A1918] text-[#F7F6F3] border-[#1A1918] dark:bg-[#F3F2EE] dark:text-[#121211]'
                  : 'border-[#1A1918]/18 dark:border-[#F3F2EE]/18 text-[#5F5C56] dark:text-[#A9A59E]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Studio Study
            </button>
            <button
              type="button"
              onClick={() => setViewMode('editorial')}
              aria-pressed={viewMode === 'editorial'}
              className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                viewMode === 'editorial'
                  ? 'bg-[#1A1918] text-[#F7F6F3] border-[#1A1918] dark:bg-[#F3F2EE] dark:text-[#121211]'
                  : 'border-[#1A1918]/18 dark:border-[#F3F2EE]/18 text-[#5F5C56] dark:text-[#A9A59E]'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              Lookbook Photo
            </button>
            <button
              type="button"
              onClick={() => setViewMode('3d')}
              aria-pressed={viewMode === '3d'}
              className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                viewMode === '3d'
                  ? 'bg-[#A62639] text-white border-[#A62639] dark:bg-[#D94F62] dark:border-[#D94F62]'
                  : 'border-[#1A1918]/18 dark:border-[#F3F2EE]/18 text-[#1A1918] dark:text-[#F3F2EE]'
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              {t('product.view3d')} (360°)
            </button>
          </div>
        </div>

        {/* Right: Contiguous Purchase Module + Signature Tools */}
        <div className="lg:col-span-5 space-y-8">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#5F5C56] dark:text-[#A9A59E]">
              <span>{product.brand}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{product.sku}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Star className="w-3 h-3 fill-[#C8A464] text-[#C8A464]" />
                {product.rating} ({product.reviewCount})
              </span>
            </div>

            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-medium text-[#1A1918] dark:text-[#F3F2EE]">
              {product.name}
            </h1>

            <div className="mt-4 flex items-baseline gap-3 tabular-nums">
              <span className="text-2xl font-semibold text-[#1A1918] dark:text-[#F3F2EE]">
                {formatPrice(product.priceInr)}
              </span>
              {product.mrpInr > product.priceInr && (
                <>
                  <span className="text-sm line-through text-[#5F5C56] dark:text-[#A9A59E]">
                    {formatPrice(product.mrpInr)}
                  </span>
                  <span className="text-xs font-medium text-[#A62639] dark:text-[#D94F62]">
                    Save {formatPrice(product.mrpInr - product.priceInr)}
                  </span>
                </>
              )}
            </div>
            <p className="mt-1 text-xs text-[#5F5C56] dark:text-[#A9A59E]">
              Inclusive of all taxes · {product.colorName}
            </p>
          </div>

          {/* Duplicate Alert inline notice */}
          {duplicate.isDuplicate && duplicate.matchedItem && (
            <div
              role="alert"
              className="flex items-start gap-3 p-4 border border-[#A62639]/35 dark:border-[#D94F62]/40 bg-[#A62639]/[0.06] dark:bg-[#D94F62]/[0.1] text-sm"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#A62639] dark:text-[#D94F62]" />
              <div>
                <p className="font-medium text-[#A62639] dark:text-[#D94F62]">
                  {t('product.duplicateWarn')}
                </p>
                <p className="mt-1 text-xs text-[#5F5C56] dark:text-[#C4BFB6]">
                  Matches <strong>{duplicate.matchedItem.name}</strong> ({duplicate.matchedItem.colorName}, {duplicate.similarityScore}% similar).
                </p>
              </div>
            </div>
          )}

          {/* Size Selector */}
          <div>
            <div className="flex items-center justify-between text-xs mb-3">
              <span className="font-semibold uppercase tracking-[0.1em] text-[#1A1918] dark:text-[#F3F2EE]">
                Select Size
              </span>
              <span className="text-[#5F5C56] dark:text-[#A9A59E]">Colour: {product.colorName}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setSelectedSize(sz)}
                  aria-pressed={selectedSize === sz}
                  className={`min-w-[52px] px-3.5 py-2.5 text-xs font-medium border transition-colors cursor-pointer ${
                    selectedSize === sz
                      ? 'bg-[#1A1918] text-[#F7F6F3] border-[#1A1918] dark:bg-[#F3F2EE] dark:text-[#121211]'
                      : 'border-[#1A1918]/20 dark:border-[#F3F2EE]/20 text-[#1A1918] dark:text-[#F3F2EE] hover:border-[#1A1918]'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          {/* Primary CTAs */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleAdd}
              className="flex-1 py-3.5 px-6 text-sm font-medium bg-[#A62639] hover:bg-[#881D2D] dark:bg-[#D94F62] dark:hover:bg-[#E56879] text-white flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {addedFeedback ? <Check className="w-4 h-4" /> : null}
              {addedFeedback ? t('product.added') : t('product.addToCart')}
            </button>
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label={wishlisted ? t('product.wishlisted') : t('product.wishlist')}
              className="px-4 border border-[#1A1918]/25 dark:border-[#F3F2EE]/25 text-[#1A1918] dark:text-[#F3F2EE] hover:border-[#A62639] transition-colors cursor-pointer"
            >
              <Heart className={`w-5 h-5 stroke-[1.6] ${wishlisted ? 'fill-[#A62639] text-[#A62639] dark:fill-[#D94F62] dark:text-[#D94F62]' : ''}`} />
            </button>
          </div>

          {/* Delivery & Exchange metadata */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-5 border-y border-[#1A1918]/10 dark:border-[#F3F2EE]/10 text-xs text-[#5F5C56] dark:text-[#A9A59E]">
            <div className="flex items-start gap-2.5">
              <Truck className="w-4 h-4 shrink-0 text-[#1A1918] dark:text-[#F3F2EE]" />
              <div>
                <p className="font-medium text-[#1A1918] dark:text-[#F3F2EE]">
                  {t('product.delivery')}: {formatEstimatedDate(product.deliveryDays)}
                </p>
                <p className="mt-0.5 tabular-nums">{product.deliveryDays} {t('product.days')} dispatch</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <RotateCcw className="w-4 h-4 shrink-0 text-[#1A1918] dark:text-[#F3F2EE]" />
              <div>
                <p className="font-medium text-[#1A1918] dark:text-[#F3F2EE]">
                  {t('product.exchange')}
                </p>
                <p className="mt-0.5 tabular-nums">{product.exchangeDays}-day exchange buffer included</p>
              </div>
            </div>
          </div>

          {/* Signature Feature: Cost-per-Wear Calculator */}
          <div className="border border-[#1A1918]/12 dark:border-[#F3F2EE]/12 p-5 bg-[#FFFFFF] dark:bg-[#1A1A18]">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#1A1918] dark:text-[#F3F2EE]">
                {t('product.cpwTitle')}
              </h2>
              <span className="font-mono text-lg font-medium tabular-nums text-[#A62639] dark:text-[#D94F62]" data-testid="cpw-value">
                {formatPrice(cpwInr)} <span className="text-xs font-sans font-normal text-[#5F5C56] dark:text-[#A9A59E]">{t('product.cpwPerWear')}</span>
              </span>
            </div>
            <div className="mt-4">
              <div className="flex justify-between text-xs text-[#5F5C56] dark:text-[#A9A59E] mb-2">
                <label htmlFor="cpw-slider">{t('product.cpwWears')}</label>
                <span className="font-mono tabular-nums text-[#1A1918] dark:text-[#F3F2EE]">{expectedWears} wears</span>
              </div>
              <input
                id="cpw-slider"
                type="range"
                min={1}
                max={120}
                value={expectedWears}
                onChange={(e) => setExpectedWears(Number(e.target.value))}
                className="w-full accent-[#A62639] dark:accent-[#D94F62]"
              />
            </div>
          </div>

          {/* Signature Feature: Wardrobe Match */}
          <div className="border border-[#1A1918]/12 dark:border-[#F3F2EE]/12 p-5 bg-[#FFFFFF] dark:bg-[#1A1A18]">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#1A1918] dark:text-[#F3F2EE]">
                {t('product.matchTitle')}
              </h2>
              <Link to="/wardrobe" className="text-xs underline text-[#A62639] dark:text-[#D94F62]">
                Manage wardrobe
              </Link>
            </div>
            {matches.length === 0 ? (
              <p className="mt-3 text-xs text-[#5F5C56] dark:text-[#A9A59E]">
                Add more pieces to your wardrobe to unlock outfit suggestions for this garment.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {matches.map((m) => (
                  <li key={m.item.id} className="flex items-center gap-3 text-xs">
                    <span
                      className="w-8 h-8 shrink-0 border border-black/15 dark:border-white/20 overflow-hidden"
                      style={{ backgroundColor: m.item.colorHex }}
                    >
                      {m.item.imageUrl && (
                        <img src={m.item.imageUrl} alt={m.item.name} className="w-full h-full object-cover" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-[#1A1918] dark:text-[#F3F2EE] truncate">
                        {m.item.name}
                      </p>
                      <p className="text-[#5F5C56] dark:text-[#A9A59E]">{m.reason}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Product Story & Specs */}
          <div className="space-y-4 text-sm text-[#46433E] dark:text-[#C7C3BC]">
            <p className="leading-relaxed">{product.description}</p>
            <dl className="grid grid-cols-1 gap-2.5 pt-2 text-xs border-t border-[#1A1918]/10 dark:border-[#F3F2EE]/10">
              <div className="flex justify-between gap-4">
                <dt className="text-[#5F5C56] dark:text-[#A9A59E]">{t('product.fabric')}</dt>
                <dd className="text-right font-medium text-[#1A1918] dark:text-[#F3F2EE]">{product.fabric}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#5F5C56] dark:text-[#A9A59E]">{t('product.origin')}</dt>
                <dd className="text-right font-medium text-[#1A1918] dark:text-[#F3F2EE]">{product.origin}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#5F5C56] dark:text-[#A9A59E]">{t('product.care')}</dt>
                <dd className="text-right font-medium text-[#1A1918] dark:text-[#F3F2EE]">{product.careInstructions}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      {/* Related Pieces */}
      {related.length > 0 && (
        <section className="mt-24 pt-12 border-t border-[#1A1918]/10 dark:border-[#F3F2EE]/10">
          <h2 className="font-display text-3xl font-medium text-[#1A1918] dark:text-[#F3F2EE] mb-8">
            Complete the Edit
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
