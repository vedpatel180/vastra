import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Plus } from 'lucide-react';
import { GarmentArt } from './GarmentArt';
import { useLocale } from '../context/LocaleContext';
import { useStore } from '../context/StoreContext';
import { useTheme } from '../context/ThemeContext';
import { detectDuplicateInWardrobe } from '../utils/wardrobe';
import type { Product } from '../types';

interface ProductCardProps {
  product: Product;
  showDuplicateHint?: boolean;
}

export function ProductCard({ product, showDuplicateHint = false }: ProductCardProps) {
  const { formatPrice, t } = useLocale();
  const { isWishlisted, toggleWishlist, addToCart, wardrobe } = useStore();
  const { reducedMotion } = useTheme();
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, active: false });

  const wishlisted = isWishlisted(product.id);
  const dup = showDuplicateHint ? detectDuplicateInWardrobe(product, wardrobe) : null;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || e.pointerType !== 'mouse' || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 7,
      ry: (px - 0.5) * 9,
      active: true,
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, active: false });
  };

  const hasDiscount = product.mrpInr > product.priceInr;
  const discountPct = hasDiscount
    ? Math.round(((product.mrpInr - product.priceInr) / product.mrpInr) * 100)
    : 0;

  return (
    <article
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="group relative flex flex-col"
      style={{ perspective: '900px' }}
    >
      <div
        className="relative aspect-[3/4] w-full overflow-hidden border border-[#1A1918]/8 dark:border-[#F3F2EE]/10 bg-[#EFEDE8] dark:bg-[#1E1E1B] transition-transform duration-200 ease-out will-change-transform"
        style={{
          transform: tilt.active
            ? `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(6px)`
            : 'rotateX(0deg) rotateY(0deg) translateZ(0px)',
          transformStyle: 'preserve-3d',
        }}
      >
        <Link
          to={`/product/${product.id}`}
          aria-label={`View ${product.name} by ${product.brand}`}
          className="block w-full h-full"
        >
          <GarmentArt
            type={product.garmentType}
            colorHex={product.colorHex}
            secondaryHex={product.secondaryHex}
            weavePattern={product.weavePattern}
            label={`${product.name} in ${product.colorName}`}
            className="w-full h-full group-hover:scale-[1.03] transition-transform duration-300"
          />
        </Link>

        {/* Quiet unboxed top-left marker */}
        {(product.isNew || dup?.isDuplicate) && (
          <div className="pointer-events-none absolute top-3 left-3 text-[11px] tracking-[0.06em] uppercase font-medium text-[#1A1918]/80 dark:text-[#F3F2EE]/85 bg-[#F7F6F3]/85 dark:bg-[#121211]/85 px-2 py-0.5">
            {dup?.isDuplicate ? 'Similar owned' : 'New Season'}
          </div>
        )}

        {/* Wishlist toggle */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={
            wishlisted
              ? `Remove ${product.name} from wishlist`
              : `Save ${product.name} to wishlist`
          }
          className="absolute top-3 right-3 w-9 h-9 flex items-center justify-center bg-[#F7F6F3]/90 dark:bg-[#121211]/85 text-[#1A1918] dark:text-[#F3F2EE] hover:text-[#A62639] dark:hover:text-[#D94F62] transition-colors cursor-pointer"
        >
          <Heart className={`w-4 h-4 stroke-[1.6] ${wishlisted ? 'fill-[#A62639] text-[#A62639] dark:fill-[#D94F62] dark:text-[#D94F62]' : ''}`} />
        </button>

        {/* Quick add button revealed on hover / focus */}
        <button
          type="button"
          onClick={() => addToCart(product.id, product.sizes[Math.min(1, product.sizes.length - 1)])}
          aria-label={`Quick add ${product.name} to bag`}
          className="absolute bottom-3 right-3 px-3 py-1.5 flex items-center gap-1.5 text-xs font-medium bg-[#1A1918] text-[#F7F6F3] dark:bg-[#F3F2EE] dark:text-[#121211] opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{t('product.addToCart')}</span>
        </button>
      </div>

      {/* Uniform unboxed editorial metadata */}
      <div className="mt-3.5 flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2 text-xs text-[#5F5C56] dark:text-[#A9A59E]">
          <span className="truncate">{product.brand}</span>
          <span className="shrink-0 tabular-nums">{product.deliveryDays}d delivery</span>
        </div>
        <Link
          to={`/product/${product.id}`}
          className="text-[15px] font-medium leading-snug text-[#1A1918] dark:text-[#F3F2EE] hover:text-[#A62639] dark:hover:text-[#D94F62] transition-colors line-clamp-1"
        >
          {product.name}
        </Link>
        <div className="flex items-baseline gap-2 text-sm tabular-nums">
          <span className="font-semibold text-[#1A1918] dark:text-[#F3F2EE]">
            {formatPrice(product.priceInr)}
          </span>
          {hasDiscount && (
            <>
              <span className="text-xs line-through text-[#5F5C56] dark:text-[#A9A59E]">
                {formatPrice(product.mrpInr)}
              </span>
              <span className="text-xs text-[#A62639] dark:text-[#D94F62] font-medium">
                {discountPct}% off
              </span>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
