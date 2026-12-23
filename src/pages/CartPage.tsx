import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Minus, Plus, Trash2 } from 'lucide-react';
import { getProductByIdSync } from '../data/api';
import { GarmentArt } from '../components/GarmentArt';
import { EmptyState } from '../components/EmptyState';
import { useStore } from '../context/StoreContext';
import { useLocale } from '../context/LocaleContext';
import { FREE_SHIPPING_THRESHOLD_INR, calculateCartTotals } from '../utils/pricing';
import { detectDuplicateInWardrobe } from '../utils/wardrobe';

export function CartPage() {
  const { cart, wardrobe, updateCartQty, removeFromCart, cartSubtotalInr } = useStore();
  const { formatPrice, t } = useLocale();

  const items = cart
    .map((entry) => {
      const product = getProductByIdSync(entry.productId);
      if (!product) return null;
      return {
        ...entry,
        product,
        duplicate: detectDuplicateInWardrobe(product, wardrobe),
      };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const totals = calculateCartTotals(cartSubtotalInr, null);
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD_INR - cartSubtotalInr);
  const hasDuplicates = items.some((i) => i.duplicate.isDuplicate);

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12 lg:py-16">
      <div className="border-b border-[#1A1918]/10 dark:border-[#F3F2EE]/10 pb-6 mb-10">
        <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#1A1918] dark:text-[#F3F2EE]">
          {t('cart.title')}
        </h1>
        <p className="mt-2 text-sm text-[#5F5C56] dark:text-[#A9A59E]">
          {remainingForFree > 0 && items.length > 0
            ? `Add ${formatPrice(remainingForFree)} more for complimentary express shipping.`
            : items.length > 0
              ? 'Your order qualifies for complimentary express shipping.'
              : 'Review selected garments before checkout.'}
        </p>
      </div>

      {items.length === 0 ? (
        <EmptyState
          title={t('cart.empty')}
          description="Explore our seasonal handloom, tailored, and accessory collections to add pieces to your bag."
          actionLabel={t('cart.continue')}
          actionTo="/category/all"
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-8 space-y-6">
            {hasDuplicates && (
              <div
                role="alert"
                className="flex items-start gap-3 p-4 border border-[#A62639]/35 dark:border-[#D94F62]/40 bg-[#A62639]/[0.06] dark:bg-[#D94F62]/[0.1]"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#A62639] dark:text-[#D94F62]" />
                <div className="text-sm">
                  <p className="font-semibold text-[#A62639] dark:text-[#D94F62]">
                    Duplicate Alert — Similar item already in your wardrobe
                  </p>
                  <p className="mt-1 text-xs text-[#5F5C56] dark:text-[#C4BFB6]">
                    One or more garments below closely match a silhouette and colour you already own. Check flagged items before proceeding.
                  </p>
                </div>
              </div>
            )}

            <ul className="divide-y divide-[#1A1918]/10 dark:divide-[#F3F2EE]/10 border-b border-[#1A1918]/10 dark:border-[#F3F2EE]/10">
              {items.map(({ product, size, quantity, duplicate }) => (
                <li key={`${product.id}-${size}`} className="py-6 flex gap-5">
                  <Link
                    to={`/product/${product.id}`}
                    className="w-24 sm:w-28 aspect-[3/4] shrink-0 border border-[#1A1918]/10 dark:border-[#F3F2EE]/10 overflow-hidden"
                  >
                    <GarmentArt
                      type={product.garmentType}
                      colorHex={product.colorHex}
                      secondaryHex={product.secondaryHex}
                      weavePattern={product.weavePattern}
                      className="w-full h-full"
                    />
                  </Link>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-xs text-[#5F5C56] dark:text-[#A9A59E]">
                            {product.brand} · {product.colorName} · Size {size}
                          </p>
                          <Link
                            to={`/product/${product.id}`}
                            className="mt-1 block text-base font-medium text-[#1A1918] dark:text-[#F3F2EE] hover:text-[#A62639] dark:hover:text-[#D94F62]"
                          >
                            {product.name}
                          </Link>
                        </div>
                        <p className="text-base font-semibold tabular-nums shrink-0 text-[#1A1918] dark:text-[#F3F2EE]">
                          {formatPrice(product.priceInr * quantity)}
                        </p>
                      </div>

                      {duplicate.isDuplicate && duplicate.matchedItem && (
                        <p className="mt-2 text-xs text-[#A62639] dark:text-[#D94F62] flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            {duplicate.similarityScore}% similar to owned &ldquo;{duplicate.matchedItem.name}&rdquo;
                          </span>
                        </p>
                      )}
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <div className="inline-flex items-center border border-[#1A1918]/20 dark:border-[#F3F2EE]/20">
                        <button
                          type="button"
                          onClick={() => updateCartQty(product.id, size, quantity - 1)}
                          aria-label={`Decrease quantity of ${product.name}`}
                          className="p-2 hover:bg-[#EFECE6] dark:hover:bg-[#232320] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-xs font-mono tabular-nums">{quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(product.id, size, quantity + 1)}
                          aria-label={`Increase quantity of ${product.name}`}
                          className="p-2 hover:bg-[#EFECE6] dark:hover:bg-[#232320] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id, size)}
                        aria-label={`Remove ${product.name} from bag`}
                        className="inline-flex items-center gap-1.5 text-xs text-[#5F5C56] dark:text-[#A9A59E] hover:text-[#A62639] dark:hover:text-[#D94F62] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <aside className="lg:col-span-4 border border-[#1A1918]/12 dark:border-[#F3F2EE]/12 p-6 bg-[#FFFFFF] dark:bg-[#1A1A18] space-y-5">
            <h2 className="font-display text-2xl font-medium text-[#1A1918] dark:text-[#F3F2EE]">
              Order Summary
            </h2>
            <dl className="space-y-3 text-sm tabular-nums border-b border-[#1A1918]/10 dark:border-[#F3F2EE]/10 pb-5">
              <div className="flex justify-between">
                <dt className="text-[#5F5C56] dark:text-[#A9A59E]">{t('cart.subtotal')}</dt>
                <dd>{formatPrice(totals.subtotalInr)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#5F5C56] dark:text-[#A9A59E]">{t('cart.shipping')}</dt>
                <dd>{totals.shippingInr === 0 ? t('cart.free') : formatPrice(totals.shippingInr)}</dd>
              </div>
            </dl>
            <div className="flex justify-between items-baseline text-base font-semibold tabular-nums">
              <span>{t('cart.total')}</span>
              <span>{formatPrice(totals.totalInr)}</span>
            </div>
            <p className="text-xs text-[#5F5C56] dark:text-[#A9A59E]">
              Coupons (try <span className="font-mono text-[#1A1918] dark:text-[#F3F2EE]">VASTRA10</span> or{' '}
              <span className="font-mono text-[#1A1918] dark:text-[#F3F2EE]">FESTIVE500</span>) can be applied at checkout.
            </p>
            <Link
              to="/checkout"
              className="block w-full text-center py-3.5 px-6 text-sm font-medium bg-[#A62639] hover:bg-[#881D2D] dark:bg-[#D94F62] dark:hover:bg-[#E56879] text-white transition-colors"
            >
              {t('cart.checkout')}
            </Link>
          </aside>
        </div>
      )}
    </main>
  );
}
