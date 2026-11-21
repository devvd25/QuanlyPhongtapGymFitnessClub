import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle } from 'lucide-react';

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  public state: State = { hasError: false, errorMessage: '' };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, errorMessage: error.message };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Unhandled UI ErrorBoundary:', error, info);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-dvh items-center justify-center bg-black p-6 text-slate-100">
          <div className="max-w-md rounded-xl border border-red-500/50 bg-[var(--bg-card)] p-6 text-center">
            <AlertTriangle className="mx-auto h-10 w-10 text-red-400" aria-hidden="true" />
            <h1 className="mt-3 font-display text-2xl font-bold uppercase">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm text-[var(--text-muted)]">{this.state.errorMessage}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 min-h-[44px] rounded-lg bg-[var(--color-primary)] px-5 py-2.5 text-sm font-bold text-slate-950"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
