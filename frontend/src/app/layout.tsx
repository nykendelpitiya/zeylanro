import type { Metadata } from 'next';
import {
  Cinzel,
  Dancing_Script,
  Playfair_Display,
  Plus_Jakarta_Sans,
} from 'next/font/google';
import { MotionChoreographer } from '@/components/common/MotionChoreographer';
import { PreferencesProvider } from '@/components/preferences';
import { ThemeProvider } from '@/components/theme/ThemeProvider';
import { cn } from '@/lib/utils';
import './globals.css';

const cinzel = Cinzel({
  variable: '--font-cinzel',
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: '--font-plus-jakarta',
  subsets: ['latin'],
  display: 'swap',
});

const playfair = Playfair_Display({
  variable: '--font-playfair',
  subsets: ['latin'],
  style: ['normal', 'italic'],
  display: 'swap',
});

const dancingScript = Dancing_Script({
  variable: '--font-dancing-script',
  subsets: ['latin'],
  weight: ['600', '700'],
  display: 'swap',
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'ZEYLANRO | Bespoke Sri Lanka Travel & Tour Management',
    template: '%s | ZEYLANRO',
  },
  description:
    'Plan transparent, tailor-made Sri Lanka journeys with ZEYLANRO. Smart Trip Planning, verified vehicle & luggage matching, and our Zero-Commission Tourist Detour Pledge.',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: SITE_URL,
    siteName: 'ZEYLANRO Travels',
    title: 'ZEYLANRO | Bespoke Sri Lanka Travel & Tour Management',
    description:
      'Tailor-made private Sri Lanka journeys backed by verified vehicle & luggage matching, clear online quotations, and our Zero-Commission Pledge.',
    images: [
      {
        url: '/images/hero-1.webp',
        width: 1920,
        height: 1080,
        alt: 'ZEYLANRO Travels — Bespoke Sri Lanka Journeys',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ZEYLANRO | Bespoke Sri Lanka Travel & Tour Management',
    description:
      'Tailor-made private Sri Lanka journeys backed by verified vehicle & luggage matching and our Zero-Commission Pledge.',
    images: ['/images/hero-1.webp'],
  },
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        'h-full antialiased font-sans',
        plusJakarta.variable,
        playfair.variable,
        cinzel.variable,
        dancingScript.variable
      )}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <ThemeProvider>
          <PreferencesProvider>
            <MotionChoreographer />
            {children}
          </PreferencesProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
