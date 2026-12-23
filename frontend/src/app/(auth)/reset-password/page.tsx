import type { Metadata } from 'next';
import { AuthShell, ResetPasswordForm } from '@/features/auth';

export const metadata: Metadata = {
  title: 'Set New Password',
  description: 'Choose a new password for your ZEYLANRO staff account.',
};

export default async function ResetPasswordPage({
  searchParams,
}: PageProps<'/reset-password'>) {
  const params = await searchParams;
  const token = typeof params.token === 'string' ? params.token : '';

  return (
    <AuthShell
      title="Create a New Password"
      subtitle="Choose a strong password with uppercase, lowercase, and at least one number."
      backHref="/login"
      backLabel="Back to sign in"
    >
      <ResetPasswordForm token={token} />
    </AuthShell>
  );
}
