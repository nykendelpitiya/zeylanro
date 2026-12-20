import { BrandHeaderBand } from './BrandHeaderBand';
import { MainNavBar } from './MainNavBar';
import { TopUtilityBar } from './TopUtilityBar';

export function PublicNavbar() {
  return (
    <>
      <header className="w-full">
        <TopUtilityBar />
        <BrandHeaderBand />
      </header>
      <MainNavBar />
    </>
  );
}
