import { useState, type ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Award,
  Dumbbell,
  FolderOpen,
  Home,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Receipt,
  ShieldCheck,
  ShoppingBag,
  User,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { useAuth } from '../../context/AuthContext';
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
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { showToast } = useToast();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navItems = [
    { to: '/dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
    { to: '/members', label: t.nav.members, icon: Users },
    { to: '/trainers', label: t.nav.trainers, icon: Award },
    { to: '/staffs', label: t.nav.staffs, icon: UserCheck },
    { to: '/products', label: t.nav.products, icon: ShoppingBag },
    { to: '/invoices', label: t.nav.invoices, icon: Receipt },
    { to: '/files', label: t.nav.files, icon: FolderOpen },
  ];

  const handleLogout = () => {
    logout();
    showToast('info', t.auth.logoutSuccess);
    setDrawerOpen(false);
  };

  const renderSidebarLinks = (onItemClick?: () => void) => (
    <div className="flex flex-1 flex-col justify-between gap-6">
      <nav aria-label={t.nav.menu} className="space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onItemClick}
              className={({ isActive }) =>
                `flex min-h-[44px] items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-[var(--color-primary)] text-slate-950 font-bold'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}

        <div className="my-3 border-t border-[var(--border-subtle)]" />

        <Link
          to="/"
          onClick={onItemClick}
          className="flex min-h-[44px] items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-semibold text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-card)] hover:text-white"
        >
          <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t.nav.home}</span>
        </Link>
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
                <p className="text-xs text-[var(--text-muted)]">
                  {isAdmin ? t.nav.roleAdmin : t.nav.roleMember}
                </p>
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
      <a href="#main-content" className="skip-link">
        {t.nav.menu}
      </a>

      {/* Desktop Fixed Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:sticky lg:top-0 lg:flex lg:h-dvh">
        <Link to="/" className="mb-6 flex items-center gap-3 px-2 py-1 text-white">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--color-primary)] text-slate-950">
            <Dumbbell className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <span className="block font-display text-xl font-bold leading-none tracking-wide">
              {t.common.appName}
            </span>
            <span className="block text-xs text-[var(--text-muted)]">{t.common.brandSub}</span>
          </div>
        </Link>

        {renderSidebarLinks()}
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen ? (
        <div
          className="fixed inset-0 z-50 flex bg-black/80 backdrop-blur-sm lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={t.nav.menu}
        >
          <div className="flex h-full w-72 flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="mb-6 flex items-center justify-between">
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
        <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-black/90 px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label={t.nav.menu}
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-white lg:hidden"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
              <div>
                <h1 className="font-display text-2xl font-bold uppercase tracking-wide text-white sm:text-3xl">
                  {title}
                </h1>
                {subtitle ? (
                  <p className="text-xs text-[var(--text-muted)] sm:text-sm">{subtitle}</p>
                ) : null}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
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

      {/* Mobile Bottom Navigation (<= 5 items) */}
      <nav
        aria-label={t.nav.menu}
        className="fixed right-0 bottom-0 left-0 z-30 grid grid-cols-5 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md lg:hidden"
      >
        {[
          { to: '/dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
          { to: '/members', label: t.nav.members, icon: Users },
          { to: '/products', label: t.nav.products, icon: ShoppingBag },
          { to: '/invoices', label: t.nav.invoices, icon: Receipt },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 text-[11px] font-semibold ${
                  isActive ? 'text-[var(--color-primary)]' : 'text-[var(--text-muted)]'
                }`
              }
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span className="truncate max-w-full">{item.label}</span>
            </NavLink>
          );
        })}
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 text-[11px] font-semibold text-[var(--text-muted)]"
        >
          <Menu className="h-4 w-4" aria-hidden="true" />
          <span>{t.nav.menu}</span>
        </button>
      </nav>
    </div>
  );
}
