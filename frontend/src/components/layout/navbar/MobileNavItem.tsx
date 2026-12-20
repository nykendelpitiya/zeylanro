'use client';

import Link from 'next/link';
import {
  Car,
  ChevronDown,
  Compass,
  Home,
  Info,
  LayoutDashboard,
  MapPin,
  Phone,
  Route as RouteIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { NavItem } from './nav-links';

function NavItemIcon({ label }: { label: string }) {
  const cls = 'size-4 shrink-0';
  switch (label) {
    case 'Home':
      return <Home className={cls} />;
    case 'Tour Packages':
      return <Compass className={cls} />;
    case 'Destinations':
      return <MapPin className={cls} />;
    case 'Smart Trip Planner':
      return <RouteIcon className={cls} />;
    case 'Our Fleet':
      return <Car className={cls} />;
    case 'About Us':
      return <Info className={cls} />;
    case 'Contact Us':
      return <Phone className={cls} />;
    case 'Agency Portal':
      return <LayoutDashboard className={cls} />;
    default:
      return <Compass className={cls} />;
  }
}

interface MobileNavItemProps {
  item: NavItem;
  pathname: string;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onNavigate: () => void;
}

export function MobileNavItem({
  item,
  pathname,
  isExpanded,
  onToggleExpand,
  onNavigate,
}: MobileNavItemProps) {
  if (item.children && item.children.length > 0) {
    const isGroupActive = item.children.some((child) => {
      const basePath = child.href.split('?')[0]?.split('#')[0] ?? '';
      return basePath !== '/' && pathname.startsWith(basePath);
    });

    return (
      <div className="rounded-xl transition-colors">
        <button
          type="button"
          aria-expanded={isExpanded}
          onClick={onToggleExpand}
          className={cn(
            'group flex w-full items-center justify-between rounded-xl px-3.5 py-3 text-sm font-medium transition-all duration-200',
            isGroupActive || isExpanded
              ? 'bg-secondary/80 text-brand dark:text-[#f29ea7]'
              : 'text-foreground hover:bg-muted/70'
          )}
        >
          <span className="flex items-center gap-3">
            <span
              className={cn(
                'flex size-8 items-center justify-center rounded-lg transition-colors duration-200',
                isGroupActive || isExpanded
                  ? 'bg-brand text-white shadow-xs'
                  : 'bg-muted text-muted-foreground group-hover:bg-brand/10 group-hover:text-brand dark:group-hover:text-[#f29ea7]'
              )}
            >
              <NavItemIcon label={item.label} />
            </span>
            <span>{item.label}</span>
          </span>
          <ChevronDown
            className={cn(
              'size-4 text-muted-foreground transition-transform duration-300',
              isExpanded && 'rotate-180 text-brand dark:text-[#f29ea7]'
            )}
          />
        </button>

        <div
          className={cn(
            'grid transition-all duration-300 ease-out',
            isExpanded ? 'mt-1 grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
          )}
        >
          <div className="overflow-hidden">
            <div className="ml-7 flex flex-col space-y-0.5 border-l-2 border-brand/25 py-1 pl-3">
              {item.children.map((child) => (
                <Link
                  key={child.href}
                  href={child.href}
                  onClick={onNavigate}
                  className="rounded-lg px-3 py-2 text-sm text-muted-foreground transition-all duration-200 hover:translate-x-1 hover:bg-accent hover:text-brand dark:hover:text-[#f29ea7]"
                >
                  {child.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const href = item.href ?? '/';
  const isActive = href === '/' ? pathname === '/' : pathname.startsWith(href);

  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={cn(
        'group relative flex items-center justify-between rounded-xl px-3.5 py-3 text-sm font-medium transition-all duration-200',
        isActive
          ? 'bg-secondary font-semibold text-brand shadow-2xs dark:text-[#f29ea7]'
          : 'text-foreground hover:translate-x-0.5 hover:bg-muted/70'
      )}
    >
      {isActive && (
        <span
          aria-hidden="true"
          className="absolute left-0 top-2.5 bottom-2.5 w-1 rounded-r-full bg-gradient-to-b from-[#f5c542] via-brand to-[#f5c542]"
        />
      )}
      <span className="flex items-center gap-3">
        <span
          className={cn(
            'flex size-8 items-center justify-center rounded-lg transition-colors duration-200',
            isActive
              ? 'bg-brand text-[#fce7a2] shadow-xs'
              : 'bg-muted text-muted-foreground group-hover:bg-brand/10 group-hover:text-brand dark:group-hover:text-[#f29ea7]'
          )}
        >
          <NavItemIcon label={item.label} />
        </span>
        <span>{item.label}</span>
      </span>
      {isActive && <span className="size-1.5 rotate-45 bg-[#f5c542]" />}
    </Link>
  );
}
