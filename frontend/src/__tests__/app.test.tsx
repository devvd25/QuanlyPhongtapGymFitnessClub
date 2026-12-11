import { describe, expect, it, beforeEach } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { LanguageProvider } from '../i18n/LanguageContext';
import { AuthProvider } from '../context/AuthContext';
import { AUTH_TOKEN_STORAGE_KEY } from '../api/http';
import { App } from '../App';

function renderAt(path: string) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <LanguageProvider>
        <AuthProvider>
          <MemoryRouter initialEntries={[path]}>
            <App />
          </MemoryRouter>
        </AuthProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}

describe('App UI & Bilingual switching', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('switches UI labels between Vietnamese and English on LoginPage', () => {
    renderAt('/login');

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('ĐĂNG NHẬP HỆ THỐNG');

    fireEvent.click(screen.getByRole('button', { name: 'EN' }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('SIGN IN TO PULSEFIT');

    fireEvent.click(screen.getByRole('button', { name: 'VI' }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('ĐĂNG NHẬP HỆ THỐNG');
  });

  it('shows accessible error summary when submitting empty login form', async () => {
    renderAt('/login');

    fireEvent.click(screen.getByRole('button', { name: /Đăng nhập ngay/i }));

    const alerts = await screen.findAllByRole('alert');
    expect(alerts.length).toBeGreaterThan(0);
  });

  it('blocks unauthenticated visitors from accessing /dashboard', async () => {
    renderAt('/dashboard');

    expect(await screen.findByText(/Yêu cầu đăng nhập/i)).toBeInTheDocument();
  });

  it('blocks Member role from /dashboard and hides admin sidebar navigation', async () => {
    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payload = btoa(
      JSON.stringify({
        sub: '7',
        name: 'nguyenvana',
        role: 'Member',
        exp: Math.floor(Date.now() / 1000) + 3600,
      })
    );
    localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, `${header}.${payload}.sig`);

    renderAt('/dashboard');

    expect(await screen.findByText(/Không đủ quyền truy cập/i)).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Hóa đơn POS/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Nhân viên/i })).not.toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Thẻ QR & Portal/i }).length).toBeGreaterThan(0);
  });

  it('syncs lowercase ?package=vip query param to VIP option on RegisterPage', async () => {
    renderAt('/register?package=vip');
    const select = screen.getByLabelText(/Gói tập/i) as HTMLSelectElement;
    expect(select.value).toBe('VIP');
  });
});
