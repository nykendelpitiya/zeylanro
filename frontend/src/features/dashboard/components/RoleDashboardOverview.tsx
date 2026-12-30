import Link from 'next/link';
import type { AuthUserProfile } from '@zeylanro/shared';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { AnalyticsChartsPanel } from '@/features/finance/components/AnalyticsChartsPanel';
import { ROLE_LABELS } from '../config/dashboard-nav';
import { StaffOperationalSnapshot } from './StaffOperationalSnapshot';

export interface RoleMetricCard {
  readonly label: string;
  readonly value: string;
  readonly detail: string;
}

interface RoleDashboardOverviewProps {
  user: AuthUserProfile;
  eyebrow: string;
  heading: string;
  description: string;
  cards: readonly RoleMetricCard[];
}

/**
 * Reusable Role-Specific Dashboard Overview (Server Component).
 * Keeps all 4 role dashboards visually consistent while displaying tailored responsibilities & KPIs.
 */
export function RoleDashboardOverview({
  user,
  eyebrow,
  heading,
  description,
  cards,
}: RoleDashboardOverviewProps) {
  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand dark:text-[#f29ea7]">
            {eyebrow}
          </p>
          <h1 className="mt-1.5 font-serif text-3xl font-bold tracking-tight text-foreground">
            {heading}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {description} · Signed in as <span className="font-medium text-foreground">{user.fullName}</span> ({user.email})
          </p>
        </div>

        <Badge
          variant="secondary"
          className="inline-flex w-fit items-center gap-1.5 rounded-none px-3 py-1 text-xs font-semibold text-brand dark:text-[#f29ea7]"
        >
          <ShieldCheck className="size-3.5" />
          {ROLE_LABELS[user.role]}
        </Badge>
      </div>

      {/* Live Financial KPIs & Recharts Overview (Strictly MANAGER+ RBAC) */}
      {user.role !== 'STAFF' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-serif text-xl font-bold text-foreground">
                Live Financial &amp; Fleet Snapshot
              </h2>
              <p className="text-xs text-muted-foreground">
                Real-time PostgreSQL aggregations across valid bookings, operational expenses, and fleet utilization.
              </p>
            </div>
            <Link
              href="/dashboard/reports"
              className="inline-flex items-center gap-1.5 border border-border bg-card px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-brand hover:border-brand dark:text-[#f5c542]"
            >
              Full Reports
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
          <AnalyticsChartsPanel compact />
        </div>
      ) : (
        <div className="space-y-4">
          <div>
            <h2 className="font-serif text-xl font-bold text-foreground">
              Live Operational Snapshot
            </h2>
            <p className="text-xs text-muted-foreground">
              Real-time coordination queues for inquiries, upcoming departures, and traveler CRM profiles.
            </p>
          </div>
          <StaffOperationalSnapshot />
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((item) => (
          <Card
            key={item.label}
            className="rounded-none border-border bg-card shadow-xs"
          >
            <CardContent className="space-y-1.5 p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                {item.label}
              </p>
              <p className="font-serif text-xl font-bold text-foreground">
                {item.value}
              </p>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {item.detail}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
