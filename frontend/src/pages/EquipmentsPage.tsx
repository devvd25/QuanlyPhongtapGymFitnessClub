import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Wrench } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { equipmentsApi } from '../api/startupApi';
import { ApiError } from '../api/http';
import { formatDate } from '../utils/format';
import { AppShell } from '../components/layout/AppShell';
import { BlockCard } from '../components/ui/BlockCard';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { FormField, inputBaseClass } from '../components/ui/FormField';
import { EmptyState, ErrorBanner, SkeletonBlock } from '../components/ui/Feedback';
import { useToast } from '../components/ui/ToastProvider';

export function EquipmentsPage() {
  const { t, lang } = useLanguage();
  const { isAdmin, isStaffOrAdmin } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [statusFilter, setStatusFilter] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [category, setCategory] = useState('Cardio');
  const [brand, setBrand] = useState('');
  const [location, setLocation] = useState('Main Floor');
  const [notes, setNotes] = useState('');

  const eqQuery = useQuery({
    queryKey: ['equipments', { statusFilter }],
    queryFn: () => equipmentsApi.getAll({ status: statusFilter || undefined }),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      equipmentsApi.create({
        name,
        code,
        category,
        brand: brand || null,
        location,
        status: 'Operational',
        notes: notes || null,
      }),
    onSuccess: () => {
      showToast('success', t.equipments.createdToast);
      setCreateOpen(false);
      setName('');
      setCode('');
      setBrand('');
      setNotes('');
      queryClient.invalidateQueries({ queryKey: ['equipments'] });
    },
    onError: (err) =>
      showToast('error', err instanceof ApiError ? err.message : t.common.networkError),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      equipmentsApi.updateStatus(id, {
        status,
        lastMaintenanceDate: status === 'Operational' ? new Date().toISOString() : undefined,
      }),
    onSuccess: (res) => {
      showToast('success', res.message);
      queryClient.invalidateQueries({ queryKey: ['equipments'] });
    },
    onError: (err) =>
      showToast('error', err instanceof ApiError ? err.message : t.common.networkError),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => equipmentsApi.delete(id),
    onSuccess: (res) => {
      showToast('success', res.message);
      queryClient.invalidateQueries({ queryKey: ['equipments'] });
    },
    onError: (err) =>
      showToast('error', err instanceof ApiError ? err.message : t.common.networkError),
  });

  const getStatusLabel = (status: string) => {
    if (status === 'Operational') return t.equipments.statusOperational;
    if (status === 'Maintenance') return t.equipments.statusMaintenance;
    if (status === 'Broken') return t.equipments.statusBroken;
    return status;
  };

  const list = eqQuery.data ?? [];

  return (
    <AppShell
      title={t.equipments.title}
      subtitle={t.equipments.subtitle}
      actions={
        isStaffOrAdmin ? (
          <Button icon={<Plus className="h-4 w-4" />} onClick={() => setCreateOpen(true)}>
            {t.equipments.addBtn}
          </Button>
        ) : undefined
      }
    >
      <BlockCard>
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label={t.equipments.filterLabel}
            className={`${inputBaseClass} max-w-xs`}
          >
            <option value="">{t.equipments.allStatuses}</option>
            <option value="Operational">{t.equipments.statusOperational}</option>
            <option value="Maintenance">{t.equipments.statusMaintenance}</option>
            <option value="Broken">{t.equipments.statusBroken}</option>
          </select>
        </div>
      </BlockCard>

      {eqQuery.error ? (
        <ErrorBanner error={eqQuery.error} onRetry={() => eqQuery.refetch()} />
      ) : eqQuery.isLoading ? (
        <SkeletonBlock className="h-48" />
      ) : list.length === 0 ? (
        <EmptyState icon={<Wrench className="h-6 w-6" />} />
      ) : (
        <BlockCard>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-xs uppercase text-[var(--text-muted)]">
                  <th className="whitespace-nowrap py-3 pr-3">{t.equipments.colCode}</th>
                  <th className="whitespace-nowrap py-3 pr-3">{t.equipments.colName}</th>
                  <th className="whitespace-nowrap py-3 pr-3">{t.equipments.colLocation}</th>
                  <th className="whitespace-nowrap py-3 pr-3">{t.equipments.colNextMaint}</th>
                  <th className="whitespace-nowrap py-3 pr-3">{t.equipments.colStatus}</th>
                  <th className="whitespace-nowrap py-3 text-right">{t.equipments.colActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {list.map((eq) => (
                  <tr key={eq.id} className="hover:bg-[var(--bg-card-elevated)]/60">
                    <td className="whitespace-nowrap py-3 pr-3 font-mono text-xs text-[var(--color-primary)]">
                      {eq.code}
                    </td>
                    <td className="py-3 pr-3">
                      <p className="font-semibold text-white">{eq.name}</p>
                      <p className="text-xs text-[var(--text-muted)]">
                        {eq.brand || '—'} · {eq.category}
                      </p>
                    </td>
                    <td className="whitespace-nowrap py-3 pr-3 text-[var(--text-secondary)]">
                      {eq.location}
                    </td>
                    <td className="whitespace-nowrap py-3 pr-3 text-xs tabular-nums text-[var(--text-muted)]">
                      {formatDate(eq.nextMaintenanceDate, lang)}
                    </td>
                    <td className="whitespace-nowrap py-3 pr-3">
                      <Badge
                        tone={
                          eq.status === 'Operational'
                            ? 'success'
                            : eq.status === 'Maintenance'
                            ? 'warning'
                            : 'danger'
                        }
                      >
                        {getStatusLabel(eq.status)}
                      </Badge>
                    </td>
                    <td className="whitespace-nowrap py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <select
                          aria-label={`${t.common.status} ${eq.code}`}
                          value={eq.status}
                          onChange={(e) =>
                            statusMutation.mutate({ id: eq.id, status: e.target.value })
                          }
                          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-input)] px-2.5 py-2 text-xs text-white"
                        >
                          <option value="Operational">{t.equipments.statusOperational}</option>
                          <option value="Maintenance">{t.equipments.statusMaintenance}</option>
                          <option value="Broken">{t.equipments.statusBroken}</option>
                        </select>
                        <button
                          type="button"
                          disabled={!isAdmin}
                          title={!isAdmin ? t.auth.adminRequiredNotice : t.common.delete}
                          onClick={() => deleteMutation.mutate(eq.id)}
                          aria-label={`${t.common.delete} ${eq.name}`}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-red-300 hover:border-red-500 disabled:opacity-40"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </BlockCard>
      )}

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title={t.equipments.createModalTitle}
      >
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <FormField id="eq-code" label={t.equipments.codeLabel} required>
              <input
                id="eq-code"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="EQ-CARDIO-05"
                className={inputBaseClass}
              />
            </FormField>
            <FormField id="eq-name" label={t.equipments.nameLabel} required>
              <input
                id="eq-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.equipments.namePlaceholder}
                className={inputBaseClass}
              />
            </FormField>
            <FormField id="eq-cat" label={t.equipments.categoryLabel}>
              <select
                id="eq-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={inputBaseClass}
              >
                <option value="Cardio">Cardio</option>
                <option value="Strength">Strength</option>
                <option value="FreeWeights">FreeWeights</option>
                <option value="Functional">Functional</option>
                <option value="Recovery">Recovery</option>
              </select>
            </FormField>
            <FormField id="eq-brand" label={t.equipments.brandLabel}>
              <input
                id="eq-brand"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="Technogym / Matrix"
                className={inputBaseClass}
              />
            </FormField>
            <FormField id="eq-loc" label={t.equipments.locationLabel}>
              <input
                id="eq-loc"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className={inputBaseClass}
              />
            </FormField>
            <FormField id="eq-notes" label={t.equipments.notesLabel}>
              <input
                id="eq-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className={inputBaseClass}
              />
            </FormField>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              {t.common.cancel}
            </Button>
            <Button
              loading={createMutation.isPending}
              disabled={!code.trim() || !name.trim()}
              onClick={() => createMutation.mutate()}
            >
              {t.equipments.saveBtn}
            </Button>
          </div>
        </div>
      </Modal>
    </AppShell>
  );
}
