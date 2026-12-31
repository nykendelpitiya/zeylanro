import { cn } from '@/lib/utils';

interface StackedMenuIconProps {
  variant?: 'brand' | 'light';
  className?: string;
}

/**
 * Shared Mobile & iPad Stacked Menu Icon (3 horizontal bars + "MENU" label).
 * Used identically on both the Admin Dashboard and the public website, with zero shadow.
 */
export function StackedMenuIcon({
  variant = 'brand',
  className,
}: StackedMenuIconProps) {
  const barColor =
    variant === 'light'
      ? 'bg-white'
      : 'bg-brand dark:bg-[#f5c542]';

  const textColor =
    variant === 'light'
      ? 'text-white'
      : 'text-brand dark:text-[#f5c542]';

  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex flex-col items-center justify-center gap-[3.5px] select-none',
        className
      )}
    >
      <span className="flex flex-col gap-[3.5px]">
        <span className={cn('block h-[2.25px] w-[22px] rounded-full', barColor)} />
        <span className={cn('block h-[2.25px] w-[22px] rounded-full', barColor)} />
        <span className={cn('block h-[2.25px] w-[22px] rounded-full', barColor)} />
      </span>
      <span
        className={cn(
          'text-[9px] font-bold uppercase leading-none tracking-[0.14em]',
          textColor
        )}
      >
        MENU
      </span>
    </span>
  );
}
