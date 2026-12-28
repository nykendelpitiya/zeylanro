'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Route } from 'next';
import { ArrowRight } from 'lucide-react';
import { AdaptiveImage } from '@/components/common/AdaptiveImage';
import { EditorialLinkButton } from '@/components/common/EditorialLinkButton';
import {
  EXPERIENCES_BG_IMAGE,
  SIGNATURE_EXPERIENCE_IMAGES,
  type SignatureExperienceImageKey,
} from '@/data';
import { cn } from '@/lib/utils';

interface SignatureExperienceItem {
  readonly key: SignatureExperienceImageKey;
  readonly shortLabel: string;
  readonly title: string;
  readonly location: string;
  readonly note: string;
  readonly href: Route;
}

const SIGNATURE_EXPERIENCES: readonly SignatureExperienceItem[] = [
  {
    key: 'blueTrain',
    shortLabel: 'Blue Train',
    title: 'Blue Train Through the Tea Hills',
    location: 'Ella & Hill Country',
    note: 'Ride past misty tea hills while your driver carries your bags ahead to Ella.',
    href: '/destinations/ella' as Route,
  },
  {
    key: 'leopardSafari',
    shortLabel: 'Leopard Safari',
    title: 'Morning Leopard Safari',
    location: 'Yala National Park',
    note: 'Head into Yala at sunrise in a private 4x4 jeep to spot leopards and elephants.',
    href: '/destinations/yala' as Route,
  },
  {
    key: 'sigiriyaSunrise',
    shortLabel: 'Sigiriya Rock',
    title: 'Sunrise at Sigiriya Rock',
    location: 'Cultural Triangle',
    note: 'Climb the ancient rock palace early for cool morning air and wide jungle views.',
    href: '/destinations/sigiriya' as Route,
  },
  {
    key: 'galleSunset',
    shortLabel: 'Galle Fort',
    title: 'Sunset Walk in Galle Fort',
    location: 'Southern Coast',
    note: 'Walk along quiet stone lanes, old Dutch walls, and ocean views at golden hour.',
    href: '/destinations/galle' as Route,
  },
  {
    key: 'mirissaWhales',
    shortLabel: 'Whale Watching',
    title: 'Whale Watching in Mirissa',
    location: 'South Coast',
    note: 'Sail out on calm morning waters to see blue whales and dolphins up close.',
    href: '/destinations/mirissa' as Route,
  },
] as const;

/**
 * Home Section 3: Expanding Cinema Panels Gallery.
 * Five tall vertical photo panels that smoothly expand on hover over a
 * clear full-bleed backdrop from src/data/experience-images.ts.
 */
