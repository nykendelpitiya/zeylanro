import type { Metadata } from 'next';
import Link from 'next/link';
import { Phone } from 'lucide-react';
import { HeroFeatureBar, type HeroFeatureBarItem } from '@/components/common/HeroFeatureBar';
import { PageHeroBanner } from '@/components/common/PageHeroBanner';
import {
  CheckCircle2,
  Compass,
  ShieldCheck,
  Users,
} from '@/components/icons';

export const metadata: Metadata = {
  title: 'About ZEYLANRO Travels & Zero-Commission Pledge',
  description:
    'Discover ZEYLANRO Travels — Colombo-based private Sri Lanka tour specialists committed to authentic journeys and our Zero-Commission Tourist Detour Pledge.',
};

const PLEDGE_POINTS = [
  'No unwanted stops at spice gardens, gem shops, or souvenir stores.',
  'Clear online quotes showing your vehicle, route, and what is included.',
  'Fairly paid, licensed local drivers who focus only on your trip.',
  'Your day belongs to you — stay longer where you like or skip any stop.',
] as const;

const PILLARS: readonly HeroFeatureBarItem[] = [
  {
    icon: Compass,
    label: 'Colombo Team',
    value: 'Local Knowledge',
    detail: 'Honest advice on weather, best travel routes, and great places to stay.',
  },
  {
    icon: ShieldCheck,
    label: 'Honest Travel',
    value: 'No Shop Detours',
    detail: 'We never take you to commission shops — your time is spent enjoying the trip.',
  },
  {
    icon: Users,
    label: 'Private Rides',
    value: 'Clean Vehicles',
    detail: 'Well-kept cars, SUVs, and vans driven by polite, licensed local drivers.',
  },
  {
    icon: Phone,
    label: 'Always Here',
    value: '24/7 WhatsApp Support',
    detail: 'Stay in touch with our team from airport pickup until your flight home.',
  },
] as const;

export default function AboutPage() {
  return (
    <div>
      <PageHeroBanner
        page="about"
        title="About ZEYLANRO Travels"
        subtitle="A Colombo-based travel team offering private Sri Lanka tours with honest pricing and personal care."
        hasFloatingBar
      />

      {/* Elevated Signature Four Pillars Bar */}
      <HeroFeatureBar items={PILLARS} className="mb-14 lg:mb-16" />

      {/* Zero-Commission Pledge Section */}
      <section
        id="pledge"
        className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24"
      >
        <div className="card-surface overflow-hidden">
          <div
            aria-hidden="true"
            className="h-[3px] w-full bg-gradient-to-r from-brand via-[#f5c542] to-brand"
          />
          <div className="grid gap-8 p-8 sm:p-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand dark:text-[#f29ea7]">
                Our Promise
              </p>
              <h2 className="mt-2 font-serif text-3xl font-bold text-foreground">
                No-Commission Detour Promise
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Many cheap tours in Sri Lanka take guests to commission shops to make extra money.
                At ZEYLANRO, we strictly ban forced shop stops on every trip.
              </p>
              <div className="mt-6 flex flex-wrap gap-4">
                <Link
                  href="/packages"
                  className="btn-architectural inline-flex h-10 items-center bg-brand px-5 text-xs font-semibold uppercase tracking-[0.16em] text-white hover:bg-brand-dark"
                >
                  Explore Tour Packages
                </Link>
                <Link
                  href="/contact"
                  className="btn-architectural-outline inline-flex h-10 items-center border border-border bg-background px-5 text-xs font-semibold uppercase tracking-[0.16em] text-foreground hover:border-brand hover:text-brand"
                >
                  Speak With Our Team
                </Link>
              </div>
            </div>

            <div className="space-y-3 lg:col-span-7">
              {PLEDGE_POINTS.map((point) => (
                <div
                  key={point}
                  className="flex items-start gap-3 border border-border/80 bg-background p-4"
                >
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-brand dark:text-[#f5c542]" />
                  <p className="text-sm font-medium text-foreground">{point}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
