import React, { useState } from 'react';
import { sanitizeMediaUrl } from '../utils/markdown';

interface TeamLogoProps {
  src?: string;
  alt: string;
  fallbackCode: string;
  size?: 'xs' | 'sm' | 'md';
}

export const TeamLogo: React.FC<TeamLogoProps> = ({
  src,
  alt,
  fallbackCode,
  size = 'sm',
}) => {
  const [failed, setFailed] = useState(false);
  const safeSrc = sanitizeMediaUrl(src);

  const dims =
    size === 'xs'
      ? 'h-4 w-4 text-[8px]'
      : size === 'md'
        ? 'h-6 w-6 text-[10px]'
        : 'h-5 w-5 text-[9px]';

  if (safeSrc && !failed) {
    return (
      <img
        src={safeSrc}
        alt={alt}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${dims} shrink-0 object-contain`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`${dims} inline-flex shrink-0 items-center justify-center rounded bg-neutral-200/80 dark:bg-neutral-800 font-mono font-bold text-neutral-600 dark:text-neutral-300`}
    >
      {fallbackCode.slice(0, 3).toUpperCase()}
    </span>
  );
};
