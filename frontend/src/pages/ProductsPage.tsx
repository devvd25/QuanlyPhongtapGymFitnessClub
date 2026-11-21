import { useMemo, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Package, Pencil, Plus, Search, ShoppingBag, SlidersHorizontal, Trash2 } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { productsApi } from '../api/productsApi';
import { ApiError } from '../api/http';
import { PRODUCT_CATEGORIES, type Product } from '../types/product';
import { buildProductSchema } from '../utils/validators';
import { formatCurrencyVnd } from '../utils/format';
import { AppShell } from '../components/layout/AppShell';
import { BlockCard } from '../components/ui/BlockCard';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { FormErrorSummary, FormField, inputBaseClass } from '../components/ui/FormField';
import { EmptyState, ErrorBanner, SkeletonBlock } from '../components/ui/Feedback';
import { useToast } from '../components/ui/ToastProvider';

export function ProductsPage() {
  const { t, lang } = useLanguage();
  const { isAdmin } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);

  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [stockTarget, setStockTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState<Product | null>(null);

  const productsQuery = useQuery({
    queryKey: ['products', { search, category, inStockOnly }],
    queryFn: () =>
      productsApi.getAll({
        search: search.trim() || undefined,
        category: category || undefined,
        inStock: inStockOnly ? true : undefined,
      }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => productsApi.delete(id),
    onSuccess: () => {
      showToast('success', t.common.deletedSuccess);
      setDeleting(null);
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (err) => {
      const msg = err instanceof ApiError ? err.message : t.common.networkError;
      showToast('error', msg, err instanceof ApiError ? err.traceId : undefined);
    },
  });

  const products = productsQuery.data ?? [];

  return (
    <AppShell
      title={t.products.title}
      subtitle={t.products.subtitle}
      actions={
        <Button icon={<Plus className="h-4 w-4" />} onClick={() => setCreateOpen(true)}>
          {t.products.addProduct}
        </Button>
      }
    >
      <BlockCard>
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <label htmlFor="prod-search" className="sr-only">
              {t.common.search}
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              id="prod-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.common.search}
              className={`${inputBaseClass} pl-9`}
            />
          </div>
          <div className="md:col-span-3">
            <label htmlFor="prod-cat" className="sr-only">
              {t.products.categoryFilter}
            </label>
            <select
              id="prod-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={inputBaseClass}
            >
              <option value="">{t.products.allCategories}</option>
              {PRODUCT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {t.enums.category[c]}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center md:col-span-2">
            <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-sm font-semibold text-white">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="h-4 w-4 accent-[var(--color-primary)]"
              />
              <span>{t.products.inStockOnly}</span>
            </label>
          </div>
          <div className="md:col-span-2">
            <Button
              variant="outline"
              className="w-full"
              onClick={() => {
                setSearch('');
                setCategory('');
                setInStockOnly(false);
              }}
            >
              {t.common.reset}
            </Button>
          </div>
        </div>
      </BlockCard>

      {productsQuery.error ? (
        <ErrorBanner error={productsQuery.error} onRetry={() => productsQuery.refetch()} />
      ) : null}

      {productsQuery.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <SkeletonBlock className="h-52" />
          <SkeletonBlock className="h-52" />
          <SkeletonBlock className="h-52" />
        </div>
      ) : products.length === 0 ? (
        <EmptyState icon={<ShoppingBag className="h-6 w-6" />} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((prod) => {
            const stockTone =
              prod.stockQuantity === 0
                ? 'danger'
                : prod.stockQuantity < 10
                ? 'warning'
                : 'success';
            const stockLabel =
              prod.stockQuantity === 0
                ? t.products.outOfStockBadge
                : prod.stockQuantity < 10
                ? t.products.lowStockBadge
                : t.products.inStockBadge;

            return (
              <BlockCard key={prod.id} accent="secondary" className="flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone="primary">
                      {t.enums.category[prod.category as keyof typeof t.enums.category] ?? prod.category}
                    </Badge>
                    <Badge tone={stockTone}>
                      {stockLabel}: {prod.stockQuantity}
                    </Badge>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-input)] text-[var(--color-secondary)]">
                      <Package className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="font-display text-2xl font-bold uppercase text-white truncate">
                        {prod.name}
                      </h2>
                      <p className="font-display text-2xl font-bold tabular-nums text-[var(--color-primary)]">
                        {formatCurrencyVnd(prod.price, lang)}
                      </p>
                    </div>
                  </div>

                  {prod.description ? (
                    <p className="line-clamp-2 text-xs text-[var(--text-muted)]">
                      {prod.description}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
                  <Button
                    variant="outline"
                    size="sm"
                    icon={<SlidersHorizontal className="h-4 w-4" />}
                    onClick={() => setStockTarget(prod)}
                  >
                    {t.products.applyStock}
                  </Button>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setEditing(prod)}
                      aria-label={`${t.common.edit} ${prod.name}`}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--color-secondary)] hover:text-white"
                    >
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={!isAdmin}
                      title={!isAdmin ? t.auth.adminRequiredNotice : t.common.delete}
                      onClick={() => setDeleting(prod)}
                      aria-label={`${t.common.delete} ${prod.name}`}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-red-300 hover:border-red-500 hover:bg-red-950/50 disabled:opacity-40"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </BlockCard>
            );
          })}
        </div>
      )}

      {createOpen ? (
        <ProductFormModal
          onClose={() => setCreateOpen(false)}
          onSaved={() => {
            setCreateOpen(false);
            queryClient.invalidateQueries({ queryKey: ['products'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard'] });
          }}
        />
      ) : null}

      {editing ? (
        <ProductFormModal
          product={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            queryClient.invalidateQueries({ queryKey: ['products'] });
          }}
        />
      ) : null}

      {stockTarget ? (
        <AdjustStockModal
          product={stockTarget}
          onClose={() => setStockTarget(null)}
          onSaved={() => {
            setStockTarget(null);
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
              {t.products.deleteConfirm.replace('{name}', deleting.name)}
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

function ProductFormModal({
  product,
  onClose,
  onSaved,
}: {
  product?: Product;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const isEdit = Boolean(product);
  const summaryRef = useRef<HTMLDivElement>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const schema = useMemo(() => buildProductSchema(t), [t]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: product
      ? {
          name: product.name,
          description: product.description ?? '',
          price: product.price,
          stockQuantity: product.stockQuantity,
          category: product.category,
          imageUrl: product.imageUrl ?? '',
          isActive: product.isActive,
        }
      : {
          name: '',
          description: '',
          price: 35000,
          stockQuantity: 20,
          category: 'Drink',
          imageUrl: '',
          isActive: true,
        },
  });

  const errorList = Object.entries(errors)
    .filter(([, e]) => Boolean(e?.message))
    .map(([field, e]) => ({ field, message: String(e?.message) }));

  const onSubmit = async (vals: {
    name: string;
    description?: string | null;
    price: number;
    stockQuantity: number;
    category: string;
    imageUrl?: string | null;
    isActive?: boolean;
  }) => {
    setServerError(null);
    try {
      if (product) {
        await productsApi.update(product.id, {
          name: vals.name,
          description: vals.description || null,
          price: vals.price,
          stockQuantity: vals.stockQuantity,
          category: vals.category,
          imageUrl: vals.imageUrl || null,
          isActive: vals.isActive ?? true,
        });
        showToast('success', t.common.updatedSuccess);
      } else {
        await productsApi.create({
          name: vals.name,
          description: vals.description || null,
          price: vals.price,
          stockQuantity: vals.stockQuantity,
          category: vals.category,
          imageUrl: vals.imageUrl || null,
        });
        showToast('success', t.common.createdSuccess);
      }
      onSaved();
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : t.common.networkError);
      window.setTimeout(() => summaryRef.current?.focus(), 0);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={isEdit ? `${t.products.editProduct}: ${product?.name}` : t.products.addProduct}
    >
      <FormErrorSummary ref={summaryRef} errors={errorList} serverMessage={serverError} />
      <form
        onSubmit={handleSubmit(onSubmit, () => window.setTimeout(() => summaryRef.current?.focus(), 0))}
        className="space-y-4"
        noValidate
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="pr-name" label={t.members.fullName} required error={errors.name?.message}>
            <input id="pr-name" className={inputBaseClass} {...register('name')} />
          </FormField>
          <FormField id="pr-cat" label={t.products.categoryFilter} required>
            <select id="pr-cat" className={inputBaseClass} {...register('category')}>
              {PRODUCT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {t.enums.category[c]}
                </option>
              ))}
            </select>
          </FormField>
          <FormField id="pr-price" label={t.products.price} required error={errors.price?.message}>
            <input id="pr-price" type="number" step="500" className={inputBaseClass} {...register('price')} />
          </FormField>
          <FormField id="pr-stock" label={t.products.stockQuantity} required error={errors.stockQuantity?.message}>
            <input id="pr-stock" type="number" className={inputBaseClass} {...register('stockQuantity')} />
          </FormField>
        </div>
        <FormField id="pr-desc" label={t.products.description} error={errors.description?.message}>
          <textarea id="pr-desc" rows={2} className={inputBaseClass} {...register('description')} />
        </FormField>
        <FormField id="pr-img" label={t.products.imageUrl} error={errors.imageUrl?.message}>
          <input id="pr-img" className={inputBaseClass} {...register('imageUrl')} />
        </FormField>
        {isEdit ? (
          <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-sm font-semibold text-white">
            <input type="checkbox" className="h-4 w-4 accent-[var(--color-primary)]" {...register('isActive')} />
            <span>{t.members.isActive}</span>
          </label>
        ) : null}
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose}>
            {t.common.cancel}
          </Button>
          <Button type="submit" loading={isSubmitting}>
            {isEdit ? t.common.save : t.common.create}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function AdjustStockModal({
  product,
  onClose,
  onSaved,
}: {
  product: Product;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [delta, setDelta] = useState<number>(10);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: (qty: number) => productsApi.adjustStock(product.id, qty),
    onSuccess: (res) => {
      showToast('success', res.message || t.common.updatedSuccess);
      onSaved();
    },
    onError: (err) => {
      setErrMsg(err instanceof ApiError ? err.message : t.common.networkError);
    },
  });

  return (
    <Modal
      open
      onClose={onClose}
      title={`${t.products.adjustStockTitle} — ${product.name}`}
      maxWidthClass="max-w-md"
    >
      <div className="space-y-4">
        <p className="text-sm text-[var(--text-secondary)]">
          {t.products.stockQuantity}:{' '}
          <strong className="text-white tabular-nums">{product.stockQuantity}</strong>
        </p>
        {errMsg ? (
          <div role="alert" className="rounded-lg border border-red-500/50 bg-red-950/40 p-3 text-xs text-red-200">
            {errMsg}
          </div>
        ) : null}
        <FormField id="stock-delta" label={t.products.stockDelta} hint={t.products.stockHint}>
          <input
            id="stock-delta"
            type="number"
            value={delta}
            onChange={(e) => setDelta(Number(e.target.value))}
            className={inputBaseClass}
          />
        </FormField>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose}>
            {t.common.cancel}
          </Button>
          <Button
            loading={mutation.isPending}
            onClick={() => {
              setErrMsg(null);
              mutation.mutate(delta);
            }}
          >
            {t.products.applyStock}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
