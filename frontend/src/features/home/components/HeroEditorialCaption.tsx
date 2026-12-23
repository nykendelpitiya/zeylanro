/**
 * Editorial Hero Typography Overlay.
 * Single-line Playfair serif main headline + Ceylon gold brush script, anchored cleanly
 * in the bottom-left corner on tablet/desktop (below the center arrow zone) and centered on mobile.
 */
export function HeroEditorialCaption() {
  return (
    <>
      {/* Soft Directional Scrim so text stays razor-sharp across all 6 hero photos */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-black/75 via-black/30 to-transparent sm:bg-gradient-to-tr sm:from-black/75 sm:via-black/25 sm:to-transparent"
      />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20">
        <div className="flex w-full flex-col items-center px-5 pb-20 text-center sm:items-start sm:px-8 sm:pb-10 sm:text-left lg:px-12 lg:pb-12">
          <h1 className="drop-shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
            <span className="block font-serif text-2xl font-bold leading-[1.08] tracking-tight text-white sm:whitespace-nowrap sm:text-4xl md:text-5xl lg:text-[54px]">
              Timeless Island Journeys.
            </span>
            <span
              style={{ fontFamily: 'var(--font-dancing-script), cursive' }}
              className="mt-0.5 block font-script text-3xl font-bold leading-[1.12] text-[#f5c542] drop-shadow-[0_3px_14px_rgba(0,0,0,0.6)] sm:text-5xl md:text-[56px] lg:text-[62px]"
            >
              Experience True Ceylon.
            </span>
          </h1>

          <p className="mt-2.5 max-w-xs text-xs font-medium leading-relaxed text-white/95 drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] sm:mt-3 sm:max-w-lg sm:text-sm lg:text-[15px]">
            Tailor-made private journeys across Sri Lanka—crafted with island warmth,
            verified comfort, and genuine local care.
          </p>
        </div>
      </div>
    </>
  );
}
