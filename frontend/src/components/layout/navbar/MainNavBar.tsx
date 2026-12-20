import { PUBLIC_NAV_ITEMS } from './nav-links';
import { MobileNavDrawer } from './MobileNavDrawer';
import { NavMenuItem } from './NavMenuItem';
import { NavSearchButton } from './NavSearchButton';

/**
 * Tier 3: Sticky maroon navigation bar combining mobile drawer, desktop nav, and search.
 */
export function MainNavBar() {
  return (
    <div className="sticky top-0 z-40 bg-brand text-white shadow-sm">
      <div className="mx-auto flex h-12 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 lg:hidden">
          <MobileNavDrawer />
          <span className="text-xs font-semibold uppercase tracking-wider text-white/90">
            Menu
          </span>
        </div>

        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex flex-1 items-center justify-center gap-1"
        >
          {PUBLIC_NAV_ITEMS.map((item) => (
            <NavMenuItem key={item.label} item={item} />
          ))}
        </nav>

        <div className="flex items-center">
          <NavSearchButton />
        </div>
      </div>
    </div>
  );
}
