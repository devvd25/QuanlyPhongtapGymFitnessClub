import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Award,
  Bell,
  Calendar,
  CheckCheck,
  Dumbbell,
  FolderOpen,
  Home,
  IdCard,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  QrCode,
  Receipt,
  Shield,
  ShieldCheck,
  ShoppingBag,
  Tag,
  User,
  UserCheck,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { notificationsApi } from '../../api/startupApi';
import { useToast } from '../ui/ToastProvider';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { LanguageToggle } from './LanguageToggle';

interface AppShellProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
}

export function AppShell({ title, subtitle, actions, children }: AppShellProps) {
  const { t } = useLanguage();
  const { user, isAuthenticated, isAdmin, isStaffOrAdmin, isTrainer, isMember, logout } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifContainerRef = useRef<HTMLDivElement>(null);

  const notifQuery = useQuery({
    queryKey: ['notifications'],
    queryFn: () => notificationsApi.getMine(15),
    staleTime: 30_000,
    enabled: isAuthenticated,
  });

  const markReadMutation = useMutation({
    mutationFn: (id: number) => notificationsApi.markRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const markAllReadMutation = useMutation({
    mutationFn: () => notificationsApi.markAllRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  // Close notification dropdown on click outside or Escape
  useEffect(() => {
    if (!notifOpen) return;
    const handleMouseDown = (e: MouseEvent) => {
      if (notifContainerRef.current && !notifContainerRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setNotifOpen(false);
    };
    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [notifOpen]);

  const unreadCount = notifQuery.data?.unreadCount ?? 0;
  const notifItems = notifQuery.data?.items ?? [];

  const rawNavGroups = [
    {
      label: t.navGroups.operations,
      items: [
        ...(isStaffOrAdmin
          ? [
              { to: '/dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
              { to: '/checkin', label: t.nav.checkin, icon: QrCode },
            ]
          : []),
        ...(isAuthenticated
          ? [{ to: '/schedule', label: t.nav.schedule, icon: Calendar }]
          : []),
      ],
    },
    {
      label: t.navGroups.customers,
      items: [
        ...(isStaffOrAdmin ? [{ to: '/members', label: t.nav.members, icon: Users }] : []),
        ...(isStaffOrAdmin || isTrainer
          ? [{ to: '/trainers', label: t.nav.trainers, icon: Award }]
          : []),
        ...(isStaffOrAdmin ? [{ to: '/staffs', label: t.nav.staffs, icon: UserCheck }] : []),
      ],
    },
    {
      label: t.navGroups.commerce,
      items: isStaffOrAdmin
        ? [
            { to: '/products', label: t.nav.products, icon: ShoppingBag },
            { to: '/invoices', label: t.nav.invoices, icon: Receipt },
            { to: '/promos', label: t.nav.promos, icon: Tag },
          ]
        : isMember
        ? [{ to: '/shop', label: t.nav.shop, icon: ShoppingBag }]
        : [],
    },
    {
      label: t.navGroups.system,
      items: [
        ...(isStaffOrAdmin || isTrainer
          ? [{ to: '/equipments', label: t.nav.equipments, icon: Wrench }]
          : []),
        ...(isStaffOrAdmin ? [{ to: '/files', label: t.nav.files, icon: FolderOpen }] : []),
        ...(isAuthenticated ? [{ to: '/portal', label: t.nav.portal, icon: IdCard }] : []),
        ...(isAdmin ? [{ to: '/audit-logs', label: t.nav.auditLogs, icon: Shield }] : []),
      ],
    },
  ];
  const navGroups = rawNavGroups.filter((g) => g.items.length > 0);

  const mobileNavItems = isStaffOrAdmin
    ? [
        { to: '/dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
        { to: '/checkin', label: t.nav.checkinShort, icon: QrCode },
        { to: '/members', label: t.nav.members, icon: Users },
        { to: '/invoices', label: t.nav.invoices, icon: Receipt },
      ]
    : isTrainer
    ? [
        { to: '/schedule', label: t.nav.schedule, icon: Calendar },
        { to: '/trainers', label: t.nav.trainers, icon: Award },
        { to: '/equipments', label: t.nav.equipments, icon: Wrench },
        { to: '/portal', label: t.nav.portal, icon: IdCard },
      ]
    : isAuthenticated
    ? [
        { to: '/portal', label: t.nav.portal, icon: IdCard },
        { to: '/shop', label: t.nav.shop, icon: ShoppingBag },
        { to: '/schedule', label: t.nav.schedule, icon: Calendar },
        { to: '/', label: t.nav.home, icon: Home },
      ]
    : [
        { to: '/', label: t.nav.home, icon: Home },
        { to: '/login', label: t.nav.login, icon: LogIn },
      ];

  const handleLogout = () => {
    logout();
    showToast('info', t.auth.logoutSuccess);
    setDrawerOpen(false);
  };

  const renderSidebarLinks = (onItemClick?: () => void) => (
    <div className="flex flex-1 flex-col justify-between gap-4 overflow-y-auto pr-1">
      <nav aria-label={t.nav.menu} className="space-y-4">
        {navGroups.map((group) => (
          <div key={group.label} className="space-y-1">
            <p className="px-3.5 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              {group.label}
            </p>
            {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onItemClick}
                  className={({ isActive }) =>
                    `flex min-h-[40px] items-center gap-3 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
                      isActive
                        ? 'bg-[var(--color-primary)] font-bold text-slate-950'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-white'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        ))}

        <div className="border-t border-[var(--border-subtle)] pt-2">
          <Link
            to="/"
            onClick={onItemClick}
            className="flex min-h-[40px] items-center gap-3 rounded-lg px-3.5 py-2 text-sm font-semibold text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-card)] hover:text-white"
          >
            <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t.nav.home}</span>
          </Link>
        </div>
      </nav>

      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3.5">
        {isAuthenticated && user ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary)]/20 text-[var(--color-primary)]">
                {isAdmin ? (
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <User className="h-4 w-4" aria-hidden="true" />
                )}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-white">{user.name}</p>
                <p className="text-xs text-[var(--text-muted)]">{user.role}</p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={handleLogout}
              icon={<LogOut className="h-4 w-4" />}
            >
              {t.nav.logout}
            </Button>
          </div>
        ) : (
          <div className="space-y-2.5">
            <p className="text-xs text-[var(--text-muted)]">{t.nav.guestMode}</p>
            <Link
              to="/login"
              onClick={onItemClick}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[var(--color-primary)] px-3 text-sm font-bold text-slate-950 hover:bg-[var(--color-primary-hover)]"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              {t.nav.login}
            </Link>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh bg-black text-[var(--text-primary)] lg:flex">
      <a href="#main-content" className="skip-link no-print">
        {t.nav.menu}
      </a>

      {/* Desktop Fixed Sidebar */}
      <aside className="no-print hidden w-64 shrink-0 flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:sticky lg:top-0 lg:flex lg:h-dvh">
        <Link to="/" className="mb-5 flex items-center gap-3 px-2 py-1 text-white">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary)] text-slate-950">
            <Dumbbell className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <span className="block truncate font-display text-xl font-bold leading-none tracking-wide">
              {t.common.appName}
            </span>
            <span className="block truncate text-xs text-[var(--text-muted)]">{t.common.brandSub}</span>
          </div>
        </Link>

        {renderSidebarLinks()}
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen ? (
        <div
          className="no-print fixed inset-0 z-50 flex bg-black/80 backdrop-blur-sm lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={t.nav.menu}
        >
          <div className="flex h-full w-72 flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="mb-5 flex items-center justify-between">
              <Link to="/" onClick={() => setDrawerOpen(false)} className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--color-primary)] text-slate-950">
                  <Dumbbell className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="font-display text-xl font-bold uppercase text-white">
                  {t.common.appName}
                </span>
              </Link>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label={t.common.close}
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-card)] hover:text-white"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            {renderSidebarLinks(() => setDrawerOpen(false))}
          </div>
          <button
            type="button"
            aria-label={t.common.close}
            className="flex-1 cursor-default"
            onClick={() => setDrawerOpen(false)}
          />
        </div>
      ) : null}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-black/90 px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label={t.nav.menu}
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-white lg:hidden"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate font-display text-2xl font-bold uppercase tracking-wide text-white sm:text-3xl">
                  {title}
                </h1>
                {subtitle ? (
                  <p className="text-xs text-[var(--text-muted)] sm:text-sm">{subtitle}</p>
                ) : null}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Notification Bell */}
              <div ref={notifContainerRef} className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((prev) => !prev)}
                  aria-label={t.notifications.bellLabel}
                  aria-expanded={notifOpen}
                  className="relative inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-[var(--color-primary)] hover:text-white"
                >
                  <Bell className="h-5 w-5" aria-hidden="true" />
                  {unreadCount > 0 ? (
                    <span className="absolute -top-1 -right-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[var(--color-primary)] px-1 text-[11px] font-bold text-slate-950 tabular-nums">
                      {unreadCount}
                    </span>
                  ) : null}
                </button>

                {notifOpen ? (
                  <div className="absolute top-13 right-0 z-50 w-[min(22rem,calc(100vw-2rem))] rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] p-3 shadow-2xl">
                    <div className="mb-2 flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
                      <span className="font-display text-sm font-bold uppercase text-white">
                        {t.notifications.title} ({unreadCount})
                      </span>
                      {unreadCount > 0 ? (
                        <button
                          type="button"
                          onClick={() => markAllReadMutation.mutate()}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-primary)] hover:underline"
                        >
                          <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          {t.notifications.markAllRead}
                        </button>
                      ) : null}
                    </div>
                    <div className="max-h-72 space-y-2 overflow-y-auto">
                      {notifItems.length === 0 ? (
                        <p className="py-4 text-center text-xs text-[var(--text-muted)]">
                          {t.notifications.empty}
                        </p>
                      ) : (
                        notifItems.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            disabled={n.isRead || markReadMutation.isPending}
                            onClick={() => !n.isRead && markReadMutation.mutate(n.id)}
                            title={n.isRead ? undefined : t.notifications.markReadHint}
                            className={`w-full rounded-lg border p-2.5 text-left text-xs transition-colors ${
                              n.isRead
                                ? 'cursor-default border-[var(--border-subtle)] bg-[var(--bg-surface)]/50 text-[var(--text-muted)]'
                                : 'border-[var(--color-primary)]/40 bg-[var(--bg-surface)] text-white hover:border-[var(--color-primary)]'
                            }`}
                          >
                            <p className="font-bold">{n.title}</p>
                            <p className="mt-0.5 text-[var(--text-secondary)]">{n.message}</p>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                ) : null}
              </div>

              {isAuthenticated && user ? (
                <Badge
                  tone={isAdmin ? 'primary' : 'secondary'}
                  icon={<ShieldCheck className="h-3.5 w-3.5" />}
                  className="hidden sm:inline-flex"
                >
                  {user.name} · {user.role}
                </Badge>
              ) : null}
              <LanguageToggle />
              {actions}
            </div>
          </div>
        </header>

        <main id="main-content" className="flex-1 px-4 py-6 pb-24 sm:px-6 lg:pb-8">
          <div className="mx-auto max-w-7xl space-y-6">{children}</div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label={t.nav.menu}
        className="no-print fixed right-0 bottom-0 left-0 z-30 flex items-stretch justify-around border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md lg:hidden"
      >
        {mobileNavItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex min-h-[56px] flex-1 flex-col items-center justify-center gap-1 px-1 text-[11px] font-semibold ${
                  isActive ? 'text-[var(--color-primary)]' : 'text-[var(--text-muted)]'
                }`
              }
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span className="max-w-full truncate">{item.label}</span>
            </NavLink>
          );
        })}
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="flex min-h-[56px] flex-1 flex-col items-center justify-center gap-1 px-1 text-[11px] font-semibold text-[var(--text-muted)]"
        >
          <Menu className="h-4 w-4" aria-hidden="true" />
          <span>{t.nav.menu}</span>
        </button>
      </nav>
    </div>
  );
}
