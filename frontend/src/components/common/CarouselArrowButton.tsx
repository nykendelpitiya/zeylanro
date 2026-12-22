import { ChevronLeft, ChevronRight } from '@/components/icons';
import { cn } from '@/lib/utils';

interface CarouselArrowButtonProps {
  direction: 'prev' | 'next';
  onClick: () => void;
  ariaLabel: string;
  disabled?: boolean;
  className?: string;
}

/**
 * Unified ZEYLANRO carousel navigation arrow button.
 * Matches the Hero section's crisp white/obsidian square arrow styling site-wide.
 */
export function CarouselArrowButton({
  direction,
  onClick,
  ariaLabel,
  disabled = false,
  className,
}: CarouselArrowButtonProps) {
  const Icon = direction === 'prev' ? ChevronLeft : ChevronRight;

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={cn(
        'flex size-9 cursor-pointer items-center justify-center rounded-xs bg-white/90 text-[#1a1415] shadow-md transition-all duration-300 hover:scale-105 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:pointer-events-none disabled:opacity-40 sm:size-10',
        className
      )}
    >
      <Icon className="size-5" />
    </button>
  );
}
