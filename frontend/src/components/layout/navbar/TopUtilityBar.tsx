import { IconAsset } from '@/components/common/IconAsset';
import { SocialIconLinks } from '@/components/common/SocialIconLinks';
import { CurrencySelector, LanguageSelector } from '@/components/preferences';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { SITE_CONTACT, SOCIAL_LINKS } from './nav-links';

/**
 * Tier 1: Top maroon utility bar with contact details, social icons,
 * currency/language selectors, and Light/Dark theme switch.
 */
export function TopUtilityBar() {
  return (
    <div className="bg-brand text-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2 text-xs sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="hidden md:inline-flex items-center gap-1.5 text-white/95">
            <IconAsset src="/icons/map-location.svg" size={15} className="size-3.5" />
            <span>{SITE_CONTACT.address}</span>
          </span>
          <a
            href={SITE_CONTACT.phoneHref}
            className="inline-flex items-center gap-1.5 text-white/95 transition-opacity hover:opacity-80"
          >
            <IconAsset src="/icons/phone.svg" size={14} className="size-3.5" />
            <span>{SITE_CONTACT.phone}</span>
          </a>
          <a
            href={SITE_CONTACT.emailHref}
            className="hidden sm:inline-flex items-center gap-1.5 text-white/95 transition-opacity hover:opacity-80"
          >
            <IconAsset src="/icons/envelope-open.svg" size={15} className="size-3.5" />
            <span>{SITE_CONTACT.email}</span>
          </a>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <SocialIconLinks items={SOCIAL_LINKS} className="hidden xl:flex mr-1" />
          <CurrencySelector variant="topbar" />
          <LanguageSelector variant="topbar" />
          <ThemeToggle />
        </div>
      </div>
    </div>
  );
}
