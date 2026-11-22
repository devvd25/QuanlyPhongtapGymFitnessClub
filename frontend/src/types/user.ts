export type MembershipPackage = 'Basic' | 'VIP' | 'Diamond';
export type MembershipStatus = 'Active' | 'Expired' | 'Suspended';
export type GenderOption = 'Male' | 'Female' | 'Other';

export interface UserResponseDto {
  id: number;
  username: string;
  email: string;
  fullName: string;
  phone: string;
  gender?: string;
  dateOfBirth?: string | null;
  address?: string | null;
  heightCm?: number | null;
  weightKg?: number | null;
  healthNotes?: string | null;
  fitnessGoal?: string | null;
  membershipPackage: string;
  membershipStatus: string;
  membershipStartDate?: string | null;
  membershipEndDate?: string | null;
  remainingPtSessions?: number;
  assignedTrainerId?: number | null;
  assignedTrainerName?: string | null;
  isActive: boolean;
  createdAt: string;
  lastLoginAt?: string | null;
}

export interface UserRegisterDto {
  email: string;
  username: string;
  password: string;
  fullName: string;
  phone: string;
  gender: GenderOption | string;
  dateOfBirth?: string | null;
  address?: string | null;
  heightCm?: number | null;
  weightKg?: number | null;
  healthNotes?: string | null;
  fitnessGoal?: string | null;
  membershipPackage: MembershipPackage | string;
}

export interface UserUpdateDto {
  fullName?: string;
  email?: string;
  phone?: string;
  address?: string | null;
  heightCm?: number | null;
  weightKg?: number | null;
  fitnessGoal?: string | null;
  healthNotes?: string | null;
  membershipPackage?: MembershipPackage | string;
  membershipStatus?: MembershipStatus | string;
  remainingPtSessions?: number;
  isActive?: boolean;
}

export interface RenewMembershipDto {
  packageCode: string;
  promoCode?: string | null;
  paymentMethod?: string;
  createInvoice?: boolean;
}

export interface UserQueryParameters {
  pageNumber?: number;
  pageSize?: number;
  searchTerm?: string;
  role?: string;
  sortBy?: 'username' | 'email' | 'createdat';
  isDescending?: boolean;
}
