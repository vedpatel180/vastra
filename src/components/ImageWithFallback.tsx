import React, { useState } from 'react';
import { Shirt } from 'lucide-react';

interface Props extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackTitle?: string;
}

export function ImageWithFallback({
  src,
  alt,
  className = '',
  fallbackTitle,
  ...rest
}: Props) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt || fallbackTitle || 'Editorial fashion visual'}
        className={`flex flex-col items-center justify-center bg-[#EFECE6] dark:bg-[#232320] text-[#5F5C56] dark:text-[#A9A59E] ${className}`}
      >
        <Shirt className="w-8 h-8 opacity-50 stroke-[1.25]" />
        {fallbackTitle && (
          <span className="mt-2 px-4 text-center font-display text-lg text-[#1A1918] dark:text-[#F3F2EE]">
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      {...rest}
    />
  );
}
