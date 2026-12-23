'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  resetPasswordSchema,
  type ApiSuccessResponse,
} from '@zeylanro/shared';
import { CheckCircle2, Eye, EyeOff, Loader2, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ApiClientError, apiFetch } from '@/services/api-client';

interface ResetPasswordFormProps {
  token: string;
}

export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!token) {
    return (
      <div className="space-y-4">
        <div
          role="alert"
          className="border border-destructive/35 bg-destructive/10 px-3.5 py-3 text-xs text-destructive"
        >
          No password reset token was found in this URL. Please request a fresh reset link.
        </div>
        <Link
          href="/forgot-password"
          className="block text-center text-xs font-semibold text-brand underline-offset-4 hover:underline dark:text-[#f29ea7]"
        >
          Request a New Reset Link
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFieldError(null);
    setFormError(null);

    if (newPassword !== confirmPassword) {
      setFieldError('Passwords do not match.');
      return;
    }

    const parsed = resetPasswordSchema.safeParse({ token, newPassword });
    if (!parsed.success) {
      const flat = parsed.error.flatten().fieldErrors;
      setFieldError(flat.newPassword?.[0] ?? flat.token?.[0] ?? 'Invalid input.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await apiFetch<ApiSuccessResponse<{ message: string }>>(
        '/auth/reset-password',
        {
          method: 'POST',
          body: JSON.stringify(parsed.data),
        }
      );
      setSuccessMessage(response.data.message);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setFormError(err.message);
      } else {
        setFormError('Unable to reset password. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (successMessage) {
    return (
      <div className="space-y-5">
        <div className="border border-brand/30 bg-brand/5 p-4 text-xs leading-relaxed">
          <div className="mb-1.5 flex items-center gap-2 font-semibold text-brand dark:text-[#f29ea7]">
            <CheckCircle2 className="size-4" />
            <span>Password Updated</span>
          </div>
          <p className="text-muted-foreground">{successMessage}</p>
        </div>

        <Button
          nativeButton={false}
          render={<Link href="/login" />}
          className="h-10 w-full rounded-none bg-brand text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-brand-dark"
        >
          Continue to Sign In
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {formError && (
        <div
          role="alert"
          className="border border-destructive/35 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive"
        >
          {formError}
        </div>
      )}

      <div className="space-y-1.5">
        <label
          htmlFor="new-password"
          className="block text-xs font-semibold uppercase tracking-wider text-foreground/85"
        >
          New Password
        </label>
        <div className="relative">
          <Lock className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="new-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Min. 8 chars, upper, lower & number"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            disabled={isSubmitting}
            className="h-10 rounded-none pr-10 pl-9 text-sm"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
          >
            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="confirm-password"
          className="block text-xs font-semibold uppercase tracking-wider text-foreground/85"
        >
          Confirm New Password
        </label>
        <div className="relative">
          <Lock className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="confirm-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Re-enter your new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            disabled={isSubmitting}
            className="h-10 rounded-none pl-9 text-sm"
          />
        </div>
        {fieldError && <p className="text-xs text-destructive">{fieldError}</p>}
      </div>

      <Button
        type="submit"
        disabled={isSubmitting}
        className="h-10 w-full cursor-pointer rounded-none bg-brand text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-brand-dark"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="mr-2 size-4 animate-spin" />
            Updating Password...
          </>
        ) : (
          'Update Password'
        )}
      </Button>
    </form>
  );
}
