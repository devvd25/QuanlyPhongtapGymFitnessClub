import { useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { KeyRound, LogIn, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { ApiError } from '../api/http';
import { buildLoginSchema } from '../utils/validators';
import { formatDateTime } from '../utils/format';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { BlockCard } from '../components/ui/BlockCard';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { FormErrorSummary, FormField, inputBaseClass } from '../components/ui/FormField';
import { useToast } from '../components/ui/ToastProvider';

interface LoginFormValues {
  username: string;
  password: string;
}

export function LoginPage() {
  const { t, lang } = useLanguage();
  const { login, user, isAuthenticated, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const summaryRef = useRef<HTMLDivElement>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const schema = useMemo(() => buildLoginSchema(t), [t]);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { username: '', password: '' },
  });

  const errorList = Object.entries(errors)
    .filter(([, err]) => Boolean(err?.message))
    .map(([field, err]) => ({ field, message: String(err?.message) }));

  const getDefaultRouteForRole = (role?: string) => {
    if (role === 'Member') return '/portal';
    if (role === 'Trainer') return '/schedule';
    return '/dashboard';
  };

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      const decoded = await login(values);
      showToast('success', t.auth.loginSuccess);
      navigate(getDefaultRouteForRole(decoded.role));
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : t.common.networkError;
      setServerError(msg);
      window.setTimeout(() => summaryRef.current?.focus(), 0);
    }
  };

  const onInvalid = () => {
    window.setTimeout(() => summaryRef.current?.focus(), 0);
  };

  return (
    <div className="min-h-dvh bg-black text-[var(--text-primary)]">
      <PublicNavbar />

      <main id="main-content" className="mx-auto max-w-xl px-4 py-12 sm:px-6">
        <BlockCard accent="primary" className="space-y-6 p-6 sm:p-8">
          <div className="space-y-1">
            <h1 className="font-display text-3xl font-bold uppercase text-white sm:text-4xl">
              {t.auth.loginTitle}
            </h1>
            <p className="text-sm text-[var(--text-muted)]">{t.auth.loginSubtitle}</p>
          </div>

          <FormErrorSummary ref={summaryRef} errors={errorList} serverMessage={serverError} />

          <form onSubmit={handleSubmit(onSubmit, onInvalid)} className="space-y-4" noValidate>
            <FormField
              id="username"
              label={t.auth.username}
              required
              error={errors.username?.message}
            >
              <input
                id="username"
                type="text"
                autoComplete="username"
                aria-invalid={Boolean(errors.username)}
                aria-describedby={errors.username ? 'username-error' : undefined}
                className={inputBaseClass}
                {...register('username')}
              />
            </FormField>

            <FormField
              id="password"
              label={t.auth.password}
              required
              error={errors.password?.message}
            >
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? 'password-error' : undefined}
                className={inputBaseClass}
                {...register('password')}
              />
            </FormField>

            <Button
              type="submit"
              size="lg"
              loading={isSubmitting}
              className="w-full"
              icon={<LogIn className="h-4 w-4" />}
            >
              {t.auth.signIn}
            </Button>
          </form>

          <div className="border-t border-[var(--border-subtle)] pt-4 text-center text-sm">
            <Link to="/register" className="font-semibold text-[var(--color-primary)] hover:underline">
              {t.auth.noAccount}
            </Link>
          </div>
        </BlockCard>

        {isAuthenticated && user ? (
          <BlockCard accent="secondary" className="mt-6 space-y-3 p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <KeyRound className="h-5 w-5 text-[var(--color-secondary)]" aria-hidden="true" />
                <h2 className="font-display text-xl font-bold uppercase text-white">
                  {t.auth.tokenCardTitle}
                </h2>
              </div>
              <Badge
                tone={user.role === 'Admin' ? 'primary' : 'secondary'}
                icon={<ShieldCheck className="h-3.5 w-3.5" />}
              >
                {user.role}
              </Badge>
            </div>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-xs text-[var(--text-muted)]">{t.auth.tokenSub}</dt>
                <dd className="font-semibold text-white">{user.sub || '0'}</dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--text-muted)]">{t.auth.tokenName}</dt>
                <dd className="font-semibold text-white">{user.name}</dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--text-muted)]">{t.auth.tokenRole}</dt>
                <dd className="font-semibold text-white">{user.role}</dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--text-muted)]">{t.auth.tokenExpires}</dt>
                <dd className="font-semibold text-white">
                  {user.exp ? formatDateTime(new Date(user.exp * 1000).toISOString(), lang) : '—'}
                </dd>
              </div>
            </dl>
            <div className="flex gap-2 pt-2">
              <Button variant="outline" size="sm" onClick={logout}>
                {t.nav.logout}
              </Button>
              <Link
                to={getDefaultRouteForRole(user.role)}
                className="inline-flex min-h-[44px] items-center rounded-lg bg-[var(--color-primary)] px-4 text-sm font-bold text-slate-950"
              >
                {user.role === 'Member'
                  ? t.nav.portal
                  : user.role === 'Trainer'
                  ? t.nav.schedule
                  : t.nav.dashboard}
              </Link>
            </div>
          </BlockCard>
        ) : null}
      </main>
    </div>
  );
}
