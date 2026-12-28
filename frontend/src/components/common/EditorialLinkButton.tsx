import type { ComponentProps, ReactNode } from 'react';
import Link from 'next/link';
import { ArrowRight } from '@/components/icons';
import { cn } from '@/lib/utils';

interface EditorialLinkButtonProps {
  href: ComponentProps<typeof Link>['href'];
  children: ReactNode;
  tone?: 'surface' | 'on-dark';
  className?: string;
}

/**
 * Signature site-wide editorial link button:
 * clean label with a crisp accent underline strictly beneath the text + gliding right arrow.
 */
export function EditorialLinkButton({
  href,
  children,
  tone = 'surface',
  className,
}: EditorialLinkButtonProps) {
  const isOnDark = tone === 'on-dark';

  return (
    <Link
      href={href}
      className={cn(
        'group/link inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-sm font-medium tracking-wide transition-colors duration-200',
        isOnDark
          ? 'text-white hover:text-[#fce7a2]'
          : 'text-foreground hover:text-brand dark:hover:text-[#f29ea7]',
        className
      )}
    >
      <span
        className={cn(
          'border-b-2 pb-0.5 transition-colors duration-200',
          isOnDark
            ? 'border-[#f5c542] group-hover/link:border-white'
            : 'border-brand dark:border-[#f29ea7]'
        )}
      >
        {children}
      </span>
      <ArrowRight className="size-4 shrink-0 transition-transform duration-200 group-hover/link:translate-x-1" />
    </Link>
  );
}
