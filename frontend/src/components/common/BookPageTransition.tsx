'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';

interface BookPageTransitionProps {
  children: ReactNode;
}

/**
 * Smooth GPU-composited public page navigation transition matching the Admin Dashboard.
 * - Uses the shared `.animate-horalo-view` entrance (`480ms cubic-bezier(0.22, 1, 0.36, 1)`).
 * - Immediately resets scroll to top (y = 0) on route changes while preserving `#hash` anchors.
 * - Zero overlay veils or blocking layers — keeps sticky headers and mobile interactions buttery smooth.
 */
export function BookPageTransition({ children }: BookPageTransitionProps) {
  const pathname = usePathname();
  const prevPathnameRef = useRef<string>(pathname);

  useEffect(() => {
    if (prevPathnameRef.current !== pathname) {
      prevPathnameRef.current = pathname;

      if (!window.location.hash) {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      }
    }
  }, [pathname]);

  return (
    <div key={pathname} className="animate-horalo-view flex-1">
      {children}
    </div>
  );
}
