import { useMemo, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Award,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  UserMinus,
  UserPlus,
  Users,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { trainersApi } from '../api/trainersApi';
import { usersApi } from '../api/usersApi';
import { ApiError } from '../api/http';
import { TRAINER_SPECIALTIES, type TrainerResponseDto } from '../types/trainer';
import { buildTrainerCreateSchema, buildTrainerUpdateSchema } from '../utils/validators';
import { formatCurrencyVnd } from '../utils/format';
import { AppShell } from '../components/layout/AppShell';
import { BlockCard } from '../components/ui/BlockCard';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { FormErrorSummary, FormField, inputBaseClass } from '../components/ui/FormField';
import { EmptyState, ErrorBanner, SkeletonBlock } from '../components/ui/Feedback';
import { useToast } from '../components/ui/ToastProvider';

export function TrainersPage() {
  const { t, lang } = useLanguage();
  const { isAdmin, isStaffOrAdmin } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<TrainerResponseDto | null>(null);
  const [deleting, setDeleting] = useState<TrainerResponseDto | null>(null);
  const [membersModalTrainer, setMembersModalTrainer] = useState<TrainerResponseDto | null>(null);

  const trainersQuery = useQuery({
    queryKey: ['trainers', { search, specialty }],
    queryFn: () =>
      trainersApi.getAll({
        search: search.trim() || undefined,
        specialty: specialty || undefined,
      }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => trainersApi.delete(id),
    onSuccess: () => {
      showToast('success', t.common.deletedSuccess);
      setDeleting(null);
      queryClient.invalidateQueries({ queryKey: ['trainers'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (err) => {
      const msg = err instanceof ApiError ? err.message : t.common.networkError;
      showToast('error', msg, err instanceof ApiError ? err.traceId : undefined);
    },
  });

  const trainers = trainersQuery.data ?? [];

  return (
    <AppShell
      title={t.trainers.title}
      subtitle={t.trainers.subtitle}
      actions={
        isStaffOrAdmin ? (
          <Button icon={<Plus className="h-4 w-4" />} onClick={() => setCreateOpen(true)}>
            {t.trainers.addTrainer}
          </Button>
        ) : undefined
      }
    >
      <BlockCard className="space-y-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <label htmlFor="trainer-search" className="sr-only">
              {t.common.search}
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              id="trainer-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.common.search}
              className={`${inputBaseClass} pl-9`}
            />
          </div>
          <div className="md:col-span-4">
            <label htmlFor="trainer-specialty" className="sr-only">
              {t.trainers.specialtyFilter}
            </label>
            <select
              id="trainer-specialty"
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
              className={inputBaseClass}
            >
              <option value="">{t.trainers.allSpecialties}</option>
              {TRAINER_SPECIALTIES.map((sp) => (
                <option key={sp} value={sp}>
                  {t.enums.specialty[sp]}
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
                setSpecialty('');
              }}
            >
              {t.common.reset}
            </Button>
          </div>
        </div>
      </BlockCard>

      {trainersQuery.error ? (
        <ErrorBanner error={trainersQuery.error} onRetry={() => trainersQuery.refetch()} />
      ) : null}

      {trainersQuery.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <SkeletonBlock className="h-56" />
          <SkeletonBlock className="h-56" />
          <SkeletonBlock className="h-56" />
        </div>
      ) : trainers.length === 0 ? (
        <EmptyState icon={<Award className="h-6 w-6" />} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {trainers.map((tr) => {
            const pct =
              tr.maxMembers > 0
                ? Math.min(100, Math.round((tr.currentMembersCount / tr.maxMembers) * 100))
                : 0;
            return (
              <BlockCard key={tr.id} accent="primary" className="flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="font-display text-2xl font-bold uppercase text-white">
                        {tr.fullName}
                      </h2>
                      <p className="text-xs text-[var(--text-muted)]">
                        @{tr.username} · {tr.phone}
                      </p>
                    </div>
                    <Badge tone="secondary">
                      {t.enums.specialty[tr.specialty as keyof typeof t.enums.specialty] ?? tr.specialty}
                    </Badge>
                  </div>

                  <p className="text-xs text-[var(--text-secondary)]">
                    {tr.certifications || '—'}
                  </p>

                  <div className="flex items-center justify-between text-sm">
                    <span className="inline-flex items-center gap-1 font-semibold text-amber-400 tabular-nums">
                      <Star className="h-4 w-4 fill-amber-400" aria-hidden="true" />
                      {tr.rating.toFixed(1)}
                    </span>
                    <span className="font-bold tabular-nums text-[var(--color-primary)]">
                      {formatCurrencyVnd(tr.hourlyRate, lang)}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs text-[var(--text-muted)] tabular-nums">
                      <span>{t.trainers.currentMembers}</span>
                      <span>
                        {tr.currentMembersCount} / {tr.maxMembers}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-input)]">
                      <div
                        className={`h-full rounded-full ${
                          pct >= 90
                            ? 'bg-[var(--color-danger)]'
                            : pct >= 60
                            ? 'bg-[var(--color-primary)]'
                            : 'bg-[var(--color-success)]'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
                  <Button
                    variant="outline"
                    size="sm"
                    icon={<Users className="h-4 w-4" />}
                    onClick={() => setMembersModalTrainer(tr)}
                  >
                    {t.nav.members} ({tr.currentMembersCount})
                  </Button>
                  {isStaffOrAdmin ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditing(tr)}
                        aria-label={`${t.common.edit} ${tr.fullName}`}
                        className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--color-secondary)] hover:text-white"
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={!isAdmin}
                        title={!isAdmin ? t.auth.adminRequiredNotice : t.common.delete}
                        onClick={() => setDeleting(tr)}
                        aria-label={`${t.common.delete} ${tr.fullName}`}
                        className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-red-300 hover:border-red-500 hover:bg-red-950/50 disabled:opacity-40"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  ) : null}
                </div>
              </BlockCard>
            );
          })}
        </div>
      )}

      {createOpen ? (
        <TrainerFormModal
          onClose={() => setCreateOpen(false)}
          onSaved={() => {
            setCreateOpen(false);
            queryClient.invalidateQueries({ queryKey: ['trainers'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard'] });
          }}
        />
      ) : null}

      {editing ? (
        <TrainerFormModal
          trainer={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            queryClient.invalidateQueries({ queryKey: ['trainers'] });
          }}
        />
      ) : null}

      {membersModalTrainer ? (
        <TrainerMembersModal
          trainer={membersModalTrainer}
          onClose={() => setMembersModalTrainer(null)}
          onAssigned={() => {
            queryClient.invalidateQueries({ queryKey: ['trainers'] });
            queryClient.invalidateQueries({ queryKey: ['users'] });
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
              {t.trainers.deleteConfirm.replace('{name}', deleting.fullName)}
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

function TrainerFormModal({
  trainer,
  onClose,
  onSaved,
}: {
  trainer?: TrainerResponseDto;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const isEdit = Boolean(trainer);
  const summaryRef = useRef<HTMLDivElement>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const schema = useMemo(
    () => (isEdit ? buildTrainerUpdateSchema(t) : buildTrainerCreateSchema(t)),
    [isEdit, t]
  );

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: trainer
      ? {
          fullName: trainer.fullName,
          email: trainer.email,
          phone: trainer.phone,
          specialty: trainer.specialty,
          certifications: trainer.certifications,
          hourlyRate: trainer.hourlyRate,
          maxMembers: trainer.maxMembers,
          isActive: trainer.isActive,
        }
      : {
          username: '',
          fullName: '',
          email: '',
          phone: '',
          gender: 'Male',
          dateOfBirth: '',
          specialty: 'Gym',
          certifications: '',
          hourlyRate: 300000,
          maxMembers: 10,
        },
  });

  const errorList = Object.entries(errors)
    .filter(([, e]) => Boolean(e?.message))
    .map(([field, e]) => ({ field, message: String(e?.message) }));

  const onSubmit = async (vals: Record<string, unknown>) => {
    setServerError(null);
    try {
      if (trainer) {
        await trainersApi.update(trainer.id, {
          fullName: String(vals.fullName),
          email: String(vals.email),
          phone: String(vals.phone),
          specialty: String(vals.specialty),
          certifications: String(vals.certifications ?? ''),
          hourlyRate: Number(vals.hourlyRate),
          maxMembers: Number(vals.maxMembers),
          isActive: Boolean(vals.isActive),
        });
        showToast('success', t.common.updatedSuccess);
      } else {
        await trainersApi.create({
          username: String(vals.username),
          fullName: String(vals.fullName),
          email: String(vals.email),
          phone: String(vals.phone),
          gender: String(vals.gender ?? 'Male'),
          dateOfBirth: (vals.dateOfBirth as string) || null,
          specialty: String(vals.specialty),
          certifications: String(vals.certifications ?? ''),
          hourlyRate: Number(vals.hourlyRate),
          maxMembers: Number(vals.maxMembers),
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
      title={isEdit ? `${t.trainers.editTrainer} (${trainer?.username})` : t.trainers.addTrainer}
    >
      <FormErrorSummary ref={summaryRef} errors={errorList} serverMessage={serverError} />
      <form
        onSubmit={handleSubmit(onSubmit, () => window.setTimeout(() => summaryRef.current?.focus(), 0))}
        className="space-y-4"
        noValidate
      >
        <div className="grid gap-4 sm:grid-cols-2">
          {!isEdit ? (
            <FormField id="tr-username" label={t.members.username} required error={errors.username?.message as string}>
              <input id="tr-username" className={inputBaseClass} {...register('username')} />
            </FormField>
          ) : null}
          <FormField id="tr-fullName" label={t.members.fullName} required error={errors.fullName?.message as string}>
            <input id="tr-fullName" className={inputBaseClass} {...register('fullName')} />
          </FormField>
          <FormField id="tr-email" label={t.members.email} required error={errors.email?.message as string}>
            <input id="tr-email" type="email" className={inputBaseClass} {...register('email')} />
          </FormField>
          <FormField id="tr-phone" label={t.members.phone} required error={errors.phone?.message as string}>
            <input id="tr-phone" className={inputBaseClass} {...register('phone')} />
          </FormField>
          <FormField id="tr-specialty" label={t.trainers.specialtyFilter} required>
            <select id="tr-specialty" className={inputBaseClass} {...register('specialty')}>
              {TRAINER_SPECIALTIES.map((sp) => (
                <option key={sp} value={sp}>
                  {t.enums.specialty[sp]}
                </option>
              ))}
            </select>
          </FormField>
          <FormField id="tr-hourlyRate" label={t.trainers.hourlyRate} required error={errors.hourlyRate?.message as string}>
            <input id="tr-hourlyRate" type="number" step="50000" className={inputBaseClass} {...register('hourlyRate')} />
          </FormField>
          <FormField id="tr-maxMembers" label={t.trainers.maxMembers} required error={errors.maxMembers?.message as string}>
            <input id="tr-maxMembers" type="number" step="2" min={2} max={50} className={inputBaseClass} {...register('maxMembers')} />
          </FormField>
          {!isEdit ? (
            <>
              <FormField id="tr-gender" label={t.members.gender}>
                <select id="tr-gender" className={inputBaseClass} {...register('gender')}>
                  <option value="Male">{t.enums.gender.Male}</option>
                  <option value="Female">{t.enums.gender.Female}</option>
                  <option value="Other">{t.enums.gender.Other}</option>
                </select>
              </FormField>
              <FormField id="tr-dob" label={t.members.dateOfBirth} error={errors.dateOfBirth?.message as string}>
                <input id="tr-dob" type="date" className={inputBaseClass} {...register('dateOfBirth')} />
              </FormField>
            </>
          ) : (
            <div className="flex items-end pb-2">
              <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-sm font-semibold text-white">
                <input type="checkbox" className="h-4 w-4 accent-[var(--color-primary)]" {...register('isActive')} />
                <span>{t.members.isActive}</span>
              </label>
            </div>
          )}
        </div>

        <FormField id="tr-certs" label={t.trainers.certifications} error={errors.certifications?.message as string}>
          <input id="tr-certs" className={inputBaseClass} placeholder="NASM, ISSA, ACE..." {...register('certifications')} />
        </FormField>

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

function TrainerMembersModal({
  trainer,
  onClose,
  onAssigned,
}: {
  trainer: TrainerResponseDto;
  onClose: () => void;
  onAssigned: () => void;
}) {
  const { t } = useLanguage();
  const { isStaffOrAdmin } = useAuth();
  const { showToast } = useToast();
  const [selectedMemberId, setSelectedMemberId] = useState<string>('');

  const membersQuery = useQuery({
    queryKey: ['trainer-members', trainer.id],
    queryFn: () => trainersApi.getMembers(trainer.id),
  });

  const allUsersQuery = useQuery({
    queryKey: ['users', { pageNumber: 1, pageSize: 50 }],
    queryFn: () => usersApi.getAll({ pageNumber: 1, pageSize: 50 }),
    enabled: isStaffOrAdmin,
  });

  const assignMutation = useMutation({
    mutationFn: (memberId: number) => trainersApi.assignMember(trainer.id, memberId),
    onSuccess: () => {
      showToast('success', t.trainers.assignSuccess);
      setSelectedMemberId('');
      membersQuery.refetch();
      onAssigned();
    },
    onError: (err) => {
      const msg = err instanceof ApiError ? err.message : t.common.networkError;
      showToast('error', msg, err instanceof ApiError ? err.traceId : undefined);
    },
  });

  const unassignMutation = useMutation({
    mutationFn: (memberId: number) => trainersApi.unassignMember(trainer.id, memberId),
    onSuccess: () => {
      showToast('info', t.trainers.unassignSuccess);
      membersQuery.refetch();
      onAssigned();
    },
    onError: (err) => {
      const msg = err instanceof ApiError ? err.message : t.common.networkError;
      showToast('error', msg, err instanceof ApiError ? err.traceId : undefined);
    },
  });

  const assigned = membersQuery.data ?? [];
  const assignedIds = new Set(assigned.map((m) => m.id));
  const candidateUsers = (allUsersQuery.data?.items ?? []).filter((u) => !assignedIds.has(u.id));
  const isFull = assigned.length >= trainer.maxMembers;

  return (
    <Modal
      open
      onClose={onClose}
      title={`${t.trainers.assignedMembersTitle} — ${trainer.fullName}`}
    >
      <div className="space-y-6">
        {isStaffOrAdmin ? (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <h3 className="mb-3 font-display text-lg font-bold uppercase text-white">
              {t.trainers.assignMemberTitle}
            </h3>
            {isFull ? (
              <p className="text-sm font-medium text-amber-300">{t.trainers.capacityFull}</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                <select
                  value={selectedMemberId}
                  onChange={(e) => setSelectedMemberId(e.target.value)}
                  aria-label={t.trainers.selectMember}
                  className={`${inputBaseClass} flex-1`}
                >
                  <option value="">-- {t.trainers.selectMember} --</option>
                  {candidateUsers.map((u) => (
                    <option key={u.id} value={u.id}>
                      #{u.id} · {u.fullName} (@{u.username})
                    </option>
                  ))}
                </select>
                <Button
                  disabled={!selectedMemberId}
                  loading={assignMutation.isPending}
                  icon={<UserPlus className="h-4 w-4" />}
                  onClick={() => assignMutation.mutate(Number(selectedMemberId))}
                >
                  {t.trainers.assignButton}
                </Button>
              </div>
            )}
          </div>
        ) : null}

        {membersQuery.isLoading ? (
          <SkeletonBlock className="h-24" />
        ) : assigned.length === 0 ? (
          <EmptyState message={t.trainers.emptyMembers} />
        ) : (
          <div className="divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)]">
            {assigned.map((m) => (
              <div key={m.id} className="flex items-center justify-between gap-2 px-4 py-3 text-sm">
                <div>
                  <p className="font-semibold text-white">{m.fullName}</p>
                  <p className="text-xs text-[var(--text-muted)]">
                    @{m.username} · {m.email}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone="primary">{m.membershipPackage}</Badge>
                  {isStaffOrAdmin ? (
                    <Button
                      variant="outline"
                      size="sm"
                      loading={unassignMutation.isPending}
                      icon={<UserMinus className="h-3.5 w-3.5" />}
                      onClick={() => unassignMutation.mutate(m.id)}
                    >
                      {t.trainers.unassignButton}
                    </Button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
}
