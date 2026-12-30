import type { Route } from 'next';
import { ROLE_DASHBOARD_PATHS, type UserRole } from '@zeylanro/shared';

export type DashboardNavIconKey =
  | 'overview'
  | 'requests'
  | 'messages'
  | 'quotations'
  | 'bookings'
  | 'customers'
  | 'destinations'
  | 'packages'
  | 'fleet'
  | 'expenses'
  | 'reviews'
  | 'notifications'
  | 'staff';

export interface DashboardNavItem {
  readonly id: string;
  readonly label: string;
  readonly href: Route;
  readonly icon: DashboardNavIconKey;
  readonly allowedRoles: readonly UserRole[];
  readonly section: 'Operations' | 'Catalog & Fleet' | 'Finance & Admin';
  readonly ready: boolean;
}

const ALL_STAFF: readonly UserRole[] = ['SUPER_ADMIN', 'AGENCY_ADMIN', 'MANAGER', 'STAFF'];
const MANAGER_UP: readonly UserRole[] = ['SUPER_ADMIN', 'AGENCY_ADMIN', 'MANAGER'];
const ADMIN_UP: readonly UserRole[] = ['SUPER_ADMIN', 'AGENCY_ADMIN'];

export const DASHBOARD_NAV_ITEMS: readonly DashboardNavItem[] = [
  {
    id: 'overview',
    label: 'Overview',
    href: '/dashboard',
    icon: 'overview',
    allowedRoles: ALL_STAFF,
    section: 'Operations',
    ready: true,
  },
  {
    id: 'requests',
    label: 'Inquiries & Quotations',
    href: '/dashboard/inquiries',
    icon: 'requests',
    allowedRoles: ALL_STAFF,
    section: 'Operations',
    ready: true,
  },
  {
    id: 'messages',
    label: 'Contact Messages',
    href: '/dashboard/messages',
    icon: 'messages',
    allowedRoles: ALL_STAFF,
    section: 'Operations',
    ready: true,
  },
  {
    id: 'bookings',
    label: 'Bookings & Trips',
    href: '/dashboard/bookings',
    icon: 'bookings',
    allowedRoles: ALL_STAFF,
    section: 'Operations',
    ready: true,
  },
  {
    id: 'customers',
    label: 'Customers (CRM)',
    href: '/dashboard/customers',
    icon: 'customers',
    allowedRoles: ALL_STAFF,
    section: 'Operations',
    ready: true,
  },
  {
    id: 'destinations',
    label: 'Destinations & Routes',
    href: '/dashboard/destinations',
    icon: 'destinations',
    allowedRoles: ADMIN_UP,
    section: 'Catalog & Fleet',
    ready: true,
  },
  {
    id: 'packages',
    label: 'Tour Packages CMS',
    href: '/dashboard/packages',
    icon: 'packages',
    allowedRoles: ADMIN_UP,
    section: 'Catalog & Fleet',
    ready: true,
  },
  {
    id: 'fleet',
    label: 'Fleet, Drivers & Guides',
    href: '/dashboard/fleet',
    icon: 'fleet',
    allowedRoles: MANAGER_UP,
    section: 'Catalog & Fleet',
    ready: true,
  },
  {
    id: 'expenses',
    label: 'Expenses & Reports',
    href: '/dashboard/expenses',
    icon: 'expenses',
    allowedRoles: MANAGER_UP,
    section: 'Finance & Admin',
    ready: true,
  },
  {
    id: 'reviews',
    label: 'Reviews & Testimonials',
    href: '/dashboard/reviews',
    icon: 'reviews',
    allowedRoles: ADMIN_UP,
    section: 'Finance & Admin',
    ready: true,
  },
  {
    id: 'notifications',
    label: 'Email & Reminders',
    href: '/dashboard/notifications',
    icon: 'notifications',
    allowedRoles: ADMIN_UP,
    section: 'Finance & Admin',
    ready: true,
  },
  {
    id: 'staff',
    label: 'Staff, Settings & Audit',
    href: '/dashboard/settings',
    icon: 'staff',
    allowedRoles: ADMIN_UP,
    section: 'Finance & Admin',
    ready: true,
  },
] as const;

export const ROLE_LABELS: Record<UserRole, string> = {
  SUPER_ADMIN: 'Super Admin',
  AGENCY_ADMIN: 'Agency Admin',
  MANAGER: 'Operations Manager',
  STAFF: 'Travel Coordinator',
};

export function getNavItemsForRole(role: UserRole): DashboardNavItem[] {
  const overviewHref = ROLE_DASHBOARD_PATHS[role] as Route;
  return DASHBOARD_NAV_ITEMS.filter((item) => item.allowedRoles.includes(role)).map(
    (item) => (item.id === 'overview' ? { ...item, href: overviewHref } : item)
  );
}
