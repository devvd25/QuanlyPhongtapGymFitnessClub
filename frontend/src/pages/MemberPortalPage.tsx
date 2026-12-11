import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Activity,
  Crown,
  KeyRound,
  Plus,
  QrCode,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../api/authApi';
import { packagesApi } from '../api/packagesApi';
import { invoicesApi } from '../api/invoicesApi';
import { bodyMetricsApi, paymentsApi } from '../api/startupApi';
import { ApiError } from '../api/http';
import type { VietQrResponse } from '../types/startup';
import { formatCurrencyVnd, formatDate, formatPackageOptionLabel } from '../utils/format';
import { AppShell } from '../components/layout/AppShell';
import { BlockCard } from '../components/ui/BlockCard';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { QrCodeDisplay } from '../components/ui/QrCodeDisplay';
import { FormField, inputBaseClass } from '../components/ui/FormField';
import { EmptyState, SkeletonBlock } from '../components/ui/Feedback';
import { useToast } from '../components/ui/ToastProvider';

export function MemberPortalPage() {
  const { t, lang } = useLanguage();
  const { user } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [heightCm, setHeightCm] = useState(170);
  const [weightKg, setWeightKg] = useState(65);
  const [bodyFat, setBodyFat] = useState('');
  const [metricNotes, setMetricNotes] = useState('');

  const [selectedPkgId, setSelectedPkgId] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [vietQr, setVietQr] = useState<VietQrResponse | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const meQuery = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: () => authApi.me(),
    enabled: Boolean(user),
  });

  const profile = meQuery.data;
  const isMemberProfile = (profile?.role ?? user?.role) === 'Member';
  const memberId = isMemberProfile ? Number((profile?.id as number | undefined) ?? user?.sub ?? 0) : 0;

  // Sync initial heightCm / weightKg from member profile once loaded
  useEffect(() => {
    if (!profile) return;
    const h = Number(profile.heightCm);
    const w = Number(profile.weightKg);
    if (Number.isFinite(h) && h >= 50 && h <= 250) setHeightCm(h);
    if (Number.isFinite(w) && w >= 20 && w <= 300) setWeightKg(w);
  }, [profile]);

  const metricsQuery = useQuery({
    queryKey: ['body-metrics', memberId],
    queryFn: () => bodyMetricsApi.getByUser(memberId),
    enabled: isMemberProfile && memberId > 0,
  });

  const packagesQuery = useQuery({
    queryKey: ['packages', { activeOnly: true }],
    queryFn: () => packagesApi.getAll(true),
    enabled: isMemberProfile,
  });

  const addMetricMutation = useMutation({
    mutationFn: () =>
      bodyMetricsApi.create({
        userId: memberId,
        heightCm,
        weightKg,
        bodyFatPercent: bodyFat ? Number(bodyFat) : null,
        notes: metricNotes || null,
      }),
    onSuccess: () => {
      showToast('success', t.portal.metricSavedToast);
      setMetricNotes('');
      queryClient.invalidateQueries({ queryKey: ['body-metrics', memberId] });
      queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
    },
    onError: (err) =>
      showToast('error', err instanceof ApiError ? err.message : t.common.networkError),
  });

  const createQrRenewalMutation = useMutation({
    mutationFn: async () => {
      const inv = await invoicesApi.create({
        invoiceType: 'Renewal',
        userId: memberId > 0 ? memberId : null,
        membershipPackageId: Number(selectedPkgId),
        promoCode: promoCode.trim() || null,
        paymentMethod: 'Transfer',
        status: 'Pending',
        notes: t.portal.renewalNote,
        items: [],
      });
      return paymentsApi.getVietQr(inv.id);
    },
    onSuccess: (qr) => {
      setVietQr(qr);
      showToast('info', t.portal.vietQrCreatedToast);
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
    },
    onError: (err) =>
      showToast('error', err instanceof ApiError ? err.message : t.common.networkError),
  });

  const confirmWebhookMutation = useMutation({
    mutationFn: (qr: VietQrResponse) =>
      paymentsApi.triggerWebhook({
        invoiceCode: qr.invoiceCode,
        paidAmount: qr.amount,
      }),
    onSuccess: (res) => {
      showToast('success', res.message);
      setVietQr(null);
      queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
    },
    onError: (err) =>
      showToast('error', err instanceof ApiError ? err.message : t.common.networkError),
  });

  const changePwdMutation = useMutation({
    mutationFn: () => authApi.changePassword({ currentPassword, newPassword }),
    onSuccess: (res) => {
      showToast('success', res.message);
      setCurrentPassword('');
      setNewPassword('');
    },
    onError: (err) =>
      showToast('error', err instanceof ApiError ? err.message : t.common.networkError),
  });

  const metrics = metricsQuery.data ?? [];
  const packages = packagesQuery.data ?? [];
  const cardCode = String(
    profile?.memberCardCode ??
      (isMemberProfile && memberId > 0
        ? `GYM-${String(memberId).padStart(5, '0')}`
        : `${String(user?.role ?? 'STAFF').toUpperCase()}-${String(user?.name ?? 'ID').toUpperCase()}`)
  );

  return (
    <AppShell title={t.portal.title} subtitle={t.portal.subtitle}>
      {meQuery.isLoading ? (
        <SkeletonBlock className="h-48" />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Digital QR Membership / Operations Card */}
          <BlockCard accent="primary" className="space-y-4 lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <QrCode className="h-5 w-5 text-[var(--color-primary)]" aria-hidden="true" />
                <h2 className="font-display text-2xl font-bold uppercase text-white">
                  {t.portal.digitalCardTitle}
                </h2>
              </div>
              <Badge tone="primary">
                {String(profile?.membershipPackage ?? user?.role ?? 'Member')}
              </Badge>
            </div>

            <div className="flex flex-col items-center gap-4 rounded-2xl border border-[var(--color-primary)]/40 bg-gradient-to-br from-zinc-900 to-black p-6 text-center">
              <QrCodeDisplay
                value={cardCode}
                size={180}
                alt={`QR ${cardCode}`}
                downloadLabel={t.portal.downloadQrBtn}
              />
              <div>
                <p className="font-mono text-xl font-bold tracking-widest text-[var(--color-primary)]">
                  {cardCode}
                </p>
                <p className="mt-1 font-display text-2xl font-bold uppercase text-white">
                  {String(profile?.fullName ?? user?.name ?? 'Member')}
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  {isMemberProfile ? t.portal.cardInstruction : t.portal.staffCardSubtitle}
                </p>
              </div>
            </div>

            {isMemberProfile ? (
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                  <p className="text-xs text-[var(--text-muted)]">{t.portal.membershipExpiry}</p>
                  <p className="font-bold text-white">
                    {formatDate(profile?.membershipEndDate as string | undefined, lang)}
                  </p>
                </div>
                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                  <p className="text-xs text-[var(--text-muted)]">{t.portal.ptSessionsLeft}</p>
                  <p className="font-bold text-[var(--color-primary)] tabular-nums">
                    {String(profile?.remainingPtSessions ?? 0)} {t.portal.sessionsUnit}
                  </p>
                </div>
              </div>
            ) : (
              <dl className="grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                  <dt className="text-xs text-[var(--text-muted)]">{t.portal.roleLabel}</dt>
                  <dd className="font-bold text-white">{String(profile?.role ?? user?.role ?? '—')}</dd>
                </div>
                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                  <dt className="text-xs text-[var(--text-muted)]">{t.portal.phoneLabel}</dt>
                  <dd className="font-bold text-white">{String(profile?.phone ?? '—')}</dd>
                </div>
              </dl>
            )}
          </BlockCard>

          {/* Right Panel: Member Renewal OR Operations Notice + Change Password */}
          <BlockCard accent="secondary" className="space-y-4 lg:col-span-7">
            {isMemberProfile ? (
              <>
                <div className="flex items-center gap-2">
                  <Crown className="h-5 w-5 text-[var(--color-secondary)]" aria-hidden="true" />
                  <h2 className="font-display text-2xl font-bold uppercase text-white">
                    {t.portal.renewCardTitle}
                  </h2>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <FormField id="portal-pkg" label={t.portal.selectPackageLabel}>
                    <select
                      id="portal-pkg"
                      value={selectedPkgId}
                      onChange={(e) => setSelectedPkgId(e.target.value)}
                      className={inputBaseClass}
                    >
                      <option value="">{t.portal.selectPackagePlaceholder}</option>
                      {packages.map((p) => (
                        <option key={p.id} value={p.id}>
                          {formatPackageOptionLabel(p, lang)}
                        </option>
                      ))}
                    </select>
                  </FormField>

                  <FormField id="portal-promo" label={t.portal.promoLabel}>
                    <input
                      id="portal-promo"
                      name="voucher_promo_code"
                      autoComplete="off"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                      placeholder="WELCOME10"
                      className={inputBaseClass}
                    />
                  </FormField>
                </div>

                <Button
                  disabled={!selectedPkgId}
                  loading={createQrRenewalMutation.isPending}
                  icon={<RefreshCw className="h-4 w-4" />}
                  onClick={() => createQrRenewalMutation.mutate()}
                >
                  {t.portal.createVietQrBtn}
                </Button>
              </>
            ) : (
              <div className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-[var(--color-secondary)]" aria-hidden="true" />
                  <h2 className="font-display text-xl font-bold uppercase text-white">
                    {t.portal.staffNoticeTitle}
                  </h2>
                </div>
                <p className="text-sm text-[var(--text-secondary)]">{t.portal.staffNoticeDesc}</p>
                {profile?.email ? (
                  <p className="text-xs text-[var(--text-muted)]">
                    {t.portal.emailLabel}: <strong className="text-white">{String(profile.email)}</strong>
                  </p>
                ) : null}
              </div>
            )}

            {/* Change Password Box */}
            <div className="space-y-3 border-t border-[var(--border-subtle)] pt-5">
              <div className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                <h3 className="font-display text-lg font-bold uppercase text-white">
                  {t.portal.changePasswordTitle}
                </h3>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder={t.portal.currentPasswordPlaceholder}
                  aria-label={t.portal.currentPasswordPlaceholder}
                  className={inputBaseClass}
                />
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder={t.portal.newPasswordPlaceholder}
                  aria-label={t.portal.newPasswordPlaceholder}
                  className={inputBaseClass}
                />
              </div>
              <Button
                variant="outline"
                size="sm"
                loading={changePwdMutation.isPending}
                disabled={!currentPassword || newPassword.length < 6}
                onClick={() => changePwdMutation.mutate()}
              >
                {t.portal.updatePasswordBtn}
              </Button>
            </div>
          </BlockCard>
        </div>
      )}

      {/* Body Metrics / InBody Progress Chart (Member only) */}
      {isMemberProfile && memberId > 0 ? (
        <BlockCard className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-emerald-400" aria-hidden="true" />
              <h2 className="font-display text-2xl font-bold uppercase text-white">
                {t.portal.inbodyTitle}
              </h2>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              {metrics.length === 0 ? (
                <EmptyState message={t.portal.inbodyEmpty} />
              ) : (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={metrics.map((m) => ({
                        date: formatDate(m.recordedAt, lang),
                        weight: m.weightKg,
                        bmi: m.bmi,
                      }))}
                    >
                      <CartesianGrid stroke="#242733" strokeDasharray="3 3" />
                      <XAxis dataKey="date" stroke="#A1A1AA" fontSize={12} />
                      <YAxis stroke="#A1A1AA" fontSize={12} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0B0C10',
                          borderColor: '#353A4D',
                          color: '#F8FAFC',
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="weight"
                        name={t.portal.weightSeries}
                        stroke="#F97316"
                        strokeWidth={2.5}
                      />
                      <Line
                        type="monotone"
                        dataKey="bmi"
                        name="BMI"
                        stroke="#0EA5E9"
                        strokeWidth={2.5}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:col-span-4">
              <h3 className="font-display text-lg font-bold uppercase text-white">
                {t.portal.addMetricTitle}
              </h3>
              <div className="grid grid-cols-2 gap-2">
                <FormField id="bm-h" label={t.portal.heightLabel}>
                  <input
                    id="bm-h"
                    type="number"
                    min={50}
                    max={250}
                    value={heightCm}
                    onChange={(e) => setHeightCm(Number(e.target.value))}
                    className={inputBaseClass}
                  />
                </FormField>
                <FormField id="bm-w" label={t.portal.weightLabel}>
                  <input
                    id="bm-w"
                    type="number"
                    min={20}
                    max={300}
                    step="0.1"
                    value={weightKg}
                    onChange={(e) => setWeightKg(Number(e.target.value))}
                    className={inputBaseClass}
                  />
                </FormField>
              </div>
              <FormField id="bm-fat" label={t.portal.bodyFatLabel}>
                <input
                  id="bm-fat"
                  type="number"
                  step="0.1"
                  value={bodyFat}
                  onChange={(e) => setBodyFat(e.target.value)}
                  className={inputBaseClass}
                />
              </FormField>
              <FormField id="bm-notes" label={t.portal.notesLabel}>
                <input
                  id="bm-notes"
                  value={metricNotes}
                  onChange={(e) => setMetricNotes(e.target.value)}
                  placeholder={t.portal.notesPlaceholder}
                  className={inputBaseClass}
                />
              </FormField>
              <Button
                className="w-full"
                loading={addMetricMutation.isPending}
                icon={<Plus className="h-4 w-4" />}
                onClick={() => addMetricMutation.mutate()}
              >
                {t.portal.saveMetricBtn}
              </Button>
            </div>
          </div>
        </BlockCard>
      ) : null}

      {/* VietQR Modal */}
      <Modal
        open={Boolean(vietQr)}
        onClose={() => setVietQr(null)}
        title={`${t.portal.vietQrModalTitle} — ${vietQr?.invoiceCode ?? ''}`}
        maxWidthClass="max-w-md"
      >
        {vietQr ? (
          <div className="space-y-4 text-center">
            <img
              src={vietQr.qrImageUrl}
              alt="VietQR Payment"
              className="mx-auto max-h-72 rounded-xl border border-[var(--border-subtle)] bg-white p-2"
            />
            <div className="space-y-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-left text-xs">
              <p>
                {t.invoices.bankLabel}: <strong className="text-white">{vietQr.bankId}</strong>
              </p>
              <p>
                {t.invoices.accountNoLabel}: <strong className="text-white">{vietQr.accountNo}</strong>
              </p>
              <p>
                {t.invoices.accountNameLabel}:{' '}
                <strong className="text-white">{vietQr.accountName}</strong>
              </p>
              <p>
                {t.invoices.amountLabel}:{' '}
                <strong className="text-[var(--color-primary)]">
                  {formatCurrencyVnd(vietQr.amount, lang)}
                </strong>
              </p>
              <p>
                {t.invoices.transferContentLabel}:{' '}
                <strong className="text-white">{vietQr.transferContent}</strong>
              </p>
            </div>
            <Button
              className="w-full"
              loading={confirmWebhookMutation.isPending}
              onClick={() => confirmWebhookMutation.mutate(vietQr)}
            >
              {t.portal.confirmWebhookBtn}
            </Button>
          </div>
        ) : null}
      </Modal>
    </AppShell>
  );
}
