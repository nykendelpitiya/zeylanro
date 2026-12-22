import type { Metadata } from 'next';
import {
  Cinzel,
  Dancing_Script,
  Playfair_Display,
  Plus_Jakarta_Sans,
} from 'next/font/google';
import { PreferencesProvider } from '@/components/preferences';
import { ThemeProvider } from '@/components/theme/ThemeProvider';
import { cn } from '@/lib/utils';
import './globals.css';

const cinzel = Cinzel({
  variable: '--font-brand',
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
  variable: '--font-script',
  subsets: ['latin'],
  weight: ['600', '700'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'ZEYLANRO | Bespoke Sri Lanka Travel & Tour Management',
    template: '%s | ZEYLANRO',
  },
  description:
    'Plan transparent, tailor-made Sri Lanka journeys with ZEYLANRO. Smart Trip Planning, verified vehicle & luggage matching, and our Zero-Commission Tourist Detour Pledge.',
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
          <PreferencesProvider>{children}</PreferencesProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
