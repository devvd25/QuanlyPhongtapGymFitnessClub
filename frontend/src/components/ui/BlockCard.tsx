import { type HTMLAttributes, type ReactNode } from 'react';

interface BlockCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  accent?: 'none' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger';
}

const ACCENT_CLASSES: Record<NonNullable<BlockCardProps['accent']>, string> = {
  none: '',
  primary: 'border-t-2 border-t-[var(--color-primary)]',
  secondary: 'border-t-2 border-t-[var(--color-secondary)]',
  success: 'border-t-2 border-t-[var(--color-success)]',
  warning: 'border-t-2 border-t-[var(--color-warning)]',
  danger: 'border-t-2 border-t-[var(--color-danger)]',
};

export function BlockCard({
  children,
  accent = 'none',
  className = '',
  ...rest
}: BlockCardProps) {
  return (
    <div
      className={`rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 transition-colors duration-150 ${ACCENT_CLASSES[accent]} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
