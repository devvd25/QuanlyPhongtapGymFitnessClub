import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Download, Eye, Pencil, Plus, Printer, QrCode, Receipt, Search, Tag, Trash2 } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { invoicesApi } from '../api/invoicesApi';
import { staffsApi } from '../api/staffsApi';
import { usersApi } from '../api/usersApi';
import { productsApi } from '../api/productsApi';
import { packagesApi } from '../api/packagesApi';
import { paymentsApi, promoCodesApi } from '../api/startupApi';
import { ApiError } from '../api/http';
import {
  INVOICE_STATUSES,
  PAYMENT_METHODS,
  type InvoiceResponseDto,
} from '../types/invoice';
import type { VietQrResponse } from '../types/startup';
import { exportToCsv, formatCurrencyVnd, formatDateTime, formatPackageOptionLabel } from '../utils/format';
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
  const [vietQr, setVietQr] = useState<VietQrResponse | null>(null);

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
      queryClient.invalidateQueries({ queryKey: ['promos'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (err) => {
      const msg = err instanceof ApiError ? err.message : t.common.networkError;
      showToast('error', msg, err instanceof ApiError ? err.traceId : undefined);
    },
  });

  const openVietQr = async (invoiceId: number) => {
    try {
      const qr = await paymentsApi.getVietQr(invoiceId);
      setVietQr(qr);
    } catch (err) {
      showToast('error', err instanceof ApiError ? err.message : t.common.networkError);
    }
  };

  const confirmWebhookMutation = useMutation({
    mutationFn: (qr: VietQrResponse) =>
      paymentsApi.triggerWebhook({ invoiceCode: qr.invoiceCode, paidAmount: qr.amount }),
    onSuccess: (res) => {
      showToast('success', res.message);
      setVietQr(null);
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
    },
    onError: (err) => showToast('error', err instanceof ApiError ? err.message : t.common.networkError),
  });

  const invoices = invoicesQuery.data ?? [];

  const handleExportCsv = () => {
    exportToCsv(
      `invoices-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        t.invoices.invoiceCode,
        t.invoices.typeCol,
        t.invoices.memberCustomer,
        t.invoices.staffCashier,
        t.invoices.paymentMethod,
        t.invoices.discountCol,
        t.invoices.totalAmount,
        t.common.status,
        t.files.uploadedAt,
      ],
      invoices.map((inv) => [
        inv.invoiceCode,
        inv.invoiceType ?? 'ProductSale',
        inv.userFullName ?? t.invoices.walkInCustomer,
        inv.staffFullName,
        inv.paymentMethod,
        inv.discountAmount ?? 0,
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
                  <th className="whitespace-nowrap py-3 pr-3">{t.invoices.invoiceCode}</th>
                  <th className="whitespace-nowrap py-3 pr-3">{t.invoices.memberCustomer}</th>
                  <th className="whitespace-nowrap py-3 pr-3">{t.invoices.staffCashier}</th>
                  <th className="whitespace-nowrap py-3 pr-3">{t.invoices.paymentMethod}</th>
                  <th className="whitespace-nowrap py-3 pr-3">{t.invoices.totalAmount}</th>
                  <th className="whitespace-nowrap py-3 pr-3">{t.common.status}</th>
                  <th className="whitespace-nowrap py-3 pr-3">{t.files.uploadedAt}</th>
                  <th className="whitespace-nowrap py-3 text-right">{t.common.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-[var(--bg-card-elevated)]/60">
                    <td className="whitespace-nowrap py-3 pr-3">
                      <p className="font-semibold text-white tabular-nums">{inv.invoiceCode}</p>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        {inv.invoiceType || 'ProductSale'}
                        {inv.promoCode ? ` · ${inv.promoCode}` : ''}
                      </p>
                    </td>
                    <td className="whitespace-nowrap py-3 pr-3 text-[var(--text-secondary)]">
                      {inv.userFullName ?? t.invoices.walkInCustomer}
                    </td>
                    <td className="whitespace-nowrap py-3 pr-3 text-[var(--text-muted)]">
                      {inv.staffFullName}
                    </td>
                    <td className="whitespace-nowrap py-3 pr-3">
                      <Badge tone="secondary">
                        {t.enums.paymentMethod[
                          inv.paymentMethod as keyof typeof t.enums.paymentMethod
                        ] ?? inv.paymentMethod}
                      </Badge>
                    </td>
                    <td className="whitespace-nowrap py-3 pr-3 font-bold tabular-nums text-[var(--color-primary)]">
                      {formatCurrencyVnd(inv.totalAmount, lang)}
                    </td>
                    <td className="whitespace-nowrap py-3 pr-3">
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
                    <td className="whitespace-nowrap py-3 pr-3 text-xs tabular-nums text-[var(--text-muted)]">
                      {formatDateTime(inv.createdAt, lang)}
                    </td>
                    <td className="whitespace-nowrap py-3 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openVietQr(inv.id)}
                          title="VietQR"
                          aria-label={`VietQR ${inv.invoiceCode}`}
                          className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--color-primary)] hover:border-[var(--color-primary)]"
                        >
                          <QrCode className="h-4 w-4" aria-hidden="true" />
                        </button>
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

      {/* Detail / Print Receipt Modal */}
      <Modal
        open={Boolean(detailInvoice)}
        onClose={() => setDetailInvoice(null)}
        title={`${t.invoices.detailTitle} — ${detailInvoice?.invoiceCode ?? ''}`}
      >
        {detailInvoice ? (
          <div className="print-receipt-area space-y-4">
            {/* Print-only receipt header */}
            <div className="print-only-header hidden border-b border-zinc-300 pb-3 text-center">
              <p className="text-xl font-bold uppercase tracking-wider">{t.common.appName}</p>
              <p className="text-xs">{t.invoices.printBrandHeader}</p>
              <p className="mt-1 font-mono text-sm font-bold">{detailInvoice.invoiceCode}</p>
              <p className="text-xs">{formatDateTime(detailInvoice.createdAt, lang)}</p>
            </div>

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
                <dd className="text-white">
                  {t.enums.paymentMethod[
                    detailInvoice.paymentMethod as keyof typeof t.enums.paymentMethod
                  ] ?? detailInvoice.paymentMethod}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--text-muted)]">{t.common.status}</dt>
                <dd className="text-white">
                  {t.enums.invoiceStatus[
                    detailInvoice.status as keyof typeof t.enums.invoiceStatus
                  ] ?? detailInvoice.status}
                </dd>
              </div>
            </dl>
            {detailInvoice.membershipPackageName ? (
              <div className="rounded-lg border border-[var(--color-primary)]/40 bg-orange-950/20 p-3 text-sm text-white">
                {t.invoices.packagePrefix}: <strong>{detailInvoice.membershipPackageName}</strong>
              </div>
            ) : null}
            {detailInvoice.notes ? (
              <p className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs text-[var(--text-secondary)]">
                {detailInvoice.notes}
              </p>
            ) : null}

            {detailInvoice.items.length > 0 ? (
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
                        <td className="px-3 py-2 tabular-nums">
                          {formatCurrencyVnd(item.unitPrice, lang)}
                        </td>
                        <td className="px-3 py-2 text-right font-semibold tabular-nums text-white">
                          {formatCurrencyVnd(item.subTotal, lang)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}

            <div className="space-y-1 text-right text-sm">
              {detailInvoice.discountAmount && detailInvoice.discountAmount > 0 ? (
                <p className="text-emerald-400">
                  {t.invoices.discountLine.replace('{code}', detailInvoice.promoCode ?? '')}: -
                  {formatCurrencyVnd(detailInvoice.discountAmount, lang)}
                </p>
              ) : null}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="no-print flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    icon={<Printer className="h-4 w-4" />}
                    onClick={() => window.print()}
                  >
                    {t.common.print}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    icon={<QrCode className="h-4 w-4" />}
                    onClick={() => openVietQr(detailInvoice.id)}
                  >
                    VietQR
                  </Button>
                </div>
                <div className="text-lg font-bold tabular-nums text-[var(--color-primary)]">
                  {t.invoices.totalAmount}: {formatCurrencyVnd(detailInvoice.totalAmount, lang)}
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </Modal>

      {/* VietQR Modal */}
      <Modal
        open={Boolean(vietQr)}
        onClose={() => setVietQr(null)}
        title={`${t.invoices.vietQrTitle} — ${vietQr?.invoiceCode ?? ''}`}
        maxWidthClass="max-w-md"
      >
        {vietQr ? (
          <div className="space-y-4 text-center">
            <img
              src={vietQr.qrImageUrl}
              alt="VietQR"
              className="mx-auto max-h-72 rounded-xl border border-[var(--border-subtle)] bg-white p-2"
            />
            <div className="space-y-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-left text-xs">
              <p>
                {t.invoices.bankLabel}: <strong className="text-white">{vietQr.bankId}</strong>
              </p>
              <p>
                {t.invoices.accountNoLabel}: <strong className="text-white">{vietQr.accountNo}</strong>
              </p>
              <p>
                {t.invoices.accountNameLabel}:{' '}
                <strong className="text-white">{vietQr.accountName}</strong>
              </p>
              <p>
                {t.invoices.amountLabel}:{' '}
                <strong className="text-[var(--color-primary)]">
                  {formatCurrencyVnd(vietQr.amount, lang)}
                </strong>
              </p>
              <p>
                {t.invoices.transferContentLabel}:{' '}
                <strong className="text-white">{vietQr.transferContent}</strong>
              </p>
            </div>
            {vietQr.status !== 'Paid' ? (
              <Button
                className="w-full"
                loading={confirmWebhookMutation.isPending}
                onClick={() => confirmWebhookMutation.mutate(vietQr)}
              >
                {t.invoices.confirmWebhookDemo}
              </Button>
            ) : (
              <Badge tone="success">{t.invoices.alreadyPaidBadge}</Badge>
            )}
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
            queryClient.invalidateQueries({ queryKey: ['promos'] });
            queryClient.invalidateQueries({ queryKey: ['analytics'] });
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
            queryClient.invalidateQueries({ queryKey: ['promos'] });
            queryClient.invalidateQueries({ queryKey: ['analytics'] });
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
  const packagesQuery = useQuery({
    queryKey: ['packages', { activeOnly: true }],
    queryFn: () => packagesApi.getAll(true),
  });

  const [staffId, setStaffId] = useState<string>('');
  const [userId, setUserId] = useState<string>('');
  const [packageId, setPackageId] = useState<string>('');
  const [promoCode, setPromoCode] = useState<string>('');
  const [promoDiscount, setPromoDiscount] = useState<number>(0);
  const [promoMsg, setPromoMsg] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<string>('Cash');
  const [notes, setNotes] = useState<string>('');
  const [rows, setRows] = useState<Array<{ productId: number; quantity: number }>>([
    { productId: 0, quantity: 1 },
  ]);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const staffs = staffsQuery.data ?? [];
  const members = usersQuery.data?.items ?? [];
  const products = productsQuery.data ?? [];
  const packages = packagesQuery.data ?? [];
  const productMap = new Map(products.map((p) => [p.id, p]));
  const selectedPkg = packages.find((p) => String(p.id) === packageId);

  const subTotal =
    (selectedPkg?.price ?? 0) +
    rows.reduce((sum, r) => {
      const p = productMap.get(r.productId);
      return p ? sum + p.price * r.quantity : sum;
    }, 0);

  const grandTotal = Math.max(0, subTotal - promoDiscount);

  const resetPromoPreview = () => {
    setPromoDiscount(0);
    setPromoMsg(null);
  };

  const handleValidatePromo = async () => {
    if (!promoCode.trim()) return;
    setPromoMsg(null);
    try {
      const res = await promoCodesApi.validate(promoCode.trim(), subTotal);
      setPromoDiscount(res.discountAmount);
      setPromoMsg(res.message);
    } catch (err) {
      setPromoDiscount(0);
      setPromoMsg(err instanceof ApiError ? err.message : t.invoices.invalidPromo);
    }
  };

  const mutation = useMutation({
    mutationFn: () =>
      invoicesApi.create({
        invoiceType: packageId ? 'Renewal' : 'ProductSale',
        staffId: staffId ? Number(staffId) : null,
        userId: userId ? Number(userId) : null,
        membershipPackageId: packageId ? Number(packageId) : null,
        promoCode: promoCode.trim() || null,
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
    const validRows = rows.filter((r) => r.productId > 0 && r.quantity >= 1);
    if (validRows.length === 0 && !packageId) {
      setErrMsg(t.invoices.atLeastOneItemOrPkg);
      return;
    }

    // Aggregate quantities per productId so duplicate lines cannot bypass stock validation
    const qtyByProduct = new Map<number, number>();
    for (const r of validRows) {
      qtyByProduct.set(r.productId, (qtyByProduct.get(r.productId) ?? 0) + r.quantity);
    }
    for (const [prodId, totalQty] of qtyByProduct.entries()) {
      const prod = productMap.get(prodId);
      if (prod && totalQty > prod.stockQuantity) {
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
          <div
            role="alert"
            className="rounded-lg border border-red-500/50 bg-red-950/40 p-3 text-sm text-red-200"
          >
            {errMsg}
          </div>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="pos-staff" label={t.invoices.staffCashier}>
            <select
              id="pos-staff"
              value={staffId}
              onChange={(e) => setStaffId(e.target.value)}
              className={inputBaseClass}
            >
              <option value="">{t.invoices.selfServiceCashier}</option>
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

          <FormField id="pos-pkg" label={t.invoices.optionalPackageLabel}>
            <select
              id="pos-pkg"
              value={packageId}
              onChange={(e) => {
                setPackageId(e.target.value);
                resetPromoPreview();
              }}
              className={inputBaseClass}
            >
              <option value="">{t.invoices.noPackageOption}</option>
              {packages.map((p) => (
                <option key={p.id} value={p.id}>
                  {formatPackageOptionLabel(p, lang)}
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
        </div>

        {/* Voucher Promo Code */}
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
          <div className="flex flex-wrap items-end gap-2">
            <div className="min-w-[200px] flex-1">
              <FormField id="pos-promo" label={t.invoices.promoLabel}>
                <input
                  id="pos-promo"
                  value={promoCode}
                  onChange={(e) => {
                    setPromoCode(e.target.value.toUpperCase());
                    resetPromoPreview();
                  }}
                  placeholder="WELCOME10"
                  className={inputBaseClass}
                />
              </FormField>
            </div>
            <Button
              type="button"
              variant="outline"
              icon={<Tag className="h-4 w-4" />}
              onClick={handleValidatePromo}
            >
              {t.invoices.applyPromo}
            </Button>
          </div>
          {promoMsg ? (
            <p
              className={`mt-2 text-xs font-semibold ${
                promoDiscount > 0 ? 'text-emerald-400' : 'text-amber-300'
              }`}
            >
              {promoMsg}
            </p>
          ) : null}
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
              onClick={() => {
                setRows((prev) => [...prev, { productId: 0, quantity: 1 }]);
                resetPromoPreview();
              }}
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
                        resetPromoPreview();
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
                        resetPromoPreview();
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
                        onClick={() => {
                          setRows((prev) => prev.filter((_, i) => i !== idx));
                          resetPromoPreview();
                        }}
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

        <FormField id="pos-notes" label={t.invoices.notes}>
          <input
            id="pos-notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className={inputBaseClass}
          />
        </FormField>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-4">
          <div>
            {promoDiscount > 0 ? (
              <p className="text-xs font-semibold text-emerald-400">
                {t.invoices.subtotalShort}: {formatCurrencyVnd(subTotal, lang)} ·{' '}
                {t.invoices.discountShort}: -{formatCurrencyVnd(promoDiscount, lang)}
              </p>
            ) : null}
            <div className="font-display text-2xl font-bold uppercase text-white">
              {t.invoices.totalAmount}:{' '}
              <span className="tabular-nums text-[var(--color-primary)]">
                {formatCurrencyVnd(grandTotal, lang)}
              </span>
            </div>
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
