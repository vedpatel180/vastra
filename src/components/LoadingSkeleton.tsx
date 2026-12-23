import React from 'react';

export function ProductGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10"
      aria-busy="true"
      aria-label="Loading products"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="animate-pulse">
          <div className="aspect-[3/4] w-full bg-[#E6E3DC] dark:bg-[#232320]" />
          <div className="mt-4 h-3 w-24 bg-[#E6E3DC] dark:bg-[#232320]" />
          <div className="mt-2 h-5 w-4/5 bg-[#E6E3DC] dark:bg-[#232320]" />
          <div className="mt-2 h-4 w-20 bg-[#E6E3DC] dark:bg-[#232320]" />
        </div>
      ))}
    </div>
  );
}
