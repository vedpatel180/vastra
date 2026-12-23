import React from 'react';
import { getProductByIdSync } from '../data/api';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { EmptyState } from '../components/EmptyState';

export function WishlistPage() {
  const { wishlist } = useStore();
  const products = wishlist
    .map((id) => getProductByIdSync(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12 lg:py-16">
      <div className="border-b border-[#1A1918]/10 dark:border-[#F3F2EE]/10 pb-6 mb-10">
        <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#1A1918] dark:text-[#F3F2EE]">
          Saved Wishlist
        </h1>
        <p className="mt-2 text-sm text-[#5F5C56] dark:text-[#A9A59E] tabular-nums">
          {products.length} {products.length === 1 ? 'piece' : 'pieces'} saved
        </p>
      </div>

      {products.length === 0 ? (
        <EmptyState
          title="Your wishlist is empty"
          description="Save silhouettes, weaves, and accessories as you browse to revisit or compare them later."
          actionLabel="Explore Collection"
          actionTo="/category/all"
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} showDuplicateHint />
          ))}
        </div>
      )}
    </main>
  );
}
