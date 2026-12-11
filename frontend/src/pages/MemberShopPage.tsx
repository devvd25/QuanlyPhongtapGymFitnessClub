import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Minus,
  Plus,
  QrCode,
  Receipt,
  Search,
  ShoppingBag,
  ShoppingCart,
  Tag,
  Trash2,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { productsApi } from '../api/productsApi';
import { invoicesApi } from '../api/invoicesApi';
import { paymentsApi, promoCodesApi } from '../api/startupApi';
import { ApiError } from '../api/http';
import { PRODUCT_CATEGORIES, type Product } from '../types/product';
import type { VietQrResponse } from '../types/startup';
import { formatCurrencyVnd, formatDateTime } from '../utils/format';
import { AppShell } from '../components/layout/AppShell';
import { BlockCard } from '../components/ui/BlockCard';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { FormField, inputBaseClass } from '../components/ui/FormField';
import { EmptyState, ErrorBanner, SkeletonBlock } from '../components/ui/Feedback';
import { useToast } from '../components/ui/ToastProvider';

export function MemberShopPage() {
  const { t, lang } = useLanguage();
  const { user } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [cart, setCart] = useState<Record<number, number>>({});
  const [promoCode, setPromoCode] = useState('');
  const [promoDiscount, setPromoDiscount] = useState(0);
  const [promoMsg, setPromoMsg] = useState<string | null>(null);
  const [notes, setNotes] = useState('');
  const [vietQr, setVietQr] = useState<VietQrResponse | null>(null);

  const productsQuery = useQuery({
    queryKey: ['products', { inStock: true }],
    queryFn: () => productsApi.getAll({ inStock: true }),
  });

  const myOrdersQuery = useQuery({
    queryKey: ['invoices', 'my'],
    queryFn: () => invoicesApi.getMine(),
    enabled: Boolean(user),
  });

  const products = productsQuery.data ?? [];
  const productMap = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (category && p.category !== category) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        (p.description ?? '').toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [products, search, category]);

  const cartItems = useMemo(() => {
    const list: Array<{ product: Product; quantity: number; lineTotal: number }> = [];
    for (const [idStr, qty] of Object.entries(cart)) {
      const prod = productMap.get(Number(idStr));
      if (prod && qty > 0) {
        list.push({ product: prod, quantity: qty, lineTotal: prod.price * qty });
      }
    }
    return list;
  }, [cart, productMap]);

  const subTotal = cartItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const grandTotal = Math.max(0, subTotal - promoDiscount);
  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const resetPromo = () => {
    setPromoDiscount(0);
    setPromoMsg(null);
  };

  const updateCartQty = (product: Product, delta: number) => {
    resetPromo();
    setCart((prev) => {
      const current = prev[product.id] ?? 0;
      const next = Math.min(product.stockQuantity, current + delta);
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[product.id];
        return copy;
      }
      return { ...prev, [product.id]: next };
    });
  };

  const handleValidatePromo = async () => {
    if (!promoCode.trim() || subTotal <= 0) return;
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

  const checkoutMutation = useMutation({
    mutationFn: async () => {
      const uid = Number(user?.sub ?? 0);
      const inv = await invoicesApi.create({
        invoiceType: 'ProductSale',
        userId: uid > 0 ? uid : null,
        promoCode: promoCode.trim() || null,
        paymentMethod: 'Transfer',
        status: 'Pending',
        notes: notes.trim() || t.shop.defaultOrderNote,
        items: cartItems.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
        })),
      });
      return paymentsApi.getVietQr(inv.id);
    },
    onSuccess: (qr) => {
      setVietQr(qr);
      setCart({});
      setPromoCode('');
      setPromoDiscount(0);
      setPromoMsg(null);
      setNotes('');
      showToast('success', t.shop.orderCreatedToast);
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
    },
    onError: (err) => {
      showToast('error', err instanceof ApiError ? err.message : t.common.networkError);
    },
  });

  const openOrderQr = async (invoiceId: number) => {
    try {
      const qr = await paymentsApi.getVietQr(invoiceId);
      setVietQr(qr);
    } catch (err) {
      showToast('error', err instanceof ApiError ? err.message : t.common.networkError);
    }
  };

  const confirmWebhookMutation = useMutation({
    mutationFn: (qr: VietQrResponse) =>
      paymentsApi.triggerWebhook({
        invoiceCode: qr.invoiceCode,
        paidAmount: qr.amount,
      }),
    onSuccess: (res) => {
      showToast('success', res.message);
      setVietQr(null);
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
    },
    onError: (err) => {
      showToast('error', err instanceof ApiError ? err.message : t.common.networkError);
    },
  });

  const myOrders = myOrdersQuery.data ?? [];

  return (
    <AppShell title={t.shop.title} subtitle={t.shop.subtitle}>
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Product Catalog */}
        <div className="space-y-4 lg:col-span-8">
          <BlockCard>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t.shop.searchPlaceholder}
                  aria-label={t.common.search}
                  className={`${inputBaseClass} pl-9`}
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setCategory('')}
                  className={`min-h-[38px] rounded-lg px-3 text-xs font-bold transition-colors ${
                    category === ''
                      ? 'bg-[var(--color-primary)] text-slate-950'
                      : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-white'
                  }`}
                >
                  {t.common.all}
                </button>
                {PRODUCT_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`min-h-[38px] rounded-lg px-3 text-xs font-bold transition-colors ${
                      category === cat
                        ? 'bg-[var(--color-primary)] text-slate-950'
                        : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-white'
                    }`}
                  >
                    {t.enums.category[cat]}
                  </button>
                ))}
              </div>
            </div>
          </BlockCard>

          {productsQuery.error ? (
            <ErrorBanner error={productsQuery.error} onRetry={() => productsQuery.refetch()} />
          ) : productsQuery.isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <SkeletonBlock className="h-44" />
              <SkeletonBlock className="h-44" />
              <SkeletonBlock className="h-44" />
              <SkeletonBlock className="h-44" />
            </div>
          ) : filteredProducts.length === 0 ? (
            <EmptyState icon={<ShoppingBag className="h-6 w-6" />} />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {filteredProducts.map((prod) => {
                const inCart = cart[prod.id] ?? 0;
                const soldOut = prod.stockQuantity <= 0;
                return (
                  <BlockCard
                    key={prod.id}
                    accent={inCart > 0 ? 'primary' : 'secondary'}
                    className="flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <Badge tone="secondary">
                          {t.enums.category[prod.category as keyof typeof t.enums.category] ??
                            prod.category}
                        </Badge>
                        <Badge tone={prod.stockQuantity < 10 ? 'warning' : 'success'}>
                          {soldOut
                            ? t.shop.outOfStock
                            : t.shop.stockLeft.replace('{count}', String(prod.stockQuantity))}
                        </Badge>
                      </div>
                      <h2 className="font-display text-xl font-bold uppercase text-white">
                        {prod.name}
                      </h2>
                      {prod.description ? (
                        <p className="text-xs text-[var(--text-secondary)]">{prod.description}</p>
                      ) : null}
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
                      <span className="font-display text-2xl font-bold tabular-nums text-[var(--color-primary)]">
                        {formatCurrencyVnd(prod.price, lang)}
                      </span>

                      {inCart > 0 ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => updateCartQty(prod, -1)}
                            aria-label="-1"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-white hover:border-[var(--color-primary)]"
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <span className="min-w-[28px] text-center text-sm font-bold tabular-nums text-white">
                            {inCart}
                          </span>
                          <button
                            type="button"
                            disabled={inCart >= prod.stockQuantity}
                            onClick={() => updateCartQty(prod, 1)}
                            aria-label="+1"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--color-primary)] text-slate-950 disabled:opacity-40"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <Button
                          size="sm"
                          disabled={soldOut}
                          icon={<Plus className="h-4 w-4" />}
                          onClick={() => updateCartQty(prod, 1)}
                        >
                          {t.shop.addToCart}
                        </Button>
                      )}
                    </div>
                  </BlockCard>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Sticky Cart & VietQR Checkout */}
        <div className="lg:col-span-4">
          <BlockCard accent="primary" className="space-y-4 lg:sticky lg:top-20">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShoppingCart className="h-5 w-5 text-[var(--color-primary)]" aria-hidden="true" />
                <h2 className="font-display text-xl font-bold uppercase text-white">
                  {t.shop.cartTitle} ({totalCount})
                </h2>
              </div>
              {cartItems.length > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    setCart({});
                    resetPromo();
                  }}
                  className="text-xs font-semibold text-red-300 hover:underline"
                >
                  {t.shop.clearCart}
                </button>
              ) : null}
            </div>

            {cartItems.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[var(--border-subtle)] p-5 text-center text-xs text-[var(--text-muted)]">
                {t.shop.cartEmpty}
              </p>
            ) : (
              <div className="space-y-3">
                <div className="divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  {cartItems.map(({ product, quantity, lineTotal }) => (
                    <div key={product.id} className="flex items-center justify-between gap-2 p-3 text-xs">
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-white">{product.name}</p>
                        <p className="tabular-nums text-[var(--text-muted)]">
                          {quantity} × {formatCurrencyVnd(product.price, lang)}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="font-bold tabular-nums text-[var(--color-primary)]">
                          {formatCurrencyVnd(lineTotal, lang)}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(product, -quantity)}
                          aria-label={`${t.common.delete} ${product.name}`}
                          className="text-red-300 hover:text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Promo Code */}
                <div className="space-y-1.5">
                  <div className="flex items-end gap-2">
                    <div className="flex-1">
                      <FormField id="shop-promo" label={t.shop.promoLabel}>
                        <input
                          id="shop-promo"
                          name="shop_promo_voucher"
                          autoComplete="off"
                          value={promoCode}
                          onChange={(e) => {
                            setPromoCode(e.target.value.toUpperCase());
                            resetPromo();
                          }}
                          placeholder="WELCOME10"
                          className={inputBaseClass}
                        />
                      </FormField>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      icon={<Tag className="h-3.5 w-3.5" />}
                      onClick={handleValidatePromo}
                    >
                      {t.shop.applyPromo}
                    </Button>
                  </div>
                  {promoMsg ? (
                    <p
                      className={`text-xs font-semibold ${
                        promoDiscount > 0 ? 'text-emerald-400' : 'text-amber-300'
                      }`}
                    >
                      {promoMsg}
                    </p>
                  ) : null}
                </div>

                <FormField id="shop-note" label={t.shop.noteLabel}>
                  <input
                    id="shop-note"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={t.shop.notePlaceholder}
                    className={inputBaseClass}
                  />
                </FormField>

                {/* Summary */}
                <div className="space-y-1 border-t border-[var(--border-subtle)] pt-3 text-sm">
                  <div className="flex justify-between text-xs text-[var(--text-muted)]">
                    <span>{t.shop.subtotal}</span>
                    <span className="tabular-nums">{formatCurrencyVnd(subTotal, lang)}</span>
                  </div>
                  {promoDiscount > 0 ? (
                    <div className="flex justify-between text-xs font-semibold text-emerald-400">
                      <span>{t.shop.discount}</span>
                      <span className="tabular-nums">-{formatCurrencyVnd(promoDiscount, lang)}</span>
                    </div>
                  ) : null}
                  <div className="flex items-center justify-between pt-1">
                    <span className="font-bold uppercase text-white">{t.shop.total}</span>
                    <span className="font-display text-2xl font-bold tabular-nums text-[var(--color-primary)]">
                      {formatCurrencyVnd(grandTotal, lang)}
                    </span>
                  </div>
                </div>

                <Button
                  size="lg"
                  className="w-full"
                  loading={checkoutMutation.isPending}
                  icon={<QrCode className="h-4 w-4" />}
                  onClick={() => checkoutMutation.mutate()}
                >
                  {t.shop.checkoutVietQrBtn}
                </Button>
              </div>
            )}
          </BlockCard>
        </div>
      </div>

      {/* My Orders History */}
      <BlockCard className="space-y-4">
        <div className="flex items-center gap-2">
          <Receipt className="h-5 w-5 text-[var(--color-secondary)]" aria-hidden="true" />
          <h2 className="font-display text-xl font-bold uppercase text-white">
            {t.shop.myOrdersTitle}
          </h2>
        </div>

        {myOrdersQuery.isLoading ? (
          <SkeletonBlock className="h-32" />
        ) : myOrders.length === 0 ? (
          <EmptyState message={t.shop.myOrdersEmpty} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-xs uppercase text-[var(--text-muted)]">
                  <th className="whitespace-nowrap py-2.5 pr-3">{t.shop.colOrderCode}</th>
                  <th className="whitespace-nowrap py-2.5 pr-3">{t.shop.colItems}</th>
                  <th className="whitespace-nowrap py-2.5 pr-3">{t.shop.colTotal}</th>
                  <th className="whitespace-nowrap py-2.5 pr-3">{t.shop.colStatus}</th>
                  <th className="whitespace-nowrap py-2.5 pr-3">{t.shop.colDate}</th>
                  <th className="whitespace-nowrap py-2.5 text-right">{t.common.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {myOrders.map((ord) => {
                  const summary =
                    ord.items.length > 0
                      ? ord.items.map((it) => `${it.productName} ×${it.quantity}`).join(', ')
                      : ord.membershipPackageName ?? ord.invoiceType ?? '—';
                  return (
                    <tr key={ord.id} className="hover:bg-[var(--bg-card-elevated)]/60">
                      <td className="whitespace-nowrap py-2.5 pr-3 font-mono text-xs font-bold text-white">
                        {ord.invoiceCode}
                      </td>
                      <td className="max-w-xs truncate py-2.5 pr-3 text-xs text-[var(--text-secondary)]">
                        {summary}
                      </td>
                      <td className="whitespace-nowrap py-2.5 pr-3 font-bold tabular-nums text-[var(--color-primary)]">
                        {formatCurrencyVnd(ord.totalAmount, lang)}
                      </td>
                      <td className="whitespace-nowrap py-2.5 pr-3">
                        <Badge
                          tone={
                            ord.status === 'Paid'
                              ? 'success'
                              : ord.status === 'Pending'
                              ? 'warning'
                              : 'danger'
                          }
                        >
                          {t.enums.invoiceStatus[
                            ord.status as keyof typeof t.enums.invoiceStatus
                          ] ?? ord.status}
                        </Badge>
                      </td>
                      <td className="whitespace-nowrap py-2.5 pr-3 text-xs tabular-nums text-[var(--text-muted)]">
                        {formatDateTime(ord.createdAt, lang)}
                      </td>
                      <td className="whitespace-nowrap py-2.5 text-right">
                        {ord.status === 'Pending' ? (
                          <Button
                            size="sm"
                            variant="outline"
                            icon={<QrCode className="h-3.5 w-3.5" />}
                            onClick={() => openOrderQr(ord.id)}
                          >
                            {t.shop.payQrBtn}
                          </Button>
                        ) : (
                          <span className="text-xs text-[var(--text-muted)]">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </BlockCard>

      {/* VietQR Payment Modal */}
      <Modal
        open={Boolean(vietQr)}
        onClose={() => setVietQr(null)}
        title={`${t.portal.vietQrModalTitle} — ${vietQr?.invoiceCode ?? ''}`}
        maxWidthClass="max-w-md"
      >
        {vietQr ? (
          <div className="space-y-4 text-center">
            <img
              src={vietQr.qrImageUrl}
              alt="VietQR Payment"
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
                {t.portal.confirmWebhookBtn}
              </Button>
            ) : (
              <Badge tone="success">{t.invoices.alreadyPaidBadge}</Badge>
            )}
          </div>
        ) : null}
      </Modal>
    </AppShell>
  );
}
