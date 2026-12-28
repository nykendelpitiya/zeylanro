import type { ComponentType } from 'react';
import { cn } from '@/lib/utils';

export interface HeroFeatureBarItem {
  readonly icon: ComponentType<{ className?: string }>;
  readonly label: string;
  readonly value: string;
  readonly detail?: string;
}

interface HeroFeatureBarProps {
  items: readonly HeroFeatureBarItem[];
  className?: string;
}

/**
 * Signature site-wide elevated floating feature/facts bar positioned across
 * the lower edge of hero banners. Matches the luxury maroon-gold hairline
 * and hover-fill icon square design used across Destination & Package details.
 */
export function HeroFeatureBar({ items, className }: HeroFeatureBarProps) {
  const isThreeCol = items.length === 3;

  return (
    <div className={cn('mx-auto max-w-7xl px-4 sm:px-6 lg:px-8', className)}>
      <div className="relative z-20 -mt-9 overflow-hidden border border-border/90 bg-card shadow-[0_22px_48px_-22px_rgba(24,10,12,0.28)] dark:shadow-[0_24px_52px_-20px_rgba(0,0,0,0.75)]">
        {/* Top Maroon-Gold Signature Accent */}
        <div
          aria-hidden="true"
          className="h-[3px] w-full bg-gradient-to-r from-brand via-[#f5c542] to-brand"
        />

        <div
          className={cn(
            'grid divide-y divide-border/70',
            isThreeCol
              ? 'grid-cols-1 md:grid-cols-3 md:divide-x md:divide-y-0'
              : 'grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-y-0'
          )}
        >
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.value}
                className="group flex items-start gap-3.5 px-5 py-4 transition-colors duration-200 hover:bg-brand/[0.025] sm:px-6 sm:py-5"
              >
                <div className="flex size-10 shrink-0 items-center justify-center border border-brand/20 bg-brand/[0.05] text-brand transition-colors duration-200 group-hover:border-brand/45 group-hover:bg-brand group-hover:text-white dark:border-[#f5c542]/25 dark:bg-brand/15 dark:text-[#f5c542]">
                  <Icon className="size-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    {item.label}
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-foreground sm:text-[15px]">
                    {item.value}
                  </p>
                  {item.detail && (
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {item.detail}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
