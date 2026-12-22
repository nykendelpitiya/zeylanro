import {
  FeaturedPackagesSection,
  FleetPreviewSection,
  HeroSection,
  PopularDestinationsSection,
  TestimonialsSection,
  TourThemesSection,
  TravelJournalSection,
  WelcomeSection,
} from '@/features/home';

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <WelcomeSection />
      <TourThemesSection />
      <PopularDestinationsSection />
      <FeaturedPackagesSection />
      <FleetPreviewSection />
      <TestimonialsSection />
      <TravelJournalSection />
    </>
  );
}
