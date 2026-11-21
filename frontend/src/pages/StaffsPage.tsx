import { useMemo, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Pencil, Plus, Power, Search, Trash2, UserCheck } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { staffsApi } from '../api/staffsApi';
import { ApiError } from '../api/http';
import { WORK_SHIFTS, type StaffResponseDto } from '../types/staff';
import { buildStaffCreateSchema, buildStaffUpdateSchema } from '../utils/validators';
import { formatDate } from '../utils/format';
import { AppShell } from '../components/layout/AppShell';
import { BlockCard } from '../components/ui/BlockCard';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { FormErrorSummary, FormField, inputBaseClass } from '../components/ui/FormField';
import { EmptyState, ErrorBanner, SkeletonBlock } from '../components/ui/Feedback';
import { useToast } from '../components/ui/ToastProvider';

export function StaffsPage() {
  const { t, lang } = useLanguage();
  const { isAdmin } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [workShift, setWorkShift] = useState('');
  const [dutyFilter, setDutyFilter] = useState<'all' | 'true' | 'false'>('all');
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<StaffResponseDto | null>(null);
  const [deleting, setDeleting] = useState<StaffResponseDto | null>(null);

  const staffsQuery = useQuery({
    queryKey: ['staffs', { search, workShift, dutyFilter }],
    queryFn: () =>
      staffsApi.getAll({
        search: search.trim() || undefined,
        workShift: workShift || undefined,
        isOnDuty: dutyFilter === 'all' ? undefined : dutyFilter === 'true',
      }),
  });

  const toggleMutation = useMutation({
    mutationFn: (id: number) => staffsApi.toggleDuty(id),
    onSuccess: (res) => {
      showToast('success', res.message || t.common.updatedSuccess);
      queryClient.invalidateQueries({ queryKey: ['staffs'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (err) => {
      const msg = err instanceof ApiError ? err.message : t.common.networkError;
      showToast('error', msg, err instanceof ApiError ? err.traceId : undefined);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => staffsApi.delete(id),
    onSuccess: () => {
      showToast('success', t.common.deletedSuccess);
      setDeleting(null);
      queryClient.invalidateQueries({ queryKey: ['staffs'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (err) => {
      const msg = err instanceof ApiError ? err.message : t.common.networkError;
      showToast('error', msg, err instanceof ApiError ? err.traceId : undefined);
    },
  });

  const staffs = staffsQuery.data ?? [];

  return (
    <AppShell
      title={t.staffs.title}
      subtitle={t.staffs.subtitle}
      actions={
        <Button icon={<Plus className="h-4 w-4" />} onClick={() => setCreateOpen(true)}>
          {t.staffs.addStaff}
        </Button>
      }
    >
      <BlockCard>
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <label htmlFor="staff-search" className="sr-only">
              {t.common.search}
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              id="staff-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.common.search}
              className={`${inputBaseClass} pl-9`}
            />
          </div>
          <div className="md:col-span-3">
            <label htmlFor="staff-shift" className="sr-only">
              {t.staffs.shiftFilter}
            </label>
            <select
              id="staff-shift"
              value={workShift}
              onChange={(e) => setWorkShift(e.target.value)}
              className={inputBaseClass}
            >
              <option value="">{t.staffs.allShifts}</option>
              {WORK_SHIFTS.map((sh) => (
                <option key={sh} value={sh}>
                  {t.enums.workShift[sh]}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <label htmlFor="staff-duty" className="sr-only">
              {t.staffs.dutyFilter}
            </label>
            <select
              id="staff-duty"
              value={dutyFilter}
              onChange={(e) => setDutyFilter(e.target.value as 'all' | 'true' | 'false')}
              className={inputBaseClass}
            >
              <option value="all">{t.common.all}</option>
              <option value="true">{t.staffs.onDutyOnly}</option>
              <option value="false">{t.staffs.offDutyOnly}</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <Button
              variant="outline"
              className="w-full"
              onClick={() => {
                setSearch('');
                setWorkShift('');
                setDutyFilter('all');
              }}
            >
              {t.common.reset}
            </Button>
          </div>
        </div>
      </BlockCard>

      {staffsQuery.error ? (
        <ErrorBanner error={staffsQuery.error} onRetry={() => staffsQuery.refetch()} />
      ) : null}

      {staffsQuery.isLoading ? (
        <SkeletonBlock className="h-48" />
      ) : staffs.length === 0 ? (
        <EmptyState icon={<UserCheck className="h-6 w-6" />} />
      ) : (
        <BlockCard>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-xs uppercase text-[var(--text-muted)]">
                  <th className="py-3 pr-3">{t.members.fullName}</th>
                  <th className="py-3 pr-3">{t.staffs.department}</th>
                  <th className="py-3 pr-3">{t.staffs.workShift}</th>
                  <th className="py-3 pr-3">{t.staffs.counterNumber}</th>
                  <th className="py-3 pr-3">{t.staffs.isOnDuty}</th>
                  <th className="py-3 pr-3">{t.staffs.hireDate}</th>
                  <th className="py-3 text-right">{t.common.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {staffs.map((st) => (
                  <tr key={st.id} className="hover:bg-[var(--bg-card-elevated)]/60">
                    <td className="py-3 pr-3">
                      <p className="font-semibold text-white">{st.fullName}</p>
                      <p className="text-xs text-[var(--text-muted)]">
                        @{st.username} · {st.phone}
                      </p>
                    </td>
                    <td className="py-3 pr-3 text-[var(--text-secondary)]">{st.department}</td>
                    <td className="py-3 pr-3">
                      <Badge tone="secondary">
                        {t.enums.workShift[st.workShift as keyof typeof t.enums.workShift] ?? st.workShift}
                      </Badge>
                    </td>
                    <td className="py-3 pr-3 font-bold tabular-nums text-white">
                      #{st.counterNumber}
                    </td>
                    <td className="py-3 pr-3">
                      <Badge tone={st.isOnDuty ? 'success' : 'neutral'}>
                        {st.isOnDuty ? t.staffs.onDutyLabel : t.staffs.offDutyLabel}
                      </Badge>
                    </td>
                    <td className="py-3 pr-3 text-xs tabular-nums text-[var(--text-muted)]">
                      {formatDate(st.hireDate, lang)}
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          loading={toggleMutation.isPending}
                          icon={<Power className="h-3.5 w-3.5" />}
                          onClick={() => toggleMutation.mutate(st.id)}
                        >
                          {t.staffs.toggleDuty}
                        </Button>
                        <button
                          type="button"
                          onClick={() => setEditing(st)}
                          aria-label={`${t.common.edit} ${st.fullName}`}
                          className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--color-secondary)] hover:text-white"
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={!isAdmin}
                          title={!isAdmin ? t.auth.adminRequiredNotice : t.common.delete}
                          onClick={() => setDeleting(st)}
                          aria-label={`${t.common.delete} ${st.fullName}`}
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

      {createOpen ? (
        <StaffFormModal
          onClose={() => setCreateOpen(false)}
          onSaved={() => {
            setCreateOpen(false);
            queryClient.invalidateQueries({ queryKey: ['staffs'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard'] });
          }}
        />
      ) : null}

      {editing ? (
        <StaffFormModal
          staff={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            queryClient.invalidateQueries({ queryKey: ['staffs'] });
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
              {t.staffs.deleteConfirm.replace('{name}', deleting.fullName)}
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

function StaffFormModal({
  staff,
  onClose,
  onSaved,
}: {
  staff?: StaffResponseDto;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const isEdit = Boolean(staff);
  const summaryRef = useRef<HTMLDivElement>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const schema = useMemo(
    () => (isEdit ? buildStaffUpdateSchema(t) : buildStaffCreateSchema(t)),
    [isEdit, t]
  );

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: staff
      ? {
          fullName: staff.fullName,
          email: staff.email,
          phone: staff.phone,
          workShift: staff.workShift,
          counterNumber: staff.counterNumber,
          department: staff.department,
          isOnDuty: staff.isOnDuty,
          isActive: staff.isActive,
        }
      : {
          username: '',
          fullName: '',
          email: '',
          phone: '',
          gender: 'Female',
          dateOfBirth: '',
          workShift: 'Morning',
          counterNumber: 1,
          department: 'Reception',
        },
  });

  const errorList = Object.entries(errors)
    .filter(([, e]) => Boolean(e?.message))
    .map(([field, e]) => ({ field, message: String(e?.message) }));

  const onSubmit = async (vals: Record<string, unknown>) => {
    setServerError(null);
    try {
      if (staff) {
        await staffsApi.update(staff.id, {
          fullName: String(vals.fullName),
          email: String(vals.email),
          phone: String(vals.phone),
          workShift: String(vals.workShift),
          counterNumber: Number(vals.counterNumber),
          department: String(vals.department),
          isOnDuty: Boolean(vals.isOnDuty),
          isActive: Boolean(vals.isActive),
        });
        showToast('success', t.common.updatedSuccess);
      } else {
        await staffsApi.create({
          username: String(vals.username),
          fullName: String(vals.fullName),
          email: String(vals.email),
          phone: String(vals.phone),
          gender: String(vals.gender ?? 'Female'),
          dateOfBirth: (vals.dateOfBirth as string) || null,
          workShift: String(vals.workShift),
          counterNumber: Number(vals.counterNumber),
          department: String(vals.department),
        });
        showToast('success', t.common.createdSuccess);
      }
      onSaved();
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fieldErrors) {
          for (const [f, msgs] of Object.entries(err.fieldErrors)) {
            if (msgs.length > 0) setError(f as never, { message: msgs[0] });
          }
        }
        setServerError(err.message);
      } else {
        setServerError(t.common.networkError);
      }
      window.setTimeout(() => summaryRef.current?.focus(), 0);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={isEdit ? `${t.staffs.editStaff} (${staff?.username})` : t.staffs.addStaff}
    >
      <FormErrorSummary ref={summaryRef} errors={errorList} serverMessage={serverError} />
      <form
        onSubmit={handleSubmit(onSubmit, () => window.setTimeout(() => summaryRef.current?.focus(), 0))}
        className="space-y-4"
        noValidate
      >
        <div className="grid gap-4 sm:grid-cols-2">
          {!isEdit ? (
            <FormField id="st-username" label={t.members.username} required error={errors.username?.message as string}>
              <input id="st-username" className={inputBaseClass} {...register('username')} />
            </FormField>
          ) : null}
          <FormField id="st-fullName" label={t.members.fullName} required error={errors.fullName?.message as string}>
            <input id="st-fullName" className={inputBaseClass} {...register('fullName')} />
          </FormField>
          <FormField id="st-email" label={t.members.email} required error={errors.email?.message as string}>
            <input id="st-email" type="email" className={inputBaseClass} {...register('email')} />
          </FormField>
          <FormField id="st-phone" label={t.members.phone} required error={errors.phone?.message as string}>
            <input id="st-phone" className={inputBaseClass} {...register('phone')} />
          </FormField>
          <FormField id="st-dept" label={t.staffs.department} required error={errors.department?.message as string}>
            <input id="st-dept" className={inputBaseClass} placeholder="Reception, Sales..." {...register('department')} />
          </FormField>
          <FormField id="st-shift" label={t.staffs.workShift} required>
            <select id="st-shift" className={inputBaseClass} {...register('workShift')}>
              {WORK_SHIFTS.map((sh) => (
                <option key={sh} value={sh}>
                  {t.enums.workShift[sh]}
                </option>
              ))}
            </select>
          </FormField>
          <FormField id="st-counter" label={t.staffs.counterNumber} required error={errors.counterNumber?.message as string}>
            <input id="st-counter" type="number" min={1} max={20} className={inputBaseClass} {...register('counterNumber')} />
          </FormField>
          {!isEdit ? (
            <>
              <FormField id="st-gender" label={t.members.gender}>
                <select id="st-gender" className={inputBaseClass} {...register('gender')}>
                  <option value="Female">{t.enums.gender.Female}</option>
                  <option value="Male">{t.enums.gender.Male}</option>
                  <option value="Other">{t.enums.gender.Other}</option>
                </select>
              </FormField>
              <FormField id="st-dob" label={t.members.dateOfBirth} error={errors.dateOfBirth?.message as string}>
                <input id="st-dob" type="date" className={inputBaseClass} {...register('dateOfBirth')} />
              </FormField>
            </>
          ) : (
            <div className="flex items-center gap-6 pt-2 sm:col-span-2">
              <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-sm font-semibold text-white">
                <input type="checkbox" className="h-4 w-4 accent-[var(--color-primary)]" {...register('isOnDuty')} />
                <span>{t.staffs.isOnDuty}</span>
              </label>
              <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-sm font-semibold text-white">
                <input type="checkbox" className="h-4 w-4 accent-[var(--color-primary)]" {...register('isActive')} />
                <span>{t.members.isActive}</span>
              </label>
            </div>
          )}
        </div>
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
