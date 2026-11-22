import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Power, Tag, Trash2 } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { promoCodesApi } from '../api/startupApi';
import { ApiError } from '../api/http';
import { formatCurrencyVnd, formatDate } from '../utils/format';
import { AppShell } from '../components/layout/AppShell';
import { BlockCard } from '../components/ui/BlockCard';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { FormField, inputBaseClass } from '../components/ui/FormField';
import { EmptyState, ErrorBanner, SkeletonBlock } from '../components/ui/Feedback';
import { useToast } from '../components/ui/ToastProvider';

export function PromosPage() {
  const { t, lang } = useLanguage();
  const { isAdmin } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [createOpen, setCreateOpen] = useState(false);
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [discountType, setDiscountType] = useState<'Percent' | 'FixedAmount'>('Percent');
  const [discountValue, setDiscountValue] = useState(15);
  const [minOrderAmount, setMinOrderAmount] = useState(200000);
  const [maxUsage, setMaxUsage] = useState(100);

  const promosQuery = useQuery({
    queryKey: ['promos'],
    queryFn: () => promoCodesApi.getAll(),
  });

  const valueError =
    discountValue <= 0
      ? t.promos.positiveValueError
      : discountType === 'Percent' && discountValue > 100
      ? t.promos.percentRangeError
      : undefined;

  const createMutation = useMutation({
    mutationFn: () =>
      promoCodesApi.create({
        code,
        description,
        discountType,
        discountValue,
        minOrderAmount,
        maxUsage,
        validFrom: new Date().toISOString(),
        validTo: new Date(Date.now() + 90 * 24 * 3600 * 1000).toISOString(),
      }),
    onSuccess: () => {
      showToast('success', t.promos.createdToast);
      setCreateOpen(false);
      setCode('');
      setDescription('');
      queryClient.invalidateQueries({ queryKey: ['promos'] });
    },
    onError: (err) =>
      showToast('error', err instanceof ApiError ? err.message : t.common.networkError),
  });

  const toggleMutation = useMutation({
    mutationFn: (id: number) => promoCodesApi.toggle(id),
    onSuccess: (res) => {
      showToast('success', res.message);
      queryClient.invalidateQueries({ queryKey: ['promos'] });
    },
    onError: (err) =>
      showToast('error', err instanceof ApiError ? err.message : t.common.networkError),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => promoCodesApi.delete(id),
    onSuccess: (res) => {
      showToast('success', res.message);
      queryClient.invalidateQueries({ queryKey: ['promos'] });
    },
    onError: (err) =>
      showToast('error', err instanceof ApiError ? err.message : t.common.networkError),
  });

  const promos = promosQuery.data ?? [];

  return (
    <AppShell
      title={t.promos.title}
      subtitle={t.promos.subtitle}
      actions={
        <Button icon={<Plus className="h-4 w-4" />} onClick={() => setCreateOpen(true)}>
          {t.promos.newPromoBtn}
        </Button>
      }
    >
      {promosQuery.error ? (
        <ErrorBanner error={promosQuery.error} onRetry={() => promosQuery.refetch()} />
      ) : promosQuery.isLoading ? (
        <SkeletonBlock className="h-48" />
      ) : promos.length === 0 ? (
        <EmptyState icon={<Tag className="h-6 w-6" />} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {promos.map((p) => (
            <BlockCard
              key={p.id}
              accent={p.isActive ? 'primary' : 'warning'}
              className="flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-lg border border-[var(--color-primary)]/40 bg-orange-950/30 px-3 py-1 font-mono text-lg font-bold text-[var(--color-primary)]">
                    {p.code}
                  </span>
                  <Badge tone={p.isActive ? 'success' : 'neutral'}>
                    {p.isActive ? t.promos.statusActive : t.promos.statusPaused}
                  </Badge>
                </div>

                <p className="font-display text-3xl font-bold text-white tabular-nums">
                  {p.discountType === 'Percent'
                    ? `-${p.discountValue}%`
                    : `-${formatCurrencyVnd(p.discountValue, lang)}`}
                </p>

                <p className="text-xs text-[var(--text-secondary)]">{p.description || '—'}</p>

                <div className="space-y-1 text-xs text-[var(--text-muted)]">
                  <p>
                    {t.promos.minOrder}: {formatCurrencyVnd(p.minOrderAmount, lang)}
                  </p>
                  <p className="tabular-nums">
                    {t.promos.usedLabel}: <strong className="text-white">{p.usedCount}</strong> /{' '}
                    {p.maxUsage} {t.promos.usageUnit}
                  </p>
                  <p className="tabular-nums">
                    {t.promos.validUntil}: {formatDate(p.validTo, lang)}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
                <Button
                  size="sm"
                  variant="outline"
                  icon={<Power className="h-3.5 w-3.5" />}
                  loading={toggleMutation.isPending}
                  onClick={() => toggleMutation.mutate(p.id)}
                >
                  {p.isActive ? t.promos.pauseBtn : t.promos.activateBtn}
                </Button>
                <button
                  type="button"
                  disabled={!isAdmin}
                  title={!isAdmin ? t.auth.adminRequiredNotice : t.common.delete}
                  onClick={() => deleteMutation.mutate(p.id)}
                  aria-label={`${t.common.delete} ${p.code}`}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-red-300 hover:border-red-500 disabled:opacity-40"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </BlockCard>
          ))}
        </div>
      )}

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title={t.promos.createModalTitle}>
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <FormField id="promo-code" label={t.promos.codeLabel} required>
              <input
                id="promo-code"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                className={inputBaseClass}
              />
            </FormField>
            <FormField id="promo-type" label={t.promos.typeLabel}>
              <select
                id="promo-type"
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value as 'Percent' | 'FixedAmount')}
                className={inputBaseClass}
              >
                <option value="Percent">{t.promos.typePercent}</option>
                <option value="FixedAmount">{t.promos.typeFixed}</option>
              </select>
            </FormField>
            <FormField id="promo-val" label={t.promos.valueLabel} required error={valueError}>
              <input
                id="promo-val"
                type="number"
                min={1}
                max={discountType === 'Percent' ? 100 : undefined}
                value={discountValue}
                onChange={(e) => setDiscountValue(Number(e.target.value))}
                className={inputBaseClass}
              />
            </FormField>
            <FormField id="promo-min" label={t.promos.minOrderLabel}>
              <input
                id="promo-min"
                type="number"
                min={0}
                step="50000"
                value={minOrderAmount}
                onChange={(e) => setMinOrderAmount(Number(e.target.value))}
                className={inputBaseClass}
              />
            </FormField>
            <FormField id="promo-max" label={t.promos.maxUsageLabel}>
              <input
                id="promo-max"
                type="number"
                min={1}
                value={maxUsage}
                onChange={(e) => setMaxUsage(Number(e.target.value))}
                className={inputBaseClass}
              />
            </FormField>
            <FormField id="promo-desc" label={t.promos.descLabel}>
              <input
                id="promo-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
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
              disabled={!code.trim() || Boolean(valueError)}
              onClick={() => createMutation.mutate()}
            >
              {t.promos.createBtn}
            </Button>
          </div>
        </div>
      </Modal>
    </AppShell>
  );
}
