import { describe, expect, it, beforeEach } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { LanguageProvider } from '../i18n/LanguageContext';
import { AuthProvider } from '../context/AuthContext';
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
});
