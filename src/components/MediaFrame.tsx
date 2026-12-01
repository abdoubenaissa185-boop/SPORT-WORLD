import React, { useState } from 'react';
import { Trophy } from 'lucide-react';
import { sanitizeMediaUrl } from '../utils/markdown';

interface MediaFrameProps {
  src: string;
  alt: string;
  categoryLabel?: string;
  aspectClass?: string;
  className?: string;
  priority?: boolean;
}

export const MediaFrame: React.FC<MediaFrameProps> = ({
  src,
  alt,
  categoryLabel = 'SPORT WORLD',
  aspectClass = 'aspect-[4/3]',
  className = '',
  priority = false,
}) => {
  const [failed, setFailed] = useState(false);
  const safeSrc = sanitizeMediaUrl(src);

  return (
    <div
      className={`relative overflow-hidden rounded-lg bg-neutral-200 dark:bg-neutral-900 ${aspectClass} ${className}`}
    >
      {safeSrc && !failed ? (
        <img
          src={safeSrc}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.035]"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-neutral-800 via-neutral-900 to-neutral-950 p-6 text-center text-neutral-200">
          <Trophy className="mb-3 h-7 w-7 text-red-500" aria-hidden="true" />
          <span className="text-xs font-medium tracking-widest uppercase text-neutral-400">
            {categoryLabel}
          </span>
          <p className="mt-1.5 line-clamp-2 max-w-xs font-serif text-sm text-neutral-200">
            {alt}
          </p>
        </div>
      )}
    </div>
  );
};
