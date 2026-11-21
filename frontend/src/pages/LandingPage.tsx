import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Crown,
  Dumbbell,
  Flame,
  LayoutDashboard,
  Receipt,
  ShoppingBag,
  Star,
  UserPlus,
  Users,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { usersApi } from '../api/usersApi';
import { trainersApi } from '../api/trainersApi';
import { productsApi } from '../api/productsApi';
import { invoicesApi } from '../api/invoicesApi';
import { packagesApi } from '../api/packagesApi';
import { formatCurrencyVnd } from '../utils/format';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { BlockCard } from '../components/ui/BlockCard';
import { Badge } from '../components/ui/Badge';
import { ErrorBanner, SkeletonBlock } from '../components/ui/Feedback';

export function LandingPage() {
  const { t, lang } = useLanguage();

  const membersQuery = useQuery({
    queryKey: ['landing', 'members-count'],
    queryFn: () => usersApi.getAll({ pageNumber: 1, pageSize: 1 }),
  });
  const packagesQuery = useQuery({
    queryKey: ['packages', { activeOnly: true }],
    queryFn: () => packagesApi.getAll(true),
  });
  const trainersQuery = useQuery({
    queryKey: ['landing', 'trainers'],
    queryFn: () => trainersApi.getAll(),
  });
  const productsQuery = useQuery({
    queryKey: ['landing', 'products'],
    queryFn: () => productsApi.getAll({ inStock: true }),
  });
  const invoicesQuery = useQuery({
    queryKey: ['landing', 'invoices'],
    queryFn: () => invoicesApi.getAll(),
  });

  const anyError =
    membersQuery.error ||
    packagesQuery.error ||
    trainersQuery.error ||
    productsQuery.error ||
    invoicesQuery.error;

  const pulseMetrics = [
    {
      label: t.landing.pulseMembers,
      value: membersQuery.data ? String(membersQuery.data.totalCount) : '—',
      icon: Users,
      accent: 'primary' as const,
      colorClass: 'text-[var(--color-primary)]',
    },
    {
      label: t.landing.pulseTrainers,
      value: trainersQuery.data ? String(trainersQuery.data.length) : '—',
      icon: Award,
      accent: 'secondary' as const,
      colorClass: 'text-[var(--color-secondary)]',
    },
    {
      label: t.landing.pulseProducts,
      value: productsQuery.data ? String(productsQuery.data.length) : '—',
      icon: ShoppingBag,
      accent: 'success' as const,
      colorClass: 'text-[var(--color-success)]',
    },
    {
      label: t.landing.pulseInvoices,
      value: invoicesQuery.data ? String(invoicesQuery.data.length) : '—',
      icon: Receipt,
      accent: 'warning' as const,
      colorClass: 'text-[var(--color-warning)]',
    },
  ];

  const packages = packagesQuery.data ?? [];

  return (
    <div className="min-h-dvh bg-black text-[var(--text-primary)]">
      <PublicNavbar />

      <main id="main-content">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-[var(--border-subtle)] bg-[radial-gradient(circle_at_top_right,rgba(249,115,22,0.18),transparent_48%),radial-gradient(circle_at_bottom_left,rgba(14,165,233,0.12),transparent_42%)]">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:py-24">
            <div className="space-y-6 lg:col-span-7">
              <Badge tone="primary" icon={<Flame className="h-3.5 w-3.5" />}>
                {t.landing.badge}
              </Badge>

              <h1 className="font-display text-5xl font-bold uppercase leading-[0.95] tracking-tight text-white sm:text-6xl lg:text-7xl">
                {t.landing.heroLine1}
                <span className="mt-1 block text-[var(--color-primary)]">
                  {t.landing.heroAccent}
                </span>
              </h1>

              <p className="max-w-2xl text-base text-[var(--text-secondary)] sm:text-lg">
                {t.landing.heroSubtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/dashboard"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-[var(--color-primary)] px-6 py-3 text-base font-bold text-slate-950 shadow-[0_0_24px_rgba(249,115,22,0.3)] transition-colors hover:bg-[var(--color-primary-hover)]"
                >
                  <LayoutDashboard className="h-5 w-5" aria-hidden="true" />
                  {t.landing.ctaDashboard}
                </Link>
                <Link
                  to="/register"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-card)] px-6 py-3 text-base font-semibold text-white transition-colors hover:border-[var(--color-primary)]"
                >
                  <UserPlus className="h-5 w-5" aria-hidden="true" />
                  {t.landing.ctaRegister}
                </Link>
              </div>
            </div>

            {/* Live Club Pulse Bento */}
            <div className="lg:col-span-5">
              <BlockCard accent="primary" className="space-y-4 bg-[var(--bg-surface)] p-6">
                <div className="flex items-center justify-between">
                  <span className="font-display text-xl font-bold uppercase tracking-wide text-white">
                    {t.landing.pulseTitle}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    API LIVE
                  </span>
                </div>

                {anyError ? (
                  <ErrorBanner
                    error={anyError}
                    onRetry={() => {
                      membersQuery.refetch();
                      packagesQuery.refetch();
                      trainersQuery.refetch();
                      productsQuery.refetch();
                      invoicesQuery.refetch();
                    }}
                  />
                ) : null}

                <div className="grid grid-cols-2 gap-3">
                  {pulseMetrics.map((m) => {
                    const Icon = m.icon;
                    return (
                      <BlockCard key={m.label} accent={m.accent} className="p-4">
                        <div className="flex items-center justify-between">
                          <Icon className={`h-5 w-5 ${m.colorClass}`} aria-hidden="true" />
                        </div>
                        <p className="mt-3 font-display text-4xl font-bold tabular-nums text-white">
                          {m.value}
                        </p>
                        <p className="mt-1 text-xs font-medium text-[var(--text-muted)]">
                          {m.label}
                        </p>
                      </BlockCard>
                    );
                  })}
                </div>
              </BlockCard>
            </div>
          </div>
        </section>

        {/* Live Membership Packages & Pricing (GET /api/MembershipPackages) */}
        <section className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/70">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-3xl font-bold uppercase text-white sm:text-4xl">
                  {t.landing.packagesTitle}
                </h2>
                <p className="mt-1 text-sm text-[var(--text-muted)]">
                  {t.landing.packagesSubtitle}
                </p>
              </div>
              <Link
                to="/members"
                className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-[var(--color-primary)] hover:underline"
              >
                {t.members.managePackages}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            {packagesQuery.isLoading ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                <SkeletonBlock className="h-64" />
                <SkeletonBlock className="h-64" />
                <SkeletonBlock className="h-64" />
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {packages.map((pkg) => {
                  const isDiamond = pkg.code.toLowerCase() === 'diamond';
                  const isVip = pkg.code.toLowerCase() === 'vip';
                  return (
                    <BlockCard
                      key={pkg.id}
                      accent={isDiamond ? 'primary' : isVip ? 'secondary' : 'success'}
                      className="flex flex-col justify-between gap-6 p-6"
                    >
                      <div className="space-y-4">
                        <div className="flex items-center justify-between gap-2">
                          <Badge
                            tone={isDiamond ? 'primary' : isVip ? 'secondary' : 'neutral'}
                            icon={<Crown className="h-3.5 w-3.5" />}
                          >
                            {pkg.code}
                          </Badge>
                          <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                            {pkg.durationMonths} {t.landing.packageMonthsSuffix}
                          </span>
                        </div>

                        <div>
                          <h3 className="font-display text-2xl font-bold uppercase text-white">
                            {pkg.name}
                          </h3>
                          <p className="mt-2 font-display text-4xl font-bold tabular-nums text-[var(--color-primary)]">
                            {formatCurrencyVnd(pkg.price, lang)}
                            <span className="ml-1.5 text-sm font-normal text-[var(--text-muted)]">
                              / {pkg.durationMonths} {t.landing.packageMonthsSuffix}
                            </span>
                          </p>
                        </div>

                        <p className="text-sm text-[var(--text-secondary)]">
                          {pkg.description || t.landing.packageStandardAccess}
                        </p>

                        <ul className="space-y-2 border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-secondary)]">
                          <li className="flex items-center gap-2">
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                            <span>
                              {t.landing.packagePtIncluded.replace(
                                '{count}',
                                String(pkg.includedPtSessions)
                              )}
                            </span>
                          </li>
                          <li className="flex items-center gap-2">
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                            <span>{t.landing.packageStandardAccess}</span>
                          </li>
                        </ul>
                      </div>

                      <Link
                        to={`/register?package=${encodeURIComponent(pkg.code)}`}
                        className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 py-2.5 text-sm font-bold text-slate-950 transition-colors hover:bg-[var(--color-primary-hover)]"
                      >
                        <UserPlus className="h-4 w-4" aria-hidden="true" />
                        {t.landing.packageSelectCta}
                      </Link>
                    </BlockCard>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Featured Trainers (Live from GET /api/Trainers) */}
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl font-bold uppercase text-white sm:text-4xl">
                {t.landing.trainersTitle}
              </h2>
              <p className="mt-1 text-sm text-[var(--text-muted)]">{t.landing.trainersSubtitle}</p>
            </div>
            <Link
              to="/trainers"
              className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-[var(--color-primary)] hover:underline"
            >
              {t.landing.viewAllTrainers}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {trainersQuery.isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <SkeletonBlock className="h-44" />
              <SkeletonBlock className="h-44" />
              <SkeletonBlock className="h-44" />
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {(trainersQuery.data ?? []).slice(0, 6).map((tr) => (
                <BlockCard key={tr.id} accent="primary" className="flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display text-2xl font-bold uppercase text-white">
                          {tr.fullName}
                        </h3>
                        <p className="text-xs text-[var(--text-muted)]">@{tr.username}</p>
                      </div>
                      <Badge tone="secondary">
                        {t.enums.specialty[tr.specialty as keyof typeof t.enums.specialty] ?? tr.specialty}
                      </Badge>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {tr.certifications || 'Certified PT'}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-sm">
                    <span className="inline-flex items-center gap-1 font-semibold text-amber-400 tabular-nums">
                      <Star className="h-4 w-4 fill-amber-400" aria-hidden="true" />
                      {tr.rating.toFixed(1)}
                    </span>
                    <span className="font-bold tabular-nums text-white">
                      {formatCurrencyVnd(tr.hourlyRate, lang)}
                    </span>
                    <span className="text-xs tabular-nums text-[var(--text-muted)]">
                      {tr.currentMembersCount}/{tr.maxMembers}
                    </span>
                  </div>
                </BlockCard>
              ))}
            </div>
          )}
        </section>

        {/* Featured In-Stock Products (Live from GET /api/Products?inStock=true) */}
        <section className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-3xl font-bold uppercase text-white sm:text-4xl">
                  {t.landing.productsTitle}
                </h2>
                <p className="mt-1 text-sm text-[var(--text-muted)]">{t.landing.productsSubtitle}</p>
              </div>
              <Link
                to="/products"
                className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-[var(--color-primary)] hover:underline"
              >
                {t.landing.viewAllProducts}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            {productsQuery.isLoading ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <SkeletonBlock className="h-40" />
                <SkeletonBlock className="h-40" />
                <SkeletonBlock className="h-40" />
                <SkeletonBlock className="h-40" />
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {(productsQuery.data ?? []).slice(0, 8).map((prod) => (
                  <BlockCard key={prod.id} accent="secondary" className="flex flex-col justify-between gap-3">
                    <div>
                      <Badge tone="primary">
                        {t.enums.category[prod.category as keyof typeof t.enums.category] ?? prod.category}
                      </Badge>
                      <h3 className="mt-2 font-display text-xl font-bold uppercase text-white">
                        {prod.name}
                      </h3>
                      {prod.description ? (
                        <p className="mt-1 line-clamp-2 text-xs text-[var(--text-muted)]">
                          {prod.description}
                        </p>
                      ) : null}
                    </div>

                    <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-3">
                      <span className="font-display text-2xl font-bold tabular-nums text-[var(--color-primary)]">
                        {formatCurrencyVnd(prod.price, lang)}
                      </span>
                      <Badge tone={prod.stockQuantity < 10 ? 'warning' : 'success'}>
                        {prod.stockQuantity}
                      </Badge>
                    </div>
                  </BlockCard>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <BlockCard accent="primary" className="flex flex-wrap items-center justify-between gap-6 p-8">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[var(--color-primary)]">
                <Dumbbell className="h-6 w-6" aria-hidden="true" />
                <span className="font-display text-3xl font-bold uppercase text-white">
                  {t.landing.ctaBannerTitle}
                </span>
              </div>
              <p className="text-sm text-[var(--text-secondary)]">{t.landing.ctaBannerSubtitle}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/login"
                className="inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-2.5 text-sm font-semibold text-white hover:border-[var(--color-primary)]"
              >
                {t.landing.ctaLogin}
              </Link>
              <Link
                to="/register"
                className="inline-flex min-h-[44px] items-center rounded-lg bg-[var(--color-primary)] px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-[var(--color-primary-hover)]"
              >
                {t.landing.ctaRegister}
              </Link>
            </div>
          </BlockCard>
        </section>
      </main>
    </div>
  );
}
