import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Lock, LogIn } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { AppShell } from '../layout/AppShell';
import { BlockCard } from '../ui/BlockCard';

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: string[];
  title?: string;
}

export function ProtectedRoute({ children, allowedRoles, title }: ProtectedRouteProps) {
  const { isAuthenticated, user } = useAuth();
  const { t } = useLanguage();
  const resolvedTitle = title ?? t.protected.defaultTitle;

  if (!isAuthenticated || !user) {
    return (
      <AppShell title={resolvedTitle}>
        <BlockCard accent="warning" className="mx-auto max-w-lg space-y-4 p-8 text-center">
          <Lock className="mx-auto h-10 w-10 text-amber-400" aria-hidden="true" />
          <h2 className="font-display text-2xl font-bold uppercase text-white">
            {t.protected.loginRequiredTitle}
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            {t.protected.loginRequiredDesc}
          </p>
          <Link
            to="/login"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[var(--color-primary)] px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-[var(--color-primary-hover)]"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            {t.protected.loginCta}
          </Link>
        </BlockCard>
      </AppShell>
    );
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    const fallbackRoute =
      user.role === 'Member' ? '/portal' : user.role === 'Trainer' ? '/schedule' : '/dashboard';
    const fallbackLabel =
      user.role === 'Member'
        ? t.nav.portal
        : user.role === 'Trainer'
        ? t.nav.schedule
        : t.protected.backToDashboard;

    return (
      <AppShell title={resolvedTitle}>
        <BlockCard accent="danger" className="mx-auto max-w-lg space-y-4 p-8 text-center">
          <Lock className="mx-auto h-10 w-10 text-red-400" aria-hidden="true" />
          <h2 className="font-display text-2xl font-bold uppercase text-white">
            {t.protected.forbiddenTitle}
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            {t.protected.forbiddenDesc.replace('{roles}', allowedRoles.join(', '))}{' '}
            <strong className="text-white">{user.role}</strong>.
          </p>
          <Link
            to={fallbackRoute}
            className="inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-strong)] px-5 py-2.5 text-sm font-semibold text-white hover:border-[var(--color-primary)]"
          >
            {fallbackLabel}
          </Link>
        </BlockCard>
      </AppShell>
    );
  }

  return <>{children}</>;
}
