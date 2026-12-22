'use client';

import { Check, ChevronDown } from '@/components/icons';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { CURRENCY_MAP, CURRENCY_OPTIONS } from './preferences-config';
import { usePreferences } from './PreferencesProvider';

interface CurrencySelectorProps {
  variant?: 'topbar' | 'drawer';
  className?: string;
}

/**
 * Modern pill-style Currency Selector inspired by the user's reference:
 * circular currency badge + "Currency: USD v" with Shadcn DropdownMenu.
 */
export function CurrencySelector({
  variant = 'topbar',
  className,
}: CurrencySelectorProps) {
  const { currency, mounted, setCurrency } = usePreferences();
  const active = CURRENCY_MAP[mounted ? currency : 'USD'];
  const isTopbar = variant === 'topbar';

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Select currency, current currency is ${active.code}`}
        className={cn(
          'group inline-flex cursor-pointer items-center gap-1.5 rounded-full border transition-all duration-200 outline-none focus-visible:ring-2',
          isTopbar
            ? 'h-7 border-white/25 bg-white/10 pr-2.5 pl-1 text-xs font-medium text-white backdrop-blur-xs hover:border-white/45 hover:bg-white/18 focus-visible:ring-white/60'
            : 'h-9 w-full justify-between border-border bg-background px-2.5 text-xs font-medium text-foreground hover:bg-muted focus-visible:ring-brand',
          className
        )}
      >
        <span className="inline-flex items-center gap-1.5">
          <span
            className={cn(
              'inline-flex size-5 items-center justify-center rounded-full text-[10px] font-bold leading-none',
              isTopbar
                ? 'bg-white/95 text-brand shadow-2xs'
                : 'bg-secondary text-brand dark:text-[#f29ea7]'
            )}
          >
            {active.symbol}
          </span>
          <span className="whitespace-nowrap">
            <span className={cn('hidden sm:inline', isTopbar ? 'text-white/80' : 'text-muted-foreground')}>
              Currency:{' '}
            </span>
            <span className="font-semibold tracking-wide">{active.code}</span>
          </span>
        </span>
        <ChevronDown className="size-3.5 opacity-80 transition-transform duration-200 group-data-open:rotate-180" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" sideOffset={6} className="w-56 p-1.5">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Select Currency
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          {CURRENCY_OPTIONS.map((option) => {
            const isSelected = option.code === active.code;
            return (
              <DropdownMenuItem
                key={option.code}
                onClick={() => setCurrency(option.code)}
                className={cn(
                  'flex cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-2 text-xs',
                  isSelected && 'bg-secondary/80 font-semibold text-brand dark:text-[#f29ea7]'
                )}
              >
                <span className="flex items-center gap-2.5">
                  <span className="inline-flex size-6 items-center justify-center rounded-full bg-muted text-[11px] font-bold text-foreground">
                    {option.symbol}
                  </span>
                  <span className="flex flex-col leading-tight">
                    <span className="font-semibold">{option.code}</span>
                    <span className="text-[11px] text-muted-foreground">{option.name}</span>
                  </span>
                </span>
                {isSelected && <Check className="size-3.5 shrink-0 text-brand dark:text-[#f5c542]" />}
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
