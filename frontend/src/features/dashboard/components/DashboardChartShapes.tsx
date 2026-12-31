'use client';

import type { CSSProperties } from 'react';

/**
 * ZEYLANRO Cohesive Chart Palette (Maroon, Gold, Burgundy, Wine, Emerald)
 */
export const ZEYLANRO_CHART_COLORS = {
  maroon: '#7b1e28',
  maroonDark: '#56131b',
  wine: '#a8323e',
  gold: '#c99738',
  goldLight: '#e0b454',
  emerald: '#1f5c4e',
  slate: '#8c6d71',
} as const;

export const ZEYLANRO_SERIES_PALETTE = [
  ZEYLANRO_CHART_COLORS.maroon,
  ZEYLANRO_CHART_COLORS.gold,
  ZEYLANRO_CHART_COLORS.wine,
  ZEYLANRO_CHART_COLORS.maroonDark,
  ZEYLANRO_CHART_COLORS.slate,
  ZEYLANRO_CHART_COLORS.emerald,
] as const;

export const DASHBOARD_TOOLTIP_STYLE: CSSProperties = {
  backgroundColor: '#1c0d10',
  border: '1px solid rgba(201, 151, 56, 0.4)',
  borderRadius: '2px',
  color: '#f9f5f5',
  fontSize: '12px',
  padding: '8px 12px',
  boxShadow: '0 12px 28px -8px rgba(18, 6, 8, 0.55)',
};

export const DASHBOARD_TOOLTIP_LABEL_STYLE: CSSProperties = {
  color: '#f5d58b',
  fontWeight: 700,
  marginBottom: '4px',
};

export const DASHBOARD_TOOLTIP_ITEM_STYLE: CSSProperties = {
  color: '#ffffff',
  padding: '1px 0',
};

interface BarShapeProps {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  fill?: string;
}

/**
 * Segmented vertical stacked-block bar shape for Recharts <Bar shape={...} />.
 * Renders crisp individual rectangular tiles with uniform horizontal gaps and
 * subtle bottom-to-top luminance progression.
 */
export function SegmentedVerticalBar(props: BarShapeProps) {
  const { x = 0, y = 0, width = 0, height = 0, fill = ZEYLANRO_CHART_COLORS.maroon } = props;
  if (height <= 0 || width <= 0) return null;

  const barWidth = Math.min(width, 28);
  const barX = x + (width - barWidth) / 2;
  const blockH = 9;
  const gap = 3;
  const step = blockH + gap;
  const totalBlocks = Math.max(1, Math.floor((height + gap) / step));
  const bottomY = y + height;

  const blocks = [];
  for (let i = 0; i < totalBlocks; i++) {
    const blockY = bottomY - (i + 1) * blockH - i * gap;
    const clampedY = Math.max(y, blockY);
    const actualH = Math.min(blockH, blockY + blockH - clampedY);
    if (actualH <= 0.5) continue;

    // Subtle bottom-to-top brightness ramp (0.68 at base -> 1.0 at peak)
    const ratio = totalBlocks === 1 ? 1 : i / (totalBlocks - 1);
    const opacity = 0.68 + ratio * 0.32;

    blocks.push(
      <rect
        key={i}
        x={barX}
        y={clampedY}
        width={barWidth}
        height={actualH}
        rx={1.5}
        ry={1.5}
        fill={fill}
        fillOpacity={opacity}
      />
    );
  }

  return <g>{blocks}</g>;
}

/**
 * Segmented horizontal stacked-block bar shape for horizontal Recharts <Bar />.
 */
export function SegmentedHorizontalBar(props: BarShapeProps) {
  const { x = 0, y = 0, width = 0, height = 0, fill = ZEYLANRO_CHART_COLORS.maroon } = props;
  if (width <= 0 || height <= 0) return null;

  const barHeight = Math.min(height, 18);
  const barY = y + (height - barHeight) / 2;
  const blockW = 9;
  const gap = 3;
  const step = blockW + gap;
  const totalBlocks = Math.max(1, Math.floor((width + gap) / step));

  const blocks = [];
  for (let i = 0; i < totalBlocks; i++) {
    const blockX = x + i * step;
    const actualW = Math.min(blockW, x + width - blockX);
    if (actualW <= 0.5) continue;

    const ratio = totalBlocks === 1 ? 1 : i / (totalBlocks - 1);
    const opacity = 0.68 + ratio * 0.32;

    blocks.push(
      <rect
        key={i}
        x={blockX}
        y={barY}
        width={actualW}
        height={barHeight}
        rx={1.5}
        ry={1.5}
        fill={fill}
        fillOpacity={opacity}
      />
    );
  }

  return <g>{blocks}</g>;
}
