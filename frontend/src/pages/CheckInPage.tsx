import { useCallback, useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import jsQR from 'jsqr';
import {
  Activity,
  AlertTriangle,
  Camera,
  CameraOff,
  CheckCircle2,
  ImageUp,
  LogOut,
  QrCode,
  ShieldX,
  Users,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { checkInsApi } from '../api/startupApi';
import { ApiError } from '../api/http';
import type { CheckInScanResponse } from '../types/startup';
import { formatDate, formatDateTime } from '../utils/format';
import { AppShell } from '../components/layout/AppShell';
import { BlockCard } from '../components/ui/BlockCard';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { FormField, inputBaseClass } from '../components/ui/FormField';
import { EmptyState, ErrorBanner, SkeletonBlock } from '../components/ui/Feedback';
import { useToast } from '../components/ui/ToastProvider';

function playScanBeep(granted: boolean) {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = granted ? 880 : 280;
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + (granted ? 0.14 : 0.25));
  } catch {
    // Ignore audio context restrictions
  }
}

export function CheckInPage() {
  const { t, lang } = useLanguage();
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [identifier, setIdentifier] = useState('');
  const [checkInType, setCheckInType] = useState('GymFloor');
  const [lastScan, setLastScan] = useState<CheckInScanResponse | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraErr, setCameraErr] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const checkInTypeRef = useRef(checkInType);
  checkInTypeRef.current = checkInType;

  const liveQuery = useQuery({
    queryKey: ['checkins', 'live'],
    queryFn: () => checkInsApi.getLive(),
    refetchInterval: 30_000,
  });

  const historyQuery = useQuery({
    queryKey: ['checkins', 'history'],
    queryFn: () => checkInsApi.getHistory({ limit: 40 }),
  });

  const scanMutation = useMutation({
    mutationFn: (overrideIdentifier?: string) =>
      checkInsApi.scan({
        identifier: (overrideIdentifier ?? identifier).trim(),
        checkInType: checkInTypeRef.current,
      }),
    onSuccess: (res) => {
      setLastScan(res);
      setIdentifier('');
      playScanBeep(res.granted);
      showToast(res.granted ? (res.alreadyCheckedIn ? 'info' : 'success') : 'error', res.message);
      queryClient.invalidateQueries({ queryKey: ['checkins'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
    },
    onError: (err) => {
      setLastScan(null);
      playScanBeep(false);
      showToast('error', err instanceof ApiError ? err.message : t.common.networkError);
    },
  });

  const checkOutMutation = useMutation({
    mutationFn: (id: number) => checkInsApi.checkOut(id),
    onSuccess: (res, id) => {
      showToast('info', res.message);
      setLastScan((prev) => (prev && prev.id === id ? null : prev));
      queryClient.invalidateQueries({ queryKey: ['checkins'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
    },
    onError: (err) => {
      showToast('error', err instanceof ApiError ? err.message : t.common.networkError);
    },
  });

  const stopCamera = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  }, []);

  useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  const startCamera = async () => {
    setCameraErr(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraErr(t.checkin.cameraError);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpen(true);

      // Attach stream after video element renders
      window.setTimeout(() => {
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        void video.play();

        let lastTick = 0;
        const scanFrame = (ts: number) => {
          if (!streamRef.current) return;
          if (ts - lastTick > 160 && video.readyState === video.HAVE_ENOUGH_DATA) {
            lastTick = ts;
            const canvas = canvasRef.current;
            if (canvas && video.videoWidth > 0 && video.videoHeight > 0) {
              canvas.width = video.videoWidth;
              canvas.height = video.videoHeight;
              const ctx = canvas.getContext('2d', { willReadFrequently: true });
              if (ctx) {
                ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const decoded = jsQR(imgData.data, imgData.width, imgData.height, {
                  inversionAttempts: 'dontInvert',
                });
                if (decoded?.data?.trim()) {
                  const code = decoded.data.trim();
                  stopCamera();
                  setIdentifier(code);
                  showToast('info', t.checkin.qrDetectedToast.replace('{code}', code));
                  scanMutation.mutate(code);
                  return;
                }
              }
            }
          }
          rafRef.current = window.requestAnimationFrame(scanFrame);
        };
        rafRef.current = window.requestAnimationFrame(scanFrame);
      }, 60);
    } catch {
      stopCamera();
      setCameraErr(t.checkin.cameraError);
    }
  };

  const handleScanImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0);
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const decoded = jsQR(imgData.data, imgData.width, imgData.height);
        if (decoded?.data?.trim()) {
          const code = decoded.data.trim();
          setIdentifier(code);
          showToast('info', t.checkin.qrDetectedToast.replace('{code}', code));
          scanMutation.mutate(code);
        } else {
          showToast('error', t.checkin.qrImageNotFound);
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) return;
    scanMutation.mutate(identifier.trim());
  };

  const getZoneLabel = (zone: string) => {
    if (zone === 'GymFloor') return t.checkin.zoneGymFloor;
    if (zone === 'PtSession') return t.checkin.zonePtSession;
    if (zone === 'GroupClass') return t.checkin.zoneGroupClass;
    return zone;
  };

  const getStatusLabel = (status: string) => {
    if (status === 'Granted') return t.checkin.statusGranted;
    if (status === 'Denied') return t.checkin.statusDenied;
    return status;
  };

  const live = liveQuery.data;
  const history = historyQuery.data ?? [];

  return (
    <AppShell title={t.checkin.title} subtitle={t.checkin.subtitle}>
      {/* KPI Live Occupancy Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <BlockCard accent="primary">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-[var(--text-muted)]">
              {t.checkin.liveOccupancy}
            </span>
            <Activity className="h-5 w-5 text-[var(--color-primary)]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-4xl font-bold tabular-nums text-white">
            {live?.liveOccupancy ?? 0}
          </p>
        </BlockCard>

        <BlockCard accent="success">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-[var(--text-muted)]">
              {t.checkin.grantedToday}
            </span>
            <CheckCircle2 className="h-5 w-5 text-emerald-400" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-4xl font-bold tabular-nums text-white">
            {live?.todayTotalGranted ?? 0}
          </p>
        </BlockCard>

        <BlockCard accent="warning">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-[var(--text-muted)]">
              {t.checkin.deniedToday}
            </span>
            <ShieldX className="h-5 w-5 text-red-400" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-4xl font-bold tabular-nums text-white">
            {live?.todayTotalDenied ?? 0}
          </p>
        </BlockCard>
      </div>

      {/* Scanner Box + Result */}
      <div className="grid gap-6 lg:grid-cols-12">
        <BlockCard accent="primary" className="space-y-4 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <QrCode className="h-5 w-5 text-[var(--color-primary)]" aria-hidden="true" />
              <h2 className="font-display text-2xl font-bold uppercase text-white">
                {t.checkin.scanCardTitle}
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {cameraOpen ? (
                <Button
                  type="button"
                  size="sm"
                  variant="danger"
                  icon={<CameraOff className="h-4 w-4" />}
                  onClick={stopCamera}
                >
                  {t.checkin.stopCameraBtn}
                </Button>
              ) : (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  icon={<Camera className="h-4 w-4" />}
                  onClick={startCamera}
                >
                  {t.checkin.openCameraBtn}
                </Button>
              )}

              <Button
                type="button"
                size="sm"
                variant="outline"
                icon={<ImageUp className="h-4 w-4" />}
                onClick={() => fileInputRef.current?.click()}
              >
                {t.checkin.scanImageBtn}
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleScanImage}
              />
            </div>
          </div>

          {cameraErr ? (
            <div
              role="alert"
              className="rounded-lg border border-amber-500/50 bg-amber-950/30 p-3 text-xs text-amber-200"
            >
              {cameraErr}
            </div>
          ) : null}

          {cameraOpen ? (
            <div className="space-y-2 rounded-xl border border-[var(--color-primary)]/60 bg-black p-3">
              <div className="relative overflow-hidden rounded-lg bg-zinc-950">
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  className="mx-auto max-h-64 w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <div className="h-40 w-40 rounded-xl border-2 border-[var(--color-primary)] shadow-[0_0_0_9999px_rgba(0,0,0,0.4)]" />
                </div>
              </div>
              <canvas ref={canvasRef} className="hidden" />
              <p className="text-center text-xs text-[var(--text-secondary)]">
                {t.checkin.cameraActiveHint}
              </p>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-4">
            <FormField id="checkin-identifier" label={t.checkin.identifierLabel} required>
              <input
                id="checkin-identifier"
                type="text"
                autoFocus
                autoComplete="off"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="GYM-00001 / minhkhoi / 0901234567"
                className={inputBaseClass}
              />
            </FormField>

            <FormField id="checkin-type" label={t.checkin.accessZoneLabel}>
              <select
                id="checkin-type"
                value={checkInType}
                onChange={(e) => setCheckInType(e.target.value)}
                className={inputBaseClass}
              >
                <option value="GymFloor">{t.checkin.zoneGymFloor}</option>
                <option value="PtSession">{t.checkin.zonePtSession}</option>
                <option value="GroupClass">{t.checkin.zoneGroupClass}</option>
              </select>
            </FormField>

            <Button
              type="submit"
              size="lg"
              loading={scanMutation.isPending}
              className="w-full"
              icon={<QrCode className="h-4 w-4" />}
            >
              {t.checkin.verifyButton}
            </Button>
          </form>

          {lastScan ? (
            <div
              className={`rounded-xl border p-4 ${
                lastScan.granted
                  ? lastScan.alreadyCheckedIn
                    ? 'border-sky-500/60 bg-sky-950/30'
                    : 'border-emerald-500/60 bg-emerald-950/40'
                  : 'border-red-500/60 bg-red-950/40'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  {lastScan.granted ? (
                    <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-400" aria-hidden="true" />
                  ) : (
                    <ShieldX className="h-6 w-6 shrink-0 text-red-400" aria-hidden="true" />
                  )}
                  <div>
                    <p className="font-display text-xl font-bold uppercase text-white">
                      {lastScan.member.fullName} ({lastScan.member.memberCardCode})
                    </p>
                    <p className="text-sm text-[var(--text-secondary)]">{lastScan.message}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {lastScan.alreadyCheckedIn ? (
                    <Badge tone="secondary">{t.checkin.alreadyCheckedInBadge}</Badge>
                  ) : null}
                  <Badge tone={lastScan.granted ? 'success' : 'danger'}>
                    {getStatusLabel(lastScan.status)}
                  </Badge>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2 border-t border-white/10 pt-3 text-xs">
                <div>
                  <span className="text-[var(--text-muted)]">{t.checkin.packageLabel}: </span>
                  <strong className="text-white">{lastScan.member.membershipPackage}</strong>
                </div>
                <div>
                  <span className="text-[var(--text-muted)]">{t.checkin.daysLeftLabel}: </span>
                  <strong className="tabular-nums text-white">
                    {lastScan.daysRemaining} {t.checkin.daysUnit}
                  </strong>
                </div>
                <div>
                  <span className="text-[var(--text-muted)]">{t.checkin.ptLeftLabel}: </span>
                  <strong className="tabular-nums text-white">
                    {lastScan.member.remainingPtSessions}
                  </strong>
                </div>
              </div>

              {lastScan.alreadyCheckedIn ? (
                <div className="mt-3 flex justify-end border-t border-white/10 pt-3">
                  <Button
                    size="sm"
                    variant="outline"
                    loading={checkOutMutation.isPending}
                    icon={<LogOut className="h-3.5 w-3.5" />}
                    onClick={() => checkOutMutation.mutate(lastScan.id)}
                  >
                    {t.checkin.quickCheckOut}
                  </Button>
                </div>
              ) : null}

              {lastScan.expiringSoon ? (
                <div className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                  <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t.checkin.expiringWarning}</span>
                </div>
              ) : null}
            </div>
          ) : null}
        </BlockCard>

        {/* Active Inside Right Now */}
        <BlockCard accent="secondary" className="space-y-4 lg:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold uppercase text-white">
              {t.checkin.currentlyInsideTitle}
            </h2>
            <Badge tone="primary" icon={<Users className="h-3.5 w-3.5" />}>
              {live?.liveOccupancy ?? 0}
            </Badge>
          </div>

          {liveQuery.isLoading ? (
            <SkeletonBlock className="h-40" />
          ) : !live || live.activeCheckIns.length === 0 ? (
            <EmptyState message={t.checkin.noActiveCheckIns} />
          ) : (
            <div className="divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)]">
              {live.activeCheckIns.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-white">{item.userFullName}</p>
                    <p className="truncate text-xs text-[var(--text-muted)]">
                      {item.memberCardCode} · {getZoneLabel(item.checkInType)} ·{' '}
                      {formatDateTime(item.checkInTime, lang)}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    loading={checkOutMutation.isPending}
                    icon={<LogOut className="h-3.5 w-3.5" />}
                    onClick={() => checkOutMutation.mutate(item.id)}
                  >
                    {t.checkin.checkOutBtn}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </BlockCard>
      </div>

      {/* Attendance History */}
      <BlockCard className="space-y-4">
        <h2 className="font-display text-xl font-bold uppercase text-white">
          {t.checkin.recentLogsTitle}
        </h2>
        {historyQuery.error ? (
          <ErrorBanner error={historyQuery.error} onRetry={() => historyQuery.refetch()} />
        ) : historyQuery.isLoading ? (
          <SkeletonBlock className="h-40" />
        ) : history.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-xs uppercase text-[var(--text-muted)]">
                  <th className="whitespace-nowrap py-2.5 pr-3">{t.checkin.colCardCode}</th>
                  <th className="whitespace-nowrap py-2.5 pr-3">{t.checkin.colMember}</th>
                  <th className="whitespace-nowrap py-2.5 pr-3">{t.checkin.colZone}</th>
                  <th className="whitespace-nowrap py-2.5 pr-3">{t.checkin.colStaff}</th>
                  <th className="whitespace-nowrap py-2.5 pr-3">{t.checkin.colStatus}</th>
                  <th className="whitespace-nowrap py-2.5 pr-3">{t.checkin.colCheckIn}</th>
                  <th className="whitespace-nowrap py-2.5">{t.checkin.colCheckOut}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {history.map((log) => (
                  <tr key={log.id} className="hover:bg-[var(--bg-card-elevated)]/60">
                    <td className="whitespace-nowrap py-2.5 pr-3 font-mono text-xs text-[var(--color-primary)]">
                      {log.memberCardCode ?? '—'}
                    </td>
                    <td className="whitespace-nowrap py-2.5 pr-3 font-semibold text-white">
                      {log.userFullName}
                    </td>
                    <td className="whitespace-nowrap py-2.5 pr-3 text-[var(--text-secondary)]">
                      {getZoneLabel(log.checkInType)}
                    </td>
                    <td className="whitespace-nowrap py-2.5 pr-3 text-xs text-[var(--text-muted)]">
                      {log.staffName ?? '—'}
                    </td>
                    <td className="whitespace-nowrap py-2.5 pr-3">
                      <Badge tone={log.status === 'Granted' ? 'success' : 'danger'}>
                        {getStatusLabel(log.status)}
                      </Badge>
                    </td>
                    <td className="whitespace-nowrap py-2.5 pr-3 text-xs tabular-nums text-[var(--text-muted)]">
                      {formatDateTime(log.checkInTime, lang)}
                    </td>
                    <td className="whitespace-nowrap py-2.5 text-xs tabular-nums text-[var(--text-muted)]">
                      {log.checkOutTime ? formatDateTime(log.checkOutTime, lang) : formatDate(null)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </BlockCard>
    </AppShell>
  );
}
