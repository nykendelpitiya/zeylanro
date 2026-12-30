import { BookPageTransition } from '@/components/common/BookPageTransition';
import { FloatingWhatsAppButton } from '@/components/common/FloatingWhatsAppButton';
import { PublicFooter } from '@/components/layout/footer';
import { PublicNavbar } from '@/components/layout/navbar';

export default function PublicLayout({ children }: LayoutProps<'/'>) {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-background text-foreground">
      <PublicNavbar />
      <main className="flex flex-1 flex-col">
        <BookPageTransition>{children}</BookPageTransition>
      </main>
      <PublicFooter />
      <FloatingWhatsAppButton />
    </div>
  );
}
