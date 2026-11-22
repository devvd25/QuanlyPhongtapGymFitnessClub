import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Shield } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { auditLogsApi } from '../api/startupApi';
import { formatDateTime } from '../utils/format';
import { AppShell } from '../components/layout/AppShell';
import { BlockCard } from '../components/ui/BlockCard';
import { Badge } from '../components/ui/Badge';
import { inputBaseClass } from '../components/ui/FormField';
import { EmptyState, ErrorBanner, SkeletonBlock } from '../components/ui/Feedback';

export function AuditLogsPage() {
  const { t, lang } = useLanguage();
  const [actionFilter, setActionFilter] = useState('');

  const logsQuery = useQuery({
    queryKey: ['audit-logs', { actionFilter }],
    queryFn: () => auditLogsApi.getAll({ actionFilter: actionFilter || undefined, limit: 150 }),
  });

  const logs = logsQuery.data ?? [];

  return (
    <AppShell title={t.auditLogs.title} subtitle={t.auditLogs.subtitle}>
      <BlockCard>
        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          aria-label={t.auditLogs.filterLabel}
          className={`${inputBaseClass} max-w-xs`}
        >
          <option value="">{t.auditLogs.allActions}</option>
          <option value="CREATE_INVOICE">CREATE_INVOICE</option>
          <option value="UPDATE_INVOICE">UPDATE_INVOICE</option>
          <option value="DELETE_INVOICE">DELETE_INVOICE</option>
          <option value="PAYMENT_WEBHOOK">PAYMENT_WEBHOOK</option>
          <option value="RENEW_MEMBERSHIP">RENEW_MEMBERSHIP</option>
          <option value="CHECKIN">CHECKIN</option>
          <option value="REGISTER">REGISTER</option>
          <option value="DELETE_USER">DELETE_USER</option>
        </select>
      </BlockCard>

      {logsQuery.error ? (
        <ErrorBanner error={logsQuery.error} onRetry={() => logsQuery.refetch()} />
      ) : logsQuery.isLoading ? (
        <SkeletonBlock className="h-48" />
      ) : logs.length === 0 ? (
        <EmptyState icon={<Shield className="h-6 w-6" />} />
      ) : (
        <BlockCard>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-xs uppercase text-[var(--text-muted)]">
                  <th className="whitespace-nowrap py-2.5 pr-3">{t.auditLogs.colTime}</th>
                  <th className="whitespace-nowrap py-2.5 pr-3">{t.auditLogs.colActor}</th>
                  <th className="whitespace-nowrap py-2.5 pr-3">{t.auditLogs.colAction}</th>
                  <th className="whitespace-nowrap py-2.5 pr-3">{t.auditLogs.colEntity}</th>
                  <th className="py-2.5">{t.auditLogs.colDetails}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-[var(--bg-card-elevated)]/60">
                    <td className="whitespace-nowrap py-2.5 pr-3 text-xs tabular-nums text-[var(--text-muted)]">
                      {formatDateTime(log.createdAt, lang)}
                    </td>
                    <td className="whitespace-nowrap py-2.5 pr-3">
                      <span className="font-semibold text-white">{log.actorUsername}</span>{' '}
                      <Badge tone="secondary">{log.actorRole}</Badge>
                    </td>
                    <td className="whitespace-nowrap py-2.5 pr-3">
                      <Badge tone={log.action.includes('DELETE') ? 'danger' : 'primary'}>
                        {log.action}
                      </Badge>
                    </td>
                    <td className="whitespace-nowrap py-2.5 pr-3 font-mono text-xs text-[var(--text-secondary)]">
                      {log.entityName} #{log.entityId ?? '—'}
                    </td>
                    <td className="py-2.5 text-xs text-[var(--text-secondary)]">
                      {log.details ?? '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </BlockCard>
      )}
    </AppShell>
  );
}
