import { apiRequest } from './http';
import type {
  AnalyticsOverviewDto,
  AuditLogDto,
  BodyMetricDto,
  CheckInLogDto,
  CheckInScanResponse,
  EquipmentDto,
  GymClassDto,
  LiveCheckInResponse,
  NotificationDto,
  PromoCodeDto,
  PromoValidateResponse,
  PtBookingDto,
  VietQrResponse,
} from '../types/startup';

export const checkInsApi = {
  getHistory: (params?: { userId?: number; limit?: number }) =>
    apiRequest<CheckInLogDto[]>('/api/CheckIns', { query: params }),
  getLive: () => apiRequest<LiveCheckInResponse>('/api/CheckIns/live'),
  scan: (payload: { identifier: string; staffId?: number | null; checkInType?: string }) =>
    apiRequest<CheckInScanResponse>('/api/CheckIns/scan', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  checkOut: (id: number) =>
    apiRequest<{ message: string; checkOutTime: string }>(`/api/CheckIns/${id}/checkout`, {
      method: 'POST',
    }),
};

export const classesApi = {
  getPublic: () =>
    apiRequest<
      Array<{
        id: number;
        title: string;
        category: string;
        trainerName?: string | null;
        roomName: string;
        startTime: string;
        endTime: string;
        maxCapacity: number;
        enrolledCount: number;
        availableSlots: number;
        description?: string | null;
        status: string;
      }>
    >('/api/Classes/public'),
  getAll: (params?: { category?: string; upcomingOnly?: boolean }) =>
    apiRequest<GymClassDto[]>('/api/Classes', { query: params }),
  create: (payload: {
    title: string;
    category: string;
    trainerId?: number | null;
    roomName: string;
    startTime: string;
    endTime: string;
    maxCapacity: number;
    description?: string | null;
  }) =>
    apiRequest<{ id: number; message: string }>('/api/Classes', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  book: (classId: number, userId?: number) =>
    apiRequest<{ id: number; message: string }>(`/api/Classes/${classId}/book`, {
      method: 'POST',
      body: JSON.stringify({ userId }),
    }),
  cancelBooking: (classId: number, userId?: number) =>
    apiRequest<{ message: string }>(`/api/Classes/${classId}/book`, {
      method: 'DELETE',
      query: userId ? { userId } : undefined,
    }),
  markAttendance: (classId: number, bookingId: number, status: string) =>
    apiRequest<{ message: string }>(`/api/Classes/${classId}/bookings/${bookingId}/attendance`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  delete: (id: number) =>
    apiRequest<{ message: string }>(`/api/Classes/${id}`, { method: 'DELETE' }),
};

export const ptBookingsApi = {
  getAll: (params?: { trainerId?: number; userId?: number; status?: string }) =>
    apiRequest<PtBookingDto[]>('/api/PtBookings', { query: params }),
  create: (payload: {
    trainerId: number;
    userId: number;
    startTime: string;
    endTime: string;
    workoutNotes?: string | null;
  }) =>
    apiRequest<{ id: number; message: string }>('/api/PtBookings', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  complete: (id: number, workoutNotes?: string) =>
    apiRequest<{ message: string; remainingPtSessions: number }>(`/api/PtBookings/${id}/complete`, {
      method: 'POST',
      body: JSON.stringify({ workoutNotes }),
    }),
  cancel: (id: number) =>
    apiRequest<{ message: string }>(`/api/PtBookings/${id}/cancel`, { method: 'POST' }),
};

export const promoCodesApi = {
  getAll: (activeOnly?: boolean) =>
    apiRequest<PromoCodeDto[]>('/api/PromoCodes', {
      query: activeOnly !== undefined ? { activeOnly } : undefined,
    }),
  validate: (code: string, orderAmount: number) =>
    apiRequest<PromoValidateResponse>('/api/PromoCodes/validate', {
      method: 'POST',
      body: JSON.stringify({ code, orderAmount }),
    }),
  create: (payload: {
    code: string;
    description?: string | null;
    discountType: string;
    discountValue: number;
    minOrderAmount: number;
    maxUsage: number;
    validFrom: string;
    validTo: string;
  }) =>
    apiRequest<PromoCodeDto>('/api/PromoCodes', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  toggle: (id: number) =>
    apiRequest<{ id: number; isActive: boolean; message: string }>(`/api/PromoCodes/${id}/toggle`, {
      method: 'PATCH',
    }),
  delete: (id: number) =>
    apiRequest<{ message: string }>(`/api/PromoCodes/${id}`, { method: 'DELETE' }),
};

export const paymentsApi = {
  getVietQr: (invoiceId: number) =>
    apiRequest<VietQrResponse>(`/api/Payments/vietqr/${invoiceId}`),
  triggerWebhook: (payload: {
    invoiceCode: string;
    paidAmount: number;
    paymentReference?: string;
  }) =>
    apiRequest<{ message: string; invoiceCode: string; status: string }>('/api/Payments/webhook', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

export const bodyMetricsApi = {
  getByUser: (userId: number) =>
    apiRequest<BodyMetricDto[]>('/api/BodyMetrics', { query: { userId } }),
  create: (payload: {
    userId: number;
    heightCm: number;
    weightKg: number;
    bodyFatPercent?: number | null;
    muscleMassKg?: number | null;
    notes?: string | null;
  }) =>
    apiRequest<BodyMetricDto>('/api/BodyMetrics', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  delete: (id: number) =>
    apiRequest<{ message: string }>(`/api/BodyMetrics/${id}`, { method: 'DELETE' }),
};

export const equipmentsApi = {
  getAll: (params?: { search?: string; status?: string; category?: string }) =>
    apiRequest<EquipmentDto[]>('/api/Equipments', { query: params }),
  create: (payload: {
    name: string;
    code: string;
    category: string;
    brand?: string | null;
    location: string;
    status: string;
    nextMaintenanceDate?: string | null;
    notes?: string | null;
  }) =>
    apiRequest<EquipmentDto>('/api/Equipments', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateStatus: (
    id: number,
    payload: {
      status: string;
      lastMaintenanceDate?: string | null;
      nextMaintenanceDate?: string | null;
      notes?: string | null;
    }
  ) =>
    apiRequest<{ message: string }>(`/api/Equipments/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  delete: (id: number) =>
    apiRequest<{ message: string }>(`/api/Equipments/${id}`, { method: 'DELETE' }),
};

export const notificationsApi = {
  getMine: (limit = 30) =>
    apiRequest<{ unreadCount: number; items: NotificationDto[] }>('/api/Notifications', {
      query: { limit },
    }),
  markRead: (id: number) =>
    apiRequest<{ message: string }>(`/api/Notifications/${id}/read`, { method: 'PATCH' }),
  markAllRead: () =>
    apiRequest<{ message: string }>('/api/Notifications/read-all', { method: 'PATCH' }),
};

export const auditLogsApi = {
  getAll: (params?: { actionFilter?: string; limit?: number }) =>
    apiRequest<AuditLogDto[]>('/api/AuditLogs', { query: params }),
};

export const analyticsApi = {
  getOverview: () => apiRequest<AnalyticsOverviewDto>('/api/Analytics/overview'),
  getPublicPulse: () =>
    apiRequest<{
      membersCount: number;
      trainersCount: number;
      productsCount: number;
      invoicesCount: number;
    }>('/api/Analytics/public-pulse'),
};
