import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export type StatCardTone = 'brand' | 'emerald' | 'gold' | 'rose' | 'neutral';

const TONE_ICON_STYLES: Record<StatCardTone, string> = {
  brand: 'text-brand dark:text-[#f29ea7]',
  emerald: 'text-emerald-700 dark:text-emerald-400',
  gold: 'text-[#b58424] dark:text-[#f5c542]',
  rose: 'text-rose-600 dark:text-rose-400',
  neutral: 'text-muted-foreground',
};

const TONE_DETAIL_STYLES: Record<StatCardTone, string> = {
  brand: 'text-brand/85 dark:text-[#f29ea7]',
  emerald: 'text-emerald-700 dark:text-emerald-400',
  gold: 'text-[#9e731e] dark:text-[#f5c542]',
  rose: 'text-rose-600 dark:text-rose-400',
  neutral: 'text-muted-foreground',
};

interface DashboardStatCardProps {
  label: string;
  value: string | number;
  detail: string;
  icon: LucideIcon;
  tone?: StatCardTone;
  className?: string;
}

/**
 * Architectural KPI Stat Card matching ZEYLANRO's signature offset aesthetic.
 * Top row: crisp label + Lucide icon on top-right.
 * Middle: prominent metric figure.
 * Bottom: concise accent sub-metric.
 */
export function DashboardStatCard({
  label,
  value,
  detail,
  icon: Icon,
  tone = 'brand',
  className,
}: DashboardStatCardProps) {
  return (
    <div
      className={cn(
        'dashboard-kpi-card flex min-w-[238px] shrink-0 snap-start flex-col justify-between p-4 sm:min-w-[260px] sm:p-5 xl:min-w-0',
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          {label}
        </p>
        <span
          className={cn(
            'inline-flex shrink-0 items-center justify-center rounded-sm bg-muted/60 p-1.5',
            TONE_ICON_STYLES[tone]
          )}
        >
          <Icon className="size-4" strokeWidth={2} />
        </span>
      </div>

      <p className="mt-3 font-serif text-2xl font-bold tracking-tight text-foreground sm:text-[26px]">
        {value}
      </p>

      <p className={cn('mt-2 truncate text-[11px] font-medium', TONE_DETAIL_STYLES[tone])}>
        {detail}
      </p>
    </div>
  );
}

interface SwipeableStatStripProps {
  children: ReactNode;
  columns?: 2 | 3 | 4;
  className?: string;
}

/**
 * Horizontally swipeable KPI card strip on mobile & iPad (< lg),
 * seamlessly transitioning to a balanced multi-column grid on desktop (lg+).
 */
export function SwipeableStatStrip({
  children,
  columns = 4,
  className,
}: SwipeableStatStripProps) {
  const desktopCols =
    columns === 2
      ? 'xl:grid-cols-2'
      : columns === 3
        ? 'xl:grid-cols-3'
        : 'xl:grid-cols-4';

  return (
    <div className={cn('relative -mx-4 px-4 sm:-mx-6 sm:px-6 xl:mx-0 xl:px-0', className)}>
      <div
        className={cn(
          'no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 pt-1 pr-2 xl:grid xl:gap-5 xl:overflow-visible xl:pb-2 xl:pr-0',
          desktopCols
        )}
      >
        {children}
      </div>
    </div>
  );
}

export interface SwipeableTabItem<T extends string> {
  readonly id: T;
  readonly label: string;
  readonly count?: number;
  readonly icon?: LucideIcon;
}

interface SwipeableTabStripProps<T extends string> {
  tabs: readonly SwipeableTabItem<T>[];
  activeId: T;
  onChange: (id: T) => void;
  className?: string;
}

/**
 * Horizontally swipeable category/status tab strip for mobile & iPad.
 * Uses ZEYLANRO's architectural button treatment so active/inactive tabs remain crisp and tactile.
 */
export function SwipeableTabStrip<T extends string>({
  tabs,
  activeId,
  onChange,
  className,
}: SwipeableTabStripProps<T>) {
  return (
    <div
      className={cn(
        'no-scrollbar -mx-4 flex flex-nowrap items-center gap-2.5 overflow-x-auto px-4 pb-2 pt-2 sm:-mx-6 sm:px-6 xl:mx-0 xl:flex-wrap xl:overflow-visible xl:px-0',
        className
      )}
      role="tablist"
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeId;
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={cn(
              'shrink-0 whitespace-nowrap',
              isActive ? 'btn-dash-primary' : 'btn-dash-secondary'
            )}
          >
            {Icon ? <Icon className="size-3.5 shrink-0" /> : null}
            <span>{tab.label}</span>
            {typeof tab.count === 'number' ? (
              <span
                className={cn(
                  'ml-0.5 inline-flex min-w-[1.25rem] items-center justify-center px-1.5 py-0.5 text-[10px] font-bold',
                  isActive
                    ? 'bg-white/20 text-white'
                    : 'bg-muted text-muted-foreground'
                )}
              >
                {tab.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
