import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarClock, Copy, Layers, Sparkles, Users } from 'lucide-react';
import { motion } from 'framer-motion';
import { fetchCategories, fetchProducts } from '../data/api';
import { ProductCard } from '../components/ProductCard';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { ProductGridSkeleton } from '../components/LoadingSkeleton';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { useLocale } from '../context/LocaleContext';
import { useTheme } from '../context/ThemeContext';
import type { Category, Product } from '../types';

const Hero3DScene = lazy(() => import('../components/3d/Hero3DScene'));

const HERO_IMG = '/src/assets/images/vastra_hero_atelier_1798035381781.jpg';

export function HomePage() {
  const { t } = useLocale();
  const { reducedMotion } = useTheme();
  const [featured, setFeatured] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mount3D, setMount3D] = useState(false);

  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const [prods, cats] = await Promise.all([fetchProducts(140), fetchCategories(100)]);
        if (!active) return;
        setFeatured(prods.filter((p) => p.isFeatured).slice(0, 6));
        setCategories(cats);
      } catch {
        if (active) setError('Unable to load the collection right now.');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  // Lazy-mount the hero 3D canvas slightly after first paint for smooth mobile load
  useEffect(() => {
    const id = window.setTimeout(() => setMount3D(true), 220);
    return () => window.clearTimeout(id);
  }, []);

  // Device orientation tilt support on mobile
  useEffect(() => {
    if (reducedMotion) return;
    const onOrient = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      pointerRef.current = {
        x: Math.max(-1, Math.min(1, e.gamma / 30)),
        y: Math.max(-1, Math.min(1, (e.beta - 35) / 30)),
      };
    };
    window.addEventListener('deviceorientation', onOrient, { passive: true });
    return () => window.removeEventListener('deviceorientation', onOrient);
  }, [reducedMotion]);

  const handleHeroPointer = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current = {
      x: ((e.clientX - rect.left) / rect.width) * 2 - 1,
      y: ((e.clientY - rect.top) / rect.height) * 2 - 1,
    };
  };

  const signatureTools = [
    {
      to: '/wardrobe',
      title: t('sig.wardrobe.title'),
      desc: t('sig.wardrobe.desc'),
      icon: Layers,
    },
    {
      to: '/occasion-room',
      title: t('sig.occasion.title'),
      desc: t('sig.occasion.desc'),
      icon: Users,
    },
    {
      to: '/category/all?deadline=1',
      title: t('sig.deadline.title'),
      desc: t('sig.deadline.desc'),
      icon: CalendarClock,
    },
    {
      to: '/cart',
      title: t('sig.duplicate.title'),
      desc: t('sig.duplicate.desc'),
      icon: Copy,
    },
    {
      to: '/product/v-003',
      title: t('sig.cpw.title'),
      desc: t('sig.cpw.desc'),
      icon: Sparkles,
    },
  ];

  return (
    <main className="w-full">
      {/* 1. Editorial Hero with Floating 3D Garments */}
      <section
        onPointerMove={handleHeroPointer}
        className="relative w-full min-h-[76vh] lg:min-h-[82vh] flex flex-col lg:flex-row lg:items-center overflow-hidden border-b border-[#1A1918]/10 dark:border-[#F3F2EE]/10 bg-[#ECE8DF] dark:bg-[#161614]"
      >
        <ImageWithFallback
          src={HERO_IMG}
          alt="VASTRA studio atelier showcasing draped raw silk and limestone arches"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-50 dark:opacity-28"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#F7F6F3]/95 via-[#F7F6F3]/78 to-[#F7F6F3]/20 dark:from-[#121211]/96 dark:via-[#121211]/82 dark:to-[#121211]/25"
          aria-hidden="true"
        />

        <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-14 pb-6 lg:py-24">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-xl"
          >
            <p className="text-xs tracking-[0.14em] uppercase text-[#5F5C56] dark:text-[#C4BFB6]">
              {t('hero.kicker')}
            </p>
            <h1 className="mt-4 font-display text-[clamp(2.5rem,5vw,4.35rem)] leading-[1.04] font-medium text-[#1A1918] dark:text-[#F3F2EE] text-balance">
              {t('hero.title')}
            </h1>
            <p className="mt-5 text-[15px] sm:text-base leading-relaxed text-[#46433E] dark:text-[#C7C3BC] max-w-md">
              {t('hero.subtitle')}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/category/all"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium bg-[#A62639] hover:bg-[#881D2D] dark:bg-[#D94F62] dark:hover:bg-[#E56879] text-white transition-colors whitespace-nowrap"
              >
                <span>{t('hero.ctaPrimary')}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/occasion-room"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium border border-[#1A1918]/25 dark:border-[#F3F2EE]/25 text-[#1A1918] dark:text-[#F3F2EE] hover:border-[#1A1918] dark:hover:border-[#F3F2EE] transition-colors whitespace-nowrap bg-[#F7F6F3]/80 dark:bg-[#121211]/80"
              >
                <span>{t('hero.ctaSecondary')}</span>
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Lazy-loaded 3D floating clothing cluster: stacked cleanly below text on mobile, right half on desktop */}
        {mount3D && (
          <div className="relative z-0 w-full h-[280px] sm:h-[340px] lg:h-full lg:absolute lg:inset-y-0 lg:right-0 lg:w-[54%]">
            <ErrorBoundary fallback={null}>
              <Suspense fallback={null}>
                <Hero3DScene pointerRef={pointerRef} reducedMotion={reducedMotion} />
              </Suspense>
            </ErrorBoundary>
          </div>
        )}
      </section>

      {/* 2. Featured Collection Grid */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-20 lg:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#1A1918]/10 dark:border-[#F3F2EE]/10">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#1A1918] dark:text-[#F3F2EE]">
              {t('home.featuredTitle')}
            </h2>
            <p className="mt-2 text-sm text-[#5F5C56] dark:text-[#A9A59E]">
              {t('home.featuredSub')}
            </p>
          </div>
          <Link
            to="/category/all"
            className="text-sm font-medium text-[#1A1918] dark:text-[#F3F2EE] border-b border-[#1A1918] dark:border-[#F3F2EE] pb-0.5 self-start sm:self-auto hover:text-[#A62639] hover:border-[#A62639] dark:hover:text-[#D94F62] dark:hover:border-[#D94F62] transition-colors"
          >
            {t('home.viewAll')} (40)
          </Link>
        </div>

        <div className="mt-10">
          {loading ? (
            <ProductGridSkeleton count={6} />
          ) : error ? (
            <div className="py-12 text-center">
              <p className="text-sm text-[#A62639] dark:text-[#D94F62]">{error}</p>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-4 px-5 py-2 text-sm border border-[#1A1918]/25 dark:border-[#F3F2EE]/25 cursor-pointer"
              >
                {t('common.retry')}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12">
              {featured.map((product) => (
                <ProductCard key={product.id} product={product} showDuplicateHint />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 3. Shop by Department (real editorial photography) */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 border-t border-[#1A1918]/10 dark:border-[#F3F2EE]/10">
        <div className="flex items-end justify-between pb-8">
          <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#1A1918] dark:text-[#F3F2EE]">
            {t('home.categoriesTitle')}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {categories.slice(0, 4).map((cat) => (
            <Link
              key={cat.slug}
              to={`/category/${cat.slug}`}
              className="group relative flex flex-col overflow-hidden border border-[#1A1918]/10 dark:border-[#F3F2EE]/10 bg-[#EFEDE8] dark:bg-[#1A1A18]"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden">
                <ImageWithFallback
                  src={cat.editorialImage}
                  alt={cat.label}
                  fallbackTitle={cat.label}
                  className="w-full h-full object-cover object-top group-hover:scale-[1.04] transition-transform duration-500 ease-out"
                />
                <div
                  className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/75 via-black/30 to-transparent"
                  aria-hidden="true"
                />
                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <p className="font-display text-2xl font-medium">{t(cat.nameKey, cat.label)}</p>
                  <p className="mt-1 text-xs text-white/85 line-clamp-2">{cat.tagline}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
          {categories.slice(4, 6).map((cat) => (
            <Link
              key={cat.slug}
              to={`/category/${cat.slug}`}
              className="group flex items-center justify-between gap-6 border border-[#1A1918]/10 dark:border-[#F3F2EE]/10 bg-[#EFECE6] dark:bg-[#1A1A18] p-6 sm:p-8 hover:border-[#A62639] dark:hover:border-[#D94F62] transition-colors"
            >
              <div>
                <p className="font-display text-2xl sm:text-3xl font-medium text-[#1A1918] dark:text-[#F3F2EE]">
                  {t(cat.nameKey, cat.label)}
                </p>
                <p className="mt-1.5 text-sm text-[#5F5C56] dark:text-[#A9A59E] max-w-sm">
                  {cat.tagline}
                </p>
              </div>
              <ArrowRight className="w-5 h-5 shrink-0 text-[#1A1918] dark:text-[#F3F2EE] group-hover:translate-x-1 transition-transform" />
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Signature Styling Tools */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-20 border-t border-[#1A1918]/10 dark:border-[#F3F2EE]/10">
        <div className="max-w-xl pb-10">
          <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#1A1918] dark:text-[#F3F2EE]">
            {t('home.featuresTitle')}
          </h2>
          <p className="mt-2 text-sm text-[#5F5C56] dark:text-[#A9A59E]">
            Built right into the storefront to make every purchase deliberate and well-coordinated.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          {signatureTools.map((tool, index) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.title}
                to={tool.to}
                className="group flex flex-col justify-between p-6 border border-[#1A1918]/12 dark:border-[#F3F2EE]/12 hover:border-[#A62639] dark:hover:border-[#D94F62] bg-[#FFFFFF] dark:bg-[#1A1A18] transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between text-[#5F5C56] dark:text-[#A9A59E]">
                    <span className="font-mono text-xs tabular-nums">0{index + 1}</span>
                    <Icon className="w-4 h-4 stroke-[1.5]" />
                  </div>
                  <h3 className="mt-5 font-display text-2xl font-medium text-[#1A1918] dark:text-[#F3F2EE]">
                    {tool.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#5F5C56] dark:text-[#A9A59E]">
                    {tool.desc}
                  </p>
                </div>
                <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-[#A62639] dark:text-[#D94F62] group-hover:gap-2.5 transition-all">
                  Open <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </main>
  );
}
