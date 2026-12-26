'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Ensures client-side route transitions always start cleanly at the top (y = 0)
 * so navigating from scrolled Home sections never briefly lands near the footer.
 */
export function ScrollToTopOnRouteChange() {
  const pathname = usePathname();
  const prevPathnameRef = useRef<string>(pathname);

  useEffect(() => {
    if (prevPathnameRef.current !== pathname) {
      prevPathnameRef.current = pathname;
      // Preserve hash anchor navigation (e.g. /about#pledge)
      if (!window.location.hash) {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      }
    }
  }, [pathname]);

  return null;
}
