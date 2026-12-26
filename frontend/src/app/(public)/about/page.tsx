import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHeroBanner } from '@/components/common/PageHeroBanner';
import {
  CheckCircle2,
  Compass,
  ShieldCheck,
  Sparkles,
  Users,
} from '@/components/icons';

export const metadata: Metadata = {
  title: 'About ZEYLANRO Travels & Zero-Commission Pledge',
  description:
    'Discover ZEYLANRO Travels — Colombo-based private Sri Lanka tour specialists committed to authentic journeys and our Zero-Commission Tourist Detour Pledge.',
};

const PLEDGE_POINTS = [
  'Zero unrequested spice-garden, gem-shop, or batik-factory detours.',
  'Transparent itemized quotations showing exact vehicle, hotel, and guide allocations.',
  'Licensed SLTDA chauffeur-guides compensated fairly — never reliant on shop commissions.',
  'Your itinerary belongs solely to you: linger longer at a waterfall or skip any stop freely.',
] as const;

const PILLARS = [
  {
    icon: Compass,
    title: 'Local Sri Lankan Expertise',
    body: 'Designed from our Colombo operations desk with first-hand knowledge of monsoon windows, scenic hill-country timings, and boutique stays.',
  },
  {
    icon: ShieldCheck,
    title: 'Zero-Commission Ethics',
    body: 'We pioneered a strict no-commission detour policy so every hour of your holiday is spent experiencing Sri Lanka, not sales rooms.',
  },
  {
    icon: Users,
    title: 'Private Fleet & Chauffeurs',
    body: 'Well-maintained sedans, KDH luxury vans, and safari-ready transfers driven by courteous, English-speaking professionals.',
  },
  {
    icon: Sparkles,
    title: '24/7 WhatsApp Concierge',
    body: 'From airport arrival in Katunayake to your final departure transfer, a dedicated travel coordinator monitors your journey live.',
  },
] as const;

export default function AboutPage() {
  return (
    <div>
      <PageHeroBanner
        page="about"
        title="Authentic Sri Lanka Journeys"
        subtitle="Founded in Colombo with one clear mission: private, deeply personal journeys across Ceylon backed by honest pricing and transparent operations."
      />

      {/* Four Pillars */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="border border-border bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand dark:hover:border-[#f29ea7]"
              >
                <div className="flex size-11 items-center justify-center bg-brand/10 text-brand dark:text-[#f5c542]">
                  <Icon className="size-5" />
                </div>
                <h2 className="mt-4 font-serif text-lg font-bold text-foreground">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {item.body}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Zero-Commission Pledge Section */}
      <section
        id="pledge"
        className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24"
      >
        <div className="border border-brand/30 bg-card p-8 sm:p-12">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand dark:text-[#f29ea7]">
                Our Promise To Every Guest
              </p>
              <h2 className="mt-2 font-serif text-3xl font-bold text-foreground">
                The Zero-Commission Tourist Detour Pledge
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Many budget tours in Sri Lanka quietly offset low transport quotes by steering
                travelers into commission-paying shops. ZEYLANRO formally bans this practice
                across every driver and itinerary.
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
