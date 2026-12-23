import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useLocale } from '../context/LocaleContext';
import { EmptyState } from '../components/EmptyState';

export function OrdersPage() {
  const { orders } = useStore();
  const { formatPrice } = useLocale();

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12 lg:py-16">
      <div className="border-b border-[#1A1918]/10 dark:border-[#F3F2EE]/10 pb-6 mb-10">
        <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#1A1918] dark:text-[#F3F2EE]">
          Orders & Tracking
        </h1>
      </div>

      {orders.length === 0 ? (
        <EmptyState
          title="No orders placed yet"
          description="Once you place an order, live confirmation details and dispatch tracking will appear here."
          actionLabel="Explore Collection"
          actionTo="/category/all"
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link
              key={order.id}
              to={`/orders/${order.id}`}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 border border-[#1A1918]/12 dark:border-[#F3F2EE]/12 hover:border-[#A62639] dark:hover:border-[#D94F62] bg-[#FFFFFF] dark:bg-[#1A1A18] transition-colors"
            >
              <div>
                <p className="text-xs font-mono text-[#5F5C56] dark:text-[#A9A59E]">
                  {order.id} · {order.status} · Est. delivery {order.estimatedDelivery}
                </p>
                <p className="mt-1.5 font-medium text-[#1A1918] dark:text-[#F3F2EE]">
                  {order.items.length} {order.items.length === 1 ? 'piece' : 'pieces'} —{' '}
                  {order.items.map((i) => i.name).join(', ')}
                </p>
              </div>
              <div className="flex items-center gap-4 shrink-0">
                <span className="font-semibold tabular-nums">{formatPrice(order.totalInr)}</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
