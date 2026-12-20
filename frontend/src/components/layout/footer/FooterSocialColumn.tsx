import { IconAsset } from '@/components/common/IconAsset';
import { SITE_CONTACT } from '@/components/layout/navbar';
import { FOOTER_SOCIAL_LINKS } from './footer-data';

export function FooterSocialColumn() {
  return (
    <div className="flex flex-col items-center text-center border-t border-white/10 pt-8 lg:border-t-0 lg:border-l lg:border-white/15 lg:pt-0 lg:pl-10">
      <p className="text-xs font-medium tracking-[0.16em] text-white/90 uppercase">
        Follow Us
      </p>

      {/* Outlined circular social icons matching reference aesthetic */}
      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        {FOOTER_SOCIAL_LINKS.map((item) => {
          const isExternal = item.href.startsWith('http');
          return (
            <a
              key={item.label}
              href={item.href}
              target={isExternal ? '_blank' : undefined}
              rel={isExternal ? 'noopener noreferrer' : undefined}
              aria-label={item.label}
              className="group inline-flex size-10 items-center justify-center rounded-full border border-white/30 bg-white/5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#f5c542] hover:bg-brand"
            >
              <IconAsset
                src={item.icon}
                size={15}
                className="size-3.5 opacity-90 transition-opacity group-hover:opacity-100"
              />
            </a>
          );
        })}
      </div>

      {/* Direct Colombo Contact Details */}
      <div className="mt-7 w-full space-y-2 border-t border-white/10 pt-5 text-center text-xs text-white/75">
        <p className="inline-flex items-center justify-center gap-2">
          <IconAsset src="/icons/map-location.svg" size={14} className="size-3.5 opacity-80" />
          <span>{SITE_CONTACT.address}</span>
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5">
          <a
            href={SITE_CONTACT.phoneHref}
            className="inline-flex items-center gap-1.5 transition-colors hover:text-[#fce7a2]"
          >
            <IconAsset src="/icons/phone.svg" size={13} className="size-3 opacity-80" />
            <span>{SITE_CONTACT.phone}</span>
          </a>
          <a
            href={SITE_CONTACT.emailHref}
            className="inline-flex items-center gap-1.5 transition-colors hover:text-[#fce7a2]"
          >
            <IconAsset src="/icons/envelope-open.svg" size={14} className="size-3.5 opacity-80" />
            <span>{SITE_CONTACT.email}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
