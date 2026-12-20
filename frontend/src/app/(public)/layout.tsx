import { PublicFooter } from '@/components/layout/footer';
import { PublicNavbar } from '@/components/layout/navbar';

export default function PublicLayout({ children }: LayoutProps<'/'>) {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <PublicNavbar />
      <main className="flex-1">{children}</main>
      <PublicFooter />
    </div>
  );
}
