import React from 'react';
import { useSportWorld } from '../context/SportWorldContext';

export type AdSlotVariant = 'header-banner' | 'in-article' | 'sidebar';

interface AdSlotProps {
  variant: AdSlotVariant;
  className?: string;
}

const SLOT_CONFIG: Record<
  AdSlotVariant,
  { label: string; dimensions: string; minHeightClass: string; slotCode: string }
> = {
  'header-banner': {
    label: 'Leaderboard Display Unit',
    dimensions: '728 × 90 Responsive',
    minHeightClass: 'min-h-[82px]',
    slotCode: 'SW-LEADERBOARD-01',
  },
  'in-article': {
    label: 'In-Article Fluid Unit',
    dimensions: 'Responsive In-Article',
    minHeightClass: 'min-h-[110px]',
    slotCode: 'SW-INARTICLE-02',
  },
  sidebar: {
    label: 'Sidebar Medium Rectangle',
    dimensions: '300 × 250 Display',
    minHeightClass: 'min-h-[240px]',
    slotCode: 'SW-SIDEBAR-03',
  },
};

export const AdSlot: React.FC<AdSlotProps> = ({ variant, className = '' }) => {
  const { settings } = useSportWorld();

  const isEnabled =
    (variant === 'header-banner' && settings.adSlots.headerBanner) ||
    (variant === 'in-article' && settings.adSlots.inArticle) ||
    (variant === 'sidebar' && settings.adSlots.sidebar);

  if (!isEnabled) return null;

  const cfg = SLOT_CONFIG[variant];
  const publisherId = settings.adsensePublisherId.trim();

  return (
    <aside
      aria-label="Advertisement"
      className={`rounded-xl border border-neutral-200/90 dark:border-neutral-800/90 bg-neutral-100/60 dark:bg-[#0F1522] px-4 py-3 ${className}`}
    >
      <div className="mb-2 flex items-center justify-between text-[10px] font-medium tracking-widest uppercase text-neutral-400 dark:text-neutral-500">
        <span>Advertisement</span>
        <span className="font-mono tabular-nums">{cfg.dimensions}</span>
      </div>
      <div
        className={`flex flex-col items-center justify-center rounded-lg border border-neutral-200/80 dark:border-neutral-800 bg-white/80 dark:bg-[#0B0F17]/80 px-4 py-4 text-center ${cfg.minHeightClass}`}
      >
        <p className="text-xs font-medium text-neutral-600 dark:text-neutral-300">
          {cfg.label}
        </p>
        <p className="mt-1 font-mono text-[11px] text-neutral-400 dark:text-neutral-500">
          {publisherId
            ? `Google AdSense · ${publisherId} · ${cfg.slotCode}`
            : `Google AdSense Ready · Slot ${cfg.slotCode}`}
        </p>
      </div>
    </aside>
  );
};
