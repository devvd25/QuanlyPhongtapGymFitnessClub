import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Activity,
  AlertTriangle,
  Award,
  Calendar,
  DollarSign,
  FolderOpen,
  UserCheck,
  Users,
  Wrench,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useLanguage } from '../i18n/LanguageContext';
import { usersApi } from '../api/usersApi';
import { trainersApi } from '../api/trainersApi';
import { staffsApi } from '../api/staffsApi';
import { productsApi } from '../api/productsApi';
import { invoicesApi } from '../api/invoicesApi';
import { filesApi } from '../api/filesApi';
import { analyticsApi } from '../api/startupApi';
import { formatCurrencyVnd, formatDate, formatDateTime } from '../utils/format';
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

  const analyticsQuery = useQuery({
    queryKey: ['analytics', 'overview'],
    queryFn: () => analyticsApi.getOverview(),
  });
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
    analyticsQuery.isLoading ||
    usersQuery.isLoading ||
    trainersQuery.isLoading ||
    staffsQuery.isLoading ||
    productsQuery.isLoading ||
    invoicesQuery.isLoading ||
    filesQuery.isLoading;

  const firstError =
    analyticsQuery.error ||
    usersQuery.error ||
    trainersQuery.error ||
    staffsQuery.error ||
    productsQuery.error ||
    invoicesQuery.error ||
    filesQuery.error;

  const bi = analyticsQuery.data;
  const invoices = invoicesQuery.data ?? [];
  const trainers = trainersQuery.data ?? [];
  const staffs = staffsQuery.data ?? [];
  const products = productsQuery.data ?? [];
  const files = filesQuery.data ?? [];

  const paidInvoices = invoices.filter((i) => i.status === 'Paid');
  const paidRevenue = bi?.totalRevenue ?? paidInvoices.reduce((acc, cur) => acc + cur.totalAmount, 0);
  const currentTrainerMembers = trainers.reduce((acc, tItem) => acc + tItem.currentMembersCount, 0);
  const maxTrainerMembers = trainers.reduce((acc, tItem) => acc + tItem.maxMembers, 0);
  const onDutyCount = staffs.filter((s) => s.isOnDuty).length;
  const lowStockCount = products.filter((p) => p.stockQuantity < 10).length;

  const kpis = [
    {
      label: t.dashboard.kpiOccupancy,
      value: String(bi?.liveOccupancy ?? 0),
      sub: t.dashboard.todayCheckInsSub.replace('{count}', String(bi?.todayCheckInsCount ?? 0)),
      icon: Activity,
      accent: 'primary' as const,
      color: 'text-[var(--color-primary)]',
      to: '/checkin',
    },
    {
      label: t.dashboard.kpiRevenue,
      value: formatCurrencyVnd(paidRevenue, lang),
      sub: t.dashboard.monthlyRevenueSub.replace(
        '{amount}',
        formatCurrencyVnd(bi?.monthlyRevenue ?? 0, lang)
      ),
      icon: DollarSign,
      accent: 'success' as const,
      color: 'text-[var(--color-success)]',
      to: '/invoices',
    },
    {
      label: t.dashboard.kpiMembers,
      value: String(usersQuery.data?.totalCount ?? 0),
      sub: t.dashboard.expiringSoonSub.replace('{count}', String(bi?.expiringSoonCount ?? 0)),
      icon: Users,
      accent: 'secondary' as const,
      color: 'text-[var(--color-secondary)]',
      to: '/members',
    },
    {
      label: t.dashboard.kpiTrainerLoad,
      value: `${currentTrainerMembers} / ${maxTrainerMembers}`,
      sub: t.dashboard.activeClassesSub.replace('{count}', String(bi?.activeClassesCount ?? 0)),
      icon: Award,
      accent: 'primary' as const,
      color: 'text-[var(--color-primary)]',
      to: '/schedule',
    },
    {
      label: t.dashboard.kpiOnDutyStaff,
      value: `${onDutyCount} / ${staffs.length}`,
      sub: t.dashboard.activePromosSub.replace('{count}', String(bi?.activePromosCount ?? 0)),
      icon: UserCheck,
      accent: 'secondary' as const,
      color: 'text-[var(--color-secondary)]',
      to: '/staffs',
    },
    {
      label: t.dashboard.kpiLowStock,
      value: String(lowStockCount),
      sub: t.dashboard.equipmentIssuesSub.replace('{count}', String(bi?.equipmentIssuesCount ?? 0)),
      icon: AlertTriangle,
      accent: 'warning' as const,
      color: 'text-[var(--color-warning)]',
      to: '/equipments',
    },
  ];

  return (
    <AppShell title={t.dashboard.title} subtitle={t.dashboard.subtitle}>
      {firstError ? (
        <ErrorBanner
          error={firstError}
          onRetry={() => {
            analyticsQuery.refetch();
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
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-[var(--text-muted)]">{kpi.label}</p>
                      <Icon className={`h-5 w-5 shrink-0 ${kpi.color}`} aria-hidden="true" />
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

          {/* 14-Day Revenue Trend (Membership vs Retail POS) */}
          {bi && bi.revenueTrend.length > 0 ? (
            <BlockCard accent="primary" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-xl font-bold uppercase text-white">
                    {t.dashboard.revenueTrendTitle}
                  </h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    {t.dashboard.revenueTrendSub
                      .replace('{membership}', formatCurrencyVnd(bi.membershipRevenue, lang))
                      .replace('{retail}', formatCurrencyVnd(bi.retailRevenue, lang))}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge tone="primary" icon={<Calendar className="h-3.5 w-3.5" />}>
                    {t.dashboard.days14}
                  </Badge>
                  <Badge tone="secondary" icon={<FolderOpen className="h-3.5 w-3.5" />}>
                    {t.dashboard.filesCount.replace('{count}', String(files.length))}
                  </Badge>
                  <Badge tone="warning" icon={<Wrench className="h-3.5 w-3.5" />}>
                    {t.dashboard.equipmentIssuesBadge.replace(
                      '{count}',
                      String(bi.equipmentIssuesCount)
                    )}
                  </Badge>
                </div>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={bi.revenueTrend}>
                    <CartesianGrid stroke="#242733" strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="date" stroke="#A1A1AA" fontSize={12} />
                    <YAxis
                      stroke="#A1A1AA"
                      fontSize={12}
                      tickFormatter={(v) => `${Math.round(Number(v) / 1000)}k`}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0B0C10',
                        borderColor: '#353A4D',
                        color: '#F8FAFC',
                      }}
                      formatter={(val) => formatCurrencyVnd(Number(val ?? 0), lang)}
                    />
                    <Legend />
                    <Bar
                      dataKey="membership"
                      name={t.dashboard.membershipSeries}
                      stackId="rev"
                      fill="#F97316"
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      dataKey="retail"
                      name={t.dashboard.retailSeries}
                      stackId="rev"
                      fill="#0EA5E9"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </BlockCard>
          ) : null}

          {/* Payment Methods & Inventory Charts */}
          <div className="grid gap-6 lg:grid-cols-2">
            <RevenueChart invoices={invoices} />
            <InventoryCategoryChart products={products} />
          </div>

          {/* Retention Risk (Expiring Members <= 7 days) */}
          {bi && bi.expiringMembers.length > 0 ? (
            <BlockCard accent="warning" className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-xl font-bold uppercase text-white">
                  {t.dashboard.expiringTitle}
                </h2>
                <Link
                  to="/members"
                  className="text-xs font-bold uppercase text-[var(--color-primary)] hover:underline"
                >
                  {t.dashboard.handleNow}
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] text-xs uppercase text-[var(--text-muted)]">
                      <th className="whitespace-nowrap py-2 pr-3">{t.dashboard.memberCol}</th>
                      <th className="whitespace-nowrap py-2 pr-3">{t.dashboard.phoneCol}</th>
                      <th className="whitespace-nowrap py-2 pr-3">{t.dashboard.packageCol}</th>
                      <th className="whitespace-nowrap py-2">{t.dashboard.endDateCol}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {bi.expiringMembers.map((m) => (
                      <tr key={m.id}>
                        <td className="whitespace-nowrap py-2 pr-3 font-semibold text-white">
                          {m.fullName}
                        </td>
                        <td className="whitespace-nowrap py-2 pr-3 text-[var(--text-secondary)]">
                          {m.phone}
                        </td>
                        <td className="whitespace-nowrap py-2 pr-3">
                          <Badge tone="primary">{m.membershipPackage}</Badge>
                        </td>
                        <td className="whitespace-nowrap py-2 text-xs font-bold tabular-nums text-amber-300">
                          {formatDate(m.membershipEndDate, lang)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </BlockCard>
          ) : null}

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
                        <th className="whitespace-nowrap py-2 pr-3">{t.invoices.invoiceCode}</th>
                        <th className="whitespace-nowrap py-2 pr-3">{t.invoices.memberCustomer}</th>
                        <th className="whitespace-nowrap py-2 pr-3">{t.invoices.totalAmount}</th>
                        <th className="whitespace-nowrap py-2 pr-3">{t.common.status}</th>
                        <th className="whitespace-nowrap py-2">{t.files.uploadedAt}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)]">
                      {invoices.slice(0, 6).map((inv) => (
                        <tr key={inv.id} className="hover:bg-[var(--bg-card-elevated)]/60">
                          <td className="whitespace-nowrap py-2.5 pr-3 font-semibold tabular-nums text-white">
                            {inv.invoiceCode}
                          </td>
                          <td className="whitespace-nowrap py-2.5 pr-3 text-[var(--text-secondary)]">
                            {inv.userFullName ?? t.invoices.walkInCustomer}
                          </td>
                          <td className="whitespace-nowrap py-2.5 pr-3 font-bold tabular-nums text-[var(--color-primary)]">
                            {formatCurrencyVnd(inv.totalAmount, lang)}
                          </td>
                          <td className="whitespace-nowrap py-2.5 pr-3">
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
                          <td className="whitespace-nowrap py-2.5 text-xs tabular-nums text-[var(--text-muted)]">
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
