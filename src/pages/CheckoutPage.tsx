import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Check, CreditCard, ShieldCheck, Smartphone, Truck } from 'lucide-react';
import { getProductByIdSync, validateCouponCode } from '../data/api';
import { EmptyState } from '../components/EmptyState';
import { useStore } from '../context/StoreContext';
import { useLocale } from '../context/LocaleContext';
import { useAuth } from '../context/AuthContext';
import { calculateCartTotals } from '../utils/pricing';
import { formatEstimatedDate } from '../utils/deadline';
import { detectDuplicateInWardrobe } from '../utils/wardrobe';
import { isValidCardNumber, isValidUpiId, validateAddress } from '../utils/validation';
import type { Address, Coupon, PaymentMethod } from '../types';

export function CheckoutPage() {
  const navigate = useNavigate();
  const { cart, wardrobe, cartSubtotalInr, placeOrder } = useStore();
  const { formatPrice, t } = useLocale();
  const { user } = useAuth();

  const [address, setAddress] = useState<Address>({
    fullName: user?.name ?? '',
    phone: user?.phone?.replace(/\D/g, '').slice(-10) ?? '',
    line1: '',
    city: '',
    state: '',
    pincode: '',
  });
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');

  // Card / UPI fields live only in transient component state — never persisted!
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const lineItems = cart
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

  if (lineItems.length === 0) {
    return (
      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-20">
        <EmptyState
          title="Nothing to check out yet"
          description="Add a garment to your shopping bag before proceeding to checkout."
          actionLabel="Explore Collection"
          actionTo="/category/all"
        />
      </main>
    );
  }

  const totals = calculateCartTotals(cartSubtotalInr, appliedCoupon);
  const maxDeliveryDays = Math.max(...lineItems.map((i) => i.product.deliveryDays), 2);
  const duplicateCount = lineItems.filter((i) => i.duplicate.isDuplicate).length;

  const handleApplyCoupon = async () => {
    setCouponError('');
    if (!couponInput.trim()) {
      setCouponError('Enter a coupon code.');
      return;
    }
    const found = await validateCouponCode(couponInput);
    if (!found) {
      setAppliedCoupon(null);
      setCouponError('Coupon not recognized. Try VASTRA10, FESTIVE500, or FIRSTLOOK.');
      return;
    }
    if (cartSubtotalInr < found.minOrderInr) {
      setAppliedCoupon(null);
      setCouponError(`Minimum order ${formatPrice(found.minOrderInr)} required for ${found.code}.`);
      return;
    }
    setAppliedCoupon(found);
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const addrErrors = validateAddress(address);
    const payErrors: Record<string, string> = {};

    if (paymentMethod === 'upi' && !isValidUpiId(upiId)) {
      payErrors.upiId = 'Enter a valid UPI ID (e.g. name@okhdfcbank).';
    }
    if (paymentMethod === 'card') {
      if (!isValidCardNumber(cardNumber)) {
        payErrors.cardNumber = 'Enter a valid card number (13–19 digits).';
      }
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry.trim())) {
        payErrors.cardExpiry = 'Use MM/YY format.';
      }
      if (!/^\d{3,4}$/.test(cardCvv.trim())) {
        payErrors.cardCvv = 'Enter 3 or 4 digit CVV.';
      }
    }

    const allErrors = { ...addrErrors, ...payErrors };
    setErrors(allErrors);
    if (Object.keys(allErrors).length > 0) return;

    setSubmitting(true);
    window.setTimeout(() => {
      const order = placeOrder({
        items: lineItems.map((i) => ({
          productId: i.product.id,
          name: i.product.name,
          brand: i.product.brand,
          size: i.size,
          quantity: i.quantity,
          priceInr: i.product.priceInr,
          colorHex: i.product.colorHex,
          garmentType: i.product.garmentType,
          editorialImage: i.product.editorialImage,
        })),
        subtotalInr: totals.subtotalInr,
        discountInr: totals.discountInr,
        shippingInr: totals.shippingInr,
        totalInr: totals.totalInr,
        couponCode: appliedCoupon?.code,
        address,
        paymentMethod,
        estimatedDelivery: formatEstimatedDate(maxDeliveryDays),
      });
      // Immediately clear sensitive card input from memory
      setCardNumber('');
      setCardCvv('');
      setCardExpiry('');
      setSubmitting(false);
      navigate(`/orders/${order.id}?confirmed=1`);
    }, 350);
  };

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12 lg:py-16">
      <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#1A1918] dark:text-[#F3F2EE] pb-6 border-b border-[#1A1918]/10 dark:border-[#F3F2EE]/10">
        {t('checkout.title')}
      </h1>

      <form onSubmit={handlePlaceOrder} noValidate className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-7 space-y-10">
          {duplicateCount > 0 && (
            <div role="alert" className="flex items-start gap-3 p-4 border border-[#A62639]/35 bg-[#A62639]/[0.06] dark:bg-[#D94F62]/[0.1] text-xs">
              <AlertTriangle className="w-4 h-4 shrink-0 text-[#A62639] dark:text-[#D94F62]" />
              <p className="text-[#1A1918] dark:text-[#F3F2EE]">
                <strong>{duplicateCount}</strong> {duplicateCount === 1 ? 'piece resembles' : 'pieces resemble'} something already in your wardrobe. You may continue if intentional.
              </p>
            </div>
          )}

          {/* 1. Delivery Address */}
          <section className="space-y-4">
            <h2 className="font-display text-2xl font-medium">1. Delivery Address</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="addr-name" className="block text-xs mb-1.5 text-[#5F5C56] dark:text-[#A9A59E]">
                  Full Name
                </label>
                <input
                  id="addr-name"
                  type="text"
                  value={address.fullName}
                  onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#1A1918]/20 dark:border-[#F3F2EE]/20 bg-transparent"
                  placeholder="Ananya Sharma"
                />
                {errors.fullName && <p className="mt-1 text-xs text-[#A62639] dark:text-[#D94F62]">{errors.fullName}</p>}
              </div>
              <div>
                <label htmlFor="addr-phone" className="block text-xs mb-1.5 text-[#5F5C56] dark:text-[#A9A59E]">
                  Mobile Number
                </label>
                <input
                  id="addr-phone"
                  type="tel"
                  value={address.phone}
                  onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#1A1918]/20 dark:border-[#F3F2EE]/20 bg-transparent"
                  placeholder="9876543210"
                />
                {errors.phone && <p className="mt-1 text-xs text-[#A62639] dark:text-[#D94F62]">{errors.phone}</p>}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="addr-line1" className="block text-xs mb-1.5 text-[#5F5C56] dark:text-[#A9A59E]">
                  Address Line
                </label>
                <input
                  id="addr-line1"
                  type="text"
                  value={address.line1}
                  onChange={(e) => setAddress({ ...address, line1: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#1A1918]/20 dark:border-[#F3F2EE]/20 bg-transparent"
                  placeholder="14 Indiranagar 100ft Road, Apt 4B"
                />
                {errors.line1 && <p className="mt-1 text-xs text-[#A62639] dark:text-[#D94F62]">{errors.line1}</p>}
              </div>
              <div>
                <label htmlFor="addr-city" className="block text-xs mb-1.5 text-[#5F5C56] dark:text-[#A9A59E]">
                  City
                </label>
                <input
                  id="addr-city"
                  type="text"
                  value={address.city}
                  onChange={(e) => setAddress({ ...address, city: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#1A1918]/20 dark:border-[#F3F2EE]/20 bg-transparent"
                  placeholder="Bengaluru"
                />
                {errors.city && <p className="mt-1 text-xs text-[#A62639] dark:text-[#D94F62]">{errors.city}</p>}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="addr-state" className="block text-xs mb-1.5 text-[#5F5C56] dark:text-[#A9A59E]">
                    State
                  </label>
                  <input
                    id="addr-state"
                    type="text"
                    value={address.state}
                    onChange={(e) => setAddress({ ...address, state: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#1A1918]/20 dark:border-[#F3F2EE]/20 bg-transparent"
                    placeholder="Karnataka"
                  />
                  {errors.state && <p className="mt-1 text-xs text-[#A62639] dark:text-[#D94F62]">{errors.state}</p>}
                </div>
                <div>
                  <label htmlFor="addr-pin" className="block text-xs mb-1.5 text-[#5F5C56] dark:text-[#A9A59E]">
                    Pincode
                  </label>
                  <input
                    id="addr-pin"
                    type="text"
                    maxLength={6}
                    value={address.pincode}
                    onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#1A1918]/20 dark:border-[#F3F2EE]/20 bg-transparent font-mono"
                    placeholder="560038"
                  />
                  {errors.pincode && <p className="mt-1 text-xs text-[#A62639] dark:text-[#D94F62]">{errors.pincode}</p>}
                </div>
              </div>
            </div>
          </section>

          {/* 2. Payment Method */}
          <section className="space-y-4 pt-6 border-t border-[#1A1918]/10 dark:border-[#F3F2EE]/10">
            <h2 className="font-display text-2xl font-medium">2. Payment (Simulated)</h2>
            <p className="text-xs text-[#5F5C56] dark:text-[#A9A59E] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              No real charge occurs. Card numbers and CVVs are never stored.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { id: 'upi', label: 'UPI', icon: Smartphone },
                { id: 'card', label: 'Card', icon: CreditCard },
                { id: 'cod', label: 'Cash on Delivery', icon: Truck },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = paymentMethod === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPaymentMethod(opt.id as PaymentMethod)}
                    aria-pressed={active}
                    className={`flex items-center justify-center gap-2 py-3 px-4 text-sm border transition-colors cursor-pointer ${
                      active
                        ? 'border-[#A62639] bg-[#A62639]/[0.06] text-[#A62639] dark:border-[#D94F62] dark:text-[#D94F62] font-medium'
                        : 'border-[#1A1918]/20 dark:border-[#F3F2EE]/20 text-[#5F5C56] dark:text-[#A9A59E]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {paymentMethod === 'upi' && (
              <div className="pt-2 max-w-sm">
                <label htmlFor="upi-id" className="block text-xs mb-1.5 text-[#5F5C56] dark:text-[#A9A59E]">
                  UPI ID
                </label>
                <input
                  id="upi-id"
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="ananya@okhdfcbank"
                  className="w-full px-3.5 py-2.5 text-sm border border-[#1A1918]/20 dark:border-[#F3F2EE]/20 bg-transparent"
                />
                {errors.upiId && <p className="mt-1 text-xs text-[#A62639] dark:text-[#D94F62]">{errors.upiId}</p>}
              </div>
            )}

            {paymentMethod === 'card' && (
              <div className="pt-2 grid grid-cols-2 gap-4 max-w-md">
                <div className="col-span-2">
                  <label htmlFor="card-num" className="block text-xs mb-1.5 text-[#5F5C56] dark:text-[#A9A59E]">
                    Card Number (demo only, never saved)
                  </label>
                  <input
                    id="card-num"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="4532 0000 0000 1234"
                    className="w-full px-3.5 py-2.5 text-sm font-mono border border-[#1A1918]/20 dark:border-[#F3F2EE]/20 bg-transparent"
                  />
                  {errors.cardNumber && <p className="mt-1 text-xs text-[#A62639] dark:text-[#D94F62]">{errors.cardNumber}</p>}
                </div>
                <div>
                  <label htmlFor="card-exp" className="block text-xs mb-1.5 text-[#5F5C56] dark:text-[#A9A59E]">
                    Expiry (MM/YY)
                  </label>
                  <input
                    id="card-exp"
                    type="text"
                    autoComplete="off"
                    maxLength={5}
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    placeholder="08/29"
                    className="w-full px-3.5 py-2.5 text-sm font-mono border border-[#1A1918]/20 dark:border-[#F3F2EE]/20 bg-transparent"
                  />
                  {errors.cardExpiry && <p className="mt-1 text-xs text-[#A62639] dark:text-[#D94F62]">{errors.cardExpiry}</p>}
                </div>
                <div>
                  <label htmlFor="card-cvv" className="block text-xs mb-1.5 text-[#5F5C56] dark:text-[#A9A59E]">
                    CVV
                  </label>
                  <input
                    id="card-cvv"
                    type="password"
                    autoComplete="off"
                    maxLength={4}
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value)}
                    placeholder="123"
                    className="w-full px-3.5 py-2.5 text-sm font-mono border border-[#1A1918]/20 dark:border-[#F3F2EE]/20 bg-transparent"
                  />
                  {errors.cardCvv && <p className="mt-1 text-xs text-[#A62639] dark:text-[#D94F62]">{errors.cardCvv}</p>}
                </div>
              </div>
            )}

            {paymentMethod === 'cod' && (
              <p className="text-xs text-[#5F5C56] dark:text-[#A9A59E] pt-1">
                Pay {formatPrice(totals.totalInr)} in cash or UPI upon delivery. Please keep your phone reachable at {address.phone || 'the number entered above'}.
              </p>
            )}
          </section>
        </div>

        {/* Summary & Coupon */}
        <aside className="lg:col-span-5 border border-[#1A1918]/12 dark:border-[#F3F2EE]/12 p-6 bg-[#FFFFFF] dark:bg-[#1A1A18] space-y-6">
          <h2 className="font-display text-2xl font-medium">Summary ({lineItems.length})</h2>
          <ul className="space-y-2.5 text-xs border-b border-[#1A1918]/10 dark:border-[#F3F2EE]/10 pb-4">
            {lineItems.map((i) => (
              <li key={`${i.product.id}-${i.size}`} className="flex justify-between gap-3">
                <span className="truncate text-[#5F5C56] dark:text-[#A9A59E]">
                  {i.product.name} ({i.size}) × {i.quantity}
                </span>
                <span className="tabular-nums shrink-0">{formatPrice(i.product.priceInr * i.quantity)}</span>
              </li>
            ))}
          </ul>

          {/* Coupon input */}
          <div>
            <label htmlFor="coupon-code" className="block text-xs mb-1.5 text-[#5F5C56] dark:text-[#A9A59E]">
              Promo Code
            </label>
            <div className="flex gap-2">
              <input
                id="coupon-code"
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="VASTRA10"
                className="flex-1 px-3 py-2 text-xs uppercase font-mono border border-[#1A1918]/20 dark:border-[#F3F2EE]/20 bg-transparent"
              />
              <button
                type="button"
                onClick={handleApplyCoupon}
                className="px-4 py-2 text-xs font-medium border border-[#1A1918] dark:border-[#F3F2EE] hover:bg-[#1A1918] hover:text-[#F7F6F3] dark:hover:bg-[#F3F2EE] dark:hover:text-[#121211] transition-colors cursor-pointer"
              >
                Apply
              </button>
            </div>
            {appliedCoupon && (
              <p className="mt-1.5 text-xs text-[#2E5D46] dark:text-[#7BC49F] flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                {appliedCoupon.code} applied ({appliedCoupon.description})
              </p>
            )}
            {couponError && <p className="mt-1.5 text-xs text-[#A62639] dark:text-[#D94F62]">{couponError}</p>}
          </div>

          <dl className="space-y-2.5 text-sm tabular-nums border-b border-[#1A1918]/10 dark:border-[#F3F2EE]/10 pb-4">
            <div className="flex justify-between">
              <dt className="text-[#5F5C56] dark:text-[#A9A59E]">{t('cart.subtotal')}</dt>
              <dd>{formatPrice(totals.subtotalInr)}</dd>
            </div>
            {totals.discountInr > 0 && (
              <div className="flex justify-between text-[#2E5D46] dark:text-[#7BC49F]">
                <dt>{t('cart.discount')}</dt>
                <dd>-{formatPrice(totals.discountInr)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-[#5F5C56] dark:text-[#A9A59E]">{t('cart.shipping')}</dt>
              <dd>{totals.shippingInr === 0 ? t('cart.free') : formatPrice(totals.shippingInr)}</dd>
            </div>
          </dl>

          <div className="flex justify-between items-baseline font-semibold text-lg tabular-nums">
            <span>{t('cart.total')}</span>
            <span>{formatPrice(totals.totalInr)}</span>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 px-6 text-sm font-medium bg-[#A62639] hover:bg-[#881D2D] dark:bg-[#D94F62] dark:hover:bg-[#E56879] text-white disabled:opacity-60 transition-colors cursor-pointer"
          >
            {submitting ? 'Confirming order...' : `${t('checkout.placeOrder')} · ${formatPrice(totals.totalInr)}`}
          </button>
        </aside>
      </form>
    </main>
  );
}
