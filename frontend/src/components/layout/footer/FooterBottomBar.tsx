import Image from 'next/image';
import Link from 'next/link';
import { FOOTER_BOTTOM_LINKS } from './footer-data';

export function FooterBottomBar() {
  const year = new Date().getFullYear();

  return (
    <div className="border-t border-white/10 bg-[#0d0405]">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 py-7 sm:px-6 lg:flex-row lg:px-8">
        {/* Left: Utility Links + Copyright (Centered on mobile/iPad, Left-aligned on desktop) */}
        <div className="flex flex-col items-center gap-2.5 text-center lg:items-start lg:text-left">
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-white/75 lg:justify-start"
          >
            {FOOTER_BOTTOM_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="transition-colors hover:text-[#fce7a2]"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <p className="text-[11px] text-white/50">
            © {year} ZEYLANRO Travels, Sri Lanka. All rights reserved.
          </p>
        </div>

        {/* Right: Combined SVG Brand Logo */}
        <Link
          href="/"
          aria-label="ZEYLANRO Travels Home"
          className="shrink-0 opacity-95 transition-opacity hover:opacity-100"
        >
          <Image
            src="/images/zeylanro-logo.svg"
            alt="ZEYLANRO Travels Logo"
            width={360}
            height={72}
            className="h-12 w-auto max-w-[230px] object-contain sm:h-14 sm:max-w-[280px]"
          />
        </Link>
      </div>
    </div>
  );
}
