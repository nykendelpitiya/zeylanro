import { FOOTER_DIRECTORY_COLUMNS } from './footer-data';
import { FooterLinkColumn } from './FooterLinkColumn';

export function FooterDirectoryGrid() {
  return (
    <div className="space-y-6 text-center lg:text-left">
      <p className="text-xs font-medium tracking-[0.12em] text-[#fce7a2]/90 uppercase">
        ZEYLANRO Sri Lanka Destinations
      </p>
      <div className="grid grid-cols-2 justify-items-center gap-x-6 gap-y-8 sm:grid-cols-3 md:grid-cols-5 lg:justify-items-start">
        {FOOTER_DIRECTORY_COLUMNS.map((group) => (
          <FooterLinkColumn key={group.title} group={group} />
        ))}
      </div>
    </div>
  );
}
