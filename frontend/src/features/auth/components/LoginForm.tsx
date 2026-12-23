'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { Route } from 'next';
import {
  loginSchema,
  ROLE_DASHBOARD_PATHS,
  type ApiSuccessResponse,
  type AuthSessionResponse,
  type UserRole,
} from '@zeylanro/shared';
import {
  ArrowLeft,
  Briefcase,
  Building2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { ApiClientError, apiFetch } from '@/services/api-client';

interface RoleOption {
  readonly role: UserRole;
  readonly shortLabel: string;
  readonly fullLabel: string;
  readonly description: string;
  readonly icon: typeof ShieldCheck;
}

const ROLE_OPTIONS: readonly RoleOption[] = [
  {
    role: 'SUPER_ADMIN',
    shortLabel: 'Super Admin',
    fullLabel: 'Super Administrator',
    description: 'Manage system & agencies',
    icon: ShieldCheck,
  },
  {
    role: 'AGENCY_ADMIN',
    shortLabel: 'Agency Admin',
    fullLabel: 'Agency Administrator',
    description: 'Manage operations & staff',
    icon: Building2,
  },
  {
    role: 'MANAGER',
    shortLabel: 'Manager',
    fullLabel: 'Manager',
    description: 'Quotes, trips & reports',
    icon: Briefcase,
  },
  {
    role: 'STAFF',
    shortLabel: 'Staff Member',
    fullLabel: 'Staff Member',
    description: 'Handle inquiries & tasks',
    icon: UserCheck,
  },
] as const;

interface LoginFormProps {
  nextPath?: string;
}

export function LoginForm({ nextPath }: LoginFormProps) {
  const router = useRouter();
  const [step, setStep] = useState<'role' | 'credentials'>('role');
  const [selectedRole, setSelectedRole] = useState<UserRole>('SUPER_ADMIN');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const activeRoleOption =
    ROLE_OPTIONS.find((item) => item.role === selectedRole) ?? ROLE_OPTIONS[0]!;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFieldErrors({});
    setFormError(null);

    const parsed = loginSchema.safeParse({
      email,
      password,
      expectedRole: selectedRole,
    });

    if (!parsed.success) {
      const flat = parsed.error.flatten().fieldErrors;
      setFieldErrors({
        email: flat.email?.[0],
        password: flat.password?.[0],
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await apiFetch<ApiSuccessResponse<AuthSessionResponse>>(
        '/auth/login',
        {
          method: 'POST',
          body: JSON.stringify(parsed.data),
        }
      );

      const roleHomePath = ROLE_DASHBOARD_PATHS[response.data.user.role];
      const safeRedirect =
        nextPath && nextPath.startsWith(roleHomePath) ? nextPath : roleHomePath;

      router.push(safeRedirect as Route);
      router.refresh();
    } catch (err) {
      if (err instanceof ApiClientError) {
        setFormError(err.message);
      } else {
        setFormError('Unable to reach the authentication server. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (step === 'role') {
    return (
      <div className="space-y-7 lg:space-y-9 xl:space-y-7 animate-in fade-in duration-300">
        {/* Centered Header */}
        <div className="space-y-1.5 text-center lg:space-y-2.5 xl:space-y-1.5">
          <h1 className="font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl xl:text-3xl">
            Please select your role
          </h1>
          <p className="mx-auto max-w-md text-xs leading-relaxed text-muted-foreground sm:text-sm lg:max-w-lg lg:text-base xl:max-w-md xl:text-sm">
            Choose your role to access the platform. Sign in as a super admin, agency admin,
            manager, or staff member.
          </p>
        </div>

        {/* 4 Side-by-Side Rounded Role Tiles (Larger on iPad Pro lg..xl) */}
        <div
          role="radiogroup"
          aria-label="Select your staff role"
          className="grid grid-cols-2 gap-3 sm:gap-3.5 md:grid-cols-4 lg:gap-5 xl:gap-3.5"
        >
          {ROLE_OPTIONS.map((option) => {
            const Icon = option.icon;
            const isSelected = option.role === selectedRole;

            return (
              <button
                key={option.role}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => {
                  setSelectedRole(option.role);
                  setFormError(null);
                }}
                className={cn(
                  'group flex cursor-pointer flex-col items-start rounded-xl border p-4 text-left transition-all duration-200 lg:p-6 xl:p-4',
                  isSelected
                    ? 'border-2 border-brand bg-brand/[0.03] shadow-[0_8px_24px_-8px_rgba(123,30,40,0.22)] dark:border-[#f5c542] dark:bg-brand/15'
                    : 'border-border/80 bg-background hover:-translate-y-0.5 hover:border-brand/45 hover:shadow-xs'
                )}
              >
                <span
                  className={cn(
                    'flex size-10 items-center justify-center rounded-xl transition-all duration-200 lg:size-12 xl:size-10',
                    isSelected
                      ? 'bg-brand text-white shadow-sm'
                      : 'bg-muted text-muted-foreground group-hover:bg-brand/10 group-hover:text-brand dark:group-hover:text-[#f29ea7]'
                  )}
                >
                  <Icon className="size-4 lg:size-5 xl:size-4" />
                </span>

                <span className="mt-4 text-xs font-bold tracking-tight text-foreground sm:text-[13px] lg:mt-5 lg:text-base xl:mt-4 xl:text-[13px]">
                  {option.shortLabel}
                </span>
                <span className="mt-1 text-[11px] leading-snug text-muted-foreground lg:text-xs xl:text-[11px]">
                  {option.description}
                </span>
              </button>
            );
          })}
        </div>

        {/* Centered Pill Continue Button + Minimal Dots */}
        <div className="flex flex-col items-center gap-5 pt-1">
          <Button
            type="button"
            onClick={() => setStep('credentials')}
            className="h-11 min-w-[168px] cursor-pointer rounded-full bg-brand px-10 text-sm font-semibold text-white shadow-[0_10px_24px_-8px_rgba(123,30,40,0.55)] transition-all hover:bg-brand-dark hover:shadow-[0_12px_28px_-8px_rgba(123,30,40,0.65)] lg:h-12 lg:min-w-[200px] lg:px-12 lg:text-base xl:h-11 xl:min-w-[168px] xl:px-10 xl:text-sm"
          >
            Continue
          </Button>

          <div className="flex items-center justify-center gap-1.5" aria-hidden="true">
            <span className="h-1.5 w-6 rounded-full bg-brand dark:bg-[#f5c542]" />
            <span className="size-1.5 rounded-full bg-border" />
          </div>
        </div>
      </div>
    );
  }

  const SelectedIcon = activeRoleOption.icon;

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto w-full max-w-md space-y-6 lg:max-w-xl xl:max-w-md animate-in fade-in duration-300"
      noValidate
    >
      {/* Top Role Context Bar with Quick Switch */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand/20 bg-brand/[0.04] px-4 py-3 dark:border-[#f5c542]/25 dark:bg-brand/15">
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand text-white shadow-xs">
            <SelectedIcon className="size-4" />
          </span>
          <div className="text-left">
            <p className="text-xs font-bold text-foreground sm:text-sm">
              {activeRoleOption.fullLabel}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {activeRoleOption.description}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setStep('role');
            setFormError(null);
            setFieldErrors({});
          }}
          className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-brand/50 hover:text-brand dark:hover:text-[#fce7a2]"
        >
          <ArrowLeft className="size-3" />
          <span>Back</span>
        </button>
      </div>

      {/* Heading */}
      <div className="space-y-1 text-center sm:text-left">
        <h1 className="font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl xl:text-3xl">
          Sign in to continue
        </h1>
        <p className="text-xs text-muted-foreground sm:text-sm">
          Enter your authorized ZEYLANRO staff credentials below.
        </p>
      </div>

      {formError && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs font-medium text-destructive"
        >
          {formError}
        </div>
      )}

      {/* Modern Sculpted Input Group */}
      <div className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="login-email"
            className="block text-xs font-semibold text-foreground"
          >
            Work email
          </label>
          <div className="group/input relative">
            <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within/input:text-brand dark:group-focus-within/input:text-[#f5c542]" />
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="Enter your work email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isSubmitting}
              className="h-11 rounded-xl border-border/90 bg-muted/30 pr-4 pl-10 text-sm transition-colors focus-visible:border-brand focus-visible:bg-background focus-visible:ring-2 focus-visible:ring-brand/15 sm:h-12"
              aria-invalid={Boolean(fieldErrors.email)}
            />
          </div>
          {fieldErrors.email && (
            <p className="text-xs text-destructive">{fieldErrors.email}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="login-password"
              className="block text-xs font-semibold text-foreground"
            >
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-brand hover:underline dark:text-[#f29ea7]"
            >
              Forgot password?
            </Link>
          </div>
          <div className="group/input relative">
            <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within/input:text-brand dark:group-focus-within/input:text-[#f5c542]" />
            <Input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isSubmitting}
              className="h-11 rounded-xl border-border/90 bg-muted/30 pr-11 pl-10 text-sm transition-colors focus-visible:border-brand focus-visible:bg-background focus-visible:ring-2 focus-visible:ring-brand/15 sm:h-12"
              aria-invalid={Boolean(fieldErrors.password)}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute top-1/2 right-3.5 -translate-y-1/2 cursor-pointer text-muted-foreground transition-colors hover:text-foreground"
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          {fieldErrors.password && (
            <p className="text-xs text-destructive">{fieldErrors.password}</p>
          )}
        </div>
      </div>

      {/* Centered Pill Sign-In Button (Exact same size as Continue button) + Step 2 Dots */}
      <div className="flex flex-col items-center gap-5 pt-2">
        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-11 min-w-[168px] cursor-pointer rounded-full bg-brand px-10 text-sm font-semibold text-white shadow-[0_10px_24px_-8px_rgba(123,30,40,0.55)] transition-all hover:bg-brand-dark hover:shadow-[0_12px_28px_-8px_rgba(123,30,40,0.65)] lg:h-12 lg:min-w-[200px] lg:px-12 lg:text-base xl:h-11 xl:min-w-[168px] xl:px-10 xl:text-sm"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 size-4 animate-spin" />
              Signing in...
            </>
          ) : (
            'Sign in'
          )}
        </Button>

        <div className="flex items-center justify-center gap-1.5" aria-hidden="true">
          <span className="size-1.5 rounded-full bg-border" />
          <span className="h-1.5 w-6 rounded-full bg-brand dark:bg-[#f5c542]" />
        </div>
      </div>
    </form>
  );
}
