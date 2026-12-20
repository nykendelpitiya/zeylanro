import type { Metadata } from 'next';
import { Playfair_Display, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { cn } from '@/lib/utils';

const plusJakarta = Plus_Jakarta_Sans({
  variable: '--font-plus-jakarta',
  subsets: ['latin'],
  display: 'swap',
});

const playfair = Playfair_Display({
  variable: '--font-playfair',
  subsets: ['latin'],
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
      className={cn('h-full antialiased font-sans', plusJakarta.variable, playfair.variable)}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}
