import React from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Circle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useLocale } from '../context/LocaleContext';
import { EmptyState } from '../components/EmptyState';

export function OrderTrackingPage() {
  const { id = '' } = useParams<{ id: string }>();
  const [params] = useSearchParams();
  const justConfirmed = params.get('confirmed') === '1';
  const { orders } = useStore();
  const { formatPrice } = useLocale();

  const order = orders.find((o) => o.id === id);

  if (!order) {
    return (
      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-24">
        <EmptyState
          title="Order not found"
          description="We could not locate that order reference in your browser history."
          actionLabel="View Orders"
          actionTo="/orders"
        />
      </main>
    );
  }

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-10">
      <div className="border-b border-[#1A1918]/10 dark:border-[#F3F2EE]/10 pb-8">
        {justConfirmed && (
          <p className="inline-flex items-center gap-2 text-xs font-medium text-[#2E5D46] dark:text-[#7BC49F] mb-3">
            <CheckCircle2 className="w-4 h-4" />
            Order Confirmed — Preparing Dispatch
          </p>
        )}
        <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#1A1918] dark:text-[#F3F2EE]">
          Order {order.id}
        </h1>
        <p className="mt-2 text-sm text-[#5F5C56] dark:text-[#A9A59E]">
          Estimated delivery: <strong className="text-[#1A1918] dark:text-[#F3F2EE]">{order.estimatedDelivery}</strong> · Payment: {order.paymentMethod.toUpperCase()}
        </p>
      </div>

      {/* Tracking Timeline */}
      <section aria-label="Shipment timeline" className="space-y-4">
        <h2 className="font-display text-2xl font-medium">Shipment Progress</h2>
        <ol className="space-y-4 border-t border-[#1A1918]/10 dark:border-[#F3F2EE]/10 pt-6">
          {order.timeline.map((entry, idx) => {
            const active = idx === 0;
            return (
              <li key={entry.step} className="flex items-start gap-4">
                {active ? (
                  <CheckCircle2 className="w-5 h-5 shrink-0 text-[#A62639] dark:text-[#D94F62] mt-0.5" />
                ) : (
                  <Circle className="w-5 h-5 shrink-0 text-[#1A1918]/25 dark:text-[#F3F2EE]/25 mt-0.5" />
                )}
                <div className="flex-1 pb-4 border-b border-[#1A1918]/8 dark:border-[#F3F2EE]/8">
                  <div className="flex flex-wrap justify-between gap-2">
                    <span className={`text-sm font-medium ${active ? 'text-[#1A1918] dark:text-[#F3F2EE]' : 'text-[#5F5C56] dark:text-[#A9A59E]'}`}>
                      {entry.step}
                    </span>
                    <span className="text-xs font-mono text-[#5F5C56] dark:text-[#A9A59E]">
                      {entry.timestamp}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#5F5C56] dark:text-[#A9A59E]">{entry.note}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Receipt */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8 border border-[#1A1918]/12 dark:border-[#F3F2EE]/12 p-6 bg-[#FFFFFF] dark:bg-[#1A1A18]">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#5F5C56] dark:text-[#A9A59E]">
            Delivery To
          </h3>
          <p className="mt-2 text-sm font-medium">{order.address.fullName}</p>
          <p className="text-xs text-[#5F5C56] dark:text-[#A9A59E] leading-relaxed mt-1">
            {order.address.line1}, {order.address.city}, {order.address.state} — {order.address.pincode}
            <br />
            +91 {order.address.phone}
          </p>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#5F5C56] dark:text-[#A9A59E]">
            Receipt
          </h3>
          <dl className="mt-2 space-y-1.5 text-sm tabular-nums">
            <div className="flex justify-between">
              <dt className="text-[#5F5C56] dark:text-[#A9A59E]">Subtotal</dt>
              <dd>{formatPrice(order.subtotalInr)}</dd>
            </div>
            {order.discountInr > 0 && (
              <div className="flex justify-between text-[#2E5D46] dark:text-[#7BC49F]">
                <dt>Coupon ({order.couponCode})</dt>
                <dd>-{formatPrice(order.discountInr)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-[#5F5C56] dark:text-[#A9A59E]">Shipping</dt>
              <dd>{order.shippingInr === 0 ? 'Complimentary' : formatPrice(order.shippingInr)}</dd>
            </div>
            <div className="flex justify-between pt-2 border-t border-[#1A1918]/10 dark:border-[#F3F2EE]/10 font-semibold">
              <dt>Total Paid</dt>
              <dd>{formatPrice(order.totalInr)}</dd>
            </div>
          </dl>
        </div>
      </section>

      <div className="flex flex-wrap gap-4">
        <Link
          to="/returns"
          className="px-5 py-2.5 text-sm border border-[#1A1918]/25 dark:border-[#F3F2EE]/25 hover:border-[#1A1918]"
        >
          Request Return / Exchange
        </Link>
        <Link
          to="/category/all"
          className="px-5 py-2.5 text-sm font-medium bg-[#1A1918] text-[#F7F6F3] dark:bg-[#F3F2EE] dark:text-[#121211]"
        >
          Continue Shopping
        </Link>
      </div>
    </main>
  );
}
