'use client';

import { useSyncExternalStore } from 'react';
import { MoonStar, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { cn } from '@/lib/utils';

const emptySubscribe = () => () => {};

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const isDark = mounted && resolvedTheme === 'dark';

  function handleToggle() {
    setTheme(isDark ? 'light' : 'dark');
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      onClick={handleToggle}
      className={cn(
        'relative inline-flex h-7 w-14 shrink-0 cursor-pointer items-center rounded-full border p-0.5 transition-colors duration-300 outline-none focus-visible:ring-2 focus-visible:ring-white/70',
        isDark
          ? 'border-white/80 bg-white'
          : 'border-white/35 bg-[#4a1017]'
      )}
    >
      {/* Left icon: Moon & stars (visible in Dark mode when thumb slides right) */}
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute left-1.5 flex items-center justify-center transition-opacity duration-300',
          isDark ? 'opacity-100' : 'opacity-0'
        )}
      >
        <MoonStar className="size-3.5 fill-[#e5a928] text-[#e5a928]" />
      </span>

      {/* Right icon: Sun (visible in Light mode when thumb rests left) */}
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute right-1.5 flex items-center justify-center transition-opacity duration-300',
          isDark ? 'opacity-0' : 'opacity-100'
        )}
      >
        <Sun className="size-3.5 fill-[#f5c542] text-[#f5c542]" />
      </span>

      {/* Sliding circular thumb */}
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none block size-5.5 rounded-full shadow-sm transition-all duration-300',
          isDark
            ? 'translate-x-7 bg-brand'
            : 'translate-x-0 bg-white'
        )}
      />
    </button>
  );
}
