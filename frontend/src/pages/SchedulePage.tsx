import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Dumbbell,
  MapPin,
  Plus,
  Trash2,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { classesApi, ptBookingsApi } from '../api/startupApi';
import { trainersApi } from '../api/trainersApi';
import { usersApi } from '../api/usersApi';
import { ApiError } from '../api/http';
import type { GymClassDto } from '../types/startup';
import { formatDateTime } from '../utils/format';
import { AppShell } from '../components/layout/AppShell';
import { BlockCard } from '../components/ui/BlockCard';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { FormField, inputBaseClass } from '../components/ui/FormField';
import { EmptyState, ErrorBanner, SkeletonBlock } from '../components/ui/Feedback';
import { useToast } from '../components/ui/ToastProvider';

export function SchedulePage() {
  const { t, lang } = useLanguage();
  const { isAdmin, isStaffOrAdmin, isTrainer, isMember, user } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [tab, setTab] = useState<'classes' | 'pt'>('classes');
  const [createClassOpen, setCreateClassOpen] = useState(false);
  const [createPtOpen, setCreatePtOpen] = useState(false);
  const [bookingClassId, setBookingClassId] = useState<number | null>(null);
  const [rosterClassId, setRosterClassId] = useState<number | null>(null);
  const [selectedUserId, setSelectedUserId] = useState('');

  const canManageSchedule = isStaffOrAdmin || isTrainer;

  const classesQuery = useQuery({
    queryKey: ['classes'],
    queryFn: () => classesApi.getAll(),
  });
  const ptQuery = useQuery({
    queryKey: ['pt-bookings'],
    queryFn: () => ptBookingsApi.getAll(),
  });
  const trainersQuery = useQuery({
    queryKey: ['trainers', {}],
    queryFn: () => trainersApi.getAll(),
  });
  const usersQuery = useQuery({
    queryKey: ['users', { pageNumber: 1, pageSize: 50 }],
    queryFn: () => usersApi.getAll({ pageNumber: 1, pageSize: 50 }),
    enabled: canManageSchedule,
  });

  const bookClassMutation = useMutation({
    mutationFn: ({ classId, userId }: { classId: number; userId?: number }) =>
      classesApi.book(classId, userId),
    onSuccess: (res) => {
      showToast('success', res.message);
      setBookingClassId(null);
      setSelectedUserId('');
      queryClient.invalidateQueries({ queryKey: ['classes'] });
    },
    onError: (err) =>
      showToast('error', err instanceof ApiError ? err.message : t.common.networkError),
  });

  const markAttendanceMutation = useMutation({
    mutationFn: ({
      classId,
      bookingId,
      status,
    }: {
      classId: number;
      bookingId: number;
      status: string;
    }) => classesApi.markAttendance(classId, bookingId, status),
    onSuccess: (res) => {
      showToast('success', res.message);
      queryClient.invalidateQueries({ queryKey: ['classes'] });
    },
    onError: (err) =>
      showToast('error', err instanceof ApiError ? err.message : t.common.networkError),
  });

  const cancelClassBookingMutation = useMutation({
    mutationFn: ({ classId, userId }: { classId: number; userId: number }) =>
      classesApi.cancelBooking(classId, userId),
    onSuccess: (res) => {
      showToast('info', res.message);
      queryClient.invalidateQueries({ queryKey: ['classes'] });
    },
    onError: (err) =>
      showToast('error', err instanceof ApiError ? err.message : t.common.networkError),
  });

  const deleteClassMutation = useMutation({
    mutationFn: (id: number) => classesApi.delete(id),
    onSuccess: (res) => {
      showToast('success', res.message);
      queryClient.invalidateQueries({ queryKey: ['classes'] });
    },
    onError: (err) =>
      showToast('error', err instanceof ApiError ? err.message : t.common.networkError),
  });

  const completePtMutation = useMutation({
    mutationFn: (id: number) => ptBookingsApi.complete(id),
    onSuccess: (res) => {
      showToast('success', res.message);
      queryClient.invalidateQueries({ queryKey: ['pt-bookings'] });
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
    onError: (err) =>
      showToast('error', err instanceof ApiError ? err.message : t.common.networkError),
  });

  const cancelPtMutation = useMutation({
    mutationFn: (id: number) => ptBookingsApi.cancel(id),
    onSuccess: (res) => {
      showToast('info', res.message);
      queryClient.invalidateQueries({ queryKey: ['pt-bookings'] });
    },
    onError: (err) =>
      showToast('error', err instanceof ApiError ? err.message : t.common.networkError),
  });

  const classes = classesQuery.data ?? [];
  const ptBookings = ptQuery.data ?? [];
  const trainers = trainersQuery.data ?? [];
  const members = usersQuery.data?.items ?? [];
  const rosterClass: GymClassDto | undefined = classes.find((c) => c.id === rosterClassId);
  const canManageRoster = isStaffOrAdmin || isTrainer;

  const getPtStatusLabel = (status: string) => {
    if (status === 'Scheduled') return t.schedule.statusScheduled;
    if (status === 'Completed') return t.schedule.statusCompleted;
    if (status === 'Cancelled') return t.schedule.statusCancelled;
    return status;
  };

  const getBookingStatusLabel = (status: string) => {
    if (status === 'Booked') return t.schedule.statusBooked;
    if (status === 'Attended') return t.schedule.statusAttended;
    if (status === 'Cancelled') return t.schedule.statusCancelled;
    return status;
  };

  return (
    <AppShell
      title={t.schedule.title}
      subtitle={t.schedule.subtitle}
      actions={
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            icon={<Plus className="h-4 w-4" />}
            onClick={() => setCreatePtOpen(true)}
          >
            {t.schedule.bookPtBtn}
          </Button>
          {canManageSchedule ? (
            <Button icon={<Plus className="h-4 w-4" />} onClick={() => setCreateClassOpen(true)}>
              {t.schedule.newClassBtn}
            </Button>
          ) : null}
        </div>
      }
    >
      {/* Switch Tabs */}
      <div className="flex flex-wrap gap-2">
        <Button
          variant={tab === 'classes' ? 'primary' : 'outline'}
          icon={<Calendar className="h-4 w-4" />}
          onClick={() => setTab('classes')}
        >
          {t.schedule.tabClasses.replace('{count}', String(classes.length))}
        </Button>
        <Button
          variant={tab === 'pt' ? 'primary' : 'outline'}
          icon={<Dumbbell className="h-4 w-4" />}
          onClick={() => setTab('pt')}
        >
          {t.schedule.tabPt.replace('{count}', String(ptBookings.length))}
        </Button>
      </div>

      {tab === 'classes' ? (
        classesQuery.error ? (
          <ErrorBanner error={classesQuery.error} onRetry={() => classesQuery.refetch()} />
        ) : classesQuery.isLoading ? (
          <SkeletonBlock className="h-48" />
        ) : classes.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {classes.map((cls) => {
              const isFull = cls.availableSlots <= 0;
              return (
                <BlockCard key={cls.id} accent="primary" className="flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <Badge tone="secondary">{cls.category}</Badge>
                      <Badge tone={isFull ? 'danger' : 'success'}>
                        {cls.enrolledCount}/{cls.maxCapacity} {t.schedule.slotsSuffix}
                      </Badge>
                    </div>
                    <h2 className="font-display text-2xl font-bold uppercase text-white">
                      {cls.title}
                    </h2>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {cls.description || t.schedule.defaultDesc}
                    </p>
                    <div className="space-y-1.5 text-xs text-[var(--text-muted)]">
                      <p className="flex items-center gap-2">
                        <Clock className="h-3.5 w-3.5 shrink-0 text-[var(--color-primary)]" />
                        <span>
                          {formatDateTime(cls.startTime, lang)} — {formatDateTime(cls.endTime, lang)}
                        </span>
                      </p>
                      <p className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--color-secondary)]" />
                        <span>
                          {cls.roomName} · {t.schedule.coachPrefix}:{' '}
                          {cls.trainerName ?? t.schedule.freeCoach}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
                    <div className="flex flex-wrap gap-1.5">
                      <Button
                        size="sm"
                        disabled={isFull}
                        icon={<Users className="h-4 w-4" />}
                        onClick={() => {
                          if (user?.role === 'Member' && Number(user.sub) > 0) {
                            bookClassMutation.mutate({ classId: cls.id, userId: Number(user.sub) });
                          } else {
                            setBookingClassId(cls.id);
                          }
                        }}
                      >
                        {isFull ? t.schedule.fullBtn : t.schedule.bookSpotBtn}
                      </Button>

                      {canManageRoster ? (
                        <Button
                          size="sm"
                          variant="outline"
                          icon={<ClipboardCheck className="h-4 w-4" />}
                          onClick={() => setRosterClassId(cls.id)}
                        >
                          {t.schedule.rosterBtn.replace('{count}', String(cls.bookings.length))}
                        </Button>
                      ) : null}
                    </div>

                    {isAdmin ? (
                      <button
                        type="button"
                        onClick={() => deleteClassMutation.mutate(cls.id)}
                        aria-label={`${t.common.delete} ${cls.title}`}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-red-300 hover:border-red-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    ) : null}
                  </div>
                </BlockCard>
              );
            })}
          </div>
        )
      ) : ptQuery.error ? (
        <ErrorBanner error={ptQuery.error} onRetry={() => ptQuery.refetch()} />
      ) : ptQuery.isLoading ? (
        <SkeletonBlock className="h-48" />
      ) : ptBookings.length === 0 ? (
        <EmptyState />
      ) : (
        <BlockCard>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-xs uppercase text-[var(--text-muted)]">
                  <th className="whitespace-nowrap py-3 pr-3">{t.schedule.colTrainer}</th>
                  <th className="whitespace-nowrap py-3 pr-3">{t.schedule.colMember}</th>
                  <th className="whitespace-nowrap py-3 pr-3">{t.schedule.colTimeSlot}</th>
                  <th className="whitespace-nowrap py-3 pr-3">{t.schedule.colNotes}</th>
                  <th className="whitespace-nowrap py-3 pr-3">{t.schedule.colStatus}</th>
                  <th className="whitespace-nowrap py-3 text-right">{t.schedule.colActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {ptBookings.map((pb) => (
                  <tr key={pb.id} className="hover:bg-[var(--bg-card-elevated)]/60">
                    <td className="whitespace-nowrap py-3 pr-3">
                      <p className="font-semibold text-white">{pb.trainerName}</p>
                      <p className="text-xs text-[var(--text-muted)]">{pb.trainerSpecialty}</p>
                    </td>
                    <td className="whitespace-nowrap py-3 pr-3">
                      <p className="font-semibold text-white">{pb.userFullName}</p>
                      <p className="text-xs text-[var(--color-primary)] tabular-nums">
                        {t.schedule.ptRemaining.replace('{count}', String(pb.remainingPtSessions))}
                      </p>
                    </td>
                    <td className="whitespace-nowrap py-3 pr-3 text-xs tabular-nums text-[var(--text-secondary)]">
                      {formatDateTime(pb.startTime, lang)}
                    </td>
                    <td className="max-w-xs truncate py-3 pr-3 text-xs text-[var(--text-muted)]">
                      {pb.workoutNotes || '—'}
                    </td>
                    <td className="whitespace-nowrap py-3 pr-3">
                      <Badge
                        tone={
                          pb.status === 'Completed'
                            ? 'success'
                            : pb.status === 'Scheduled'
                            ? 'primary'
                            : 'danger'
                        }
                      >
                        {getPtStatusLabel(pb.status)}
                      </Badge>
                    </td>
                    <td className="whitespace-nowrap py-3 text-right">
                      {pb.status === 'Scheduled' ? (
                        <div className="inline-flex gap-1.5">
                          {canManageSchedule ? (
                            <Button
                              size="sm"
                              loading={completePtMutation.isPending}
                              icon={<CheckCircle2 className="h-3.5 w-3.5" />}
                              onClick={() => completePtMutation.mutate(pb.id)}
                            >
                              {t.schedule.completePtBtn}
                            </Button>
                          ) : null}
                          <Button
                            size="sm"
                            variant="outline"
                            loading={cancelPtMutation.isPending}
                            icon={<XCircle className="h-3.5 w-3.5" />}
                            onClick={() => cancelPtMutation.mutate(pb.id)}
                          >
                            {t.schedule.cancelBtn}
                          </Button>
                        </div>
                      ) : (
                        <span className="text-xs text-[var(--text-muted)]">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </BlockCard>
      )}

      {/* Class Roster & Attendance Modal */}
      <Modal
        open={Boolean(rosterClass)}
        onClose={() => setRosterClassId(null)}
        title={`${t.schedule.rosterModalTitle} — ${rosterClass?.title ?? ''}`}
        maxWidthClass="max-w-2xl"
      >
        {rosterClass ? (
          rosterClass.bookings.length === 0 ? (
            <EmptyState message={t.schedule.rosterEmpty} />
          ) : (
            <div className="divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)]">
              {rosterClass.bookings.map((b) => (
                <div
                  key={b.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-white">
                      {b.userFullName || `@${b.username ?? b.userId}`}
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {formatDateTime(b.bookedAt, lang)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      tone={
                        b.status === 'Attended'
                          ? 'success'
                          : b.status === 'Booked'
                          ? 'primary'
                          : 'danger'
                      }
                    >
                      {getBookingStatusLabel(b.status)}
                    </Badge>
                    {b.status === 'Booked' ? (
                      <>
                        <Button
                          size="sm"
                          loading={markAttendanceMutation.isPending}
                          icon={<CheckCircle2 className="h-3.5 w-3.5" />}
                          onClick={() =>
                            markAttendanceMutation.mutate({
                              classId: rosterClass.id,
                              bookingId: b.id,
                              status: 'Attended',
                            })
                          }
                        >
                          {t.schedule.markAttendedBtn}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          loading={cancelClassBookingMutation.isPending}
                          icon={<XCircle className="h-3.5 w-3.5" />}
                          onClick={() =>
                            cancelClassBookingMutation.mutate({
                              classId: rosterClass.id,
                              userId: b.userId,
                            })
                          }
                        >
                          {t.schedule.cancelBookingBtn}
                        </Button>
                      </>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : null}
      </Modal>

      {/* Book Class For Member Modal */}
      <Modal
        open={Boolean(bookingClassId)}
        onClose={() => setBookingClassId(null)}
        title={t.schedule.bookMemberModalTitle}
        maxWidthClass="max-w-md"
      >
        <div className="space-y-4">
          <FormField id="book-member" label={t.schedule.selectMemberLabel}>
            <select
              id="book-member"
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              className={inputBaseClass}
            >
              <option value="">{t.schedule.selectMemberPlaceholder}</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  #{m.id} · {m.fullName} (@{m.username})
                </option>
              ))}
            </select>
          </FormField>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setBookingClassId(null)}>
              {t.common.cancel}
            </Button>
            <Button
              disabled={!selectedUserId}
              loading={bookClassMutation.isPending}
              icon={<UserCheck className="h-4 w-4" />}
              onClick={() =>
                bookingClassId &&
                bookClassMutation.mutate({ classId: bookingClassId, userId: Number(selectedUserId) })
              }
            >
              {t.schedule.confirmBookBtn}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Create Group Class Modal */}
      {createClassOpen ? (
        <CreateClassModal
          trainers={trainers}
          onClose={() => setCreateClassOpen(false)}
          onCreated={() => {
            setCreateClassOpen(false);
            queryClient.invalidateQueries({ queryKey: ['classes'] });
          }}
        />
      ) : null}

      {/* Create PT Booking Modal */}
      {createPtOpen ? (
        <CreatePtBookingModal
          trainers={trainers}
          members={members}
          selfMemberId={isMember && Number(user?.sub) > 0 ? Number(user?.sub) : undefined}
          onClose={() => setCreatePtOpen(false)}
          onCreated={() => {
            setCreatePtOpen(false);
            queryClient.invalidateQueries({ queryKey: ['pt-bookings'] });
          }}
        />
      ) : null}
    </AppShell>
  );
}

function CreateClassModal({
  trainers,
  onClose,
  onCreated,
}: {
  trainers: Array<{ id: number; fullName: string; specialty: string }>;
  onClose: () => void;
  onCreated: () => void;
}) {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Yoga');
  const [trainerId, setTrainerId] = useState('');
  const [roomName, setRoomName] = useState('Studio A');
  const [startTime, setStartTime] = useState(
    new Date(Date.now() + 24 * 3600 * 1000).toISOString().slice(0, 16)
  );
  const [endTime, setEndTime] = useState(
    new Date(Date.now() + 25 * 3600 * 1000).toISOString().slice(0, 16)
  );
  const [maxCapacity, setMaxCapacity] = useState(20);
  const [description, setDescription] = useState('');

  const invalidTimeOrder = Boolean(startTime && endTime && new Date(endTime) <= new Date(startTime));

  const mutation = useMutation({
    mutationFn: () =>
      classesApi.create({
        title,
        category,
        trainerId: trainerId ? Number(trainerId) : null,
        roomName,
        startTime: new Date(startTime).toISOString(),
        endTime: new Date(endTime).toISOString(),
        maxCapacity,
        description,
      }),
    onSuccess: (res) => {
      showToast('success', res.message);
      onCreated();
    },
    onError: (err) =>
      showToast('error', err instanceof ApiError ? err.message : t.common.networkError),
  });

  return (
    <Modal open onClose={onClose} title={t.schedule.createClassModalTitle}>
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <FormField id="cls-title" label={t.schedule.classTitleLabel} required>
            <input
              id="cls-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Morning Power Yoga"
              className={inputBaseClass}
            />
          </FormField>
          <FormField id="cls-cat" label={t.schedule.classCategoryLabel}>
            <select
              id="cls-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={inputBaseClass}
            >
              <option value="Yoga">Yoga</option>
              <option value="HIIT">HIIT</option>
              <option value="Boxing">Boxing</option>
              <option value="Zumba">Zumba</option>
              <option value="Pilates">Pilates</option>
              <option value="Cycling">Cycling</option>
            </select>
          </FormField>
          <FormField id="cls-trainer" label={t.schedule.trainerLabel}>
            <select
              id="cls-trainer"
              value={trainerId}
              onChange={(e) => setTrainerId(e.target.value)}
              className={inputBaseClass}
            >
              <option value="">{t.schedule.selectTrainerPlaceholder}</option>
              {trainers.map((tr) => (
                <option key={tr.id} value={tr.id}>
                  {tr.fullName} ({tr.specialty})
                </option>
              ))}
            </select>
          </FormField>
          <FormField id="cls-room" label={t.schedule.roomLabel}>
            <input
              id="cls-room"
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              className={inputBaseClass}
            />
          </FormField>
          <FormField id="cls-start" label={t.schedule.startLabel}>
            <input
              id="cls-start"
              type="datetime-local"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className={inputBaseClass}
            />
          </FormField>
          <FormField
            id="cls-end"
            label={t.schedule.endLabel}
            error={invalidTimeOrder ? t.schedule.timeOrderError : undefined}
          >
            <input
              id="cls-end"
              type="datetime-local"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className={inputBaseClass}
            />
          </FormField>
          <FormField id="cls-cap" label={t.schedule.maxCapLabel}>
            <input
              id="cls-cap"
              type="number"
              min={1}
              max={200}
              value={maxCapacity}
              onChange={(e) => setMaxCapacity(Number(e.target.value))}
              className={inputBaseClass}
            />
          </FormField>
          <FormField id="cls-desc" label={t.schedule.descLabel}>
            <input
              id="cls-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={inputBaseClass}
            />
          </FormField>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            {t.common.cancel}
          </Button>
          <Button
            loading={mutation.isPending}
            disabled={!title.trim() || invalidTimeOrder}
            onClick={() => mutation.mutate()}
          >
            {t.schedule.createClassBtn}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function CreatePtBookingModal({
  trainers,
  members,
  selfMemberId,
  onClose,
  onCreated,
}: {
  trainers: Array<{ id: number; fullName: string; specialty: string }>;
  members: Array<{ id: number; fullName: string; username: string; remainingPtSessions?: number }>;
  selfMemberId?: number;
  onClose: () => void;
  onCreated: () => void;
}) {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [trainerId, setTrainerId] = useState('');
  const [userId, setUserId] = useState(selfMemberId ? String(selfMemberId) : '');
  const [startTime, setStartTime] = useState(
    new Date(Date.now() + 2 * 3600 * 1000).toISOString().slice(0, 16)
  );
  const [endTime, setEndTime] = useState(
    new Date(Date.now() + 3 * 3600 * 1000).toISOString().slice(0, 16)
  );
  const [notes, setNotes] = useState('');

  const invalidTimeOrder = Boolean(startTime && endTime && new Date(endTime) <= new Date(startTime));

  const mutation = useMutation({
    mutationFn: () =>
      ptBookingsApi.create({
        trainerId: Number(trainerId),
        userId: Number(userId),
        startTime: new Date(startTime).toISOString(),
        endTime: new Date(endTime).toISOString(),
        workoutNotes: notes || null,
      }),
    onSuccess: (res) => {
      showToast('success', res.message);
      onCreated();
    },
    onError: (err) =>
      showToast('error', err instanceof ApiError ? err.message : t.common.networkError),
  });

  return (
    <Modal open onClose={onClose} title={t.schedule.createPtModalTitle}>
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <FormField id="pt-trainer" label={t.schedule.trainerLabel} required>
            <select
              id="pt-trainer"
              value={trainerId}
              onChange={(e) => setTrainerId(e.target.value)}
              className={inputBaseClass}
            >
              <option value="">{t.schedule.selectTrainerPlaceholder}</option>
              {trainers.map((tr) => (
                <option key={tr.id} value={tr.id}>
                  {tr.fullName} ({tr.specialty})
                </option>
              ))}
            </select>
          </FormField>
          {!selfMemberId ? (
            <FormField id="pt-member" label={t.schedule.selectMemberLabel} required>
              <select
                id="pt-member"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                className={inputBaseClass}
              >
                <option value="">{t.schedule.selectMemberPlaceholder}</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.fullName} ({m.remainingPtSessions ?? 0} PT)
                  </option>
                ))}
              </select>
            </FormField>
          ) : null}
          <FormField id="pt-start" label={t.schedule.startLabel}>
            <input
              id="pt-start"
              type="datetime-local"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className={inputBaseClass}
            />
          </FormField>
          <FormField
            id="pt-end"
            label={t.schedule.endLabel}
            error={invalidTimeOrder ? t.schedule.timeOrderError : undefined}
          >
            <input
              id="pt-end"
              type="datetime-local"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className={inputBaseClass}
            />
          </FormField>
        </div>
        <FormField id="pt-notes" label={t.schedule.workoutNotesLabel}>
          <input
            id="pt-notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={t.schedule.workoutNotesPlaceholder}
            className={inputBaseClass}
          />
        </FormField>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            {t.common.cancel}
          </Button>
          <Button
            loading={mutation.isPending}
            disabled={!trainerId || !userId || invalidTimeOrder}
            onClick={() => mutation.mutate()}
          >
            {t.schedule.bookPtSubmitBtn}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
