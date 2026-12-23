'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  forgotPasswordSchema,
  type ApiSuccessResponse,
  type ForgotPasswordResponse,
} from '@zeylanro/shared';
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ApiClientError, apiFetch } from '@/services/api-client';

export function ForgotPasswordForm() {
  const [email, setEmail] = useState('');
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [result, setResult] = useState<ForgotPasswordResponse | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFieldError(null);
    setFormError(null);

    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setFieldError(parsed.error.flatten().fieldErrors.email?.[0] ?? 'Invalid email');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await apiFetch<ApiSuccessResponse<ForgotPasswordResponse>>(
        '/auth/forgot-password',
        {
          method: 'POST',
          body: JSON.stringify(parsed.data),
        }
      );
      setResult(response.data);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setFormError(err.message);
      } else {
        setFormError('Unable to reach the server. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (result) {
    return (
      <div className="mx-auto w-full max-w-md space-y-5 lg:max-w-xl xl:max-w-md">
        <div className="rounded-xl border border-brand/25 bg-brand/[0.04] p-4 text-xs leading-relaxed text-foreground dark:border-[#f5c542]/30 dark:bg-brand/15">
          <div className="mb-2 flex items-center gap-2 font-semibold text-brand dark:text-[#f29ea7]">
            <CheckCircle2 className="size-4" />
            <span>Reset Request Processed</span>
          </div>
          <p className="text-muted-foreground">{result.message}</p>

          {result.devResetUrl && (
            <div className="mt-3 border-t border-border pt-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-brand dark:text-[#fce7a2]">
                Local Development Reset Link
              </p>
              <a
                href={result.devResetUrl}
                className="mt-1 block break-all text-xs font-medium text-foreground underline underline-offset-4 hover:text-brand"
              >
                {result.devResetUrl}
              </a>
            </div>
          )}
        </div>

        <div className="flex justify-center">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-xs font-medium text-foreground transition-colors hover:border-brand/50 hover:text-brand dark:hover:text-[#fce7a2]"
          >
            <ArrowLeft className="size-3.5" />
            <span>Back to sign in</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto w-full max-w-md space-y-5 lg:max-w-xl xl:max-w-md"
      noValidate
    >
      {formError && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs font-medium text-destructive"
        >
          {formError}
        </div>
      )}

      <div className="space-y-1.5">
        <label
          htmlFor="forgot-email"
          className="block text-xs font-semibold text-foreground"
        >
          Work email
        </label>
        <div className="group/input relative">
          <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within/input:text-brand dark:group-focus-within/input:text-[#f5c542]" />
          <Input
            id="forgot-email"
            type="email"
            autoComplete="email"
            placeholder="Enter your work email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isSubmitting}
            className="h-11 rounded-xl border-border/90 bg-muted/30 pr-4 pl-10 text-sm transition-colors focus-visible:border-brand focus-visible:bg-background focus-visible:ring-2 focus-visible:ring-brand/15 sm:h-12"
            aria-invalid={Boolean(fieldError)}
          />
        </div>
        {fieldError && <p className="text-xs text-destructive">{fieldError}</p>}
      </div>

      <Button
        type="submit"
        disabled={isSubmitting}
        className="group/btn h-11 w-full cursor-pointer rounded-full bg-brand text-sm font-semibold text-white shadow-[0_10px_24px_-8px_rgba(123,30,40,0.55)] transition-all hover:bg-brand-dark sm:h-12"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="mr-2 size-4 animate-spin" />
            Sending link...
          </>
        ) : (
          <>
            <span>Send reset link</span>
            <ArrowRight className="ml-2 size-4 transition-transform duration-200 group-hover/btn:translate-x-1" />
          </>
        )}
      </Button>
    </form>
  );
}
