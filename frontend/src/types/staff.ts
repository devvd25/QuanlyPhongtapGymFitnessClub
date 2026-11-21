export const WORK_SHIFTS = ['Morning', 'Afternoon', 'Evening', 'FullDay'] as const;
export type WorkShiftType = (typeof WORK_SHIFTS)[number];

export interface StaffResponseDto {
  id: number;
  username: string;
  fullName: string;
  email: string;
  phone: string;
  gender: string;
  dateOfBirth?: string | null;
  workShift: string;
  counterNumber: number;
  department: string;
  hireDate: string;
  isOnDuty: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface StaffCreateDto {
  username: string;
  fullName: string;
  email: string;
  phone: string;
  gender: string;
  dateOfBirth?: string | null;
  workShift: string;
  counterNumber: number;
  department: string;
}

export interface StaffUpdateDto {
  fullName?: string;
  email?: string;
  phone?: string;
  workShift?: string;
  counterNumber?: number;
  department?: string;
  isOnDuty?: boolean;
  isActive?: boolean;
}
