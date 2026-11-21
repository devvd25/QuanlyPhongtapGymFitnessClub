import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Download, Eye, Pencil, Plus, Printer, Receipt, Search, Trash2 } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { invoicesApi } from '../api/invoicesApi';
import { staffsApi } from '../api/staffsApi';
import { usersApi } from '../api/usersApi';
import { productsApi } from '../api/productsApi';
import { ApiError } from '../api/http';
import {
  INVOICE_STATUSES,
  PAYMENT_METHODS,
  type InvoiceResponseDto,
} from '../types/invoice';
import { exportToCsv, formatCurrencyVnd, formatDateTime } from '../utils/format';
import { AppShell } from '../components/layout/AppShell';
import { BlockCard } from '../components/ui/BlockCard';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { FormField, inputBaseClass } from '../components/ui/FormField';
import { EmptyState, ErrorBanner, SkeletonBlock } from '../components/ui/Feedback';
import { useToast } from '../components/ui/ToastProvider';

export function InvoicesPage() {
  const { t, lang } = useLanguage();
  const { isAdmin } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [detailInvoice, setDetailInvoice] = useState<InvoiceResponseDto | null>(null);
  const [editing, setEditing] = useState<InvoiceResponseDto | null>(null);
  const [deleting, setDeleting] = useState<InvoiceResponseDto | null>(null);
  const [posOpen, setPosOpen] = useState(false);

  const invoicesQuery = useQuery({
    queryKey: ['invoices', { search, status }],
    queryFn: () =>
      invoicesApi.getAll({
        search: search.trim() || undefined,
        status: status || undefined,
      }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => invoicesApi.delete(id),
    onSuccess: () => {
      showToast('success', t.common.deletedSuccess);
      setDeleting(null);
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (err) => {
      const msg = err instanceof ApiError ? err.message : t.common.networkError;
      showToast('error', msg, err instanceof ApiError ? err.traceId : undefined);
    },
  });

  const invoices = invoicesQuery.data ?? [];

  const handleExportCsv = () => {
    exportToCsv(
      `invoices-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        t.invoices.invoiceCode,
        t.invoices.memberCustomer,
        t.invoices.staffCashier,
        t.invoices.paymentMethod,
        t.invoices.totalAmount,
        t.common.status,
        t.files.uploadedAt,
      ],
      invoices.map((inv) => [
        inv.invoiceCode,
        inv.userFullName ?? t.invoices.walkInCustomer,
        inv.staffFullName,
        inv.paymentMethod,
        inv.totalAmount,
        inv.status,
        inv.createdAt,
      ])
    );
  };

  return (
    <AppShell
      title={t.invoices.title}
      subtitle={t.invoices.subtitle}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            icon={<Download className="h-4 w-4" />}
            disabled={invoices.length === 0}
            onClick={handleExportCsv}
          >
            {t.common.exportCsv}
          </Button>
          <Button icon={<Plus className="h-4 w-4" />} onClick={() => setPosOpen(true)}>
            {t.invoices.newInvoicePos}
          </Button>
        </div>
      }
    >
      <BlockCard>
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <label htmlFor="inv-search" className="sr-only">
              {t.common.search}
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              id="inv-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.invoices.searchPlaceholder}
              className={`${inputBaseClass} pl-9`}
            />
          </div>
          <div className="md:col-span-4">
            <label htmlFor="inv-status" className="sr-only">
              {t.invoices.statusFilter}
            </label>
            <select
              id="inv-status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className={inputBaseClass}
            >
              <option value="">{t.invoices.allStatuses}</option>
              {INVOICE_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {t.enums.invoiceStatus[st]}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <Button
              variant="outline"
              className="w-full"
              onClick={() => {
                setSearch('');
                setStatus('');
              }}
            >
              {t.common.reset}
            </Button>
          </div>
        </div>
      </BlockCard>

      {invoicesQuery.error ? (
        <ErrorBanner error={invoicesQuery.error} onRetry={() => invoicesQuery.refetch()} />
      ) : null}

      {invoicesQuery.isLoading ? (
        <SkeletonBlock className="h-48" />
      ) : invoices.length === 0 ? (
        <EmptyState icon={<Receipt className="h-6 w-6" />} />
      ) : (
        <BlockCard>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-xs uppercase text-[var(--text-muted)]">
                  <th className="py-3 pr-3">{t.invoices.invoiceCode}</th>
                  <th className="py-3 pr-3">{t.invoices.memberCustomer}</th>
                  <th className="py-3 pr-3">{t.invoices.staffCashier}</th>
                  <th className="py-3 pr-3">{t.invoices.paymentMethod}</th>
                  <th className="py-3 pr-3">{t.invoices.totalAmount}</th>
                  <th className="py-3 pr-3">{t.common.status}</th>
                  <th className="py-3 pr-3">{t.files.uploadedAt}</th>
                  <th className="py-3 text-right">{t.common.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-[var(--bg-card-elevated)]/60">
                    <td className="py-3 pr-3 font-semibold text-white tabular-nums">
                      {inv.invoiceCode}
                    </td>
                    <td className="py-3 pr-3 text-[var(--text-secondary)]">
                      {inv.userFullName ?? t.invoices.walkInCustomer}
                    </td>
                    <td className="py-3 pr-3 text-[var(--text-muted)]">{inv.staffFullName}</td>
                    <td className="py-3 pr-3">
                      <Badge tone="secondary">
                        {t.enums.paymentMethod[
                          inv.paymentMethod as keyof typeof t.enums.paymentMethod
                        ] ?? inv.paymentMethod}
                      </Badge>
                    </td>
                    <td className="py-3 pr-3 font-bold tabular-nums text-[var(--color-primary)]">
                      {formatCurrencyVnd(inv.totalAmount, lang)}
                    </td>
                    <td className="py-3 pr-3">
                      <Badge
                        tone={
                          inv.status === 'Paid'
                            ? 'success'
                            : inv.status === 'Pending'
                            ? 'warning'
                            : 'danger'
                        }
                      >
                        {t.enums.invoiceStatus[
                          inv.status as keyof typeof t.enums.invoiceStatus
                        ] ?? inv.status}
                      </Badge>
                    </td>
                    <td className="py-3 pr-3 text-xs tabular-nums text-[var(--text-muted)]">
                      {formatDateTime(inv.createdAt, lang)}
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setDetailInvoice(inv)}
                          aria-label={`${t.invoices.detailTitle} ${inv.invoiceCode}`}
                          className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--color-primary)] hover:text-white"
                        >
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditing(inv)}
                          aria-label={`${t.common.edit} ${inv.invoiceCode}`}
                          className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--color-secondary)] hover:text-white"
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={!isAdmin}
                          title={!isAdmin ? t.auth.adminRequiredNotice : t.common.delete}
                          onClick={() => setDeleting(inv)}
                          aria-label={`${t.common.delete} ${inv.invoiceCode}`}
                          className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-red-300 hover:border-red-500 hover:bg-red-950/50 disabled:opacity-40"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </BlockCard>
      )}

      {/* Detail Modal */}
      <Modal
        open={Boolean(detailInvoice)}
        onClose={() => setDetailInvoice(null)}
        title={`${t.invoices.detailTitle} — ${detailInvoice?.invoiceCode ?? ''}`}
      >
        {detailInvoice ? (
          <div className="space-y-4">
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-[var(--text-muted)]">{t.invoices.memberCustomer}</dt>
                <dd className="font-semibold text-white">
                  {detailInvoice.userFullName ?? t.invoices.walkInCustomer}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--text-muted)]">{t.invoices.staffCashier}</dt>
                <dd className="font-semibold text-white">{detailInvoice.staffFullName}</dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--text-muted)]">{t.invoices.paymentMethod}</dt>
                <dd className="text-white">{detailInvoice.paymentMethod}</dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--text-muted)]">{t.common.status}</dt>
                <dd className="text-white">{detailInvoice.status}</dd>
              </div>
            </dl>
            {detailInvoice.notes ? (
              <p className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs text-[var(--text-secondary)]">
                {detailInvoice.notes}
              </p>
            ) : null}

            <div className="overflow-x-auto rounded-lg border border-[var(--border-subtle)]">
              <table className="w-full text-left text-sm">
                <thead className="bg-[var(--bg-surface)] text-xs uppercase text-[var(--text-muted)]">
                  <tr>
                    <th className="px-3 py-2">{t.invoices.product}</th>
                    <th className="px-3 py-2">{t.invoices.quantity}</th>
                    <th className="px-3 py-2">{t.invoices.unitPrice}</th>
                    <th className="px-3 py-2 text-right">{t.invoices.subTotal}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {detailInvoice.items.map((item) => (
                    <tr key={item.id}>
                      <td className="px-3 py-2 font-medium text-white">{item.productName}</td>
                      <td className="px-3 py-2 tabular-nums">{item.quantity}</td>
                      <td className="px-3 py-2 tabular-nums">{formatCurrencyVnd(item.unitPrice, lang)}</td>
                      <td className="px-3 py-2 text-right font-semibold tabular-nums text-white">
                        {formatCurrencyVnd(item.subTotal, lang)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <Button
                variant="outline"
                size="sm"
                icon={<Printer className="h-4 w-4" />}
                onClick={() => window.print()}
              >
                {t.common.print}
              </Button>
              <div className="text-lg font-bold text-[var(--color-primary)] tabular-nums">
                {t.invoices.totalAmount}: {formatCurrencyVnd(detailInvoice.totalAmount, lang)}
              </div>
            </div>
          </div>
        ) : null}
      </Modal>

      {posOpen ? (
        <PosInvoiceModal
          onClose={() => setPosOpen(false)}
          onCreated={() => {
            setPosOpen(false);
            queryClient.invalidateQueries({ queryKey: ['invoices'] });
            queryClient.invalidateQueries({ queryKey: ['products'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard'] });
          }}
        />
      ) : null}

      {editing ? (
        <UpdateInvoiceModal
          invoice={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            queryClient.invalidateQueries({ queryKey: ['invoices'] });
            queryClient.invalidateQueries({ queryKey: ['products'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard'] });
          }}
        />
      ) : null}

      <Modal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title={t.common.confirmDelete}
        maxWidthClass="max-w-md"
      >
        {deleting ? (
          <div className="space-y-5">
            <p className="text-sm text-[var(--text-secondary)]">
              {t.invoices.deleteConfirm.replace('{name}', deleting.invoiceCode)}
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setDeleting(null)}>
                {t.common.cancel}
              </Button>
              <Button
                variant="danger"
                loading={deleteMutation.isPending}
                onClick={() => deleteMutation.mutate(deleting.id)}
              >
                {t.common.delete}
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </AppShell>
  );
}

function PosInvoiceModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const { t, lang } = useLanguage();
  const { showToast } = useToast();

  const staffsQuery = useQuery({ queryKey: ['staffs', {}], queryFn: () => staffsApi.getAll() });
  const usersQuery = useQuery({
    queryKey: ['users', { pageNumber: 1, pageSize: 50 }],
    queryFn: () => usersApi.getAll({ pageNumber: 1, pageSize: 50 }),
  });
  const productsQuery = useQuery({
    queryKey: ['products', { inStockOnly: true }],
    queryFn: () => productsApi.getAll({ inStock: true }),
  });

  const [staffId, setStaffId] = useState<string>('');
  const [userId, setUserId] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<string>('Cash');
  const [notes, setNotes] = useState<string>('');
  const [rows, setRows] = useState<Array<{ productId: number; quantity: number }>>([
    { productId: 0, quantity: 1 },
  ]);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const staffs = staffsQuery.data ?? [];
  const members = usersQuery.data?.items ?? [];
  const products = productsQuery.data ?? [];
  const productMap = new Map(products.map((p) => [p.id, p]));

  const grandTotal = rows.reduce((sum, r) => {
    const p = productMap.get(r.productId);
    return p ? sum + p.price * r.quantity : sum;
  }, 0);

  const mutation = useMutation({
    mutationFn: () =>
      invoicesApi.create({
        staffId: Number(staffId),
        userId: userId ? Number(userId) : null,
        paymentMethod,
        notes: notes.trim() || null,
        items: rows
          .filter((r) => r.productId > 0 && r.quantity > 0)
          .map((r) => ({ productId: r.productId, quantity: r.quantity })),
      }),
    onSuccess: () => {
      showToast('success', t.invoices.createInvoiceSuccess);
      onCreated();
    },
    onError: (err) => {
      setErrMsg(err instanceof ApiError ? err.message : t.common.networkError);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrMsg(null);
    if (!staffId) {
      setErrMsg(`${t.invoices.staffCashier}: ${t.validation.required}`);
      return;
    }
    const validRows = rows.filter((r) => r.productId > 0 && r.quantity >= 1);
    if (validRows.length === 0) {
      setErrMsg(t.validation.invoiceItemsMin);
      return;
    }
    for (const r of validRows) {
      const prod = productMap.get(r.productId);
      if (prod && r.quantity > prod.stockQuantity) {
        setErrMsg(`${prod.name}: ${t.invoices.stockAvailable} ${prod.stockQuantity}`);
        return;
      }
    }
    mutation.mutate();
  };

  return (
    <Modal open onClose={onClose} title={t.invoices.newInvoicePos} maxWidthClass="max-w-3xl">
      <form onSubmit={handleSubmit} className="space-y-4">
        {errMsg ? (
          <div role="alert" className="rounded-lg border border-red-500/50 bg-red-950/40 p-3 text-sm text-red-200">
            {errMsg}
          </div>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="pos-staff" label={t.invoices.staffCashier} required>
            <select
              id="pos-staff"
              value={staffId}
              onChange={(e) => setStaffId(e.target.value)}
              className={inputBaseClass}
            >
              <option value="">-- {t.invoices.staffCashier} --</option>
              {staffs.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.fullName} (#{s.counterNumber})
                </option>
              ))}
            </select>
          </FormField>

          <FormField id="pos-member" label={t.invoices.memberCustomer}>
            <select
              id="pos-member"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              className={inputBaseClass}
            >
              <option value="">{t.invoices.walkInCustomer}</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  #{m.id} · {m.fullName} (@{m.username})
                </option>
              ))}
            </select>
          </FormField>

          <FormField id="pos-payment" label={t.invoices.paymentMethod}>
            <select
              id="pos-payment"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className={inputBaseClass}
            >
              {PAYMENT_METHODS.map((pm) => (
                <option key={pm} value={pm}>
                  {t.enums.paymentMethod[pm]}
                </option>
              ))}
            </select>
          </FormField>

          <FormField id="pos-notes" label={t.invoices.notes}>
            <input
              id="pos-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className={inputBaseClass}
            />
          </FormField>
        </div>

        <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold uppercase text-white">
              {t.invoices.itemsTitle}
            </h3>
            <Button
              variant="outline"
              size="sm"
              icon={<Plus className="h-4 w-4" />}
              onClick={() => setRows((prev) => [...prev, { productId: 0, quantity: 1 }])}
            >
              {t.invoices.addItemRow}
            </Button>
          </div>

          <div className="space-y-2.5">
            {rows.map((row, idx) => {
              const selectedProd = productMap.get(row.productId);
              const sub = selectedProd ? selectedProd.price * row.quantity : 0;
              return (
                <div key={idx} className="grid items-center gap-2 sm:grid-cols-12">
                  <div className="sm:col-span-6">
                    <select
                      aria-label={`${t.invoices.product} ${idx + 1}`}
                      value={row.productId}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setRows((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, productId: val } : item))
                        );
                      }}
                      className={inputBaseClass}
                    >
                      <option value={0}>-- {t.invoices.product} --</option>
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} — {formatCurrencyVnd(p.price, lang)} ({t.invoices.stockAvailable}:{' '}
                          {p.stockQuantity})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <input
                      type="number"
                      min={1}
                      max={selectedProd?.stockQuantity || 10000}
                      aria-label={`${t.invoices.quantity} ${idx + 1}`}
                      value={row.quantity}
                      onChange={(e) => {
                        const qty = Math.max(1, Number(e.target.value));
                        setRows((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, quantity: qty } : item))
                        );
                      }}
                      className={inputBaseClass}
                    />
                  </div>
                  <div className="text-right text-sm font-bold tabular-nums text-[var(--color-primary)] sm:col-span-3">
                    {formatCurrencyVnd(sub, lang)}
                  </div>
                  <div className="text-right sm:col-span-1">
                    {rows.length > 1 ? (
                      <button
                        type="button"
                        onClick={() => setRows((prev) => prev.filter((_, i) => i !== idx))}
                        aria-label={t.invoices.removeItem}
                        className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-red-300 hover:border-red-500"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-4">
          <div className="font-display text-2xl font-bold uppercase text-white">
            {t.invoices.totalAmount}:{' '}
            <span className="tabular-nums text-[var(--color-primary)]">
              {formatCurrencyVnd(grandTotal, lang)}
            </span>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose}>
              {t.common.cancel}
            </Button>
            <Button type="submit" loading={mutation.isPending}>
              {t.common.create}
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}

function UpdateInvoiceModal({
  invoice,
  onClose,
  onSaved,
}: {
  invoice: InvoiceResponseDto;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [status, setStatus] = useState(invoice.status);
  const [paymentMethod, setPaymentMethod] = useState(invoice.paymentMethod);
  const [notes, setNotes] = useState(invoice.notes ?? '');

  const mutation = useMutation({
    mutationFn: () =>
      invoicesApi.update(invoice.id, {
        status,
        paymentMethod,
        notes,
      }),
    onSuccess: () => {
      showToast('success', t.invoices.updateInvoiceSuccess);
      onSaved();
    },
    onError: (err) => {
      showToast(
        'error',
        err instanceof ApiError ? err.message : t.common.networkError,
        err instanceof ApiError ? err.traceId : undefined
      );
    },
  });

  return (
    <Modal
      open
      onClose={onClose}
      title={`${t.invoices.changeStatus} — ${invoice.invoiceCode}`}
      maxWidthClass="max-w-md"
    >
      <div className="space-y-4">
        <FormField id="inv-edit-status" label={t.common.status}>
          <select
            id="inv-edit-status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className={inputBaseClass}
          >
            {INVOICE_STATUSES.map((st) => (
              <option key={st} value={st}>
                {t.enums.invoiceStatus[st]}
              </option>
            ))}
          </select>
        </FormField>

        <FormField id="inv-edit-pay" label={t.invoices.paymentMethod}>
          <select
            id="inv-edit-pay"
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
            className={inputBaseClass}
          >
            {PAYMENT_METHODS.map((pm) => (
              <option key={pm} value={pm}>
                {t.enums.paymentMethod[pm]}
              </option>
            ))}
          </select>
        </FormField>

        <FormField id="inv-edit-notes" label={t.invoices.notes}>
          <textarea
            id="inv-edit-notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className={inputBaseClass}
          />
        </FormField>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose}>
            {t.common.cancel}
          </Button>
          <Button loading={mutation.isPending} onClick={() => mutation.mutate()}>
            {t.common.save}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
