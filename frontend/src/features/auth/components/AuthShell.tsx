import type { ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { Route } from 'next';
import { ArrowLeft } from 'lucide-react';
import { AdaptiveImage } from '@/components/common/AdaptiveImage';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { AUTH_PANEL_BG_IMAGE } from '../data/auth-images';

interface AuthShellProps {
  title?: string;
  subtitle?: string;
  backHref?: Route;
  backLabel?: string;
  children: ReactNode;
}

export function AuthShell({
  title,
  subtitle,
  backHref,
  backLabel = 'Back',
  children,
}: AuthShellProps) {
  return (
    <div className="grid min-h-screen grid-cols-1 bg-background text-foreground xl:grid-cols-12">
      {/* Top on Mobile & all iPads (< xl), Left 5 Cols on Desktop (xl+): Dedicated Scenic Background Panel */}
      <aside className="relative flex min-h-[270px] flex-col justify-between gap-8 overflow-hidden bg-[#140608] px-5 py-6 text-white sm:min-h-[340px] sm:px-8 sm:py-8 lg:min-h-[380px] xl:col-span-5 xl:min-h-screen xl:p-12">
        <AdaptiveImage
          image={AUTH_PANEL_BG_IMAGE}
          priority
          sizes="(max-width: 1280px) 100vw, 42vw"
          fallbackClassName="bg-[radial-gradient(ellipse_at_top_right,rgba(245,197,66,0.22),transparent_58%),linear-gradient(165deg,#4e1018_0%,#7b1e28_48%,#160508_100%)]"
        />

        {/* Balanced Dark Scrim so custom photo stays vivid and text stays legible */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/50 via-black/25 to-[#140608]/85"
        />

        {/* Top Row: Combined SVG Brand Logo (+ ThemeToggle on mobile/iPad) */}
        <div className="relative z-10 flex items-center justify-between gap-3">
          <Link
            href="/"
            aria-label="ZEYLANRO Travels Home"
            className="group flex flex-col items-start transition-transform duration-300 hover:scale-[1.02]"
          >
            <Image
              src="/images/zeylanro-logo.svg"
              alt="ZEYLANRO Travels Logo"
              width={360}
              height={72}
              priority
              className="h-12 w-auto max-w-[210px] object-contain drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)] sm:h-14 sm:max-w-[260px]"
            />
            <span className="mt-1 text-[9px] font-semibold tracking-[0.24em] text-[#fce7a2] uppercase drop-shadow-xs sm:text-[10px]">
              Agency Portal
            </span>
          </Link>

          <div className="xl:hidden">
            <ThemeToggle />
          </div>
        </div>

        {/* Bottom Editorial Statement over Scenic Photo (Centered on mobile, left-aligned on sm+) */}
        <div className="relative z-10 mx-auto max-w-md space-y-2.5 text-center drop-shadow-[0_3px_14px_rgba(0,0,0,0.6)] sm:mx-0 sm:space-y-3.5 sm:text-left">
          <h2 className="font-serif text-2xl font-bold leading-[1.12] tracking-tight text-white sm:text-3xl xl:text-4xl">
            Manage Sri Lanka Journeys
            <span
              style={{ fontFamily: 'var(--font-dancing-script), cursive' }}
              className="mt-0.5 block font-script text-3xl font-bold text-[#f5c542] sm:mt-1 sm:text-4xl xl:text-[44px]"
            >
              With Complete Clarity.
            </span>
          </h2>

          <p className="text-xs leading-relaxed text-white/90 sm:text-sm">
            Access quotation requests, online quote builders, conflict-free fleet &amp; driver
            assignments, and real-time operational analytics from one secure workspace.
          </p>
        </div>
      </aside>

      {/* Bottom on Mobile & all iPads (< xl), Right 7 Cols on Desktop (xl+): Floating Role & Login Card */}
      <main className="flex flex-col justify-between bg-gradient-to-br from-[#FAF6F4] via-white to-[#F3E9E5] dark:from-[#160E10] dark:via-[#120D0E] dark:to-[#1C1013] xl:col-span-7">
        {/* Desktop Top Utility Row */}
        <div
          className={`hidden items-center px-10 pt-6 xl:flex xl:px-12 ${
            backHref ? 'justify-between' : 'justify-end'
          }`}
        >
          {backHref && (
            <Link
              href={backHref}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:border-brand/50 hover:text-brand dark:hover:text-[#fce7a2]"
            >
              <ArrowLeft className="size-3.5" />
              <span>{backLabel}</span>
            </Link>
          )}
          <ThemeToggle />
        </div>

        {/* Centered Floating White Card (Expanded cleanly on iPad Pro lg -> xl) */}
        <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-4 py-7 sm:px-6 sm:py-10 lg:max-w-4xl lg:px-10 xl:max-w-2xl xl:px-6">
          {backHref && (
            <div className="mb-4 flex justify-start xl:hidden">
              <Link
                href={backHref}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:border-brand/50 hover:text-brand dark:hover:text-[#fce7a2]"
              >
                <ArrowLeft className="size-3.5" />
                <span>{backLabel}</span>
              </Link>
            </div>
          )}
          <div className="w-full rounded-2xl border border-border/70 bg-card p-6 shadow-[0_24px_60px_-18px_rgba(123,30,40,0.14)] dark:border-white/10 dark:shadow-[0_24px_60px_-18px_rgba(0,0,0,0.6)] sm:p-9 lg:p-12 xl:p-9">
            {title && (
              <div className="mb-7 space-y-1.5 text-center">
                <h1 className="font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  {title}
                </h1>
                {subtitle && (
                  <p className="mx-auto max-w-md text-xs leading-relaxed text-muted-foreground sm:text-sm">
                    {subtitle}
                  </p>
                )}
              </div>
            )}

            {children}
          </div>
        </div>

        <p className="px-4 pb-6 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} ZEYLANRO Travels, Sri Lanka
        </p>
      </main>
    </div>
  );
}
