import type { Metadata } from 'next';
import {
  FeaturedPackagesSection,
  FleetPreviewSection,
  HeroSection,
  SeasonGuideSection,
  SignatureExperiencesSection,
  TestimonialsSection,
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
      <SignatureExperiencesSection />
      <SeasonGuideSection />
      <FeaturedPackagesSection />
      <FleetPreviewSection />
      <TestimonialsSection />
      <TravelJournalSection />
    </>
  );
}
