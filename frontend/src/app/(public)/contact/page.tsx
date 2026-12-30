import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Clock, Compass, Mail, MapPin, Phone } from 'lucide-react';
import { PageHeroBanner } from '@/components/common/PageHeroBanner';
import { ContactFormCard } from '@/features/contact/components/ContactFormCard';

export const metadata: Metadata = {
  title: 'Contact Us',
  description:
    'Have a question about Sri Lanka tours, private vehicles, or custom routes? Contact ZEYLANRO Travels in Colombo and receive a direct email reply within 2–4 hours.',
};

export default function ContactPage() {
  return (
    <div className="bg-background">
      <PageHeroBanner
        page="contact"
        title="Contact Us"
        subtitle="Have a question about Sri Lanka tours, airport transfers, or custom itineraries? Our Colombo team is here to help."
      />

      <section className="mx-auto max-w-6xl space-y-8 px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        {/* Split Two-Panel Architectural Contact Card */}
        <div className="overflow-hidden border border-border/80 bg-card shadow-xl">
          <div
            aria-hidden="true"
            className="h-[3px] w-full bg-gradient-to-r from-brand via-[#f5c542] to-brand"
          />

          <div className="grid grid-cols-1 md:grid-cols-12">
            {/* Left Maroon Panel: LET'S TALK + Direct Contact Details (4/8 split on iPad Mini, 5/7 on Desktop) */}
            <div className="relative flex flex-col justify-between gap-7 bg-gradient-to-b from-[#6e1620] via-[#5a111a] to-[#460c13] p-8 text-white sm:p-10 md:col-span-4 md:p-7 lg:col-span-5 lg:p-11">
              <div>
                <h2 className="font-serif text-5xl font-bold leading-[1.02] tracking-tight text-white md:text-[42px] lg:text-6xl">
                  <span className="block">LET&apos;S</span>
                  <span className="mt-1 block pl-6 md:pl-5 lg:pl-8">TALK</span>
                </h2>

                <p className="mt-5 text-[15px] leading-[1.7] text-white/85 md:text-[13px] md:leading-[1.7] lg:mt-6 lg:text-[15px] lg:leading-[1.75]">
                  Speak directly with our Colombo travel specialists about itineraries, private
                  vehicles, or any questions before your journey.
                </p>
              </div>

              {/* Direct Contact Rows distributed cleanly down to the bottom */}
              <div className="divide-y divide-white/15">
                <div className="flex items-start gap-3 pb-5 lg:gap-4">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10 text-[#f5c542] lg:size-10">
                    <MapPin className="size-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-white lg:text-xs">
                      Office Location
                    </p>
                    <p className="mt-1 text-xs text-white/80 lg:text-sm">
                      Colombo, Sri Lanka
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 py-5 lg:gap-4">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10 text-[#f5c542] lg:size-10">
                    <Mail className="size-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-white lg:text-xs">
                      Official Email
                    </p>
                    <a
                      href="mailto:hello@zeylanro.com"
                      className="mt-1 block break-all text-xs text-white/85 transition-colors hover:text-[#f5c542] lg:text-sm"
                    >
                      hello@zeylanro.com
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3 py-5 lg:gap-4">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10 text-[#f5c542] lg:size-10">
                    <Phone className="size-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-white lg:text-xs">
                      Phone &amp; WhatsApp
                    </p>
                    <p className="mt-1 text-xs text-white/85 lg:text-sm">
                      +94 74 205 6697
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 pt-5 lg:gap-4">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10 text-[#f5c542] lg:size-10">
                    <Clock className="size-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-white lg:text-xs">
                      Opening Hours
                    </p>
                    <p className="mt-1 text-xs text-white/80 lg:text-sm">
                      Mon – Sun · 8:00 AM – 9:00 PM (IST)
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right White Panel: Balanced 7-Field Form Stretching Full Height */}
            <div className="flex flex-col bg-card p-8 sm:p-10 md:col-span-8 md:p-7 lg:col-span-7 lg:p-11">
              <div className="mb-6 text-center md:text-left lg:mb-7">
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand dark:text-[#f29ea7]">
                  Send a Message
                </p>
                <h3 className="mt-1 font-serif text-2xl font-bold text-foreground lg:text-3xl">
                  We&apos;d Love to Hear From You
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  Complete the short form below — our team will reply directly to your email.
                </p>
              </div>

              <ContactFormCard />
            </div>
          </div>
        </div>

        {/* Smart Trip Planner Redirect Callout Banner */}
        <div className="flex flex-col items-center justify-between gap-4 border border-border bg-[#FAF6F0] px-6 py-5 text-center sm:flex-row sm:text-left dark:bg-card">
          <div className="flex flex-col items-center gap-3 sm:flex-row">
            <div className="flex size-10 shrink-0 items-center justify-center border border-brand/25 bg-brand/10 text-brand dark:border-[#f5c542]/30 dark:text-[#f5c542]">
              <Compass className="size-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">
                Planning a multi-stop Sri Lanka tour?
              </p>
              <p className="text-xs text-muted-foreground">
                Use our Smart Trip Planner for instant vehicle &amp; luggage matching.
              </p>
            </div>
          </div>
          <Link
            href="/planner"
            className="btn-architectural inline-flex shrink-0 items-center gap-2 bg-brand px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] text-white"
          >
            Open Smart Trip Planner
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
