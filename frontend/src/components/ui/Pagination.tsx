import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from './Button';

interface PaginationProps {
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasPrevious: boolean;
  hasNext: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
}

export function Pagination({
  pageNumber,
  pageSize,
  totalCount,
  totalPages,
  hasPrevious,
  hasNext,
  onPageChange,
  onPageSizeChange,
}: PaginationProps) {
  const { t } = useLanguage();
  const infoText = t.members.paginationInfo
    .replace('{page}', String(pageNumber))
    .replace('{totalPages}', String(Math.max(totalPages, 1)))
    .replace('{total}', String(totalCount));

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-4">
      <p className="text-sm text-[var(--text-muted)] tabular-nums">{infoText}</p>
      <div className="flex flex-wrap items-center gap-3">
        {onPageSizeChange ? (
          <label className="flex items-center gap-2 text-sm text-[var(--text-muted)]">
            <span>{t.members.pageSize}</span>
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="min-h-[44px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 text-sm text-white"
            >
              {[10, 20, 30, 50].map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
        ) : null}

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={!hasPrevious}
            onClick={() => onPageChange(pageNumber - 1)}
            icon={<ChevronLeft className="h-4 w-4" />}
          >
            {t.members.prevPage}
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={!hasNext}
            onClick={() => onPageChange(pageNumber + 1)}
          >
            {t.members.nextPage}
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  );
}
