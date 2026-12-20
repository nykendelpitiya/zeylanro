import type { Route } from 'next';
import { SITE_CONTACT } from '@/components/layout/navbar';

export interface FooterLinkItem {
  readonly label: string;
  readonly href: Route;
}

export interface FooterColumnGroup {
  readonly title: string;
  readonly links: readonly FooterLinkItem[];
}

export const FOOTER_DIRECTORY_COLUMNS: readonly FooterColumnGroup[] = [
  {
    title: 'Cultural Triangle',
    links: [
      { label: 'Sigiriya Rock', href: '/destinations?q=sigiriya' as Route },
      { label: 'Sacred Kandy', href: '/destinations?q=kandy' as Route },
      { label: 'Anuradhapura', href: '/destinations?q=anuradhapura' as Route },
      { label: 'Polonnaruwa', href: '/destinations?q=polonnaruwa' as Route },
      { label: 'Dambulla Caves', href: '/destinations?q=dambulla' as Route },
    ],
  },
  {
    title: 'Hill Country',
    links: [
      { label: 'Ella', href: '/destinations?q=ella' as Route },
      { label: 'Nuwara Eliya', href: '/destinations?q=nuwara-eliya' as Route },
      { label: 'Tea Trails', href: '/destinations?category=hill-country' as Route },
      { label: 'Horton Plains', href: '/destinations?q=horton-plains' as Route },
      { label: 'Knuckles Range', href: '/destinations?q=knuckles' as Route },
    ],
  },
  {
    title: 'Wildlife & Nature',
    links: [
      { label: 'Yala Safaris', href: '/destinations?q=yala' as Route },
      { label: 'Udawalawe', href: '/destinations?q=udawalawe' as Route },
      { label: 'Minneriya', href: '/destinations?q=minneriya' as Route },
      { label: 'Wilpattu Park', href: '/destinations?q=wilpattu' as Route },
      { label: 'Sinharaja Forest', href: '/destinations?q=sinharaja' as Route },
    ],
  },
  {
    title: 'Beaches & Coast',
    links: [
      { label: 'Galle Fort', href: '/destinations?q=galle' as Route },
      { label: 'Mirissa', href: '/destinations?q=mirissa' as Route },
      { label: 'Bentota', href: '/destinations?q=bentota' as Route },
      { label: 'Trincomalee', href: '/destinations?q=trincomalee' as Route },
      { label: 'Arugam Bay', href: '/destinations?q=arugam-bay' as Route },
    ],
  },
  {
    title: 'Plan With Us',
    links: [
      { label: 'Tour Packages', href: '/packages' },
      { label: 'Smart Trip Planner', href: '/planner' },
      { label: 'Our Fleet', href: '/fleet' },
      { label: 'Detour Pledge', href: '/about#pledge' as Route },
      { label: 'Contact Us', href: '/contact' },
    ],
  },
] as const;

export const FOOTER_SOCIAL_LINKS = [
  { label: 'Facebook', href: 'https://facebook.com', icon: '/icons/facebook.svg' },
  { label: 'Twitter', href: 'https://x.com', icon: '/icons/twitter.svg' },
  { label: 'LinkedIn', href: 'https://linkedin.com', icon: '/icons/linkedin.svg' },
  { label: 'YouTube', href: 'https://youtube.com', icon: '/icons/youtube.svg' },
  {
    label: 'WhatsApp',
    href: 'https://wa.me/94742056697',
    icon: '/icons/whatsapp.svg',
  },
  {
    label: 'Email',
    href: SITE_CONTACT.emailHref,
    icon: '/icons/envelope-open.svg',
  },
] as const;

export const FOOTER_BOTTOM_LINKS: readonly FooterLinkItem[] = [
  { label: 'About Us', href: '/about' },
  { label: 'Zero-Commission Pledge', href: '/about#pledge' as Route },
  { label: 'Tour Packages', href: '/packages' },
  { label: 'Destinations', href: '/destinations' },
  { label: 'Our Fleet', href: '/fleet' },
  { label: 'Contact Us', href: '/contact' },
  { label: 'Agency Portal', href: '/dashboard' },
] as const;
