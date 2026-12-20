import Link from 'next/link';
import type { FooterColumnGroup } from './footer-data';

interface FooterLinkColumnProps {
  group: FooterColumnGroup;
}

export function FooterLinkColumn({ group }: FooterLinkColumnProps) {
  return (
    <div className="space-y-3 text-center lg:text-left">
      <h3 className="inline-block border-b border-[#f5c542]/50 pb-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-white">
        {group.title}
      </h3>
      <ul className="space-y-2 text-xs text-white/75">
        {group.links.map((link) => (
          <li key={link.label}>
            <Link
              href={link.href}
              className="transition-colors duration-200 hover:text-[#fce7a2]"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
