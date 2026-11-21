import { type ReactNode } from 'react';
import { AlertTriangle, Inbox, RefreshCw } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ApiError } from '../../api/http';
import { Button } from './Button';

export function SkeletonBlock({ className = 'h-24 w-full' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] ${className}`}
    />
  );
}

export function EmptyState({
  icon,
  message,
  action,
}: {
  icon?: ReactNode;
  message?: string;
  action?: ReactNode;
}) {
  const { t } = useLanguage();
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] px-6 py-12 text-center">
      <div className="rounded-full bg-[var(--bg-card)] p-3 text-[var(--text-muted)]" aria-hidden="true">
        {icon ?? <Inbox className="h-6 w-6" />}
      </div>
      <p className="text-sm text-[var(--text-muted)]">{message ?? t.common.noData}</p>
      {action}
    </div>
  );
}

export function ErrorBanner({
  error,
  onRetry,
}: {
  error: unknown;
  onRetry?: () => void;
}) {
  const { t } = useLanguage();
  const isApi = error instanceof ApiError;
  const message = isApi
    ? error.message
    : error instanceof Error
    ? error.message || t.common.networkError
    : t.common.networkError;
  const traceId = isApi ? error.traceId : undefined;

  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-red-500/50 bg-red-950/35 p-4 text-sm text-red-100"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" aria-hidden="true" />
        <div>
          <p className="font-semibold">{message}</p>
          {traceId ? (
            <p className="mt-0.5 text-xs text-red-300">
              {t.common.traceId}: {traceId}
            </p>
          ) : null}
        </div>
      </div>
      {onRetry ? (
        <Button
          variant="outline"
          size="sm"
          onClick={onRetry}
          icon={<RefreshCw className="h-4 w-4" />}
        >
          {t.common.retry}
        </Button>
      ) : null}
    </div>
  );
}
