'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, Mail, MapPin, Phone, X } from 'lucide-react';
import { CurrencySelector, LanguageSelector } from '@/components/preferences';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { StackedMenuIcon } from '@/components/ui/StackedMenuIcon';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { PUBLIC_NAV_ITEMS, SITE_CONTACT } from './nav-links';
import { MobileNavItem } from './MobileNavItem';

export function MobileNavDrawer() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [expandedGroup, setExpandedGroup] = useState<string | null>(null);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <button
            type="button"
            className="inline-flex cursor-pointer items-center justify-center px-1 py-1 transition-opacity hover:opacity-85 lg:hidden"
            aria-label="Open navigation menu"
          />
        }
      >
        <StackedMenuIcon variant="light" />
      </SheetTrigger>

      <SheetContent
        side="left"
        showCloseButton={false}
        className="flex w-[86vw] max-w-sm flex-col gap-0 overflow-hidden border-r border-border p-0 sm:max-w-sm"
      >
        {/* Minimal Accessible Top Close Row */}
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <SheetTitle className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Menu
          </SheetTitle>
          <SheetClose
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                className="rounded-full text-foreground transition-transform duration-200 hover:rotate-90 hover:bg-muted"
                aria-label="Close navigation menu"
              />
            }
          >
            <X className="size-4" />
          </SheetClose>
        </div>

        {/* Scrollable Animated Menu Items */}
        <nav
          aria-label="Mobile navigation"
          className="flex-1 overflow-y-auto px-3 py-4 space-y-1"
        >
          {PUBLIC_NAV_ITEMS.map((item) => (
            <MobileNavItem
              key={item.label}
              item={item}
              pathname={pathname}
              isExpanded={expandedGroup === item.label}
              onToggleExpand={() =>
                setExpandedGroup(expandedGroup === item.label ? null : item.label)
              }
              onNavigate={() => setOpen(false)}
            />
          ))}
        </nav>

        {/* Sticky Bottom CTA + Preferences + Contact Card */}
        <div className="mt-auto bg-surface/60 dark:bg-card">
          <Separator />
          <div className="p-4 space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <CurrencySelector variant="drawer" />
              <LanguageSelector variant="drawer" />
            </div>

            <Button
              render={<Link href="/planner" onClick={() => setOpen(false)} />}
              nativeButton={false}
              className="w-full justify-between rounded-xl bg-brand px-4 py-5 text-sm font-semibold text-white shadow-sm hover:bg-brand-dark"
            >
              <span>Plan Your Custom Trip</span>
              <ArrowRight className="size-4 text-[#f5c542]" />
            </Button>

            <div className="grid grid-cols-1 gap-1.5 rounded-xl border border-border bg-background p-3 text-xs text-muted-foreground">
              <p className="font-semibold uppercase tracking-wider text-[10px] text-brand dark:text-[#f29ea7]">
                Contact ZEYLANRO
              </p>
              <span className="flex items-center gap-2">
                <MapPin className="size-3.5 text-brand dark:text-[#f29ea7]" />
                {SITE_CONTACT.address}
              </span>
              <a
                href={SITE_CONTACT.phoneHref}
                className="flex items-center gap-2 hover:text-foreground"
              >
                <Phone className="size-3.5 text-brand dark:text-[#f29ea7]" />
                {SITE_CONTACT.phone}
              </a>
              <a
                href={SITE_CONTACT.emailHref}
                className="flex items-center gap-2 hover:text-foreground"
              >
                <Mail className="size-3.5 text-brand dark:text-[#f29ea7]" />
                {SITE_CONTACT.email}
              </a>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
