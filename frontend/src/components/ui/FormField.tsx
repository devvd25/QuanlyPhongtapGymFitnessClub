import { forwardRef, type ReactNode } from 'react';
import { AlertCircle } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

interface FormFieldProps {
  id: string;
  label: string;
  error?: string;
  required?: boolean;
  hint?: string;
  children: ReactNode;
}

export function FormField({ id, label, error, required, hint, children }: FormFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-[var(--text-secondary)]">
        {label}
        {required ? (
          <span className="ml-1 text-[var(--color-primary)]" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>
      {children}
      {hint && !error ? (
        <p className="text-xs text-[var(--text-muted)]">{hint}</p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs font-medium text-red-400">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export const inputBaseClass =
  'min-h-[44px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2 text-sm text-white placeholder:text-zinc-500 transition-colors focus:border-[var(--color-primary)] focus:outline-none';

interface ErrorItem {
  field: string;
  message: string;
}

interface FormErrorSummaryProps {
  errors: ErrorItem[];
  serverMessage?: string | null;
}

export const FormErrorSummary = forwardRef<HTMLDivElement, FormErrorSummaryProps>(
  function FormErrorSummary({ errors, serverMessage }, ref) {
    const { t } = useLanguage();

    if (errors.length === 0 && !serverMessage) return null;

    return (
      <div
        ref={ref}
        role="alert"
        tabIndex={-1}
        aria-labelledby="form-error-summary-heading"
        className="mb-4 rounded-lg border border-red-500/50 bg-red-950/40 p-4 text-sm text-red-200"
      >
        <div className="flex items-start gap-2.5">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" aria-hidden="true" />
          <div className="space-y-1">
            <h3 id="form-error-summary-heading" className="font-semibold text-red-100">
              {serverMessage || t.common.errorSummaryTitle}
            </h3>
            {errors.length > 0 ? (
              <ul className="list-disc space-y-1 pl-4 text-xs text-red-200">
                {errors.map((err) => (
                  <li key={`${err.field}-${err.message}`}>
                    <a href={`#${err.field}`} className="underline hover:text-white">
                      {err.message}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      </div>
    );
  }
);
