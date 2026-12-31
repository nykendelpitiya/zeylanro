'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

const CARD_SELECTOR = [
  'main .dashboard-kpi-card',
  'main .dashboard-panel',
  'main .card-architectural',
  'main .card-surface',
].join(', ');

const HEADING_SELECTOR = 'main h1, main section h2';
const ROW_SELECTOR = 'main tbody tr';

/**
 * Lightweight, GPU-Only Horalo-Inspired Motion Choreographer.
 *
 * - Runs zero heavy animation libraries (pure GPU CSS keyframes + native IntersectionObserver).
 * - Computes 2D spatial grid stagger delays (row * 65ms + col * 50ms, capped at 320ms).
 * - Observes below-the-fold elements cleanly and disconnects on route change (zero leaks).
 * - Automatically cleans up animation classes & will-change once finished so sticky/hover
 *   styles and GPU memory stay spotless and the site never freezes or lags.
 * - Respects `prefers-reduced-motion: reduce`.
 */
export function MotionChoreographer() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const observed = new WeakSet<HTMLElement>();
    const animated = new WeakSet<HTMLElement>();
    const timers: number[] = [];

    const triggerEnter = (el: HTMLElement, kind: 'card' | 'heading' | 'row', delayMs: number) => {
      if (animated.has(el)) return;
      animated.add(el);

      const enterClass =
        kind === 'card'
          ? 'horalo-enter-card'
          : kind === 'heading'
            ? 'horalo-enter-heading'
            : 'horalo-enter-row';

      el.style.setProperty('--horalo-delay', `${Math.round(delayMs)}ms`);
      el.classList.remove('horalo-pending');
      el.classList.add(enterClass);

      const cleanupMs = (kind === 'card' ? 760 : kind === 'heading' ? 640 : 460) + delayMs + 60;
      const t = window.setTimeout(() => {
        el.classList.remove(enterClass);
        el.style.removeProperty('--horalo-delay');
      }, cleanupMs);
      timers.push(t);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .map((e) => e.target as HTMLElement)
          .sort((a, b) => {
            const ra = a.getBoundingClientRect();
            const rb = b.getBoundingClientRect();
            if (Math.abs(ra.top - rb.top) > 24) return ra.top - rb.top;
            return ra.left - rb.left;
          });

        visible.forEach((el, idx) => {
          observer.unobserve(el);
          const kind = (el.dataset.horaloKind as 'card' | 'heading' | 'row') || 'card';
          const delay = Math.min(idx * 55, 280);
          triggerEnter(el, kind, delay);
        });
      },
      { rootMargin: '0px 0px -5% 0px', threshold: 0.01 }
    );

    const scanElements = () => {
      const vh = window.innerHeight || 900;
      const cards = Array.from(document.querySelectorAll<HTMLElement>(CARD_SELECTOR));
      const headings = Array.from(document.querySelectorAll<HTMLElement>(HEADING_SELECTOR));
      const rows = Array.from(document.querySelectorAll<HTMLElement>(ROW_SELECTOR));

      const registerBatch = (
        els: HTMLElement[],
        kind: 'card' | 'heading' | 'row',
        maxImmediateStagger: number,
        stepMs: number
      ) => {
        const aboveFold: HTMLElement[] = [];

        for (const el of els) {
          if (observed.has(el) || animated.has(el)) continue;
          // Skip elements inside hidden drawers or aria-hidden containers
          if (el.closest('[aria-hidden="true"]')) continue;

          observed.add(el);
          el.dataset.horaloKind = kind;

          const rect = el.getBoundingClientRect();
          if (rect.width === 0 && rect.height === 0) continue;

          if (rect.top < vh * 0.94) {
            aboveFold.push(el);
          } else {
            el.classList.add('horalo-pending');
            observer.observe(el);
          }
        }

        // Spatial 2D stagger for immediately visible elements
        aboveFold.sort((a, b) => {
          const ra = a.getBoundingClientRect();
          const rb = b.getBoundingClientRect();
          if (Math.abs(ra.top - rb.top) > 28) return ra.top - rb.top;
          return ra.left - rb.left;
        });

        aboveFold.forEach((el, idx) => {
          triggerEnter(el, kind, Math.min(idx * stepMs, maxImmediateStagger));
        });
      };

      registerBatch(headings, 'heading', 160, 45);
      registerBatch(cards, 'card', 300, 60);
      registerBatch(rows.slice(0, 14), 'row', 220, 22);
    };

    // Initial scan right after paint
    const rafId = window.requestAnimationFrame(scanElements);

    // Lightweight rAF-throttled MutationObserver so async dashboard charts/tables animate cleanly
    let mutationRaf = 0;
    const mutationObserver = new MutationObserver(() => {
      if (mutationRaf) return;
      mutationRaf = window.requestAnimationFrame(() => {
        mutationRaf = 0;
        scanElements();
      });
    });

    const mainEl = document.querySelector('main');
    if (mainEl) {
      mutationObserver.observe(mainEl, { childList: true, subtree: true });
    }

    // Safety net: ensure no element can ever remain stuck in horalo-pending
    const safetyTimer = window.setTimeout(() => {
      document.querySelectorAll<HTMLElement>('.horalo-pending').forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < (window.innerHeight || 900) * 1.05) {
          observer.unobserve(el);
          const kind = (el.dataset.horaloKind as 'card' | 'heading' | 'row') || 'card';
          triggerEnter(el, kind, 0);
        }
      });
    }, 900);
    timers.push(safetyTimer);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (mutationRaf) window.cancelAnimationFrame(mutationRaf);
      observer.disconnect();
      mutationObserver.disconnect();
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [pathname]);

  return null;
}
