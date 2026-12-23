import type { Metadata } from 'next';
import { AuthShell, ForgotPasswordForm } from '@/features/auth';

export const metadata: Metadata = {
  title: 'Forgot Password',
  description: 'Request a secure password reset link for your ZEYLANRO staff account.',
};

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      title="Reset Your Password"
      subtitle="Enter your work email and we will generate a secure one-time recovery link."
      backHref="/login"
      backLabel="Back to sign in"
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
