import type { AuthUserProfile } from '@zeylanro/shared';
import { ShieldCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { ROLE_LABELS } from '../config/dashboard-nav';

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
