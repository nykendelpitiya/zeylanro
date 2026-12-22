'use client';

import { Check, ChevronDown, Globe } from '@/components/icons';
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
import { LANGUAGE_MAP, LANGUAGE_OPTIONS } from './preferences-config';
import { usePreferences } from './PreferencesProvider';

interface LanguageSelectorProps {
  variant?: 'topbar' | 'drawer';
  className?: string;
}

/**
 * Modern pill-style Language Selector for international & local Sri Lanka travelers.
 */
export function LanguageSelector({
  variant = 'topbar',
  className,
}: LanguageSelectorProps) {
  const { language, mounted, setLanguage } = usePreferences();
  const active = LANGUAGE_MAP[mounted ? language : 'en'];
  const isTopbar = variant === 'topbar';

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Select language, current language is ${active.englishName}`}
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
              'inline-flex size-5 items-center justify-center rounded-full',
              isTopbar
                ? 'bg-white/95 text-brand shadow-2xs'
                : 'bg-secondary text-brand dark:text-[#f29ea7]'
            )}
          >
            <Globe className="size-3" />
          </span>
          <span className="whitespace-nowrap">
            {isTopbar ? (
              <span className="font-semibold tracking-wide">{active.shortLabel}</span>
            ) : (
              <span className="font-semibold">{active.nativeName}</span>
            )}
          </span>
        </span>
        <ChevronDown className="size-3.5 opacity-80 transition-transform duration-200 group-data-open:rotate-180" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" sideOffset={6} className="w-52 p-1.5">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Select Language
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          {LANGUAGE_OPTIONS.map((option) => {
            const isSelected = option.code === active.code;
            return (
              <DropdownMenuItem
                key={option.code}
                onClick={() => setLanguage(option.code)}
                className={cn(
                  'flex cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-2 text-xs',
                  isSelected && 'bg-secondary/80 font-semibold text-brand dark:text-[#f29ea7]'
                )}
              >
                <span className="flex items-center gap-2.5">
                  <span className="inline-flex w-7 items-center justify-center rounded bg-muted px-1 py-0.5 text-[10px] font-bold tracking-wider text-foreground">
                    {option.shortLabel}
                  </span>
                  <span className="flex flex-col leading-tight">
                    <span className="font-semibold">{option.nativeName}</span>
                    <span className="text-[11px] text-muted-foreground">{option.englishName}</span>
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
