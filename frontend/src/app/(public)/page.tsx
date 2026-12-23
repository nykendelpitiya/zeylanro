import type { Metadata } from 'next';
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

export const metadata: Metadata = {
  title: 'ZEYLANRO Travels | Bespoke Sri Lanka Tours & Private Chauffeur Journeys',
  description:
    'Discover Sri Lanka with ZEYLANRO Travels. Explore curated heritage, hill country, wildlife, and coastal tours with verified private fleet specifications and zero-commission detours.',
};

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
