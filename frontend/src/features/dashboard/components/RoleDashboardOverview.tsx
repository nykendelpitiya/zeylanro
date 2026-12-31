import Image from 'next/image';
import type { AuthUserProfile } from '@zeylanro/shared';
import { AnalyticsChartsPanel } from '@/features/finance/components/AnalyticsChartsPanel';
import { RoleInsightsPanel } from './RoleInsightsPanel';
import { StaffOperationalSnapshot } from './StaffOperationalSnapshot';

/**
 * Manually replaceable Overview banner image.
 * To change the cover photo, simply replace:
 *   frontend/public/images/dashboard-overview-banner.webp
 * (or update this path to another image in frontend/public/images/).
 */
export const DASHBOARD_OVERVIEW_BANNER_IMAGE = '/images/dashboard-overview-banner.webp';

export interface RoleMetricCard {
  readonly label: string;
  readonly value: string;
  readonly detail: string;
}

interface RoleDashboardOverviewProps {
  user: AuthUserProfile;
  eyebrow?: string;
  heading: string;
  description: string;
  cards?: readonly RoleMetricCard[];
}

/**
 * Reusable Role-Specific Dashboard Overview (Server Component).
 * Features a replaceable scenic hero cover banner with overlapping live KPI cards
 * and role-tailored interactive Recharts visualizations & operational feeds.
 */
export function RoleDashboardOverview({
  user,
  heading,
  description,
}: RoleDashboardOverviewProps) {
  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Scenic Hero Cover Banner + Overlapping Live Statistics & Role Insights */}
      <div>
        <section className="relative overflow-hidden border border-border/80 bg-[#2b0b10] shadow-[0_14px_34px_-18px_rgba(26,12,14,0.38)]">
          {/* Manually Replaceable Background Image */}
          <Image
            src={DASHBOARD_OVERVIEW_BANNER_IMAGE}
            alt="ZEYLANRO Overview Banner"
            fill
            priority
            sizes="(max-width: 1280px) 100vw, 1152px"
            className="object-cover object-center"
          />

          {/* Refined Dark Scrim for High-Contrast Legibility Over Any Photo */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#24070c]/88 via-[#24070c]/62 to-[#24070c]/45" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#190508]/75 via-transparent to-black/20" />

          {/* Banner Content (Extra bottom padding reserves clean space for overlapping KPI cards) */}
          <div className="relative z-10 flex min-h-[195px] flex-col items-center justify-end px-5 pt-7 pb-16 text-center sm:min-h-[215px] sm:items-start sm:px-7 sm:pt-8 sm:pb-20 sm:text-left">
            <div className="max-w-2xl">
              <h1 className="font-serif text-2xl font-bold tracking-tight text-white drop-shadow-xs sm:text-3xl lg:text-[34px]">
                {heading}
              </h1>
              <p className="mt-1.5 text-xs leading-relaxed text-white/85 sm:text-sm">
                {description}
              </p>
            </div>
          </div>
        </section>

        {/* Live Financial KPIs / Staff Operational Snapshot (Overlapping Banner Bottom Edge) */}
        {user.role !== 'STAFF' ? (
          <div className="space-y-6">
            <AnalyticsChartsPanel
              compact={user.role === 'AGENCY_ADMIN'}
              overlapBanner
            />
            <RoleInsightsPanel role={user.role} />
          </div>
        ) : (
          <StaffOperationalSnapshot overlapBanner />
        )}
      </div>
    </div>
  );
}
