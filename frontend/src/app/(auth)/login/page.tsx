import type { Metadata } from 'next';
import { AuthShell, LoginForm } from '@/features/auth';

export const metadata: Metadata = {
  title: 'Staff Sign In',
  description: 'Sign in to the ZEYLANRO Travels Agency Management Portal.',
};

export default async function LoginPage({ searchParams }: PageProps<'/login'>) {
  const params = await searchParams;
  const rawNext = typeof params.next === 'string' ? params.next : undefined;

  return (
    <AuthShell>
      <LoginForm nextPath={rawNext} />
    </AuthShell>
  );
}
