'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import type { NavItem } from './nav-links';
import { ActiveCrestIndicator } from './ActiveCrestIndicator';

interface NavMenuItemProps {
  item: NavItem;
}

export function NavMenuItem({ item }: NavMenuItemProps) {
  const pathname = usePathname();

  if (item.children && item.children.length > 0) {
    const isGroupActive = item.children.some((child) => {
      const basePath = child.href.split('?')[0]?.split('#')[0] ?? '';
      return basePath !== '/' && pathname.startsWith(basePath);
    });

    return (
      <DropdownMenu>
        <DropdownMenuTrigger
          className={cn(
            'group/nav relative inline-flex h-12 items-center gap-1 px-3.5 text-sm font-medium tracking-wide transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-white/50',
            isGroupActive
              ? 'bg-[radial-gradient(ellipse_at_bottom,rgba(245,197,66,0.22),transparent_72%)] font-semibold text-[#fce7a2]'
              : 'text-white/90 hover:text-white'
          )}
        >
          <span>{item.label}</span>
          <ChevronDown className="size-3.5 opacity-80 transition-transform duration-200 group-data-open/nav:rotate-180" />
          <ActiveCrestIndicator active={isGroupActive} />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" sideOffset={4} className="w-56 p-1.5">
          {item.children.map((child) => (
            <DropdownMenuItem
              key={child.href}
              render={
                <Link
                  href={child.href}
                  className="w-full cursor-pointer rounded-md px-2.5 py-2 text-sm transition-colors"
                />
              }
            >
              {child.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  const href = item.href ?? '/';
  const isActive = href === '/' ? pathname === '/' : pathname.startsWith(href);

  return (
    <Link
      href={href}
      className={cn(
        'group/nav relative inline-flex h-12 items-center px-3.5 text-sm font-medium tracking-wide transition-colors duration-200',
        isActive
          ? 'bg-[radial-gradient(ellipse_at_bottom,rgba(245,197,66,0.22),transparent_72%)] font-semibold text-[#fce7a2]'
          : 'text-white/90 hover:text-white'
      )}
    >
      <span>{item.label}</span>
      <ActiveCrestIndicator active={isActive} />
    </Link>
  );
}
