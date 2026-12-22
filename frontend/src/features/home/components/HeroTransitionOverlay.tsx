'use client';

import type { CSSProperties } from 'react';
import type { HeroTransitionEffect } from '../config/home-data';

interface HeroTransitionOverlayProps {
  imageSrc: string;
  effect: HeroTransitionEffect;
  containerWidth: number;
  containerHeight: number;
}

const SMOOTH_EASE = 'cubic-bezier(0.25, 1, 0.5, 1)';

/**
 * GPU-accelerated Revolution-Slider-style multi-slot & 3D transition overlay.
 * Every slot uses will-change + translate3d + backfaceVisibility for 60fps smoothness.
 */
export function HeroTransitionOverlay({
  imageSrc,
  effect,
  containerWidth,
  containerHeight,
}: HeroTransitionOverlayProps) {
  const safeW = containerWidth > 0 ? containerWidth : 1440;
  const safeH = containerHeight > 0 ? containerHeight : 490;

  if (effect === '3d-cube-turn') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
        style={{ perspective: '1600px' }}
      >
        <div
          className="h-full w-full bg-cover bg-center"
          style={{
            backgroundImage: `url("${imageSrc}")`,
            transformOrigin: '80% 50%',
            willChange: 'transform, opacity',
            backfaceVisibility: 'hidden',
            animation: `rev-3d-cube-in 1250ms ${SMOOTH_EASE} both`,
          }}
        />
      </div>
    );
  }

  let cols = 1;
  let rows = 1;
  if (effect === 'grid-boxes') {
    cols = 6;
    rows = 4;
  } else if (effect === 'vertical-slices') {
    cols = 8;
    rows = 1;
  } else if (effect === 'horizontal-blinds') {
    cols = 1;
    rows = 8;
  } else if (effect === '3d-flip-panels') {
    cols = 6;
    rows = 1;
  } else if (effect === 'zoom-columns') {
    cols = 7;
    rows = 1;
  }

  const cells: Array<{ row: number; col: number }> = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      cells.push({ row: r, col: c });
    }
  }

  const tileW = safeW / cols;
  const tileH = safeH / rows;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${cols}, 1fr)`,
        gridTemplateRows: `repeat(${rows}, 1fr)`,
        perspective: effect === '3d-flip-panels' ? '1400px' : undefined,
      }}
    >
      {cells.map(({ row, col }) => {
        let animation = '';
        let transformOrigin: string | undefined;

        if (effect === 'grid-boxes') {
          const delay = (row + col) * 58;
          animation = `rev-box-tile 880ms ${SMOOTH_EASE} ${delay}ms both`;
        } else if (effect === 'vertical-slices') {
          const delay = col * 72;
          const kf = col % 2 === 0 ? 'rev-slice-down' : 'rev-slice-up';
          animation = `${kf} 920ms ${SMOOTH_EASE} ${delay}ms both`;
        } else if (effect === 'horizontal-blinds') {
          const delay = row * 72;
          const kf = row % 2 === 0 ? 'rev-blind-right' : 'rev-blind-left';
          animation = `${kf} 900ms ${SMOOTH_EASE} ${delay}ms both`;
        } else if (effect === '3d-flip-panels') {
          const delay = col * 92;
          transformOrigin = 'left center';
          animation = `rev-3d-flip-panel 960ms ${SMOOTH_EASE} ${delay}ms both`;
        } else if (effect === 'zoom-columns') {
          const delay = col * 76;
          animation = `rev-zoom-column 920ms ${SMOOTH_EASE} ${delay}ms both`;
        }

        const cellStyle: CSSProperties = {
          position: 'relative',
          overflow: 'hidden',
          willChange: 'transform, opacity',
          backfaceVisibility: 'hidden',
          transformStyle: effect === '3d-flip-panels' ? 'preserve-3d' : undefined,
          transformOrigin,
          animation,
        };

        const innerBgStyle: CSSProperties = {
          position: 'absolute',
          top: `${-row * tileH}px`,
          left: `${-col * tileW}px`,
          width: `${safeW}px`,
          height: `${safeH}px`,
          backgroundImage: `url("${imageSrc}")`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        };

        return (
          <div key={`${row}-${col}`} style={cellStyle}>
            <div style={innerBgStyle} />
          </div>
        );
      })}
    </div>
  );
}
