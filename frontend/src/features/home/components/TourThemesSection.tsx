import { AdaptiveImage } from '@/components/common/AdaptiveImage';
import { EditorialLinkButton } from '@/components/common/EditorialLinkButton';
import { TRAVEL_THEMES } from '../config/home-data';
import { THEMES_BG_IMAGE } from '../data';

/**
 * Home Section 3: Clean Expanding Travel Theme Cards (Server Component).
 * Minimal card layout with title, short paragraph, and centered Read more button.
 */
export function TourThemesSection() {
  return (
    <section className="relative isolate overflow-hidden border-y border-white/10 bg-[#140608] py-20 text-white">
      {/* Full-Bleed Background Image (frontend/public/images/themes-bg.webp) */}
      <AdaptiveImage
        image={THEMES_BG_IMAGE}
        sizes="100vw"
        fallbackClassName="bg-[radial-gradient(ellipse_at_top,rgba(123,30,40,0.5),transparent_60%),linear-gradient(160deg,#1f080c_0%,#110507_100%)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/15 to-black/35"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:items-end sm:text-left">
          <div className="drop-shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#fce7a2]">
              Curated Travel Themes
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Explore Sri Lanka Your Way
            </h2>
          </div>
          <EditorialLinkButton href="/packages" tone="on-dark">
            Browse all packages
          </EditorialLinkButton>
        </div>

        {/* Clean Expanding Panels on Desktop, Crisp Cards on Mobile/iPad */}
        <div className="flex flex-col gap-4 lg:h-[420px] lg:flex-row">
          {TRAVEL_THEMES.map((theme) => (
            <div
              key={theme.id}
              className="group relative isolate flex min-h-[260px] flex-col justify-end overflow-hidden rounded-none border border-white/15 p-6 text-white shadow-sm transition-all duration-500 ease-out hover:-translate-y-1 hover:border-[#f5c542]/80 hover:shadow-lg lg:min-h-0 lg:flex-1 lg:hover:flex-[1.75]"
            >
              {/* Card Background Image + Fallback Gradient */}
              <AdaptiveImage
                image={theme.image}
                sizes="(max-width: 1024px) 100vw, 33vw"
                fallbackClassName={theme.fallbackGradient}
                className="transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent"
              />

              {/* Centered Editorial Content: Title, Short Paragraph & Read More */}
              <div className="relative flex flex-col items-center space-y-2.5 text-center">
                <h3 className="font-serif text-2xl font-bold text-white">
                  {theme.title}
                </h3>
                <p className="max-w-xs text-xs leading-relaxed text-white/85 sm:text-sm">
                  {theme.description}
                </p>
                <div className="pt-2">
                  <EditorialLinkButton href={theme.href} tone="on-dark">
                    Read more
                  </EditorialLinkButton>
                </div>
              </div>

              {/* Consistent Maroon-Gold Bottom Accent Line on Hover */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-brand via-[#f5c542] to-brand opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
