import { FooterBannerImage } from './FooterBannerImage';

export function FooterHeroBanner() {
  return (
    <div className="relative isolate overflow-hidden border-t border-brand/30">
      {/* Dedicated Footer Banner Image */}
      <FooterBannerImage />

      {/* Subtle dark scrim so the footer banner photo stays vivid while keeping white text legible */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-black/25 via-black/20 to-[#140608]/60"
      />

      <div className="relative mx-auto flex min-h-[260px] max-w-4xl flex-col items-center justify-center px-4 py-14 text-center drop-shadow-sm sm:min-h-[300px] sm:px-6 sm:py-16 lg:px-8">
        <h2 className="font-serif text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
          Craft Your Tailor-Made Sri Lanka Journey
        </h2>

        <p className="mt-3.5 max-w-2xl text-xs leading-relaxed text-white/95 sm:text-sm lg:text-[15px]">
          Build your multi-stop itinerary, match the ideal vehicle for your passengers and
          luggage, and receive a transparent online quotation backed by our Zero-Commission
          Tourist Detour Pledge.
        </p>
      </div>
    </div>
  );
}
