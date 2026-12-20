import { cn } from '@/lib/utils';
import { IconAsset } from './IconAsset';

export interface SocialLinkItem {
  readonly label: string;
  readonly href: string;
  readonly bgClass: string;
  readonly icon: string;
}

interface SocialIconLinksProps {
  items: readonly SocialLinkItem[];
  className?: string;
  itemSizeClass?: string;
}

/**
 * Reusable circular brand social icons strip (shared by Navbar, Footer, Contact).
 */
export function SocialIconLinks({
  items,
  className,
  itemSizeClass = 'size-6',
}: SocialIconLinksProps) {
  return (
    <div className={cn('flex items-center gap-1.5', className)}>
      {items.map((social) => (
        <a
          key={social.label}
          href={social.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={social.label}
          className={cn(
            'inline-flex items-center justify-center rounded-full shadow-xs transition-transform hover:scale-110',
            itemSizeClass,
            social.bgClass
          )}
        >
          <IconAsset src={social.icon} size={13} className="size-3" />
        </a>
      ))}
    </div>
  );
}