export function SignatureExperiencesSection() {
  const [activeIndex, setActiveIndex] = useState<number>(0);

  return (
    <section className="relative isolate overflow-hidden border-y border-white/10 bg-[#140709] py-20 text-white sm:py-24">
      {/* Full-Bleed Clear Background Photo (replaceable in src/data/experience-images.ts) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-20 overflow-hidden">
        <AdaptiveImage
          image={EXPERIENCES_BG_IMAGE}
          sizes="100vw"
          fallbackClassName="bg-[radial-gradient(circle_at_75%_25%,rgba(245,197,66,0.2),transparent_55%),linear-gradient(145deg,#3b1017_0%,#140608_100%)]"
          className="h-full w-full object-cover"
        />
      </div>

      {/* Light Scrim Matching Other Full-Bleed Background Sections */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-black/35 via-black/20 to-black/40"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-10 flex flex-col items-center justify-between gap-4 text-center md:flex-row md:items-end md:text-left">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#f5c542]">
              Sri Lanka Highlights
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Five Moments You Shouldn&apos;t Miss
            </h2>
          </div>
          <EditorialLinkButton href="/destinations" tone="on-dark">
            See All Places
          </EditorialLinkButton>
        </div>

        {/* Desktop & Large Tablet: Interactive 5-Panel Expanding Cinema Gallery */}
        <div className="hidden h-[470px] gap-3 lg:flex xl:h-[510px]">
          {SIGNATURE_EXPERIENCES.map((item, idx) => {
            const isActive = idx === activeIndex;
            const img = SIGNATURE_EXPERIENCE_IMAGES[item.key];
            return (
              <Link
                key={item.key}
                href={item.href}
                onMouseEnter={() => setActiveIndex(idx)}
                onFocus={() => setActiveIndex(idx)}
                className={cn(
                  'group relative block h-full cursor-pointer overflow-hidden border transition-[flex-grow,border-color] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]',
                  isActive
                    ? 'flex-[3.6] border-[#f5c542]/70 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)]'
                    : 'flex-[0.85] border-white/15 hover:border-white/40'
                )}
              >
                <AdaptiveImage
                  image={img}
                  sizes="(max-width: 1280px) 45vw, 560px"
                  fallbackClassName="bg-[linear-gradient(155deg,#5a1620_0%,#140608_100%)]"
                  className={cn(
                    'h-full w-full object-cover transition-transform duration-1000 ease-out',
                    isActive ? 'scale-100' : 'scale-110 brightness-75 group-hover:brightness-90'
                  )}
                />

                <div
                  aria-hidden="true"
                  className={cn(
                    'pointer-events-none absolute inset-0 transition-opacity duration-500',
                    isActive
                      ? 'bg-gradient-to-t from-black/85 via-black/25 to-transparent opacity-100'
                      : 'bg-gradient-to-t from-black/80 via-black/35 to-black/20 opacity-95'
                  )}
                />

                <div
                  aria-hidden="true"
                  className={cn(
                    'pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-brand via-[#f5c542] to-brand transition-opacity duration-500',
                    isActive ? 'opacity-100' : 'opacity-0'
                  )}
                />

                {/* Collapsed Vertical Label */}
                <div
                  aria-hidden={isActive}
                  className={cn(
                    'pointer-events-none absolute inset-0 flex flex-col items-center justify-end pb-7 transition-opacity duration-300',
                    isActive ? 'opacity-0' : 'opacity-100'
                  )}
                >
                  <span className="[writing-mode:vertical-rl] rotate-180 font-serif text-base font-bold tracking-wide text-white/95 drop-shadow-sm">
                    {item.shortLabel}
                  </span>
                </div>

                {/* Expanded Editorial Content */}
                <div
                  className={cn(
                    'absolute inset-x-0 bottom-0 p-7 transition-all duration-500',
                    isActive
                      ? 'translate-y-0 opacity-100 delay-150'
                      : 'pointer-events-none translate-y-4 opacity-0'
                  )}
                >
                  <h3 className="max-w-md font-serif text-2xl font-bold leading-snug text-white xl:text-3xl">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 max-w-md text-sm leading-relaxed text-white/85">
                    {item.note}
                  </p>
                  <div className="mt-5">
                    <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors group-hover:text-[#fce7a2]">
                      <span className="border-b-2 border-[#f5c542] pb-0.5">
                        Explore Place
                      </span>
                      <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Mobile & Tablet: Vertical Expanding Cinema Panels (Mirrors Desktop Accordion) */}
        <div className="flex flex-col gap-2.5 lg:hidden">
          {SIGNATURE_EXPERIENCES.map((item, idx) => {
            const isActive = idx === activeIndex;
            const img = SIGNATURE_EXPERIENCE_IMAGES[item.key];
            return (
              <div
                key={item.key}
                className={cn(
                  'relative overflow-hidden border transition-[height,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
                  isActive
                    ? 'h-[340px] border-[#f5c542]/70 shadow-[0_20px_50px_-16px_rgba(0,0,0,0.85)] sm:h-[380px]'
                    : 'h-[62px] border-white/20 sm:h-[70px]'
                )}
              >
                <AdaptiveImage
                  image={img}
                  sizes="(max-width: 1024px) 100vw, 640px"
                  fallbackClassName="bg-[linear-gradient(155deg,#5a1620_0%,#140608_100%)]"
                  className={cn(
                    'h-full w-full object-cover transition-all duration-700 ease-out',
                    isActive ? 'scale-100 brightness-100' : 'scale-105 brightness-[0.65]'
                  )}
                />

                {/* Photo Scrim */}
                <div
                  aria-hidden="true"
                  className={cn(
                    'pointer-events-none absolute inset-0 transition-opacity duration-500',
                    isActive
                      ? 'bg-gradient-to-t from-black/88 via-black/30 to-transparent'
                      : 'bg-gradient-to-r from-black/75 via-black/45 to-black/60'
                  )}
                />

                {/* Signature Maroon-Gold Top Accent Bar on Active Panel */}
                <div
                  aria-hidden="true"
                  className={cn(
                    'pointer-events-none absolute inset-x-0 top-0 z-20 h-[3px] bg-gradient-to-r from-brand via-[#f5c542] to-brand transition-opacity duration-500',
                    isActive ? 'opacity-100' : 'opacity-0'
                  )}
                />

                {/* Collapsed Strip Trigger (Tap to Expand) */}
                {!isActive && (
                  <button
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-expanded={false}
                    className="absolute inset-0 z-10 flex w-full cursor-pointer items-center px-5 text-left transition-colors active:bg-white/5 sm:px-6"
                  >
                    <span className="font-serif text-base font-bold tracking-wide text-white/95 drop-shadow-xs sm:text-lg">
                      {item.shortLabel}
                    </span>
                  </button>
                )}

                {/* Expanded Editorial Panel (Tap to Open Destination Page) */}
                <Link
                  href={item.href}
                  aria-hidden={!isActive}
                  tabIndex={isActive ? 0 : -1}
                  className={cn(
                    'group/mobile-link absolute inset-0 z-10 flex flex-col justify-end p-5 transition-all duration-500 sm:p-6',
                    isActive
                      ? 'translate-y-0 opacity-100 delay-100'
                      : 'pointer-events-none translate-y-3 opacity-0'
                  )}
                >
                  <h3 className="max-w-sm font-serif text-2xl font-bold leading-snug text-white sm:text-3xl">
                    {item.title}
                  </h3>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-white/85">
                    {item.note}
                  </p>
                  <div className="mt-4">
                    <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors group-hover/mobile-link:text-[#fce7a2]">
                      <span className="border-b-2 border-[#f5c542] pb-0.5">
                        Explore Place
                      </span>
                      <ArrowRight className="size-3.5 transition-transform duration-200 group-hover/mobile-link:translate-x-1" />
                    </span>
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
