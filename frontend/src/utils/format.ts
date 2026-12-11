import type { LanguageCode } from '../i18n/LanguageContext';
import type { MembershipPackageDto } from '../types/package';

export function formatCurrencyVnd(amount: number, lang: LanguageCode = 'vi'): string {
  const formatted = new Intl.NumberFormat(lang === 'en' ? 'en-US' : 'vi-VN', {
    maximumFractionDigits: 0,
  }).format(amount);
  return `${formatted} ₫`;
}

export function formatPackageOptionLabel(
  pkg: Pick<MembershipPackageDto, 'name' | 'price' | 'durationMonths' | 'includedPtSessions'> &
    Partial<MembershipPackageDto>,
  lang: LanguageCode = 'vi'
): string {
  const priceStr = formatCurrencyVnd(pkg.price, lang);
  const monthLabel =
    lang === 'en'
      ? `${pkg.durationMonths} ${pkg.durationMonths === 1 ? 'mo' : 'mos'}`
      : `${pkg.durationMonths} tháng`;
  const ptLabel = `${pkg.includedPtSessions} PT`;
  return `${pkg.name} — ${priceStr} / ${monthLabel} (${ptLabel})`;
}

export type BmiCategory = 'underweight' | 'normal' | 'overweight' | 'obese';

export function calculateBmi(
  heightCm?: number | null,
  weightKg?: number | null
): { bmi: number; category: BmiCategory } | null {
  if (!heightCm || !weightKg || heightCm <= 0 || weightKg <= 0) {
    return null;
  }
  const heightM = heightCm / 100;
  const raw = weightKg / (heightM * heightM);
  const bmi = Math.round(raw * 10) / 10;

  let category: BmiCategory = 'normal';
  if (bmi < 18.5) category = 'underweight';
  else if (bmi < 25) category = 'normal';
  else if (bmi < 30) category = 'overweight';
  else category = 'obese';

  return { bmi, category };
}

export function exportToCsv(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number | null | undefined>>
): void {
  const escapeCell = (val: string | number | null | undefined): string => {
    const str = val === null || val === undefined ? '' : String(val);
    return `"${str.replace(/"/g, '""')}"`;
  };

  const lines = [
    headers.map(escapeCell).join(','),
    ...rows.map((r) => r.map(escapeCell).join(',')),
  ];
  const csvContent = '\uFEFF' + lines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function parseApiDate(iso: string): Date {
  const trimmed = iso.trim();
  // SQL Server datetime2 serialized without timezone suffix represents UTC — append 'Z'
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(trimmed)) {
    return new Date(`${trimmed}Z`);
  }
  return new Date(trimmed);
}

export function formatDateTime(iso: string | null | undefined, lang: LanguageCode = 'vi'): string {
  if (!iso) return '—';
  const date = parseApiDate(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'vi-VN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(date);
}

export function formatDate(iso: string | null | undefined, lang: LanguageCode = 'vi'): string {
  if (!iso) return '—';
  const date = parseApiDate(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'vi-VN', {
    dateStyle: 'medium',
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(date);
}
