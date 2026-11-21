import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useLanguage } from '../../i18n/LanguageContext';
import type { InvoiceResponseDto } from '../../types/invoice';
import type { Product } from '../../types/product';
import type { TrainerResponseDto } from '../../types/trainer';
import { formatCurrencyVnd } from '../../utils/format';
import { BlockCard } from '../ui/BlockCard';
import { EmptyState } from '../ui/Feedback';

const PAYMENT_COLORS: Record<string, string> = {
  Cash: '#22C55E',
  Card: '#F97316',
  Transfer: '#0EA5E9',
};

const CATEGORY_COLORS = ['#F97316', '#0EA5E9', '#22C55E', '#A855F7'];

export function RevenueChart({ invoices }: { invoices: InvoiceResponseDto[] }) {
  const { t, lang } = useLanguage();

  const grouped = new Map<string, { method: string; label: string; amount: number; count: number }>();
  for (const inv of invoices) {
    if (inv.status !== 'Paid') continue;
    const method = inv.paymentMethod || 'Cash';
    const label =
      t.enums.paymentMethod[method as keyof typeof t.enums.paymentMethod] ?? method;
    const prev = grouped.get(method) ?? { method, label, amount: 0, count: 0 };
    prev.amount += inv.totalAmount;
    prev.count += 1;
    grouped.set(method, prev);
  }
  const data = Array.from(grouped.values());

  return (
    <BlockCard accent="primary" className="flex flex-col gap-4">
      <h2 className="font-display text-xl font-bold uppercase text-white">
        {t.dashboard.revenueChartTitle}
      </h2>
      {data.length === 0 ? (
        <EmptyState message={t.dashboard.emptyRevenue} />
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="#242733" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" stroke="#A1A1AA" fontSize={12} tickLine={false} />
              <YAxis
                stroke="#A1A1AA"
                fontSize={12}
                tickLine={false}
                tickFormatter={(v) => `${Math.round(Number(v) / 1000)}k`}
              />
              <Tooltip
                cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                contentStyle={{
                  backgroundColor: '#0B0C10',
                  borderColor: '#353A4D',
                  borderRadius: '0.5rem',
                  color: '#F8FAFC',
                }}
                formatter={(val) => [formatCurrencyVnd(Number(val ?? 0), lang), t.invoices.totalAmount]}
              />
              <Bar dataKey="amount" radius={[6, 6, 0, 0]} maxBarSize={64}>
                {data.map((entry) => (
                  <Cell
                    key={entry.method}
                    fill={PAYMENT_COLORS[entry.method] ?? '#F97316'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </BlockCard>
  );
}

export function InventoryCategoryChart({ products }: { products: Product[] }) {
  const { t } = useLanguage();

  const grouped = new Map<string, { category: string; label: string; stock: number; skus: number }>();
  for (const prod of products) {
    const cat = prod.category || 'Other';
    const label = t.enums.category[cat as keyof typeof t.enums.category] ?? cat;
    const prev = grouped.get(cat) ?? { category: cat, label, stock: 0, skus: 0 };
    prev.stock += prod.stockQuantity;
    prev.skus += 1;
    grouped.set(cat, prev);
  }
  const data = Array.from(grouped.values());

  return (
    <BlockCard accent="secondary" className="flex flex-col gap-4">
      <h2 className="font-display text-xl font-bold uppercase text-white">
        {t.dashboard.inventoryChartTitle}
      </h2>
      {data.length === 0 ? (
        <EmptyState message={t.dashboard.emptyInventory} />
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="#242733" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" stroke="#A1A1AA" fontSize={12} tickLine={false} />
              <YAxis stroke="#A1A1AA" fontSize={12} tickLine={false} />
              <Tooltip
                cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                contentStyle={{
                  backgroundColor: '#0B0C10',
                  borderColor: '#353A4D',
                  borderRadius: '0.5rem',
                  color: '#F8FAFC',
                }}
              />
              <Bar dataKey="stock" radius={[6, 6, 0, 0]} maxBarSize={64}>
                {data.map((entry, idx) => (
                  <Cell key={entry.category} fill={CATEGORY_COLORS[idx % CATEGORY_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </BlockCard>
  );
}

export function TrainerCapacityBars({ trainers }: { trainers: TrainerResponseDto[] }) {
  const { t } = useLanguage();

  return (
    <BlockCard className="space-y-4">
      <h2 className="font-display text-xl font-bold uppercase text-white">
        {t.dashboard.trainerCapacityTitle}
      </h2>
      {trainers.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="space-y-3">
          {trainers.slice(0, 6).map((tr) => {
            const pct = tr.maxMembers > 0 ? Math.min(100, Math.round((tr.currentMembersCount / tr.maxMembers) * 100)) : 0;
            const barColor =
              pct >= 90
                ? 'bg-[var(--color-danger)]'
                : pct >= 60
                ? 'bg-[var(--color-primary)]'
                : 'bg-[var(--color-success)]';
            return (
              <div key={tr.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-white">
                    {tr.fullName}{' '}
                    <span className="text-xs text-[var(--text-muted)]">({tr.specialty})</span>
                  </span>
                  <span className="tabular-nums text-xs font-semibold text-[var(--text-secondary)]">
                    {tr.currentMembersCount}/{tr.maxMembers} ({pct}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-input)]">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </BlockCard>
  );
}
