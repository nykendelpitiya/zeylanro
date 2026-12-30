'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import type { AuthUserProfile } from '@zeylanro/shared';
import {
  BarChart3,
  Briefcase,
  CalendarCheck2,
  Car,
  Compass,
  ExternalLink,
  FileSpreadsheet,
  Inbox,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  MapPin,
  Menu,
  MessageSquare,
  MessageSquareQuote,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { apiFetch } from '@/services/api-client';
import {
  getNavItemsForRole,
  ROLE_LABELS,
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
  user,
  items,
  pathname,
  onNavigate,
  onLogout,
  isLoggingOut,
}: {
  user: AuthUserProfile;
  items: DashboardNavItem[];
  pathname: string;
  onNavigate?: () => void;
  onLogout: () => void;
  isLoggingOut: boolean;
}) {
  const sections = ['Operations', 'Catalog & Fleet', 'Finance & Admin'] as const;

  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      {/* Brand Header */}
      <div className="flex flex-col items-start gap-1 border-b border-sidebar-border px-5 py-4">
        <Image
          src="/images/zeylanro-logo.svg"
          alt="ZEYLANRO Travels Logo"
          width={360}
          height={72}
          className="h-10 w-auto max-w-[190px] object-contain"
        />
        <span className="block truncate text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
          {user.agency.name}
        </span>
      </div>

      {/* Role-Filtered Navigation */}
      <nav aria-label="Agency Dashboard Navigation" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {sections.map((sectionName) => {
          const sectionItems = items.filter((item) => item.section === sectionName);
          if (sectionItems.length === 0) return null;

          return (
            <div key={sectionName}>
              <p className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                {sectionName}
              </p>
              <ul className="space-y-0.5">
                {sectionItems.map((item) => {
                  const Icon = NAV_ICONS[item.icon];
                  const isActive = item.ready && pathname === item.href;

                  if (!item.ready) {
                    return (
                      <li key={item.id}>
                        <div className="flex items-center justify-between gap-2 px-2.5 py-2 text-xs text-muted-foreground/65">
                          <span className="flex items-center gap-2.5">
                            <Icon className="size-4 shrink-0" />
                            <span>{item.label}</span>
                          </span>
                          <span className="border border-border px-1.5 py-0.5 text-[9px] uppercase tracking-wider">
                            Soon
                          </span>
                        </div>
                      </li>
                    );
                  }

                  return (
                    <li key={item.id}>
                      <Link
                        href={item.href}
                        onClick={onNavigate}
                        className={cn(
                          'flex items-center gap-2.5 border-l-2 px-2.5 py-2 text-xs font-semibold transition-colors',
                          isActive
                            ? 'border-brand bg-brand/10 text-brand dark:border-[#f5c542] dark:bg-brand/20 dark:text-[#fce7a2]'
                            : 'border-transparent text-sidebar-foreground/85 hover:bg-sidebar-accent hover:text-brand dark:hover:text-[#f29ea7]'
                        )}
                      >
                        <Icon className="size-4 shrink-0" />
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      {/* Bottom Staff Profile & Logout */}
      <div className="border-t border-sidebar-border p-4">
        <div className="mb-3 flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-foreground">{user.fullName}</p>
            <p className="truncate text-[11px] text-muted-foreground">{user.email}</p>
          </div>
          <Badge
            variant="secondary"
            className="shrink-0 rounded-none text-[10px] font-semibold text-brand dark:text-[#f29ea7]"
          >
            {ROLE_LABELS[user.role]}
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onLogout}
            disabled={isLoggingOut}
            className="h-9 flex-1 cursor-pointer rounded-none border-border text-xs font-semibold hover:border-brand hover:text-brand"
          >
            {isLoggingOut ? (
              <>
                <Loader2 className="mr-1.5 size-3.5 animate-spin" />
                Signing Out...
              </>
            ) : (
              <>
                <LogOut className="mr-1.5 size-3.5" />
                Sign Out
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

/**
 * Responsive Role-Based Agency Dashboard Shell (Client Leaf).
 * Filters sidebar navigation strictly by the authenticated user's role.
 */
export function DashboardShell({ user, children }: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const navItems = getNavItemsForRole(user.role);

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
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-sidebar-border lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent
            user={user}
            items={navItems}
            pathname={pathname}
            onLogout={handleLogout}
            isLoggingOut={isLoggingOut}
          />
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Dashboard Header */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-border bg-background/95 px-4 backdrop-blur-xs sm:px-6">
          <div className="flex items-center gap-3">
            {/* Mobile Sidebar Drawer */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Open dashboard menu"
                    className="lg:hidden"
                  />
                }
              >
                <Menu className="size-5" />
              </SheetTrigger>
              <SheetContent side="left" className="w-72 p-0">
                <SheetTitle className="sr-only">Agency Dashboard Menu</SheetTitle>
                <SidebarContent
                  user={user}
                  items={navItems}
                  pathname={pathname}
                  onNavigate={() => setMobileOpen(false)}
                  onLogout={handleLogout}
                  isLoggingOut={isLoggingOut}
                />
              </SheetContent>
            </Sheet>

            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Briefcase className="size-3.5 text-brand dark:text-[#f29ea7]" />
              <span className="font-semibold text-foreground">Agency Management Portal</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="hidden items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-brand sm:inline-flex dark:hover:text-[#f29ea7]"
            >
              <span>Public Website</span>
              <ExternalLink className="size-3.5" />
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
