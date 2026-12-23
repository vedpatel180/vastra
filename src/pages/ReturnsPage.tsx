import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { EmptyState } from '../components/EmptyState';

const REASONS = [
  'Need a different size',
  'Colour appeared slightly different in person',
  'Fabric feel / drape not as expected',
  'Arrived after occasion date',
  'Other',
];

export function ReturnsPage() {
  const { orders, returns, submitReturnRequest } = useStore();
  const [selectedOrderId, setSelectedOrderId] = useState(orders[0]?.id ?? '');
  const [selectedProductId, setSelectedProductId] = useState(orders[0]?.items[0]?.productId ?? '');
  const [type, setType] = useState<'exchange' | 'return'>('exchange');
  const [newSize, setNewSize] = useState('M');
  const [reason, setReason] = useState(REASONS[0]);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const selectedOrder = orders.find((o) => o.id === selectedOrderId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    const item = selectedOrder.items.find((i) => i.productId === selectedProductId) ?? selectedOrder.items[0];
    if (!item) return;

    const created = submitReturnRequest({
      orderId: selectedOrder.id,
      productId: item.productId,
      productName: item.name,
      type,
      reason,
      newSize: type === 'exchange' ? newSize : undefined,
    });
    setSubmittedId(created.id);
  };

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-12">
      <div className="border-b border-[#1A1918]/10 dark:border-[#F3F2EE]/10 pb-6">
        <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#1A1918] dark:text-[#F3F2EE]">
          Returns & Exchanges
        </h1>
        <p className="mt-2 text-sm text-[#5F5C56] dark:text-[#A9A59E]">
          Complimentary doorstep pickup within 2 days for size exchanges and 14 days for unused returns.
        </p>
      </div>

      {orders.length === 0 ? (
        <EmptyState
          title="No eligible orders yet"
          description="Place an order first to request a return or size exchange."
          actionLabel="Explore Collection"
          actionTo="/category/all"
        />
      ) : (
        <form
          onSubmit={handleSubmit}
          className="border border-[#1A1918]/12 dark:border-[#F3F2EE]/12 p-6 sm:p-8 bg-[#FFFFFF] dark:bg-[#1A1A18] space-y-5"
        >
          <h2 className="font-display text-2xl font-medium">Start a Request</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ret-order" className="block text-xs mb-1.5 text-[#5F5C56] dark:text-[#A9A59E]">
                Order Reference
              </label>
              <select
                id="ret-order"
                value={selectedOrderId}
                onChange={(e) => {
                  const next = e.target.value;
                  setSelectedOrderId(next);
                  const ord = orders.find((o) => o.id === next);
                  setSelectedProductId(ord?.items[0]?.productId ?? '');
                }}
                className="w-full px-3 py-2.5 text-sm border border-[#1A1918]/20 dark:border-[#F3F2EE]/20 bg-[#F7F6F3] dark:bg-[#121211]"
              >
                {orders.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.id} ({o.items.length} items)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ret-item" className="block text-xs mb-1.5 text-[#5F5C56] dark:text-[#A9A59E]">
                Garment
              </label>
              <select
                id="ret-item"
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-[#1A1918]/20 dark:border-[#F3F2EE]/20 bg-[#F7F6F3] dark:bg-[#121211]"
              >
                {selectedOrder?.items.map((item) => (
                  <option key={`${item.productId}-${item.size}`} value={item.productId}>
                    {item.name} (Size {item.size})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex gap-3">
            {(['exchange', 'return'] as const).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setType(opt)}
                aria-pressed={type === opt}
                className={`px-4 py-2 text-xs font-medium capitalize border cursor-pointer ${
                  type === opt
                    ? 'bg-[#1A1918] text-[#F7F6F3] border-[#1A1918] dark:bg-[#F3F2EE] dark:text-[#121211]'
                    : 'border-[#1A1918]/20 dark:border-[#F3F2EE]/20 text-[#5F5C56] dark:text-[#A9A59E]'
                }`}
              >
                {opt === 'exchange' ? 'Size Exchange' : 'Return for Refund'}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {type === 'exchange' && (
              <div>
                <label htmlFor="ret-size" className="block text-xs mb-1.5 text-[#5F5C56] dark:text-[#A9A59E]">
                  Requested New Size
                </label>
                <select
                  id="ret-size"
                  value={newSize}
                  onChange={(e) => setNewSize(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm border border-[#1A1918]/20 dark:border-[#F3F2EE]/20 bg-[#F7F6F3] dark:bg-[#121211]"
                >
                  {['XS', 'S', 'M', 'L', 'XL', 'XXL', '38', '40', '42', '44', 'UK 7', 'UK 8', 'UK 9'].map((sz) => (
                    <option key={sz} value={sz}>{sz}</option>
                  ))}
                </select>
              </div>
            )}
            <div className={type === 'exchange' ? '' : 'sm:col-span-2'}>
              <label htmlFor="ret-reason" className="block text-xs mb-1.5 text-[#5F5C56] dark:text-[#A9A59E]">
                Reason
              </label>
              <select
                id="ret-reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-[#1A1918]/20 dark:border-[#F3F2EE]/20 bg-[#F7F6F3] dark:bg-[#121211]"
              >
                {REASONS.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
          </div>

          {submittedId && (
            <p className="flex items-center gap-2 text-xs text-[#2E5D46] dark:text-[#7BC49F]">
              <CheckCircle2 className="w-4 h-4" />
              Request {submittedId} confirmed — courier pickup scheduled within 24 hours.
            </p>
          )}

          <button
            type="submit"
            className="px-6 py-3 text-sm font-medium bg-[#A62639] hover:bg-[#881D2D] dark:bg-[#D94F62] dark:hover:bg-[#E56879] text-white cursor-pointer"
          >
            Submit Request
          </button>
        </form>
      )}

      {/* Existing Requests */}
      {returns.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-medium">Active Requests</h2>
          <ul className="divide-y divide-[#1A1918]/10 dark:divide-[#F3F2EE]/10 border border-[#1A1918]/12 dark:border-[#F3F2EE]/12">
            {returns.map((r) => (
              <li key={r.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
                <div>
                  <p className="font-medium">{r.productName}</p>
                  <p className="text-xs text-[#5F5C56] dark:text-[#A9A59E]">
                    {r.id} · Order {r.orderId} · {r.type === 'exchange' ? `Exchange to ${r.newSize}` : 'Refund'} · {r.reason}
                  </p>
                </div>
                <span className="text-xs font-mono text-[#A62639] dark:text-[#D94F62] shrink-0">
                  {r.status}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
