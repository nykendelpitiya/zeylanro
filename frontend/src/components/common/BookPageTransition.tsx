'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

interface BookPageTransitionProps {
  children: ReactNode;
}

/**
 * Lightweight, GPU-composited site-wide page navigation effect ("Ceylon Silk Horizon Reveal").
 * - Never unmounts/remounts the children subtree (zero React flicker or image re-decoding).
 * - Uses only GPU `transform` & `opacity` properties for smooth 60fps performance on mobile, iPad & desktop.
 * - Immediately resets scroll to top (y = 0) while preserving `#hash` anchors.
 * - Automatically removes animation class after 480ms so `position: sticky` works natively.
 */
export function BookPageTransition({ children }: BookPageTransitionProps) {
  const pathname = usePathname();
  const prevPathnameRef = useRef<string>(pathname);
  const [phaseId, setPhaseId] = useState<number>(0);
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false);

  useEffect(() => {
    if (prevPathnameRef.current !== pathname) {
      prevPathnameRef.current = pathname;

      if (!window.location.hash) {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      }

      setPhaseId((id) => id + 1);
      setIsTransitioning(true);

      const timer = window.setTimeout(() => {
        setIsTransitioning(false);
      }, 920);

      return () => window.clearTimeout(timer);
    }
  }, [pathname]);

  return (
    <div className="relative flex-1">
      {/* Top-Edge Luminous Maroon & Ceylon Gold Horizon Ribbon */}
      {isTransitioning && (
        <div
          key={`ribbon-${phaseId}`}
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px] overflow-hidden"
        >
          <div className="animate-page-gold-ribbon h-full w-full bg-gradient-to-r from-transparent via-[#f5c542] to-brand shadow-[0_0_12px_rgba(245,197,66,0.65)]" />
        </div>
      )}

      {/* Subtle Warm Silk Light-Veil Sweep (GPU-only, non-blocking) */}
      {isTransitioning && (
        <div
          key={`veil-${phaseId}`}
          aria-hidden="true"
          className="animate-page-silk-veil pointer-events-none fixed inset-0 z-40 bg-gradient-to-r from-brand/15 via-[#f5c542]/10 to-transparent dark:from-brand/30 dark:via-[#f5c542]/10"
        />
      )}

      {/* Content Glide Wrapper (never remounts children) */}
      <div
        className={cn(
          'flex-1',
          isTransitioning && 'animate-page-content-glide'
        )}
      >
        {children}
      </div>
    </div>
  );
}
