import { type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--color-primary)] text-[var(--color-on-primary)] font-bold hover:bg-[var(--color-primary-hover)] shadow-[0_0_20px_rgba(249,115,22,0.25)]',
  secondary:
    'bg-[var(--color-secondary-strong)] text-white font-semibold hover:bg-[var(--color-secondary)]',
  outline:
    'border border-[var(--border-strong)] bg-[var(--bg-card)] text-[var(--text-primary)] font-semibold hover:border-[var(--color-primary)] hover:text-white',
  ghost:
    'bg-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-card-elevated)] hover:text-white',
  danger:
    'bg-[var(--color-danger)]/15 border border-[var(--color-danger)]/50 text-red-300 font-semibold hover:bg-[var(--color-danger)] hover:text-white',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[44px] px-3 py-2 text-sm',
  md: 'min-h-[44px] px-4 py-2.5 text-sm',
  lg: 'min-h-[48px] px-6 py-3 text-base',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  children,
  disabled,
  className = '',
  type = 'button',
  ...rest
}: ButtonProps) {
  const isDisabled = Boolean(disabled || loading);

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg transition-colors duration-150 disabled:opacity-50 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
      ) : icon ? (
        <span className="shrink-0" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      {children}
    </button>
  );
}
