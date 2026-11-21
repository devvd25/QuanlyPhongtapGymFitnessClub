import { Languages } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

export function LanguageToggle() {
  const { lang, setLang, t } = useLanguage();

  return (
    <div
      role="group"
      aria-label={t.nav.switchLang}
      className="inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-input)] p-1"
    >
      <Languages className="ml-1.5 mr-1 h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
      <button
        type="button"
        onClick={() => setLang('vi')}
        aria-pressed={lang === 'vi'}
        className={`min-h-[34px] rounded-md px-2.5 text-xs font-bold transition-colors ${
          lang === 'vi'
            ? 'bg-[var(--color-primary)] text-[var(--color-on-primary)]'
            : 'text-[var(--text-muted)] hover:text-white'
        }`}
      >
        VI
      </button>
      <button
        type="button"
        onClick={() => setLang('en')}
        aria-pressed={lang === 'en'}
        className={`min-h-[34px] rounded-md px-2.5 text-xs font-bold transition-colors ${
          lang === 'en'
            ? 'bg-[var(--color-primary)] text-[var(--color-on-primary)]'
            : 'text-[var(--text-muted)] hover:text-white'
        }`}
      >
        EN
      </button>
    </div>
  );
}
