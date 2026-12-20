import { BrandHeaderBand } from './BrandHeaderBand';
import { MainNavBar } from './MainNavBar';
import { TopUtilityBar } from './TopUtilityBar';

/**
 * 3-Tier Public Navbar Composition Root (Server Component).
 */
export function PublicNavbar() {
  return (
    <header className="w-full">
      <TopUtilityBar />
      <BrandHeaderBand />
      <MainNavBar />
    </header>
  );
}
