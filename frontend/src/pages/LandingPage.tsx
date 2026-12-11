import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Activity,
  ArrowRight,
  Award,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  Crown,
  Dumbbell,
  Flame,
  LayoutDashboard,
  MapPin,
  Phone,
  QrCode,
  Receipt,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  UserPlus,
  Users,
  Zap,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { trainersApi } from '../api/trainersApi';
import { productsApi } from '../api/productsApi';
import { packagesApi } from '../api/packagesApi';
import { analyticsApi, classesApi } from '../api/startupApi';
import { PRODUCT_CATEGORIES } from '../types/product';
import { TRAINER_SPECIALTIES } from '../types/trainer';
import { calculateBmi, formatCurrencyVnd, formatDateTime } from '../utils/format';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { BlockCard } from '../components/ui/BlockCard';
import { Badge } from '../components/ui/Badge';
import { ErrorBanner, SkeletonBlock } from '../components/ui/Feedback';
import { inputBaseClass } from '../components/ui/FormField';

export function LandingPage() {
  const { t, lang } = useLanguage();
  const { isAuthenticated, isStaffOrAdmin, isTrainer, isMember } = useAuth();

  // Interactive guest filters & widgets
  const [selectedSpecialty, setSelectedSpecialty] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [bmiHeight, setBmiHeight] = useState(172);
  const [bmiWeight, setBmiWeight] = useState(68);
  const [openFaq, setOpenFaq] = useState<number>(0);

  const pulseQuery = useQuery({
    queryKey: ['landing', 'public-pulse'],
    queryFn: () => analyticsApi.getPublicPulse(),
  });
  const packagesQuery = useQuery({
    queryKey: ['packages', { activeOnly: true }],
    queryFn: () => packagesApi.getAll(true),
  });
  const classesQuery = useQuery({
    queryKey: ['landing', 'public-classes'],
    queryFn: () => classesApi.getPublic(),
  });
  const trainersQuery = useQuery({
    queryKey: ['landing', 'trainers'],
    queryFn: () => trainersApi.getAll(),
  });
  const productsQuery = useQuery({
    queryKey: ['landing', 'products'],
    queryFn: () => productsApi.getAll({ inStock: true }),
  });

  const anyError =
    pulseQuery.error || packagesQuery.error || trainersQuery.error || productsQuery.error;

  const primaryCta = isStaffOrAdmin
    ? { to: '/dashboard', label: t.landing.ctaDashboard }
    : isTrainer
    ? { to: '/schedule', label: t.nav.schedule }
    : isAuthenticated
    ? { to: '/portal', label: t.nav.portal }
    : { to: '/register', label: t.landing.ctaRegister };

  const packages = packagesQuery.data ?? [];
  const upcomingClasses = classesQuery.data ?? [];
  const allTrainers = trainersQuery.data ?? [];
  const allProducts = productsQuery.data ?? [];

  const filteredTrainers = useMemo(() => {
    if (!selectedSpecialty) return allTrainers.slice(0, 6);
    return allTrainers.filter((tr) => tr.specialty === selectedSpecialty).slice(0, 6);
  }, [allTrainers, selectedSpecialty]);

  const filteredProducts = useMemo(() => {
    if (!selectedCategory) return allProducts.slice(0, 8);
    return allProducts.filter((p) => p.category === selectedCategory).slice(0, 8);
  }, [allProducts, selectedCategory]);

  const bmiResult = useMemo(() => calculateBmi(bmiHeight, bmiWeight), [bmiHeight, bmiWeight]);
  const bmiMeta = useMemo(() => {
    const cat = bmiResult?.category ?? 'normal';
    if (cat === 'underweight') {
      return {
        label: t.members.bmiUnderweight,
        advice: t.landing.bmiAdviceUnderweight,
        pkgCode: 'VIP',
        tone: 'secondary' as const,
        pct: 18,
      };
    }
    if (cat === 'normal') {
      return {
        label: t.members.bmiNormal,
        advice: t.landing.bmiAdviceNormal,
        pkgCode: 'Basic',
        tone: 'success' as const,
        pct: 45,
      };
    }
    if (cat === 'overweight') {
      return {
        label: t.members.bmiOverweight,
        advice: t.landing.bmiAdviceOverweight,
        pkgCode: 'VIP',
        tone: 'warning' as const,
        pct: 72,
      };
    }
    return {
      label: t.members.bmiObese,
      advice: t.landing.bmiAdviceObese,
      pkgCode: 'Diamond',
      tone: 'danger' as const,
      pct: 92,
    };
  }, [bmiResult, t]);

  const pulseMetrics = [
    {
      label: t.landing.pulseMembers,
      value: pulseQuery.data ? `${pulseQuery.data.membersCount}+` : '—',
      icon: Users,
      accent: 'primary' as const,
      colorClass: 'text-[var(--color-primary)]',
    },
    {
      label: t.landing.pulseTrainers,
      value: pulseQuery.data ? String(pulseQuery.data.trainersCount) : String(allTrainers.length || '—'),
      icon: Award,
      accent: 'secondary' as const,
      colorClass: 'text-[var(--color-secondary)]',
    },
    {
      label: t.landing.pulseProducts,
      value: pulseQuery.data ? String(pulseQuery.data.productsCount) : String(allProducts.length || '—'),
      icon: ShoppingBag,
      accent: 'success' as const,
      colorClass: 'text-[var(--color-success)]',
    },
    {
      label: t.landing.pulseInvoices,
      value: pulseQuery.data ? `${pulseQuery.data.invoicesCount}+` : '—',
      icon: Receipt,
      accent: 'warning' as const,
      colorClass: 'text-[var(--color-warning)]',
    },
  ];

  const facilities = [
    {
      icon: Dumbbell,
      title: t.landing.facCardioTitle,
      desc: t.landing.facCardioDesc,
      accent: 'primary' as const,
      color: 'text-[var(--color-primary)]',
    },
    {
      icon: Sparkles,
      title: t.landing.facStudioTitle,
      desc: t.landing.facStudioDesc,
      accent: 'secondary' as const,
      color: 'text-[var(--color-secondary)]',
    },
    {
      icon: Zap,
      title: t.landing.facBoxingTitle,
      desc: t.landing.facBoxingDesc,
      accent: 'warning' as const,
      color: 'text-[var(--color-warning)]',
    },
    {
      icon: QrCode,
      title: t.landing.facSmartTitle,
      desc: t.landing.facSmartDesc,
      accent: 'success' as const,
      color: 'text-emerald-400',
    },
  ];

  const faqs = [
    { q: t.landing.faq1Q, a: t.landing.faq1A },
    { q: t.landing.faq2Q, a: t.landing.faq2A },
    { q: t.landing.faq3Q, a: t.landing.faq3A },
    { q: t.landing.faq4Q, a: t.landing.faq4A },
  ];

  return (
    <div className="min-h-dvh bg-black text-[var(--text-primary)]">
      <PublicNavbar />

      <main id="main-content">
        {/* ================= 1. HERO SECTION ================= */}
        <section className="relative overflow-hidden border-b border-[var(--border-subtle)] bg-[radial-gradient(circle_at_top_right,rgba(249,115,22,0.22),transparent_48%),radial-gradient(circle_at_bottom_left,rgba(14,165,233,0.14),transparent_45%)]">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-22">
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

              <p className="max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
                {t.landing.heroSubtitle}
              </p>

              {/* Trust Strip */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-[var(--text-muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                  {t.landing.heroTrustHours}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden="true" />
                  {t.landing.heroTrustRating}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                  {t.landing.heroTrustGear}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to={primaryCta.to}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-[var(--color-primary)] px-6 py-3 text-base font-bold text-slate-950 shadow-[0_0_28px_rgba(249,115,22,0.35)] transition-colors hover:bg-[var(--color-primary-hover)]"
                >
                  {isAuthenticated ? (
                    <LayoutDashboard className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <UserPlus className="h-5 w-5" aria-hidden="true" />
                  )}
                  {primaryCta.label}
                </Link>
                <a
                  href="#packages"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-card)] px-6 py-3 text-base font-semibold text-white transition-colors hover:border-[var(--color-primary)]"
                >
                  {t.landing.ctaViewPricing}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Live Club Pulse Bento */}
            <div className="lg:col-span-5">
              <BlockCard accent="primary" className="space-y-4 bg-[var(--bg-surface)]/95 p-6">
                <div className="flex items-center justify-between">
                  <span className="font-display text-xl font-bold uppercase tracking-wide text-white">
                    {t.landing.pulseTitle}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-950/50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    {t.landing.pulseLiveBadge}
                  </span>
                </div>

                {anyError ? (
                  <ErrorBanner
                    error={anyError}
                    onRetry={() => {
                      pulseQuery.refetch();
                      packagesQuery.refetch();
                      classesQuery.refetch();
                      trainersQuery.refetch();
                      productsQuery.refetch();
                    }}
                  />
                ) : null}

                <div className="grid grid-cols-2 gap-3">
                  {pulseMetrics.map((m) => {
                    const Icon = m.icon;
                    return (
                      <BlockCard key={m.label} accent={m.accent} className="p-4">
                        <Icon className={`h-5 w-5 ${m.colorClass}`} aria-hidden="true" />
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

        {/* ================= 2. FACILITIES & ZONES ================= */}
        <section id="facilities" className="scroll-mt-20 border-b border-[var(--border-subtle)] bg-black">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
            <div className="mb-8 max-w-2xl">
              <h2 className="font-display text-3xl font-bold uppercase text-white sm:text-4xl">
                {t.landing.facilitiesTitle}
              </h2>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                {t.landing.facilitiesSubtitle}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {facilities.map((fac) => {
                const Icon = fac.icon;
                return (
                  <BlockCard
                    key={fac.title}
                    accent={fac.accent}
                    className="space-y-3 p-5 transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                      <Icon className={`h-5 w-5 ${fac.color}`} aria-hidden="true" />
                    </span>
                    <h3 className="font-display text-xl font-bold uppercase text-white">
                      {fac.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                      {fac.desc}
                    </p>
                  </BlockCard>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================= 3. MEMBERSHIP PACKAGES ================= */}
        <section
          id="packages"
          className="scroll-mt-20 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/70"
        >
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
              {isStaffOrAdmin ? (
                <Link
                  to="/members"
                  className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-[var(--color-primary)] hover:underline"
                >
                  {t.members.managePackages}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              ) : null}
            </div>

            {packagesQuery.isLoading ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                <SkeletonBlock className="h-72" />
                <SkeletonBlock className="h-72" />
                <SkeletonBlock className="h-72" />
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
                      className={`relative flex flex-col justify-between gap-6 p-6 ${
                        isVip
                          ? 'ring-2 ring-[var(--color-primary)] shadow-[0_0_32px_rgba(249,115,22,0.18)]'
                          : ''
                      }`}
                    >
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <Badge
                            tone={isDiamond ? 'primary' : isVip ? 'secondary' : 'neutral'}
                            icon={<Crown className="h-3.5 w-3.5" />}
                          >
                            {pkg.code}
                          </Badge>
                          <div className="flex items-center gap-2">
                            {isVip ? (
                              <Badge tone="primary">{t.landing.packagePopularBadge}</Badge>
                            ) : null}
                            <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                              {pkg.durationMonths} {t.landing.packageMonthsSuffix}
                            </span>
                          </div>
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
                          <li className="flex items-center gap-2">
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                            <span>{t.landing.packageQrIncluded}</span>
                          </li>
                        </ul>
                      </div>

                      <Link
                        to={
                          isMember
                            ? '/portal'
                            : `/register?package=${encodeURIComponent(pkg.code)}`
                        }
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

        {/* ================= 4. UPCOMING GROUP CLASSES (LIVE PUBLIC) ================= */}
        <section id="classes" className="scroll-mt-20 border-b border-[var(--border-subtle)] bg-black">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-3xl font-bold uppercase text-white sm:text-4xl">
                  {t.landing.classesTitle}
                </h2>
                <p className="mt-1 text-sm text-[var(--text-muted)]">
                  {t.landing.classesSubtitle}
                </p>
              </div>
              <Link
                to={isAuthenticated ? '/schedule' : '/register'}
                className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-[var(--color-primary)] hover:underline"
              >
                {t.landing.classesBookCta}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            {classesQuery.isLoading ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <SkeletonBlock className="h-44" />
                <SkeletonBlock className="h-44" />
                <SkeletonBlock className="h-44" />
              </div>
            ) : upcomingClasses.length === 0 ? (
              <BlockCard className="p-6 text-center text-sm text-[var(--text-muted)]">
                {t.landing.classesEmpty}
              </BlockCard>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {upcomingClasses.map((cls) => (
                  <BlockCard
                    key={cls.id}
                    accent="secondary"
                    className="flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <Badge tone="secondary">{cls.category}</Badge>
                        <Badge tone={cls.availableSlots <= 3 ? 'warning' : 'success'}>
                          {t.landing.classesSlotsLeft.replace('{count}', String(cls.availableSlots))}
                        </Badge>
                      </div>
                      <h3 className="font-display text-2xl font-bold uppercase text-white">
                        {cls.title}
                      </h3>
                      <p className="line-clamp-2 text-xs text-[var(--text-secondary)]">
                        {cls.description || t.schedule.defaultDesc}
                      </p>
                      <div className="space-y-1 text-xs text-[var(--text-muted)]">
                        <p className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
                          <span>{formatDateTime(cls.startTime, lang)}</span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-[var(--color-secondary)]" aria-hidden="true" />
                          <span>
                            {cls.roomName} · {cls.trainerName ?? t.schedule.freeCoach}
                          </span>
                        </p>
                      </div>
                    </div>

                    <Link
                      to={isAuthenticated ? '/schedule' : '/register'}
                      className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-xs font-bold uppercase tracking-wide text-white transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                    >
                      {t.landing.classesBookCta}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </BlockCard>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* ================= 5. FEATURED TRAINERS WITH SPECIALTY FILTER ================= */}
        <section
          id="trainers"
          className="scroll-mt-20 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/50"
        >
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-3xl font-bold uppercase text-white sm:text-4xl">
                  {t.landing.trainersTitle}
                </h2>
                <p className="mt-1 text-sm text-[var(--text-muted)]">
                  {t.landing.trainersSubtitle}
                </p>
              </div>
              {isStaffOrAdmin || isTrainer ? (
                <Link
                  to="/trainers"
                  className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-[var(--color-primary)] hover:underline"
                >
                  {t.landing.viewAllTrainers}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              ) : null}
            </div>

            {/* Specialty Filter Pills */}
            <div className="mb-6 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedSpecialty('')}
                className={`min-h-[38px] rounded-full px-4 text-xs font-bold transition-colors ${
                  selectedSpecialty === ''
                    ? 'bg-[var(--color-primary)] text-slate-950'
                    : 'border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-white'
                }`}
              >
                {t.common.all}
              </button>
              {TRAINER_SPECIALTIES.map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => setSelectedSpecialty(sp)}
                  className={`min-h-[38px] rounded-full px-4 text-xs font-bold transition-colors ${
                    selectedSpecialty === sp
                      ? 'bg-[var(--color-primary)] text-slate-950'
                      : 'border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-white'
                  }`}
                >
                  {t.enums.specialty[sp]}
                </button>
              ))}
            </div>

            {trainersQuery.isLoading ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <SkeletonBlock className="h-44" />
                <SkeletonBlock className="h-44" />
                <SkeletonBlock className="h-44" />
              </div>
            ) : filteredTrainers.length === 0 ? (
              <BlockCard className="p-6 text-center text-sm text-[var(--text-muted)]">
                {t.common.noData}
              </BlockCard>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredTrainers.map((tr) => {
                  const initials = tr.fullName
                    .split(' ')
                    .filter(Boolean)
                    .slice(-2)
                    .map((w) => w[0])
                    .join('')
                    .toUpperCase();
                  return (
                    <BlockCard
                      key={tr.id}
                      accent="primary"
                      className="flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-3">
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary)]/15 font-display text-lg font-bold text-[var(--color-primary)]">
                              {initials}
                            </span>
                            <div>
                              <h3 className="font-display text-2xl font-bold uppercase text-white">
                                {tr.fullName}
                              </h3>
                              <p className="text-xs text-[var(--text-muted)]">@{tr.username}</p>
                            </div>
                          </div>
                          <Badge tone="secondary">
                            {t.enums.specialty[tr.specialty as keyof typeof t.enums.specialty] ??
                              tr.specialty}
                          </Badge>
                        </div>
                        <p className="text-xs text-[var(--text-secondary)]">
                          {tr.certifications || 'Certified Personal Trainer'}
                        </p>
                      </div>

                      <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-sm">
                        <span className="inline-flex items-center gap-1 font-semibold tabular-nums text-amber-400">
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
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* ================= 6. INTERACTIVE FREE BMI CALCULATOR ================= */}
        <section id="bmi" className="scroll-mt-20 border-b border-[var(--border-subtle)] bg-black">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
            <BlockCard
              accent="primary"
              className="grid items-center gap-8 bg-gradient-to-br from-zinc-950 via-[var(--bg-surface)] to-orange-950/20 p-6 sm:p-8 lg:grid-cols-12"
            >
              <div className="space-y-4 lg:col-span-6">
                <div className="flex items-center gap-2 text-[var(--color-primary)]">
                  <Activity className="h-5 w-5" aria-hidden="true" />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    PULSEFIT SMART TOOL
                  </span>
                </div>
                <h2 className="font-display text-3xl font-bold uppercase text-white sm:text-4xl">
                  {t.landing.bmiTitle}
                </h2>
                <p className="text-sm text-[var(--text-secondary)]">{t.landing.bmiSubtitle}</p>

                <div className="grid gap-4 pt-2 sm:grid-cols-2">
                  <label className="space-y-1.5 text-xs font-semibold text-[var(--text-secondary)]">
                    <span>{t.members.heightCm}</span>
                    <input
                      type="number"
                      min={120}
                      max={230}
                      value={bmiHeight}
                      onChange={(e) => setBmiHeight(Number(e.target.value))}
                      className={inputBaseClass}
                    />
                  </label>
                  <label className="space-y-1.5 text-xs font-semibold text-[var(--text-secondary)]">
                    <span>{t.members.weightKg}</span>
                    <input
                      type="number"
                      min={30}
                      max={200}
                      step="0.5"
                      value={bmiWeight}
                      onChange={(e) => setBmiWeight(Number(e.target.value))}
                      className={inputBaseClass}
                    />
                  </label>
                </div>
              </div>

              <div className="space-y-4 rounded-2xl border border-[var(--border-strong)] bg-black/70 p-6 lg:col-span-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase text-[var(--text-muted)]">
                    {t.landing.bmiResultLabel}
                  </span>
                  <Badge tone={bmiMeta.tone}>{bmiMeta.label}</Badge>
                </div>

                <p className="font-display text-5xl font-bold tabular-nums text-white">
                  {bmiResult ? bmiResult.bmi.toFixed(1) : '—'}
                </p>

                {/* 4-Zone Visual Scale */}
                <div className="space-y-1.5">
                  <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-gradient-to-r from-sky-400 via-emerald-400 via-55% to-red-500">
                    <span
                      className="absolute top-1/2 h-4 w-2 -translate-x-1/2 -translate-y-1/2 rounded-sm bg-white shadow"
                      style={{ left: `${bmiMeta.pct}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-[var(--text-muted)] tabular-nums">
                    <span>&lt;18.5</span>
                    <span>18.5–24.9</span>
                    <span>25–29.9</span>
                    <span>30+</span>
                  </div>
                </div>

                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  {bmiMeta.advice}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
                  <div className="text-xs">
                    <span className="text-[var(--text-muted)]">{t.landing.bmiRecommendedPkg}: </span>
                    <strong className="text-[var(--color-primary)]">{bmiMeta.pkgCode}</strong>
                  </div>
                  <Link
                    to={
                      isMember
                        ? '/portal'
                        : `/register?package=${encodeURIComponent(bmiMeta.pkgCode)}`
                    }
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[var(--color-primary)] px-4 text-xs font-bold text-slate-950 hover:bg-[var(--color-primary-hover)]"
                  >
                    {t.landing.bmiActionCta}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </BlockCard>
          </div>
        </section>

        {/* ================= 7. PRO SHOP WITH CATEGORY FILTER ================= */}
        <section
          id="shop"
          className="scroll-mt-20 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]"
        >
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-3xl font-bold uppercase text-white sm:text-4xl">
                  {t.landing.productsTitle}
                </h2>
                <p className="mt-1 text-sm text-[var(--text-muted)]">
                  {t.landing.productsSubtitle}
                </p>
              </div>
              {isStaffOrAdmin ? (
                <Link
                  to="/products"
                  className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-[var(--color-primary)] hover:underline"
                >
                  {t.landing.viewAllProducts}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              ) : isMember ? (
                <Link
                  to="/shop"
                  className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-[var(--color-primary)] hover:underline"
                >
                  {t.nav.shop}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              ) : (
                <Link
                  to="/login"
                  className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-[var(--color-primary)] hover:underline"
                >
                  {t.landing.productGuestBuyCta}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              )}
            </div>

            {/* Category Filter Tabs */}
            <div className="mb-6 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory('')}
                className={`min-h-[38px] rounded-full px-4 text-xs font-bold transition-colors ${
                  selectedCategory === ''
                    ? 'bg-[var(--color-primary)] text-slate-950'
                    : 'border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-white'
                }`}
              >
                {t.common.all}
              </button>
              {PRODUCT_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-[38px] rounded-full px-4 text-xs font-bold transition-colors ${
                    selectedCategory === cat
                      ? 'bg-[var(--color-primary)] text-slate-950'
                      : 'border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-white'
                  }`}
                >
                  {t.enums.category[cat]}
                </button>
              ))}
            </div>

            {productsQuery.isLoading ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <SkeletonBlock className="h-44" />
                <SkeletonBlock className="h-44" />
                <SkeletonBlock className="h-44" />
                <SkeletonBlock className="h-44" />
              </div>
            ) : filteredProducts.length === 0 ? (
              <BlockCard className="p-6 text-center text-sm text-[var(--text-muted)]">
                {t.common.noData}
              </BlockCard>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {filteredProducts.map((prod) => (
                  <BlockCard
                    key={prod.id}
                    accent="secondary"
                    className="flex flex-col justify-between gap-3"
                  >
                    <div>
                      <Badge tone="primary">
                        {t.enums.category[prod.category as keyof typeof t.enums.category] ??
                          prod.category}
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

        {/* ================= 8. FAQ ACCORDION ================= */}
        <section className="border-b border-[var(--border-subtle)] bg-black">
          <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
            <div className="mb-8 text-center">
              <h2 className="font-display text-3xl font-bold uppercase text-white sm:text-4xl">
                {t.landing.faqTitle}
              </h2>
              <p className="mt-1 text-sm text-[var(--text-muted)]">{t.landing.faqSubtitle}</p>
            </div>

            <div className="space-y-3">
              {faqs.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={item.q}
                    className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)]"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-white hover:bg-[var(--bg-card-elevated)]/60"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[var(--color-primary)] transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen ? (
                      <div className="border-t border-[var(--border-subtle)] px-5 py-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {item.a}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================= 9. FINAL CTA BANNER ================= */}
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <BlockCard
            accent="primary"
            className="flex flex-wrap items-center justify-between gap-6 bg-gradient-to-r from-[var(--bg-card)] via-[var(--bg-card)] to-orange-950/30 p-8"
          >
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

      {/* ================= 10. PROFESSIONAL FOOTER ================= */}
      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-12">
          <div className="space-y-3 md:col-span-5">
            <div className="flex items-center gap-3 text-white">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--color-primary)] text-slate-950">
                <Dumbbell className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <span className="block font-display text-xl font-bold leading-none tracking-wide">
                  {t.common.appName}
                </span>
                <span className="block text-xs text-[var(--text-muted)]">{t.common.brandSub}</span>
              </div>
            </div>
            <p className="max-w-sm text-xs leading-relaxed text-[var(--text-muted)]">
              {t.landing.footerAbout}
            </p>
          </div>

          <div className="space-y-2.5 text-xs md:col-span-4">
            <p className="font-display text-sm font-bold uppercase tracking-wider text-white">
              {t.landing.footerAddressLabel}
            </p>
            <p className="flex items-start gap-2 text-[var(--text-secondary)]">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
              <span>{t.landing.footerAddress}</span>
            </p>
            <p className="flex items-center gap-2 text-[var(--text-secondary)]">
              <Clock className="h-4 w-4 shrink-0 text-[var(--color-secondary)]" aria-hidden="true" />
              <span>
                {t.landing.footerHoursLabel}: {t.landing.footerHours}
              </span>
            </p>
            <p className="flex items-center gap-2 text-[var(--text-secondary)]">
              <Phone className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
              <span>
                {t.landing.footerHotlineLabel}: <strong className="text-white">0905 000 001</strong>
              </span>
            </p>
          </div>

          <div className="space-y-2 text-xs md:col-span-3">
            <p className="font-display text-sm font-bold uppercase tracking-wider text-white">
              {t.landing.footerLinksTitle}
            </p>
            <ul className="space-y-1.5 text-[var(--text-secondary)]">
              <li>
                <a href="#packages" className="hover:text-[var(--color-primary)]">
                  {t.landing.navPackages}
                </a>
              </li>
              <li>
                <a href="#classes" className="hover:text-[var(--color-primary)]">
                  {t.landing.navClasses}
                </a>
              </li>
              <li>
                <a href="#trainers" className="hover:text-[var(--color-primary)]">
                  {t.landing.navTrainers}
                </a>
              </li>
              <li>
                <a href="#bmi" className="hover:text-[var(--color-primary)]">
                  {t.landing.navBmi}
                </a>
              </li>
              <li>
                <a href="#shop" className="hover:text-[var(--color-primary)]">
                  {t.landing.navShop}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[var(--border-subtle)] px-4 py-4 text-center text-xs text-[var(--text-muted)]">
          {t.landing.footerCopyright}
        </div>
      </footer>
    </div>
  );
}
