import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search as SearchIcon, X } from 'lucide-react';
import { searchProducts } from '../data/api';
import { ProductCard } from '../components/ProductCard';
import { ProductGridSkeleton } from '../components/LoadingSkeleton';
import { EmptyState } from '../components/EmptyState';
import type { Product } from '../types';

const SUGGESTED_QUERIES = ['Silk', 'Bandhgala', 'Linen', 'Saree', 'Crimson', 'Loafer', 'Jaipur'];

export function SearchPage() {
  const [params, setParams] = useSearchParams();
  const initialQ = params.get('q') ?? '';
  const [query, setQuery] = useState(initialQ);
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const id = window.setTimeout(() => {
      searchProducts(query, 100).then((res) => {
        if (!active) return;
        setResults(res);
        setLoading(false);
      });
    }, 120);
    return () => {
      active = false;
      window.clearTimeout(id);
    };
  }, [query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setParams(query.trim() ? { q: query.trim() } : {});
  };

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12 lg:py-16">
      <div className="max-w-2xl">
        <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#1A1918] dark:text-[#F3F2EE]">
          Search the Archive
        </h1>
        <form onSubmit={handleSubmit} className="mt-6 flex items-center border-b border-[#1A1918] dark:border-[#F3F2EE] pb-2">
          <SearchIcon className="w-5 h-5 text-[#5F5C56] dark:text-[#A9A59E] shrink-0" />
          <label htmlFor="archive-search" className="sr-only">
            Search garments, fabrics, colours, or origins
          </label>
          <input
            id="archive-search"
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setParams(e.target.value.trim() ? { q: e.target.value.trim() } : {}, { replace: true });
            }}
            placeholder="Search silk, bandhgala, Banarasi, indigo..."
            className="w-full px-3 py-1 bg-transparent text-lg text-[#1A1918] dark:text-[#F3F2EE] placeholder:text-[#5F5C56]/70 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setParams({});
              }}
              aria-label="Clear search"
              className="p-1 text-[#5F5C56] hover:text-[#1A1918] dark:hover:text-[#F3F2EE] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </form>

        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-[#5F5C56] dark:text-[#A9A59E]">
          <span>Popular:</span>
          {SUGGESTED_QUERIES.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => {
                setQuery(q);
                setParams({ q });
              }}
              className="border-b border-transparent hover:border-[#A62639] hover:text-[#A62639] dark:hover:border-[#D94F62] dark:hover:text-[#D94F62] cursor-pointer"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-12">
        <p className="mb-6 text-xs text-[#5F5C56] dark:text-[#A9A59E] tabular-nums">
          {loading ? 'Searching...' : `${results.length} matching pieces`}
        </p>
        {loading ? (
          <ProductGridSkeleton count={6} />
        ) : results.length === 0 ? (
          <EmptyState
            title={`No results for "${query}"`}
            description="Try searching by fabric (silk, linen, khadi), garment (saree, kurta, blazer), or Indian origin (Jaipur, Varanasi)."
            actionLabel="Show all pieces"
            onAction={() => {
              setQuery('');
              setParams({});
            }}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12">
            {results.map((p) => (
              <ProductCard key={p.id} product={p} showDuplicateHint />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
