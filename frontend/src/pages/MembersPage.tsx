import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowDownUp,
  CheckCircle,
  Crown,
  Download,
  Eye,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Tag,
  Trash2,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { usersApi } from '../api/usersApi';
import { packagesApi } from '../api/packagesApi';
import { promoCodesApi } from '../api/startupApi';
import { ApiError } from '../api/http';
import { PAYMENT_METHODS } from '../types/invoice';
import type { UserQueryParameters, UserResponseDto } from '../types/user';
import type { MembershipPackageDto } from '../types/package';
import {
  buildMemberRegisterSchema,
  buildMemberUpdateSchema,
  buildPackageSchema,
} from '../utils/validators';
import {
  calculateBmi,
  exportToCsv,
  formatCurrencyVnd,
  formatDate,
  formatDateTime,
  formatPackageOptionLabel,
} from '../utils/format';
import { AppShell } from '../components/layout/AppShell';
import { BlockCard } from '../components/ui/BlockCard';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { Pagination } from '../components/ui/Pagination';
import { FormErrorSummary, FormField, inputBaseClass } from '../components/ui/FormField';
import { EmptyState, ErrorBanner, SkeletonBlock } from '../components/ui/Feedback';
import { useToast } from '../components/ui/ToastProvider';

export function MembersPage() {
  const { t, lang } = useLanguage();
  const { isAdmin } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [queryParams, setQueryParams] = useState<UserQueryParameters>({
    pageNumber: 1,
    pageSize: 10,
    searchTerm: '',
    sortBy: 'createdat',
    isDescending: true,
  });
  const [searchInput, setSearchInput] = useState('');

  const [detailUser, setDetailUser] = useState<UserResponseDto | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserResponseDto | null>(null);
  const [renewingUser, setRenewingUser] = useState<UserResponseDto | null>(null);
  const [deletingUser, setDeletingUser] = useState<UserResponseDto | null>(null);
  const [packageManagerOpen, setPackageManagerOpen] = useState(false);

  const usersQuery = useQuery({
    queryKey: ['users', queryParams],
    queryFn: () => usersApi.getAll(queryParams),
  });

  const packagesQuery = useQuery({
    queryKey: ['packages', {}],
    queryFn: () => packagesApi.getAll(),
  });

  const packages = packagesQuery.data ?? [];
  const packageByCode = useMemo(
    () => new Map(packages.map((p) => [p.code.toLowerCase(), p])),
    [packages]
  );

  const usePtMutation = useMutation({
    mutationFn: (userId: number) => usersApi.usePtSession(userId),
    onSuccess: (res) => {
      showToast('success', res.message);
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
    onError: (err) => {
      const msg = err instanceof ApiError ? err.message : t.common.networkError;
      showToast('error', msg, err instanceof ApiError ? err.traceId : undefined);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => usersApi.delete(id),
    onSuccess: () => {
      showToast('success', t.common.deletedSuccess);
      setDeletingUser(null);
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (err) => {
      const msg = err instanceof ApiError ? err.message : t.common.networkError;
      showToast('error', msg, err instanceof ApiError ? err.traceId : undefined);
    },
  });

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setQueryParams((prev) => ({
      ...prev,
      pageNumber: 1,
      searchTerm: searchInput.trim(),
    }));
  };

  const paged = usersQuery.data;

  const handleExportCsv = () => {
    const items = paged?.items ?? [];
    exportToCsv(
      `members-page-${queryParams.pageNumber ?? 1}.csv`,
      [
        'ID',
        t.members.username,
        t.members.fullName,
        t.members.email,
        t.members.phone,
        t.members.membershipPackage,
        t.members.membershipStatus,
        t.members.remainingPtSessions,
        t.members.membershipEndDate,
      ],
      items.map((u) => [
        u.id,
        u.username,
        u.fullName,
        u.email,
        u.phone,
        u.membershipPackage,
        u.membershipStatus,
        u.remainingPtSessions ?? 0,
        u.membershipEndDate ?? '',
      ])
    );
  };

  const getBmiCategoryLabel = (cat: 'underweight' | 'normal' | 'overweight' | 'obese') => {
    switch (cat) {
      case 'underweight':
        return t.members.bmiUnderweight;
      case 'normal':
        return t.members.bmiNormal;
      case 'overweight':
        return t.members.bmiOverweight;
      case 'obese':
        return t.members.bmiObese;
    }
  };

  return (
    <AppShell
      title={t.members.title}
      subtitle={t.members.subtitle}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            icon={<Crown className="h-4 w-4 text-[var(--color-primary)]" />}
            onClick={() => setPackageManagerOpen(true)}
          >
            {t.members.managePackages}
          </Button>
          <Button
            variant="outline"
            icon={<Download className="h-4 w-4" />}
            disabled={!paged || paged.items.length === 0}
            onClick={handleExportCsv}
          >
            {t.common.exportCsv}
          </Button>
          <Button icon={<Plus className="h-4 w-4" />} onClick={() => setCreateOpen(true)}>
            {t.members.addMember}
          </Button>
        </div>
      }
    >
      {!isAdmin ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/40 bg-amber-950/30 px-4 py-3 text-sm text-amber-200">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
            <span>{t.auth.adminRequiredNotice}</span>
          </div>
          <Link to="/login" className="font-bold text-[var(--color-primary)] hover:underline">
            {t.nav.login} →
          </Link>
        </div>
      ) : null}

      {/* Filter & Sort Toolbar */}
      <BlockCard className="space-y-4">
        <form onSubmit={handleSearchSubmit} className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <label htmlFor="member-search" className="sr-only">
              {t.common.search}
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              id="member-search"
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={t.members.searchPlaceholder}
              className={`${inputBaseClass} pl-9`}
            />
          </div>

          <div className="md:col-span-3">
            <label htmlFor="member-sortBy" className="sr-only">
              {t.members.sortBy}
            </label>
            <select
              id="member-sortBy"
              value={queryParams.sortBy ?? 'username'}
              onChange={(e) =>
                setQueryParams((prev) => ({
                  ...prev,
                  pageNumber: 1,
                  sortBy: e.target.value as UserQueryParameters['sortBy'],
                }))
              }
              className={inputBaseClass}
            >
              <option value="username">{t.members.sortUsername}</option>
              <option value="email">{t.members.sortEmail}</option>
              <option value="createdat">{t.members.sortCreatedAt}</option>
            </select>
          </div>

          <div className="flex gap-2 md:col-span-4">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              icon={<ArrowDownUp className="h-4 w-4" />}
              onClick={() =>
                setQueryParams((prev) => ({
                  ...prev,
                  pageNumber: 1,
                  isDescending: !prev.isDescending,
                }))
              }
            >
              {queryParams.isDescending ? t.members.sortDesc : t.members.sortAsc}
            </Button>
            <Button type="submit">{t.common.search}</Button>
          </div>
        </form>

        {usersQuery.error ? (
          <ErrorBanner error={usersQuery.error} onRetry={() => usersQuery.refetch()} />
        ) : null}

        {usersQuery.isLoading ? (
          <div className="space-y-2">
            <SkeletonBlock className="h-14" />
            <SkeletonBlock className="h-14" />
            <SkeletonBlock className="h-14" />
          </div>
        ) : !paged || paged.items.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-xs uppercase text-[var(--text-muted)]">
                    <th className="whitespace-nowrap py-3 pr-3">ID</th>
                    <th className="whitespace-nowrap py-3 pr-3">{t.members.fullName}</th>
                    <th className="whitespace-nowrap py-3 pr-3">{t.members.membershipPackage}</th>
                    <th className="whitespace-nowrap py-3 pr-3">{t.members.remainingPtSessions}</th>
                    <th className="whitespace-nowrap py-3 pr-3">{t.members.membershipStatus}</th>
                    <th className="whitespace-nowrap py-3 pr-3">{t.members.membershipEndDate}</th>
                    <th className="whitespace-nowrap py-3 text-right">{t.common.actions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {paged.items.map((u) => {
                    const matchedPkg = packageByCode.get((u.membershipPackage || '').toLowerCase());
                    const ptLeft = u.remainingPtSessions ?? 0;
                    return (
                      <tr key={u.id} className="hover:bg-[var(--bg-card-elevated)]/60">
                        <td className="py-3 pr-3 tabular-nums text-[var(--text-muted)]">#{u.id}</td>
                        <td className="py-3 pr-3">
                          <p className="font-semibold text-white">{u.fullName}</p>
                          <p className="text-xs text-[var(--text-muted)]">
                            @{u.username} · {u.email}
                          </p>
                        </td>
                        <td className="py-3 pr-3">
                          <div className="flex flex-col items-start gap-1">
                            <Badge
                              tone={
                                u.membershipPackage === 'Diamond'
                                  ? 'primary'
                                  : u.membershipPackage === 'VIP'
                                  ? 'secondary'
                                  : 'neutral'
                              }
                            >
                              {u.membershipPackage}
                            </Badge>
                            {matchedPkg ? (
                              <span className="text-xs font-semibold tabular-nums text-[var(--color-primary)]">
                                {formatCurrencyVnd(matchedPkg.price, lang)}
                              </span>
                            ) : null}
                          </div>
                        </td>
                        <td className="py-3 pr-3">
                          <div className="flex items-center gap-2">
                            <Badge tone={ptLeft > 0 ? 'secondary' : 'neutral'}>
                              {ptLeft} PT
                            </Badge>
                            {ptLeft > 0 && u.membershipStatus === 'Active' ? (
                              <button
                                type="button"
                                disabled={usePtMutation.isPending}
                                onClick={() => usePtMutation.mutate(u.id)}
                                title={t.members.usePtButton}
                                className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-xs font-semibold text-emerald-400 hover:border-emerald-500"
                              >
                                <CheckCircle className="h-3.5 w-3.5" aria-hidden="true" />
                                -1
                              </button>
                            ) : null}
                          </div>
                        </td>
                        <td className="py-3 pr-3">
                          <Badge
                            tone={
                              u.membershipStatus === 'Active'
                                ? 'success'
                                : u.membershipStatus === 'Expired'
                                ? 'danger'
                                : 'warning'
                            }
                          >
                            {t.enums.memberStatus[
                              u.membershipStatus as keyof typeof t.enums.memberStatus
                            ] ?? u.membershipStatus}
                          </Badge>
                        </td>
                        <td className="py-3 pr-3 text-xs tabular-nums text-[var(--text-muted)]">
                          {formatDate(u.membershipEndDate, lang)}
                        </td>
                        <td className="py-3 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setRenewingUser(u)}
                              title={t.members.renewButton}
                              aria-label={`${t.members.renewButton} ${u.fullName}`}
                              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--color-primary)] hover:border-[var(--color-primary)] hover:bg-orange-950/30"
                            >
                              <RefreshCw className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDetailUser(u)}
                              aria-label={`${t.members.detailTitle} ${u.fullName}`}
                              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--color-primary)] hover:text-white"
                            >
                              <Eye className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingUser(u)}
                              aria-label={`${t.common.edit} ${u.fullName}`}
                              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--color-secondary)] hover:text-white"
                            >
                              <Pencil className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              disabled={!isAdmin}
                              title={!isAdmin ? t.members.adminDeleteTooltip : t.common.delete}
                              onClick={() => setDeletingUser(u)}
                              aria-label={`${t.common.delete} ${u.fullName}`}
                              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-red-300 hover:border-red-500 hover:bg-red-950/50 disabled:opacity-40"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <Pagination
              pageNumber={paged.pageNumber}
              pageSize={paged.pageSize}
              totalCount={paged.totalCount}
              totalPages={paged.totalPages}
              hasPrevious={paged.hasPrevious}
              hasNext={paged.hasNext}
              onPageChange={(nextPage) =>
                setQueryParams((prev) => ({ ...prev, pageNumber: nextPage }))
              }
              onPageSizeChange={(nextSize) =>
                setQueryParams((prev) => ({ ...prev, pageNumber: 1, pageSize: nextSize }))
              }
            />
          </>
        )}
      </BlockCard>

      {/* Detail Modal */}
      <Modal
        open={Boolean(detailUser)}
        onClose={() => setDetailUser(null)}
        title={t.members.detailTitle}
      >
        {detailUser ? (
          <div className="space-y-4">
            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-[var(--text-muted)]">{t.members.username}</dt>
                <dd className="font-bold text-white">@{detailUser.username}</dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--text-muted)]">{t.members.fullName}</dt>
                <dd className="font-bold text-white">{detailUser.fullName}</dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--text-muted)]">{t.members.email}</dt>
                <dd className="text-[var(--text-secondary)]">{detailUser.email}</dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--text-muted)]">{t.members.phone}</dt>
                <dd className="text-[var(--text-secondary)]">{detailUser.phone}</dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--text-muted)]">{t.members.membershipPackage}</dt>
                <dd className="font-semibold text-[var(--color-primary)]">
                  {detailUser.membershipPackage}
                  {packageByCode.get(detailUser.membershipPackage.toLowerCase())
                    ? ` (${formatCurrencyVnd(
                        packageByCode.get(detailUser.membershipPackage.toLowerCase())!.price,
                        lang
                      )})`
                    : ''}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--text-muted)]">{t.members.remainingPtSessions}</dt>
                <dd className="font-bold text-white">{detailUser.remainingPtSessions ?? 0} PT</dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--text-muted)]">{t.members.assignedTrainer}</dt>
                <dd className="text-white">{detailUser.assignedTrainerName || t.common.none}</dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--text-muted)]">{t.members.bmiLabel}</dt>
                <dd className="text-white">
                  {(() => {
                    const bmiInfo = calculateBmi(detailUser.heightCm, detailUser.weightKg);
                    if (!bmiInfo) return '—';
                    return `${bmiInfo.bmi} (${getBmiCategoryLabel(bmiInfo.category)})`;
                  })()}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--text-muted)]">{t.members.membershipEndDate}</dt>
                <dd className="text-white">{formatDateTime(detailUser.membershipEndDate, lang)}</dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--text-muted)]">{t.members.lastLoginAt}</dt>
                <dd className="text-white">{formatDateTime(detailUser.lastLoginAt, lang)}</dd>
              </div>
            </dl>
            <div className="flex flex-wrap justify-end gap-2 border-t border-[var(--border-subtle)] pt-3">
              <Button
                variant="outline"
                size="sm"
                icon={<RefreshCw className="h-4 w-4" />}
                onClick={() => {
                  const target = detailUser;
                  setDetailUser(null);
                  setRenewingUser(target);
                }}
              >
                {t.members.renewButton}
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>

      {/* Renew / Upgrade Membership Modal */}
      {renewingUser ? (
        <RenewMembershipModal
          user={renewingUser}
          packages={packages}
          onClose={() => setRenewingUser(null)}
          onSaved={() => {
            setRenewingUser(null);
            queryClient.invalidateQueries({ queryKey: ['users'] });
            queryClient.invalidateQueries({ queryKey: ['invoices'] });
            queryClient.invalidateQueries({ queryKey: ['promos'] });
            queryClient.invalidateQueries({ queryKey: ['analytics'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard'] });
          }}
        />
      ) : null}

      {/* Package Manager Modal */}
      {packageManagerOpen ? (
        <PackageManagerModal
          packages={packages}
          onClose={() => setPackageManagerOpen(false)}
          onChanged={() => {
            queryClient.invalidateQueries({ queryKey: ['packages'] });
          }}
        />
      ) : null}

      {/* Create Member Modal */}
      {createOpen ? (
        <CreateMemberModal
          packages={packages}
          onClose={() => setCreateOpen(false)}
          onSaved={() => {
            setCreateOpen(false);
            queryClient.invalidateQueries({ queryKey: ['users'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard'] });
          }}
        />
      ) : null}

      {/* Edit Member Modal */}
      {editingUser ? (
        <EditMemberModal
          user={editingUser}
          packages={packages}
          onClose={() => setEditingUser(null)}
          onSaved={() => {
            setEditingUser(null);
            queryClient.invalidateQueries({ queryKey: ['users'] });
          }}
        />
      ) : null}

      {/* Delete Confirm Modal */}
      <Modal
        open={Boolean(deletingUser)}
        onClose={() => setDeletingUser(null)}
        title={t.common.confirmDelete}
        maxWidthClass="max-w-md"
      >
        {deletingUser ? (
          <div className="space-y-5">
            <p className="text-sm text-[var(--text-secondary)]">
              {t.members.deleteConfirm.replace('{name}', deletingUser.fullName)}
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setDeletingUser(null)}>
                {t.common.cancel}
              </Button>
              <Button
                variant="danger"
                loading={deleteMutation.isPending}
                onClick={() => deleteMutation.mutate(deletingUser.id)}
              >
                {t.common.delete}
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </AppShell>
  );
}

function RenewMembershipModal({
  user,
  packages,
  onClose,
  onSaved,
}: {
  user: UserResponseDto;
  packages: MembershipPackageDto[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const { t, lang } = useLanguage();
  const { showToast } = useToast();
  const [packageCode, setPackageCode] = useState(user.membershipPackage || 'Basic');
  const [promoCode, setPromoCode] = useState('');
  const [promoDiscount, setPromoDiscount] = useState(0);
  const [promoMsg, setPromoMsg] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<string>('Transfer');
  const [createInvoice, setCreateInvoice] = useState(true);

  const selectedPkg = packages.find((p) => p.code.toLowerCase() === packageCode.toLowerCase());
  const basePrice = selectedPkg?.price ?? 0;
  const finalAmount = Math.max(0, basePrice - promoDiscount);

  const handleValidatePromo = async () => {
    if (!promoCode.trim()) return;
    setPromoMsg(null);
    try {
      const res = await promoCodesApi.validate(promoCode.trim(), basePrice);
      setPromoDiscount(res.discountAmount);
      setPromoMsg(res.message);
    } catch (err) {
      setPromoDiscount(0);
      setPromoMsg(err instanceof ApiError ? err.message : t.members.renewPromoInvalid);
    }
  };

  const mutation = useMutation({
    mutationFn: () =>
      usersApi.renew(user.id, {
        packageCode,
        promoCode: promoCode.trim() || null,
        paymentMethod,
        createInvoice,
      }),
    onSuccess: (res) => {
      showToast('success', res.message);
      onSaved();
    },
    onError: (err) => {
      showToast(
        'error',
        err instanceof ApiError ? err.message : t.common.networkError,
        err instanceof ApiError ? err.traceId : undefined
      );
    },
  });

  return (
    <Modal
      open
      onClose={onClose}
      title={`${t.members.renewModalTitle} — ${user.fullName}`}
      maxWidthClass="max-w-lg"
    >
      <div className="space-y-4">
        <FormField id="renew-pkg" label={t.members.membershipPackage}>
          <select
            id="renew-pkg"
            value={packageCode}
            onChange={(e) => {
              setPackageCode(e.target.value);
              setPromoDiscount(0);
              setPromoMsg(null);
            }}
            className={inputBaseClass}
          >
            {packages.length > 0 ? (
              packages.map((pkg) => (
                <option key={pkg.id} value={pkg.code}>
                  {formatPackageOptionLabel(pkg, lang)}
                </option>
              ))
            ) : (
              <>
                <option value="Basic">{t.enums.package.Basic}</option>
                <option value="VIP">{t.enums.package.VIP}</option>
                <option value="Diamond">{t.enums.package.Diamond}</option>
              </>
            )}
          </select>
        </FormField>

        <div className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
          <div className="flex flex-wrap items-end gap-2">
            <div className="min-w-[160px] flex-1">
              <FormField id="renew-promo" label={t.members.renewPromoLabel}>
                <input
                  id="renew-promo"
                  value={promoCode}
                  onChange={(e) => {
                    setPromoCode(e.target.value.toUpperCase());
                    setPromoDiscount(0);
                    setPromoMsg(null);
                  }}
                  placeholder="WELCOME10"
                  className={inputBaseClass}
                />
              </FormField>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              icon={<Tag className="h-4 w-4" />}
              onClick={handleValidatePromo}
            >
              {t.members.renewApplyPromo}
            </Button>
          </div>
          {promoMsg ? (
            <p
              className={`text-xs font-semibold ${
                promoDiscount > 0 ? 'text-emerald-400' : 'text-amber-300'
              }`}
            >
              {promoMsg}
            </p>
          ) : null}
        </div>

        <FormField id="renew-pay" label={t.invoices.paymentMethod}>
          <select
            id="renew-pay"
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
            className={inputBaseClass}
          >
            {PAYMENT_METHODS.map((pm) => (
              <option key={pm} value={pm}>
                {t.enums.paymentMethod[pm]}
              </option>
            ))}
          </select>
        </FormField>

        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-[var(--text-secondary)]">
          <input
            type="checkbox"
            checked={createInvoice}
            onChange={(e) => setCreateInvoice(e.target.checked)}
            className="h-4 w-4 rounded accent-[var(--color-primary)]"
          />
          <span>{t.members.renewCreateInvoice}</span>
        </label>

        {selectedPkg ? (
          <div className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm">
            <span className="text-[var(--text-muted)]">{t.members.renewEstimatedTotal}</span>
            <span className="font-display text-xl font-bold tabular-nums text-[var(--color-primary)]">
              {formatCurrencyVnd(finalAmount, lang)}
            </span>
          </div>
        ) : null}

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose}>
            {t.common.cancel}
          </Button>
          <Button
            loading={mutation.isPending}
            icon={<RefreshCw className="h-4 w-4" />}
            onClick={() => mutation.mutate()}
          >
            {t.members.renewButton}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function PackageManagerModal({
  packages,
  onClose,
  onChanged,
}: {
  packages: MembershipPackageDto[];
  onClose: () => void;
  onChanged: () => void;
}) {
  const { t, lang } = useLanguage();
  const { isAdmin } = useAuth();
  const { showToast } = useToast();
  const [editingPkg, setEditingPkg] = useState<MembershipPackageDto | null>(null);
  const [creating, setCreating] = useState(false);

  const deleteMutation = useMutation({
    mutationFn: (id: number) => packagesApi.delete(id),
    onSuccess: () => {
      showToast('success', t.common.deletedSuccess);
      onChanged();
    },
    onError: (err) => {
      showToast('error', err instanceof ApiError ? err.message : t.common.networkError);
    },
  });

  const schema = useMemo(() => buildPackageSchema(t), [t]);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      code: '',
      name: '',
      price: 350000,
      durationMonths: 1,
      includedPtSessions: 0,
      description: '',
    },
  });

  const startEdit = (pkg: MembershipPackageDto) => {
    setCreating(false);
    setEditingPkg(pkg);
    reset({
      code: pkg.code,
      name: pkg.name,
      price: pkg.price,
      durationMonths: pkg.durationMonths,
      includedPtSessions: pkg.includedPtSessions,
      description: pkg.description ?? '',
    });
  };

  const startCreate = () => {
    setEditingPkg(null);
    setCreating(true);
    reset({
      code: '',
      name: '',
      price: 500000,
      durationMonths: 1,
      includedPtSessions: 2,
      description: '',
    });
  };

  const onSavePkg = async (vals: Record<string, unknown>) => {
    try {
      if (editingPkg) {
        await packagesApi.update(editingPkg.id, {
          name: String(vals.name),
          price: Number(vals.price),
          durationMonths: Number(vals.durationMonths),
          includedPtSessions: Number(vals.includedPtSessions),
          description: String(vals.description ?? ''),
        });
        showToast('success', t.common.updatedSuccess);
      } else {
        await packagesApi.create({
          code: String(vals.code),
          name: String(vals.name),
          price: Number(vals.price),
          durationMonths: Number(vals.durationMonths),
          includedPtSessions: Number(vals.includedPtSessions),
          description: String(vals.description ?? ''),
        });
        showToast('success', t.common.createdSuccess);
      }
      setEditingPkg(null);
      setCreating(false);
      onChanged();
    } catch (err) {
      showToast('error', err instanceof ApiError ? err.message : t.common.networkError);
    }
  };

  return (
    <Modal open onClose={onClose} title={t.members.packageManagerTitle} maxWidthClass="max-w-3xl">
      <div className="space-y-4">
        {isAdmin ? (
          <div className="flex justify-end">
            <Button size="sm" icon={<Plus className="h-4 w-4" />} onClick={startCreate}>
              {t.members.addPackage}
            </Button>
          </div>
        ) : null}

        <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
          <table className="w-full text-left text-sm">
            <thead className="bg-[var(--bg-surface)] text-xs uppercase text-[var(--text-muted)]">
              <tr>
                <th className="px-3 py-2">{t.members.packageCode}</th>
                <th className="px-3 py-2">{t.members.packageName}</th>
                <th className="px-3 py-2">{t.members.packagePrice}</th>
                <th className="px-3 py-2">{t.members.packageDuration}</th>
                <th className="px-3 py-2">{t.members.packagePtSessions}</th>
                <th className="px-3 py-2 text-right">{t.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {packages.map((pkg) => (
                <tr key={pkg.id}>
                  <td className="px-3 py-2.5 font-bold text-white">{pkg.code}</td>
                  <td className="px-3 py-2.5 text-[var(--text-secondary)]">{pkg.name}</td>
                  <td className="px-3 py-2.5 font-bold tabular-nums text-[var(--color-primary)]">
                    {formatCurrencyVnd(pkg.price, lang)}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums">{pkg.durationMonths}</td>
                  <td className="px-3 py-2.5 tabular-nums">{pkg.includedPtSessions} PT</td>
                  <td className="px-3 py-2.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {isAdmin ? (
                        <button
                          type="button"
                          onClick={() => startEdit(pkg)}
                          aria-label={`${t.common.edit} ${pkg.code}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--color-secondary)] hover:text-white"
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </button>
                      ) : null}
                      <button
                        type="button"
                        disabled={!isAdmin || deleteMutation.isPending}
                        onClick={() => deleteMutation.mutate(pkg.id)}
                        aria-label={`${t.common.delete} ${pkg.code}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-red-300 hover:border-red-500 disabled:opacity-40"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {creating || editingPkg ? (
          <form
            onSubmit={handleSubmit(onSavePkg)}
            className="space-y-4 rounded-xl border border-[var(--color-primary)]/40 bg-[var(--bg-surface)] p-4"
          >
            <h3 className="font-display text-lg font-bold uppercase text-white">
              {editingPkg ? `${t.members.editPackage}: ${editingPkg.code}` : t.members.addPackage}
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <FormField
                id="pkg-code"
                label={t.members.packageCode}
                required
                error={errors.code?.message as string}
              >
                <input
                  id="pkg-code"
                  disabled={Boolean(editingPkg)}
                  className={inputBaseClass}
                  {...register('code')}
                />
              </FormField>
              <FormField
                id="pkg-name"
                label={t.members.packageName}
                required
                error={errors.name?.message as string}
              >
                <input id="pkg-name" className={inputBaseClass} {...register('name')} />
              </FormField>
              <FormField
                id="pkg-price"
                label={t.members.packagePrice}
                required
                error={errors.price?.message as string}
              >
                <input
                  id="pkg-price"
                  type="number"
                  step="50000"
                  className={inputBaseClass}
                  {...register('price')}
                />
              </FormField>
              <FormField
                id="pkg-duration"
                label={t.members.packageDuration}
                required
                error={errors.durationMonths?.message as string}
              >
                <input
                  id="pkg-duration"
                  type="number"
                  min={1}
                  max={60}
                  className={inputBaseClass}
                  {...register('durationMonths')}
                />
              </FormField>
              <FormField
                id="pkg-pt"
                label={t.members.packagePtSessions}
                required
                error={errors.includedPtSessions?.message as string}
              >
                <input
                  id="pkg-pt"
                  type="number"
                  min={0}
                  max={500}
                  className={inputBaseClass}
                  {...register('includedPtSessions')}
                />
              </FormField>
              <FormField id="pkg-desc" label={t.members.packageDescription}>
                <input id="pkg-desc" className={inputBaseClass} {...register('description')} />
              </FormField>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setCreating(false);
                  setEditingPkg(null);
                }}
              >
                {t.common.cancel}
              </Button>
              <Button type="submit" size="sm" loading={isSubmitting}>
                {t.common.save}
              </Button>
            </div>
          </form>
        ) : null}
      </div>
    </Modal>
  );
}

function CreateMemberModal({
  packages,
  onClose,
  onSaved,
}: {
  packages: MembershipPackageDto[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const { t, lang } = useLanguage();
  const { showToast } = useToast();
  const summaryRef = useRef<HTMLDivElement>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const schema = useMemo(() => buildMemberRegisterSchema(t), [t]);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      username: '',
      email: '',
      password: '',
      fullName: '',
      phone: '',
      gender: 'Male',
      membershipPackage: 'Basic',
      heightCm: undefined,
      weightKg: undefined,
      address: '',
    },
  });

  const errorList = Object.entries(errors)
    .filter(([, e]) => Boolean(e?.message))
    .map(([field, e]) => ({ field, message: String(e?.message) }));

  const onSubmit = async (vals: Record<string, unknown>) => {
    setServerError(null);
    try {
      await usersApi.register({
        username: String(vals.username),
        email: String(vals.email),
        password: String(vals.password),
        fullName: String(vals.fullName),
        phone: String(vals.phone),
        gender: String(vals.gender ?? 'Male'),
        membershipPackage: String(vals.membershipPackage ?? 'Basic'),
        heightCm: (vals.heightCm as number | undefined) ?? null,
        weightKg: (vals.weightKg as number | undefined) ?? null,
        address: (vals.address as string) || null,
      });
      showToast('success', t.common.createdSuccess);
      onSaved();
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fieldErrors) {
          for (const [f, msgs] of Object.entries(err.fieldErrors)) {
            if (msgs.length > 0) setError(f as never, { message: msgs[0] });
          }
        }
        setServerError(err.message);
      } else {
        setServerError(t.common.networkError);
      }
      window.setTimeout(() => summaryRef.current?.focus(), 0);
    }
  };

  return (
    <Modal open onClose={onClose} title={t.members.addMember}>
      <FormErrorSummary ref={summaryRef} errors={errorList} serverMessage={serverError} />
      <form
        onSubmit={handleSubmit(onSubmit, () => window.setTimeout(() => summaryRef.current?.focus(), 0))}
        className="space-y-4"
        noValidate
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="create-username" label={t.members.username} required error={errors.username?.message as string}>
            <input id="create-username" className={inputBaseClass} {...register('username')} />
          </FormField>
          <FormField id="create-email" label={t.members.email} required error={errors.email?.message as string}>
            <input id="create-email" type="email" className={inputBaseClass} {...register('email')} />
          </FormField>
          <FormField id="create-password" label={t.members.password} required error={errors.password?.message as string}>
            <input id="create-password" type="password" className={inputBaseClass} {...register('password')} />
          </FormField>
          <FormField id="create-fullName" label={t.members.fullName} required error={errors.fullName?.message as string}>
            <input id="create-fullName" className={inputBaseClass} {...register('fullName')} />
          </FormField>
          <FormField id="create-phone" label={t.members.phone} required error={errors.phone?.message as string}>
            <input id="create-phone" className={inputBaseClass} {...register('phone')} />
          </FormField>
          <FormField id="create-pkg" label={t.members.membershipPackage}>
            <select id="create-pkg" className={inputBaseClass} {...register('membershipPackage')}>
              {packages.length > 0 ? (
                packages.map((pkg) => (
                  <option key={pkg.id} value={pkg.code}>
                    {formatPackageOptionLabel(pkg, lang)}
                  </option>
                ))
              ) : (
                <>
                  <option value="Basic">{t.enums.package.Basic}</option>
                  <option value="VIP">{t.enums.package.VIP}</option>
                  <option value="Diamond">{t.enums.package.Diamond}</option>
                </>
              )}
            </select>
          </FormField>
          <FormField id="create-height" label={t.members.heightCm} error={errors.heightCm?.message as string}>
            <input id="create-height" type="number" step="0.1" className={inputBaseClass} {...register('heightCm')} />
          </FormField>
          <FormField id="create-weight" label={t.members.weightKg} error={errors.weightKg?.message as string}>
            <input id="create-weight" type="number" step="0.1" className={inputBaseClass} {...register('weightKg')} />
          </FormField>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose}>
            {t.common.cancel}
          </Button>
          <Button type="submit" loading={isSubmitting}>
            {t.common.create}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function EditMemberModal({
  user,
  packages,
  onClose,
  onSaved,
}: {
  user: UserResponseDto;
  packages: MembershipPackageDto[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const { t, lang } = useLanguage();
  const { showToast } = useToast();
  const summaryRef = useRef<HTMLDivElement>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const schema = useMemo(() => buildMemberUpdateSchema(t), [t]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      heightCm: user.heightCm ?? undefined,
      weightKg: user.weightKg ?? undefined,
      remainingPtSessions: user.remainingPtSessions ?? 0,
      membershipPackage: user.membershipPackage || 'Basic',
      membershipStatus: user.membershipStatus || 'Active',
      isActive: user.isActive,
    },
  });

  const errorList = Object.entries(errors)
    .filter(([, e]) => Boolean(e?.message))
    .map(([field, e]) => ({ field, message: String(e?.message) }));

  const onSubmit = async (vals: Record<string, unknown>) => {
    setServerError(null);
    try {
      await usersApi.update(user.id, {
        fullName: String(vals.fullName),
        email: String(vals.email),
        phone: String(vals.phone),
        heightCm: (vals.heightCm as number | undefined) ?? null,
        weightKg: (vals.weightKg as number | undefined) ?? null,
        remainingPtSessions: Number(vals.remainingPtSessions ?? 0),
        membershipPackage: String(vals.membershipPackage),
        membershipStatus: String(vals.membershipStatus),
        isActive: Boolean(vals.isActive),
      });
      showToast('success', t.common.updatedSuccess);
      onSaved();
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : t.common.networkError);
      window.setTimeout(() => summaryRef.current?.focus(), 0);
    }
  };

  return (
    <Modal open onClose={onClose} title={`${t.members.editMember} (${user.username})`}>
      <FormErrorSummary ref={summaryRef} errors={errorList} serverMessage={serverError} />
      <form
        onSubmit={handleSubmit(onSubmit, () => window.setTimeout(() => summaryRef.current?.focus(), 0))}
        className="space-y-4"
        noValidate
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="edit-fullName" label={t.members.fullName} required error={errors.fullName?.message as string}>
            <input id="edit-fullName" className={inputBaseClass} {...register('fullName')} />
          </FormField>
          <FormField id="edit-email" label={t.members.email} required error={errors.email?.message as string}>
            <input id="edit-email" type="email" className={inputBaseClass} {...register('email')} />
          </FormField>
          <FormField id="edit-phone" label={t.members.phone} required error={errors.phone?.message as string}>
            <input id="edit-phone" className={inputBaseClass} {...register('phone')} />
          </FormField>
          <FormField id="edit-pkg" label={t.members.membershipPackage}>
            <select id="edit-pkg" className={inputBaseClass} {...register('membershipPackage')}>
              {packages.length > 0 ? (
                packages.map((pkg) => (
                  <option key={pkg.id} value={pkg.code}>
                    {formatPackageOptionLabel(pkg, lang)}
                  </option>
                ))
              ) : (
                <>
                  <option value="Basic">{t.enums.package.Basic}</option>
                  <option value="VIP">{t.enums.package.VIP}</option>
                  <option value="Diamond">{t.enums.package.Diamond}</option>
                </>
              )}
            </select>
          </FormField>
          <FormField id="edit-pt" label={t.members.remainingPtSessions} error={errors.remainingPtSessions?.message as string}>
            <input id="edit-pt" type="number" min={0} max={1000} className={inputBaseClass} {...register('remainingPtSessions')} />
          </FormField>
          <FormField id="edit-status" label={t.members.membershipStatus}>
            <select id="edit-status" className={inputBaseClass} {...register('membershipStatus')}>
              <option value="Active">{t.enums.memberStatus.Active}</option>
              <option value="Expired">{t.enums.memberStatus.Expired}</option>
              <option value="Suspended">{t.enums.memberStatus.Suspended}</option>
            </select>
          </FormField>
          <FormField id="edit-height" label={t.members.heightCm} error={errors.heightCm?.message as string}>
            <input id="edit-height" type="number" step="0.1" className={inputBaseClass} {...register('heightCm')} />
          </FormField>
          <FormField id="edit-weight" label={t.members.weightKg} error={errors.weightKg?.message as string}>
            <input id="edit-weight" type="number" step="0.1" className={inputBaseClass} {...register('weightKg')} />
          </FormField>
          <div className="flex items-end pb-2">
            <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm font-semibold text-white">
              <input type="checkbox" className="h-4 w-4 accent-[var(--color-primary)]" {...register('isActive')} />
              <span>{t.members.isActive}</span>
            </label>
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose}>
            {t.common.cancel}
          </Button>
          <Button type="submit" loading={isSubmitting}>
            {t.common.save}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
