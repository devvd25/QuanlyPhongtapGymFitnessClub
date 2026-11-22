export interface CheckInLogDto {
  id: number;
  userId?: number | null;
  userFullName: string;
  username?: string | null;
  membershipPackage?: string | null;
  memberCardCode?: string | null;
  staffId?: number | null;
  staffName?: string | null;
  checkInTime: string;
  checkOutTime?: string | null;
  checkInType: string;
  status: 'Granted' | 'Denied' | string;
  note?: string | null;
}

export interface LiveCheckInResponse {
  liveOccupancy: number;
  todayTotalGranted: number;
  todayTotalDenied: number;
  peakHours: Array<{ hour: string; count: number }>;
  activeCheckIns: Array<{
    id: number;
    userId?: number | null;
    userFullName: string;
    memberCardCode?: string | null;
    membershipPackage?: string | null;
    checkInTime: string;
    checkInType: string;
  }>;
}

export interface CheckInScanResponse {
  id: number;
  granted: boolean;
  alreadyCheckedIn?: boolean;
  status: string;
  message: string;
  daysRemaining: number;
  expiringSoon: boolean;
  member: {
    id: number;
    fullName: string;
    username: string;
    memberCardCode: string;
    membershipPackage: string;
    membershipStatus: string;
    membershipEndDate?: string | null;
    remainingPtSessions: number;
    assignedTrainerName?: string | null;
  };
  checkInTime: string;
}

export interface GymClassBookingDto {
  id: number;
  userId: number;
  userFullName?: string | null;
  username?: string | null;
  status: string;
  bookedAt: string;
}

export interface GymClassDto {
  id: number;
  title: string;
  category: string;
  trainerId?: number | null;
  trainerName?: string | null;
  roomName: string;
  startTime: string;
  endTime: string;
  maxCapacity: number;
  enrolledCount: number;
  availableSlots: number;
  description?: string | null;
  status: string;
  bookings: GymClassBookingDto[];
}

export interface PtBookingDto {
  id: number;
  trainerId: number;
  trainerName: string;
  trainerSpecialty: string;
  userId: number;
  userFullName: string;
  remainingPtSessions: number;
  startTime: string;
  endTime: string;
  status: 'Scheduled' | 'Completed' | 'Cancelled' | string;
  workoutNotes?: string | null;
  createdAt: string;
  completedAt?: string | null;
}

export interface PromoCodeDto {
  id: number;
  code: string;
  description?: string | null;
  discountType: 'Percent' | 'FixedAmount' | string;
  discountValue: number;
  minOrderAmount: number;
  maxUsage: number;
  usedCount: number;
  validFrom: string;
  validTo: string;
  isActive: boolean;
  createdAt: string;
}

export interface PromoValidateResponse {
  valid: boolean;
  code: string;
  discountType: string;
  discountValue: number;
  discountAmount: number;
  finalAmount: number;
  message: string;
}

export interface VietQrResponse {
  invoiceId: number;
  invoiceCode: string;
  status: string;
  bankId: string;
  accountNo: string;
  accountName: string;
  amount: number;
  transferContent: string;
  qrImageUrl: string;
}

export interface BodyMetricDto {
  id: number;
  userId: number;
  recordedAt: string;
  heightCm: number;
  weightKg: number;
  bodyFatPercent?: number | null;
  muscleMassKg?: number | null;
  bmi: number;
  notes?: string | null;
}

export interface EquipmentDto {
  id: number;
  name: string;
  code: string;
  category: string;
  brand?: string | null;
  location: string;
  status: 'Operational' | 'Maintenance' | 'Broken' | string;
  purchaseDate?: string | null;
  lastMaintenanceDate?: string | null;
  nextMaintenanceDate?: string | null;
  notes?: string | null;
  createdAt: string;
}

export interface NotificationDto {
  id: number;
  targetUsername?: string | null;
  targetRole: string;
  title: string;
  message: string;
  type: 'Info' | 'Warning' | 'Success' | 'Alert' | string;
  isRead: boolean;
  createdAt: string;
}

export interface AuditLogDto {
  id: number;
  actorUsername: string;
  actorRole: string;
  action: string;
  entityName: string;
  entityId?: string | null;
  details?: string | null;
  ipAddress?: string | null;
  createdAt: string;
}

export interface AnalyticsOverviewDto {
  totalRevenue: number;
  monthlyRevenue: number;
  membershipRevenue: number;
  retailRevenue: number;
  liveOccupancy: number;
  todayCheckInsCount: number;
  expiringSoonCount: number;
  activeClassesCount: number;
  equipmentIssuesCount: number;
  activePromosCount: number;
  revenueTrend: Array<{ date: string; membership: number; retail: number; total: number }>;
  peakHours: Array<{ hour: string; visits: number }>;
  packageDistribution: Array<{ package: string; count: number }>;
  expiringMembers: Array<{
    id: number;
    fullName: string;
    username: string;
    phone: string;
    membershipPackage: string;
    membershipEndDate: string;
  }>;
}
