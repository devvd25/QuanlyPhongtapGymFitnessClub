import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  AlertTriangle,
  Award,
  DollarSign,
  FolderOpen,
  UserCheck,
  Users,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { usersApi } from '../api/usersApi';
import { trainersApi } from '../api/trainersApi';
import { staffsApi } from '../api/staffsApi';
import { productsApi } from '../api/productsApi';
import { invoicesApi } from '../api/invoicesApi';
import { filesApi } from '../api/filesApi';
import { formatCurrencyVnd, formatDateTime } from '../utils/format';
import { AppShell } from '../components/layout/AppShell';
import { BlockCard } from '../components/ui/BlockCard';
import { Badge } from '../components/ui/Badge';
import { ErrorBanner, SkeletonBlock } from '../components/ui/Feedback';
import {
  InventoryCategoryChart,
  RevenueChart,
  TrainerCapacityBars,
} from '../components/charts/DashboardCharts';

export function DashboardPage() {
  const { t, lang } = useLanguage();

  const usersQuery = useQuery({
    queryKey: ['dashboard', 'users-count'],
    queryFn: () => usersApi.getAll({ pageNumber: 1, pageSize: 1 }),
  });
  const trainersQuery = useQuery({
    queryKey: ['trainers', {}],
    queryFn: () => trainersApi.getAll(),
  });
  const staffsQuery = useQuery({
    queryKey: ['staffs', {}],
    queryFn: () => staffsApi.getAll(),
  });
  const productsQuery = useQuery({
    queryKey: ['products', {}],
    queryFn: () => productsApi.getAll(),
  });
  const invoicesQuery = useQuery({
    queryKey: ['invoices', {}],
    queryFn: () => invoicesApi.getAll(),
  });
  const filesQuery = useQuery({
    queryKey: ['files'],
    queryFn: () => filesApi.getAll(),
  });

  const isLoading =
    usersQuery.isLoading ||
    trainersQuery.isLoading ||
    staffsQuery.isLoading ||
    productsQuery.isLoading ||
    invoicesQuery.isLoading ||
    filesQuery.isLoading;

  const firstError =
    usersQuery.error ||
    trainersQuery.error ||
    staffsQuery.error ||
    productsQuery.error ||
    invoicesQuery.error ||
    filesQuery.error;

  const invoices = invoicesQuery.data ?? [];
  const trainers = trainersQuery.data ?? [];
  const staffs = staffsQuery.data ?? [];
  const products = productsQuery.data ?? [];
  const files = filesQuery.data ?? [];

  const paidInvoices = invoices.filter((i) => i.status === 'Paid');
  const paidRevenue = paidInvoices.reduce((acc, cur) => acc + cur.totalAmount, 0);
  const currentTrainerMembers = trainers.reduce((acc, tItem) => acc + tItem.currentMembersCount, 0);
  const maxTrainerMembers = trainers.reduce((acc, tItem) => acc + tItem.maxMembers, 0);
  const onDutyCount = staffs.filter((s) => s.isOnDuty).length;
  const lowStockCount = products.filter((p) => p.stockQuantity < 10).length;

  const kpis = [
    {
      label: t.dashboard.kpiMembers,
      value: String(usersQuery.data?.totalCount ?? 0),
      sub: t.nav.members,
      icon: Users,
      accent: 'primary' as const,
      color: 'text-[var(--color-primary)]',
      to: '/members',
    },
    {
      label: t.dashboard.kpiRevenue,
      value: formatCurrencyVnd(paidRevenue, lang),
      sub: `${paidInvoices.length} ${t.dashboard.paidInvoicesSuffix}`,
      icon: DollarSign,
      accent: 'success' as const,
      color: 'text-[var(--color-success)]',
      to: '/invoices',
    },
    {
      label: t.dashboard.kpiTrainerLoad,
      value: `${currentTrainerMembers} / ${maxTrainerMembers}`,
      sub: `${trainers.length} ${t.nav.trainers}`,
      icon: Award,
      accent: 'secondary' as const,
      color: 'text-[var(--color-secondary)]',
      to: '/trainers',
    },
    {
      label: t.dashboard.kpiOnDutyStaff,
      value: `${onDutyCount} / ${staffs.length}`,
      sub: t.nav.staffs,
      icon: UserCheck,
      accent: 'primary' as const,
      color: 'text-[var(--color-primary)]',
      to: '/staffs',
    },
    {
      label: t.dashboard.kpiLowStock,
      value: String(lowStockCount),
      sub: `${products.length} SKUs`,
      icon: AlertTriangle,
      accent: 'warning' as const,
      color: 'text-[var(--color-warning)]',
      to: '/products',
    },
    {
      label: t.dashboard.kpiFiles,
      value: String(files.length),
      sub: 'StoredFiles DB',
      icon: FolderOpen,
      accent: 'secondary' as const,
      color: 'text-[var(--color-secondary)]',
      to: '/files',
    },
  ];

  return (
    <AppShell title={t.dashboard.title} subtitle={t.dashboard.subtitle}>
      {firstError ? (
        <ErrorBanner
          error={firstError}
          onRetry={() => {
            usersQuery.refetch();
            trainersQuery.refetch();
            staffsQuery.refetch();
            productsQuery.refetch();
            invoicesQuery.refetch();
            filesQuery.refetch();
          }}
        />
      ) : null}

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <SkeletonBlock className="h-32" />
          <SkeletonBlock className="h-32" />
          <SkeletonBlock className="h-32" />
          <SkeletonBlock className="h-32" />
          <SkeletonBlock className="h-32" />
          <SkeletonBlock className="h-32" />
        </div>
      ) : (
        <>
          {/* KPI Bento Grid */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {kpis.map((kpi) => {
              const Icon = kpi.icon;
              return (
                <Link key={kpi.label} to={kpi.to} className="group block">
                  <BlockCard
                    accent={kpi.accent}
                    className="h-full transition-colors group-hover:border-[var(--color-primary)]"
                  >
                    <div className="flex items-start justify-between">
                      <p className="text-sm font-semibold text-[var(--text-muted)]">{kpi.label}</p>
                      <Icon className={`h-5 w-5 ${kpi.color}`} aria-hidden="true" />
                    </div>
                    <p className="mt-3 font-display text-4xl font-bold tabular-nums text-white">
                      {kpi.value}
                    </p>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">{kpi.sub}</p>
                  </BlockCard>
                </Link>
              );
            })}
          </div>

          {/* Charts */}
          <div className="grid gap-6 lg:grid-cols-2">
            <RevenueChart invoices={invoices} />
            <InventoryCategoryChart products={products} />
          </div>

          {/* Trainer Capacity + Latest Invoices */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <TrainerCapacityBars trainers={trainers} />
            </div>

            <div className="lg:col-span-7">
              <BlockCard className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl font-bold uppercase text-white">
                    {t.dashboard.recentInvoicesTitle}
                  </h2>
                  <Link
                    to="/invoices"
                    className="text-xs font-bold uppercase text-[var(--color-primary)] hover:underline"
                  >
                    {t.nav.invoices} →
                  </Link>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-[var(--border-subtle)] text-xs uppercase text-[var(--text-muted)]">
                        <th className="py-2 pr-3">{t.invoices.invoiceCode}</th>
                        <th className="py-2 pr-3">{t.invoices.memberCustomer}</th>
                        <th className="py-2 pr-3">{t.invoices.totalAmount}</th>
                        <th className="py-2 pr-3">{t.common.status}</th>
                        <th className="py-2">{t.files.uploadedAt}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)]">
                      {invoices.slice(0, 6).map((inv) => (
                        <tr key={inv.id} className="hover:bg-[var(--bg-card-elevated)]/60">
                          <td className="py-2.5 pr-3 font-semibold text-white tabular-nums">
                            {inv.invoiceCode}
                          </td>
                          <td className="py-2.5 pr-3 text-[var(--text-secondary)]">
                            {inv.userFullName ?? t.invoices.walkInCustomer}
                          </td>
                          <td className="py-2.5 pr-3 font-bold tabular-nums text-[var(--color-primary)]">
                            {formatCurrencyVnd(inv.totalAmount, lang)}
                          </td>
                          <td className="py-2.5 pr-3">
                            <Badge
                              tone={
                                inv.status === 'Paid'
                                  ? 'success'
                                  : inv.status === 'Pending'
                                  ? 'warning'
                                  : 'danger'
                              }
                            >
                              {t.enums.invoiceStatus[
                                inv.status as keyof typeof t.enums.invoiceStatus
                              ] ?? inv.status}
                            </Badge>
                          </td>
                          <td className="py-2.5 text-xs text-[var(--text-muted)] tabular-nums">
                            {formatDateTime(inv.createdAt, lang)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </BlockCard>
            </div>
          </div>
        </>
      )}
    </AppShell>
  );
}
