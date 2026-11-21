import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

export type ToastTone = 'success' | 'error' | 'info';

interface ToastItem {
  id: number;
  tone: ToastTone;
  message: string;
  traceId?: string;
}

interface ToastContextValue {
  showToast: (tone: ToastTone, message: string, traceId?: string) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

let nextId = 1;

export function ToastProvider({ children }: { children: ReactNode }) {
  const { t } = useLanguage();
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (tone: ToastTone, message: string, traceId?: string) => {
      const id = nextId++;
      setToasts((prev) => [...prev, { id, tone, message, traceId }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 4800);
    },
    []
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="fixed right-4 bottom-20 z-50 flex w-full max-w-sm flex-col gap-2 lg:bottom-4"
      >
        {toasts.map((toast) => {
          const styles =
            toast.tone === 'success'
              ? 'border-emerald-500/50 bg-emerald-950/90 text-emerald-100'
              : toast.tone === 'error'
              ? 'border-red-500/50 bg-red-950/90 text-red-100'
              : 'border-sky-500/50 bg-sky-950/90 text-sky-100';

          const Icon =
            toast.tone === 'success'
              ? CheckCircle2
              : toast.tone === 'error'
              ? AlertCircle
              : Info;

          return (
            <div
              key={toast.id}
              role="status"
              className={`flex items-start justify-between gap-3 rounded-xl border p-3.5 shadow-xl backdrop-blur ${styles}`}
            >
              <div className="flex items-start gap-2.5 text-sm">
                <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-medium leading-snug">{toast.message}</p>
                  {toast.traceId ? (
                    <p className="mt-1 text-xs opacity-75">TraceId: {toast.traceId}</p>
                  ) : null}
                </div>
              </div>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                aria-label={t.common.close}
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md opacity-80 hover:bg-white/10 hover:opacity-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
