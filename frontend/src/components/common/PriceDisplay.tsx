'use client';

import { usePreferences } from '@/components/preferences';

interface PriceDisplayProps {
  /** Base price in USD */
  amountUsd: number;
  className?: string;
}

/**
 * Displays a USD base price automatically converted to the visitor's selected currency.
 */
export function PriceDisplay({ amountUsd, className }: PriceDisplayProps) {
  const { formatFromUsd } = usePreferences();
  return <span className={className}>{formatFromUsd(amountUsd)}</span>;
}
