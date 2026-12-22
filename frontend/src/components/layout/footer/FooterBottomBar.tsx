import Image from 'next/image';
import Link from 'next/link';
import { FOOTER_BOTTOM_LINKS } from './footer-data';

export function FooterBottomBar() {
  const year = new Date().getFullYear();

  return (
    <div className="border-t border-white/10 bg-[#0d0405]">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 py-7 sm:px-6 lg:flex-row lg:px-8">
        {/* Left: Sculpted Brand Wordmark */}
        <Link href="/" className="shrink-0 text-center lg:text-left">
          <span className="block font-brand text-xl font-bold tracking-[0.16em] text-white uppercase">
            ZEYLANRO
          </span>
          <span className="block text-[9px] font-medium tracking-[0.22em] text-[#fce7a2]/80 uppercase">
            Sri Lanka Travels
          </span>
        </Link>

        {/* Center: Utility Links + Copyright */}
        <div className="flex flex-col items-center gap-2.5 text-center">
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-white/75"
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

        {/* Right: Transparent PNG Emblem (matching navbar logo size) */}
        <div className="relative h-12 w-28 shrink-0 opacity-95 sm:h-16 sm:w-40">
          <Image
            src="/images/zeylanro-logo.png"
            alt="ZEYLANRO Travels Emblem"
            fill
            sizes="(max-width: 640px) 112px, 160px"
            className="object-contain"
          />
        </div>
      </div>
    </div>
  );
}
