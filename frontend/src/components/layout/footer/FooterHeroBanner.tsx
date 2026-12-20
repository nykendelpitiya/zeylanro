import { FooterBannerImage } from './FooterBannerImage';

export function FooterHeroBanner() {
  return (
    <div className="relative isolate overflow-hidden border-t border-brand/30">
      {/* Dedicated Footer Banner Image */}
      <FooterBannerImage />

      {/* Atmospheric maroon-tinted dark scrim for crisp white typography */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#1f0609]/65 via-[#2e090e]/70 to-[#140608]/95"
      />

      <div className="relative mx-auto flex min-h-[260px] max-w-4xl flex-col items-center justify-center px-4 py-14 text-center sm:min-h-[300px] sm:px-6 sm:py-16 lg:px-8">
        <h2 className="font-serif text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-[42px]">
          Craft Your Tailor-Made Sri Lanka Journey
        </h2>

        <p className="mt-3.5 max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">
          Build your multi-stop itinerary, match the ideal vehicle for your passengers and
          luggage, and receive a transparent online quotation backed by our Zero-Commission
          Tourist Detour Pledge.
        </p>
      </div>
    </div>
  );
}
