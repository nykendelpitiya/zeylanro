import { cn } from '@/lib/utils';

interface ActiveCrestIndicatorProps {
  active: boolean;
}

/**
 * Signature luxury active tab indicator: tapered gold horizon bar + sculpted gold diamond crest.
 */
export function ActiveCrestIndicator({ active }: ActiveCrestIndicatorProps) {
  return (
    <>
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-x-2 bottom-0 h-[2.5px] rounded-full bg-gradient-to-r from-transparent via-[#f5c542] to-transparent transition-all duration-300',
          active
            ? 'scale-x-100 opacity-100'
            : 'scale-x-0 opacity-0 group-hover/nav:scale-x-75 group-hover/nav:opacity-60'
        )}
      />
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute bottom-[3px] left-1/2 size-1.5 -translate-x-1/2 rotate-45 bg-[#f5c542] shadow-[0_0_8px_rgba(245,197,66,0.9)] transition-all duration-300',
          active ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
        )}
      />
    </>
  );
}
