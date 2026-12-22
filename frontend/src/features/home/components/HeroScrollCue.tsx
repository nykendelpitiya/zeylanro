'use client';

/**
 * Bespoke ZEYLANRO Hero Scroll Button.
 * Rotating circular Ceylon compass-text seal surrounding a frosted maroon-gold medallion
 * with a gliding vertical diamond-crest plumb-line arrow.
 */
export function HeroScrollCue() {
  const handleScrollDown = () => {
    const target = document.getElementById('welcome-section');
    if (target) {
      const navOffset = window.innerWidth < 640 ? 48 : 64;
      const top = target.getBoundingClientRect().top + window.scrollY - navOffset;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    } else {
      window.scrollBy({ top: window.innerHeight * 0.75, behavior: 'smooth' });
    }
  };

  return (
    <button
      type="button"
      onClick={handleScrollDown}
      aria-label="Scroll down to explore Sri Lanka"
      className="group pointer-events-auto absolute bottom-2.5 left-1/2 z-40 flex size-14 -translate-x-1/2 touch-manipulation cursor-pointer items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5c542] sm:right-8 sm:bottom-9 sm:left-auto sm:size-[84px] sm:translate-x-0 lg:right-12 lg:bottom-11 lg:size-[92px]"
    >
      {/* Slowly Rotating Circular Typography Seal */}
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        className="absolute inset-0 size-full animate-[spin_18s_linear_infinite] text-[#fce7a2]/90 transition-colors duration-300 group-hover:text-[#f5c542]"
      >
        <defs>
          <path
            id="zeylanro-scroll-circle"
            d="M 50,50 m -38,0 a 38,38 0 1,1 76,0 a 38,38 0 1,1 -76,0"
          />
        </defs>
        <text
          fill="currentColor"
          className="font-brand text-[7.6px] font-semibold uppercase tracking-[0.22em]"
        >
          <textPath href="#zeylanro-scroll-circle" startOffset="0%">
            EXPLORE SRI LANKA • SCROLL DOWN •
          </textPath>
        </text>
      </svg>

      {/* Inner Frosted Medallion Core */}
      <span className="relative flex size-8 flex-col items-center justify-center rounded-full border border-[#f5c542]/55 bg-[#140608]/55 shadow-[0_6px_20px_rgba(0,0,0,0.45)] backdrop-blur-sm transition-all duration-300 group-hover:scale-105 group-hover:border-[#f5c542] group-hover:bg-brand sm:size-12 lg:size-[52px]">
        {/* Subtle Gold Diamond Crest + Gliding Downward Plumb-Line Arrow */}
        <span className="animate-scroll-glide flex flex-col items-center">
          <span
            aria-hidden="true"
            className="size-1 rotate-45 bg-[#f5c542] sm:size-1.5"
          />
          <span
            aria-hidden="true"
            className="h-2.5 w-px bg-gradient-to-b from-[#f5c542] to-white sm:h-3.5"
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 12 8"
            fill="none"
            className="-mt-1 size-2.5 text-white sm:size-3"
          >
            <path
              d="M1.5 1.5L6 6L10.5 1.5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="square"
            />
          </svg>
        </span>
      </span>
    </button>
  );
}
