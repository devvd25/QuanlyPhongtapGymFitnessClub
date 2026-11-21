export const TRAINER_SPECIALTIES = [
  'Gym',
  'Fitness',
  'Bodybuilding',
  'Yoga',
  'Boxing',
  'Pilates',
] as const;

export type TrainerSpecialty = (typeof TRAINER_SPECIALTIES)[number];

export interface TrainerResponseDto {
  id: number;
  username: string;
  fullName: string;
  email: string;
  phone: string;
  gender: string;
  dateOfBirth?: string | null;
  specialty: string;
  certifications: string;
  rating: number;
  hourlyRate: number;
  maxMembers: number;
  currentMembersCount: number;
  assignedMemberIds: number[];
  isActive: boolean;
  createdAt: string;
}

export interface TrainerCreateDto {
  username: string;
  fullName: string;
  email: string;
  phone: string;
  gender: string;
  dateOfBirth?: string | null;
  specialty: string;
  certifications: string;
  hourlyRate: number;
  maxMembers: number;
}

export interface TrainerUpdateDto {
  fullName?: string;
  email?: string;
  phone?: string;
  specialty?: string;
  certifications?: string;
  hourlyRate?: number;
  maxMembers?: number;
  isActive?: boolean;
}
