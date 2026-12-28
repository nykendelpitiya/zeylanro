import type { Metadata } from 'next';
import { PageHeroBanner } from '@/components/common/PageHeroBanner';
import {
  CheckCircle2,
  Clock,
  Globe,
  MapPin,
  ShieldCheck,
} from '@/components/icons';
import { ContactInquiryForm } from '@/features/catalog/components/ContactInquiryForm';

export const metadata: Metadata = {
  title: 'Contact & Inquiry — ZEYLANRO Travels',
  description:
    'Send a custom Sri Lanka tour inquiry to our Colombo travel specialists. Get a tailored private itinerary and transparent quotation within 12 hours.',
};

const CONCIERGE_PROMISES = [
  'Our Colombo team replies within 12 hours',
  'Private A/C vehicle matched to your group and bags',
  'No forced shop stops on any trip',
] as const;

export default function ContactPage() {
  return (
    <div>
      <PageHeroBanner
        page="contact"
        title="Contact Us"
        subtitle="Have a question about traveling in Sri Lanka? Send us a message or chat with our Colombo team on WhatsApp."
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
          {/* Left 8 Cols: Luxury Multi-Section Inquiry Form */}
          <div className="card-surface overflow-hidden lg:col-span-8">
            <div
              aria-hidden="true"
              className="h-[3px] w-full bg-gradient-to-r from-brand via-[#f5c542] to-brand"
            />
            <div className="p-6 sm:p-8 lg:p-10">
              <div className="mb-8 text-center sm:text-left">
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand dark:text-[#f29ea7]">
                  Send a Message
                </p>
                <h2 className="mt-1.5 font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  How Can We Help?
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                  Fill in your details below and our team in Colombo will reply within 12 hours.
                </p>
              </div>

              <ContactInquiryForm />
            </div>
          </div>

          {/* Right 4 Cols: Sticky Colombo Concierge Sidebar */}
          <aside className="space-y-6 lg:sticky lg:top-28 lg:col-span-4">
            {/* Direct Contact Card */}
            <div className="card-surface overflow-hidden">
              <div
                aria-hidden="true"
                className="h-[3px] w-full bg-gradient-to-r from-brand via-[#f5c542] to-brand"
              />
              <div className="p-6">
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-brand dark:text-[#f29ea7]">
                  Colombo Operations Desk
                </p>
                <h3 className="mt-1 font-serif text-xl font-bold text-foreground">
                  Direct Channels
                </h3>

                <div className="mt-5 space-y-4 text-sm">
                  <div className="flex items-start gap-3.5">
                    <div className="flex size-9 shrink-0 items-center justify-center border border-brand/20 bg-brand/[0.05] text-brand dark:border-[#f5c542]/25 dark:text-[#f5c542]">
                      <MapPin className="size-4" />
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                        Head Office
                      </p>
                      <p className="mt-0.5 font-semibold text-foreground">
                        Colombo, Sri Lanka
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="flex size-9 shrink-0 items-center justify-center border border-brand/20 bg-brand/[0.05] text-brand dark:border-[#f5c542]/25 dark:text-[#f5c542]">
                      <Clock className="size-4" />
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                        Phone &amp; WhatsApp
                      </p>
                      <p className="mt-0.5 font-semibold text-foreground">
                        0742056697 (+94 74 205 6697)
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="flex size-9 shrink-0 items-center justify-center border border-brand/20 bg-brand/[0.05] text-brand dark:border-[#f5c542]/25 dark:text-[#f5c542]">
                      <Globe className="size-4" />
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                        Email
                      </p>
                      <p className="mt-0.5 font-semibold text-foreground">
                        hello@zeylanro.com
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 border-t border-border/70 pt-6">
                  <a
                    href="https://wa.me/94742056697?text=Hello%20ZEYLANRO!%20I%20would%20like%20help%20planning%20a%20Sri%20Lanka%20tour."
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-architectural-whatsapp inline-flex h-11 w-full items-center justify-center bg-[#1f7a4c] px-5 text-xs font-semibold uppercase tracking-[0.16em] text-white hover:bg-[#19663f]"
                  >
                    WhatsApp Click-to-Chat
                  </a>
                </div>
              </div>
            </div>

            {/* ZEYLANRO Concierge Promise Card */}
            <div className="card-surface overflow-hidden">
              <div
                aria-hidden="true"
                className="h-[3px] w-full bg-gradient-to-r from-brand via-[#f5c542] to-brand"
              />
              <div className="p-6">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="size-4 text-brand dark:text-[#f5c542]" />
                  <h3 className="font-serif text-lg font-bold text-foreground">
                    The ZEYLANRO Promise
                  </h3>
                </div>
                <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-foreground/90">
                  {CONCIERGE_PROMISES.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-brand dark:text-[#f5c542]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Operating Hours */}
            <div className="card-surface overflow-hidden">
              <div
                aria-hidden="true"
                className="h-[3px] w-full bg-gradient-to-r from-brand via-[#f5c542] to-brand"
              />
              <div className="p-6">
                <h3 className="font-serif text-lg font-bold text-foreground">
                  Operating Hours (Sri Lanka Time)
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  Monday – Sunday: <strong className="text-foreground">08:00 – 21:00</strong>{' '}
                  (IST / UTC+5:30). Active guests in Sri Lanka receive{' '}
                  <strong className="text-foreground">24/7 emergency concierge support</strong>.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
