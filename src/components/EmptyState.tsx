import React from 'react';
import { Link } from 'react-router-dom';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  actionTo?: string;
  onAction?: () => void;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="border border-dashed border-[#1A1918]/18 dark:border-[#F3F2EE]/18 px-6 py-16 text-center max-w-xl mx-auto">
      <h2 className="font-display text-3xl text-[#1A1918] dark:text-[#F3F2EE] text-balance">
        {title}
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-[#5F5C56] dark:text-[#A9A59E]">
        {description}
      </p>
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="inline-block mt-6 px-6 py-2.5 text-sm font-medium bg-[#1A1918] text-[#F7F6F3] dark:bg-[#F3F2EE] dark:text-[#121211] hover:opacity-90 transition-opacity"
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && !actionTo && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="inline-block mt-6 px-6 py-2.5 text-sm font-medium bg-[#1A1918] text-[#F7F6F3] dark:bg-[#F3F2EE] dark:text-[#121211] hover:opacity-90 transition-opacity cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
