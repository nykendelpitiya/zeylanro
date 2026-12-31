'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import type { AuthUserProfile } from '@zeylanro/shared';
import {
  BarChart3,
  Briefcase,
  CalendarCheck2,
  Car,
  ChevronLeft,
  ChevronRight,
  Compass,
  ExternalLink,
  FileSpreadsheet,
  Inbox,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  MapPin,
  MessageSquare,
  MessageSquareQuote,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { StackedMenuIcon } from '@/components/ui/StackedMenuIcon';
import { cn } from '@/lib/utils';
import { apiFetch } from '@/services/api-client';
import {
  getNavItemsForRole,
  type DashboardNavIconKey,
  type DashboardNavItem,
} from '../config/dashboard-nav';

const NAV_ICONS: Record<DashboardNavIconKey, typeof LayoutDashboard> = {
  overview: LayoutDashboard,
  requests: Inbox,
  messages: MessageSquare,
  quotations: FileSpreadsheet,
  bookings: CalendarCheck2,
  customers: Users,
  destinations: MapPin,
  packages: Compass,
  fleet: Car,
  expenses: BarChart3,
  reviews: MessageSquareQuote,
  notifications: Mail,
  staff: ShieldCheck,
};

interface DashboardShellProps {
  user: AuthUserProfile;
  children: React.ReactNode;
}

function SidebarContent({
  agencyName,
  items,
  pathname,
  collapsed,
  onToggleCollapse,
  onNavigate,
  onLogout,
  isLoggingOut,
  isDrawer = false,
}: {
  agencyName: string;
  items: DashboardNavItem[];
  pathname: string;
  collapsed: boolean;
  onToggleCollapse?: () => void;
  onNavigate?: () => void;
  onLogout: () => void;
  isLoggingOut: boolean;
  isDrawer?: boolean;
}) {
  const sections = ['Operations', 'Catalog & Fleet', 'Finance & Admin'] as const;
  const isCompact = collapsed && !isDrawer;

  return (
    <div className="flex h-full flex-col bg-[var(--dash-sidebar-bg,#68141E)] text-white">
      {/* Clean White Brand Header with Original Transparent Logo & Zoom-In/Out Toggle */}
      <div
        className={cn(
          'flex items-center border-b border-black/10 bg-white text-[#68141E] transition-all duration-300',
          isCompact ? 'flex-col justify-center gap-1.5 px-1.5 py-2' : 'h-[72px] justify-between gap-2 px-3.5'
        )}
      >
        {isCompact ? (
          <Link
            href="/dashboard"
            title={agencyName}
            className="flex items-center justify-center transition-transform duration-200 hover:scale-105"
          >
            <Image
              src="/images/zeylanro-mark.png"
              alt="ZEYLANRO Emblem"
              width={72}
              height={48}
              priority
              className="h-12 w-auto max-w-[68px] object-contain"
            />
          </Link>
        ) : (
          <div className="min-w-0 flex-1">
            <Link
              href="/dashboard"
              onClick={onNavigate}
              className="inline-flex items-center transition-transform duration-200 hover:scale-[1.02]"
            >
              <Image
                src="/images/zeylanro-logo.svg"
                alt="ZEYLANRO Travels Logo"
                width={360}
                height={72}
                priority
                className="h-12 w-auto max-w-[196px] object-contain"
              />
            </Link>
          </div>
        )}

        {isDrawer && onNavigate ? (
          <button
            type="button"
            onClick={onNavigate}
            aria-label="Close dashboard menu"
            className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#68141E]/20 bg-[#68141E]/8 text-[#68141E] transition-all duration-200 hover:bg-[#68141E] hover:text-white"
          >
            <X className="size-4" />
          </button>
        ) : !isDrawer && onToggleCollapse ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={isCompact ? 'Expand sidebar' : 'Collapse sidebar'}
            title={isCompact ? 'Expand sidebar' : 'Collapse sidebar'}
            className={cn(
              'flex shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#68141E]/20 bg-[#68141E]/8 text-[#68141E] transition-all duration-200 hover:scale-110 hover:bg-[#68141E] hover:text-white',
              isCompact ? 'size-6' : 'size-7'
            )}
          >
            {isCompact ? (
              <ChevronRight className="size-3.5" />
            ) : (
              <ChevronLeft className="size-3.5" />
            )}
          </button>
        ) : null}
      </div>

      {/* Role-Filtered Navigation (Compact Square Architectural Rail) */}
      <nav
        aria-label="Agency Dashboard Navigation"
        className={cn(
          'no-scrollbar min-h-0 flex-1 overflow-y-auto py-3.5 transition-all duration-300',
          isDrawer && 'md:px-4 md:py-5',
          isCompact ? 'space-y-2.5 px-2.5' : 'space-y-4 px-3'
        )}
      >
        {sections.map((sectionName, sIdx) => {
          const sectionItems = items.filter((item) => item.section === sectionName);
          if (sectionItems.length === 0) return null;

          return (
            <div key={sectionName}>
              {isCompact ? (
                sIdx > 0 ? (
                  <div className="mx-auto mb-2.5 h-px w-7 bg-white/15" />
                ) : null
              ) : (
                <p className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/55">
                  {sectionName}
                </p>
              )}

              <ul className={cn(isCompact ? 'flex flex-col items-center gap-2' : 'space-y-1.5')}>
                {sectionItems.map((item) => {
                  const Icon = NAV_ICONS[item.icon];
                  const isActive = item.ready && pathname === item.href;

                  if (!item.ready) return null;

                  return (
                    <li key={item.id} className={cn(!isCompact && 'w-full')}>
                      <Link
                        href={item.href}
                        onClick={onNavigate}
                        title={isCompact ? item.label : undefined}
                        className={cn(
                          'group flex items-center transition-all duration-200 ease-out',
                          isCompact
                            ? cn(
                                'size-11 justify-center rounded-none',
                                isActive
                                  ? 'scale-105 bg-white text-[#68141E] shadow-[0_6px_16px_-4px_rgba(0,0,0,0.4)]'
                                  : 'bg-white/8 text-white/85 hover:scale-105 hover:bg-white/18 hover:text-white'
                              )
                            : cn(
                                'gap-3 rounded-none px-3.5 py-2.5 text-[12.5px] tracking-wide',
                                isDrawer && 'md:gap-3.5 md:px-4 md:py-3.5 md:text-sm',
                                isActive
                                  ? 'scale-[1.01] bg-white font-bold text-[#68141E] shadow-[0_6px_16px_-5px_rgba(0,0,0,0.38)]'
                                  : 'bg-white/[0.05] font-medium text-white/88 hover:scale-[1.01] hover:bg-white/14 hover:text-white'
                              )
                        )}
                      >
                        <Icon
                          className={cn(
                            'size-4 shrink-0 transition-transform duration-200 group-hover:scale-110',
                            isDrawer && 'md:size-[18px]',
                            isActive ? 'text-[#68141E]' : 'text-[#f2d085]'
                          )}
                          strokeWidth={isActive ? 2.3 : 1.9}
                        />
                        {!isCompact ? (
                          <span className="truncate">{item.label}</span>
                        ) : null}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      {/* Clean Bottom Sign Out Action */}
      <div
        className={cn(
          'border-t border-white/12 p-3',
          isDrawer && 'md:p-4',
          isCompact && 'flex justify-center'
        )}
      >
        <button
          type="button"
          onClick={onLogout}
          disabled={isLoggingOut}
          title={isCompact ? 'Sign Out' : undefined}
          className={cn(
            'flex cursor-pointer items-center justify-center gap-2 rounded-none border border-white/25 bg-white/10 text-xs font-semibold uppercase tracking-[0.12em] text-white transition-all duration-200 hover:scale-[1.01] hover:bg-white hover:text-[#68141E] disabled:opacity-55',
            isCompact ? 'size-11 p-0' : cn('h-10 w-full px-4', isDrawer && 'md:h-12 md:text-[13px]')
          )}
        >
          {isLoggingOut ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <LogOut className="size-4 shrink-0" />
          )}
          {!isCompact ? (
            <span>{isLoggingOut ? 'Signing Out...' : 'Sign Out'}</span>
          ) : null}
        </button>
      </div>
    </div>
  );
}

/**
 * Responsive Role-Based Agency Dashboard Shell (Client Leaf).
 * Features a solid maroon zoom-in / zoom-out collapsible sidebar on desktop and a matching drawer on mobile/iPad.
 */
export function DashboardShell({ user, children }: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpenPath, setDrawerOpenPath] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const mainRef = useRef<HTMLElement | null>(null);

  const mobileOpen = drawerOpenPath === pathname;
  const setMobileOpen = (open: boolean) => setDrawerOpenPath(open ? pathname : null);

  const navItems = getNavItemsForRole(user.role);
  const activeItem = navItems.find((item) => item.ready && item.href === pathname);

  // Reset main scroll position on route change
  useEffect(() => {
    if (mainRef.current) {
      mainRef.current.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpenPath(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await apiFetch('/auth/logout', { method: 'POST' });
    } catch {
      // Even if network fails, navigate back to login
    } finally {
      router.push('/login');
      router.refresh();
    }
  };

  return (
    <div className="admin-dashboard-theme flex h-dvh w-full overflow-hidden bg-[var(--dash-canvas)] text-foreground">
      {/* Desktop Fixed Full-Height Sidebar (Mobile & All iPads including iPad Pro use Drawer) */}
      <aside
        className={cn(
          'hidden h-full shrink-0 overflow-hidden border-r border-[var(--dash-sidebar-border)] shadow-[4px_0_24px_-12px_rgba(38,8,12,0.35)] transition-[width] duration-300 ease-out xl:flex xl:flex-col',
          collapsed ? 'w-[80px]' : 'w-[260px]'
        )}
      >
        <SidebarContent
          agencyName={user.agency.name}
          items={navItems}
          pathname={pathname}
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((prev) => !prev)}
          onLogout={handleLogout}
          isLoggingOut={isLoggingOut}
        />
      </aside>

      {/* Main Content Area (Top Bar Fixed, Only Main Content Scrolls) */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Top Dashboard Header */}
        <header className="z-30 flex h-[72px] shrink-0 items-center justify-between gap-4 border-b border-border/80 bg-card/95 px-4 shadow-[0_6px_20px_-14px_rgba(26,12,14,0.16)] backdrop-blur-xs sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            {/* Mobile & iPad Drawer Trigger */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open dashboard menu"
              aria-expanded={mobileOpen}
              className="inline-flex cursor-pointer items-center justify-center px-1 py-1 transition-opacity hover:opacity-80 xl:hidden"
            >
              <StackedMenuIcon variant="brand" />
            </button>

            <div className="flex min-w-0 items-center gap-2 text-[13px] text-muted-foreground sm:text-sm">
              <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-md bg-brand/10 text-brand dark:bg-brand/25 dark:text-[#f5c542]">
                <Briefcase className="size-3.5" />
              </span>
              <span className="hidden font-semibold tracking-tight text-foreground sm:inline">
                Agency Portal
              </span>
              {activeItem ? (
                <>
                  <span className="hidden text-muted-foreground/50 sm:inline">/</span>
                  <span className="truncate font-semibold tracking-tight text-brand dark:text-[#f5c542]">
                    {activeItem.label}
                  </span>
                </>
              ) : null}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="btn-dash-secondary hidden !py-1.5 !text-[11px] sm:inline-flex"
            >
              <span>Public Website</span>
              <ExternalLink className="size-3" />
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <main
          ref={mainRef}
          className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8"
        >
          <div key={pathname} className="animate-horalo-view">
            {children}
          </div>
        </main>
      </div>

      {/* GPU-Accelerated Mobile & iPad Slide-Over Navigation Drawer (Zero Freeze, Crisp Maroon) */}
      <div
        aria-hidden={!mobileOpen}
        className={cn(
          'fixed inset-0 z-50 xl:hidden transition-opacity duration-300 ease-out',
          mobileOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        )}
      >
        {/* Backdrop */}
        <div
          onClick={() => setMobileOpen(false)}
          className="absolute inset-0 bg-black/55 backdrop-blur-[2px]"
        />

        {/* Slide-In Drawer Panel */}
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Agency Dashboard Navigation"
          className={cn(
            'relative z-10 h-dvh w-[280px] max-w-[82vw] overflow-hidden shadow-[12px_0_36px_-10px_rgba(0,0,0,0.45)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform md:w-[320px]',
            mobileOpen ? 'translate-x-0' : '-translate-x-full'
          )}
        >
          <SidebarContent
            agencyName={user.agency.name}
            items={navItems}
            pathname={pathname}
            collapsed={false}
            onNavigate={() => setMobileOpen(false)}
            onLogout={handleLogout}
            isLoggingOut={isLoggingOut}
            isDrawer
          />
        </div>
      </div>
    </div>
  );
}
