import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Dumbbell, LayoutDashboard, LogIn, LogOut, Menu, ShieldCheck, UserPlus, X } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../ui/ToastProvider';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { LanguageToggle } from './LanguageToggle';

export function PublicNavbar() {
  const { t } = useLanguage();
  const { isAuthenticated, isAdmin, isStaffOrAdmin, isTrainer, user, logout } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isHome = location.pathname === '/';

  const workspaceLink = isStaffOrAdmin
    ? { to: '/dashboard', label: t.nav.dashboard }
    : isTrainer
    ? { to: '/schedule', label: t.nav.schedule }
    : isAuthenticated
    ? { to: '/portal', label: t.nav.portal }
    : null;

  const anchorLinks = [
    { href: '#facilities', label: t.landing.navFacilities },
    { href: '#packages', label: t.landing.navPackages },
    { href: '#classes', label: t.landing.navClasses },
    { href: '#trainers', label: t.landing.navTrainers },
    { href: '#bmi', label: t.landing.navBmi },
    { href: '#shop', label: t.landing.navShop },
  ];

  const handleLogout = () => {
    logout();
    showToast('info', t.auth.logoutSuccess);
    setMobileOpen(false);
  };

  return (
    <>
      <a href="#main-content" className="skip-link">
        {t.nav.menu}
      </a>
      <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-black/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link to="/" className="flex shrink-0 items-center gap-3 text-white">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--color-primary)] text-slate-950 shadow-[0_0_20px_rgba(249,115,22,0.35)]">
              <Dumbbell className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <span className="block font-display text-xl font-bold leading-none tracking-wide">
                {t.common.appName}
              </span>
              <span className="block text-xs text-[var(--text-muted)]">{t.common.brandSub}</span>
            </div>
          </Link>

          <nav aria-label={t.nav.menu} className="hidden items-center gap-1 lg:flex">
            {isHome ? (
              anchorLinks.map((a) => (
                <a
                  key={a.href}
                  href={a.href}
                  className="inline-flex min-h-[40px] items-center rounded-lg px-3 text-sm font-semibold text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-card)] hover:text-white"
                >
                  {a.label}
                </a>
              ))
            ) : (
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `inline-flex min-h-[44px] items-center rounded-lg px-3.5 text-sm font-semibold transition-colors ${
                    isActive
                      ? 'text-[var(--color-primary)]'
                      : 'text-[var(--text-secondary)] hover:text-white'
                  }`
                }
              >
                {t.nav.home}
              </NavLink>
            )}

            {workspaceLink ? (
              <NavLink
                to={workspaceLink.to}
                className={({ isActive }) =>
                  `inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 text-sm font-bold transition-colors ${
                    isActive
                      ? 'bg-[var(--color-primary)]/15 text-[var(--color-primary)]'
                      : 'text-[var(--color-primary)] hover:bg-[var(--color-primary)]/10'
                  }`
                }
              >
                <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                {workspaceLink.label}
              </NavLink>
            ) : null}
          </nav>

          <div className="flex items-center gap-2 md:gap-3">
            <LanguageToggle />
            <div className="hidden items-center gap-2.5 md:flex">
              {isAuthenticated && user ? (
                <>
                  <Badge
                    tone={isAdmin ? 'primary' : 'secondary'}
                    icon={<ShieldCheck className="h-3.5 w-3.5" />}
                  >
                    {user.name} · {user.role}
                  </Badge>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleLogout}
                    icon={<LogOut className="h-4 w-4" />}
                  >
                    {t.nav.logout}
                  </Button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[var(--border-strong)] px-4 text-sm font-semibold text-white transition-colors hover:border-[var(--color-primary)]"
                  >
                    <LogIn className="h-4 w-4" aria-hidden="true" />
                    {t.nav.login}
                  </Link>
                  <Link
                    to="/register"
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 text-sm font-bold text-slate-950 transition-colors hover:bg-[var(--color-primary-hover)]"
                  >
                    <UserPlus className="h-4 w-4" aria-hidden="true" />
                    {t.nav.register}
                  </Link>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? t.common.close : t.nav.menu}
              aria-expanded={mobileOpen}
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-white lg:hidden"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {mobileOpen ? (
          <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-4 lg:hidden">
            <div className="flex flex-col gap-1.5">
              {isHome ? (
                anchorLinks.map((a) => (
                  <a
                    key={a.href}
                    href={a.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[42px] items-center rounded-lg px-3 text-sm font-semibold text-white hover:bg-[var(--bg-card)]"
                  >
                    {a.label}
                  </a>
                ))
              ) : (
                <Link
                  to="/"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[42px] items-center rounded-lg px-3 text-sm font-semibold text-white hover:bg-[var(--bg-card)]"
                >
                  {t.nav.home}
                </Link>
              )}

              {workspaceLink ? (
                <Link
                  to={workspaceLink.to}
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[42px] items-center gap-2 rounded-lg px-3 text-sm font-bold text-[var(--color-primary)] hover:bg-[var(--bg-card)]"
                >
                  <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                  {workspaceLink.label}
                </Link>
              ) : null}

              <div className="mt-2 border-t border-[var(--border-subtle)] pt-3">
                {isAuthenticated && user ? (
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={handleLogout}
                    icon={<LogOut className="h-4 w-4" />}
                  >
                    {t.nav.logout} ({user.name})
                  </Button>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      to="/login"
                      onClick={() => setMobileOpen(false)}
                      className="flex min-h-[44px] items-center justify-center rounded-lg border border-[var(--border-strong)] text-sm font-semibold text-white"
                    >
                      {t.nav.login}
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setMobileOpen(false)}
                      className="flex min-h-[44px] items-center justify-center rounded-lg bg-[var(--color-primary)] text-sm font-bold text-slate-950"
                    >
                      {t.nav.register}
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : null}
      </header>
    </>
  );
}
