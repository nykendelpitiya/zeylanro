import type { Route } from 'next';
import type { SocialLinkItem } from '@/components/common/SocialIconLinks';

export interface NavChildItem {
  readonly label: string;
  readonly href: Route;
  readonly description?: string;
}

export interface NavItem {
  readonly label: string;
  readonly href?: Route;
  readonly children?: readonly NavChildItem[];
}

export const PUBLIC_NAV_ITEMS: readonly NavItem[] = [
  {
    label: 'Home',
    href: '/',
  },
  {
    label: 'Tour Packages',
    children: [
      { label: 'All Tour Packages', href: '/packages' },
      { label: 'Cultural & Heritage', href: '/packages?category=cultural' as Route },
      { label: 'Misty Hill Country', href: '/packages?category=hill-country' as Route },
      { label: 'Wildlife & Nature', href: '/packages?category=wildlife' as Route },
      { label: 'Beaches & Wellness', href: '/packages?category=beaches' as Route },
    ],
  },
  {
    label: 'Destinations',
    children: [
      { label: 'All Destinations', href: '/destinations' },
      { label: 'Cultural Triangle', href: '/destinations?category=cultural' as Route },
      { label: 'Central Highlands', href: '/destinations?category=hill-country' as Route },
      { label: 'National Parks', href: '/destinations?category=wildlife' as Route },
      { label: 'Coastal Beaches', href: '/destinations?category=beaches' as Route },
    ],
  },
  {
    label: 'Smart Trip Planner',
    href: '/planner',
  },
  {
    label: 'Our Fleet',
    href: '/fleet',
  },
  {
    label: 'About Us',
    children: [
      { label: 'About ZEYLANRO', href: '/about' },
      { label: 'Zero-Commission Pledge', href: '/about#pledge' as Route },
    ],
  },
  {
    label: 'Contact Us',
    href: '/contact',
  },
  {
    label: 'Agency Portal',
    href: '/dashboard',
  },
] as const;

export const SITE_CONTACT = {
  address: 'Colombo, Sri Lanka',
  phone: '0742056697',
  phoneHref: 'tel:+94742056697',
  email: 'hello@zeylanro.com',
  emailHref: 'mailto:hello@zeylanro.com',
} as const;

export const SOCIAL_LINKS: readonly SocialLinkItem[] = [
  {
    label: 'Facebook',
    href: 'https://facebook.com',
    bgClass: 'bg-[#3b5998]',
    icon: '/icons/facebook.svg',
  },
  {
    label: 'Twitter',
    href: 'https://x.com',
    bgClass: 'bg-[#1da1f2]',
    icon: '/icons/twitter.svg',
  },
  {
    label: 'YouTube',
    href: 'https://youtube.com',
    bgClass: 'bg-[#cd201f]',
    icon: '/icons/youtube.svg',
  },
  {
    label: 'LinkedIn',
    href: 'https://linkedin.com',
    bgClass: 'bg-[#0077b5]',
    icon: '/icons/linkedin.svg',
  },
] as const;
