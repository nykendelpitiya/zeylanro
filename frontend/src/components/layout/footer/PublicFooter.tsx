import { FooterBottomBar } from './FooterBottomBar';
import { FooterDirectoryGrid } from './FooterDirectoryGrid';
import { FooterHeroBanner } from './FooterHeroBanner';
import { FooterSocialColumn } from './FooterSocialColumn';

export function PublicFooter() {
  return (
    <footer className="mt-auto w-full bg-[#140608] text-white">
      {/* Tier 1: Full-Bleed Scenic Image CTA Banner */}
      <FooterHeroBanner />

      {/* Tier 2: Sri Lanka Directory Grid + Follow Us & Contact */}
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-8">
            <FooterDirectoryGrid />
          </div>
          <div className="lg:col-span-4">
            <FooterSocialColumn />
          </div>
        </div>
      </div>

      {/* Tier 3: Editorial Bottom Bar */}
      <FooterBottomBar />
    </footer>
  );
}
