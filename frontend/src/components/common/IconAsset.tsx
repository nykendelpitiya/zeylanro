import Image from 'next/image';
import { cn } from '@/lib/utils';

interface IconAssetProps {
  src: string;
  size?: number;
  className?: string;
  alt?: string;
}

/**
 * Reusable wrapper for original SVG icons stored in frontend/public/icons/.
 */
export function IconAsset({
  src,
  size = 15,
  className,
  alt = '',
}: IconAssetProps) {
  return (
    <Image
      src={src}
      alt={alt}
      width={size}
      height={size}
      aria-hidden={alt === '' ? true : undefined}
      className={cn('shrink-0 object-contain', className)}
    />
  );
}
