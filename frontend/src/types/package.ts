export interface MembershipPackageDto {
  id: number;
  code: string;
  name: string;
  price: number;
  durationMonths: number;
  includedPtSessions: number;
  description?: string | null;
  isActive: boolean;
  createdAt?: string;
}

export interface MembershipPackageCreateDto {
  code: string;
  name: string;
  price: number;
  durationMonths: number;
  includedPtSessions: number;
  description?: string | null;
}

export interface MembershipPackageUpdateDto {
  name?: string;
  price?: number;
  durationMonths?: number;
  includedPtSessions?: number;
  description?: string | null;
  isActive?: boolean;
}
