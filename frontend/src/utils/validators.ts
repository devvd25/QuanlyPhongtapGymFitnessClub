import { z } from 'zod';
import type { TranslationDictionary } from '../i18n/vi';

const PHONE_REGEX = /^[+]?[\d\s().-]{7,15}$/;
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
export const ALLOWED_FILE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.pdf', '.docx'];

function calculateAge(dobString: string): number | null {
  const dob = new Date(dobString);
  if (Number.isNaN(dob.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age;
}

export function validateUploadFile(file: File | null | undefined, t: TranslationDictionary): string | null {
  if (!file || file.size === 0) {
    return t.validation.fileEmpty;
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return t.validation.fileTooLarge;
  }
  const dotIdx = file.name.lastIndexOf('.');
  const ext = dotIdx >= 0 ? file.name.slice(dotIdx).toLowerCase() : '';
  if (!ext || !ALLOWED_FILE_EXTENSIONS.includes(ext)) {
    return t.validation.fileUnsupportedType;
  }
  return null;
}

export function buildLoginSchema(t: TranslationDictionary) {
  return z.object({
    username: z.string().trim().min(1, t.validation.required).max(50, t.validation.usernameMax),
    password: z.string().min(1, t.validation.required).max(100, t.validation.passwordMax),
  });
}

export function buildMemberRegisterSchema(t: TranslationDictionary) {
  return z.object({
    username: z
      .string()
      .trim()
      .min(3, t.validation.usernameMin)
      .max(50, t.validation.usernameMax),
    email: z
      .string()
      .trim()
      .min(1, t.validation.required)
      .email(t.validation.emailInvalid)
      .max(100),
    password: z
      .string()
      .min(6, t.validation.passwordMin)
      .max(100, t.validation.passwordMax),
    fullName: z
      .string()
      .trim()
      .min(1, t.validation.required)
      .max(100, t.validation.fullNameMax),
    phone: z
      .string()
      .trim()
      .min(1, t.validation.required)
      .max(15, t.validation.phoneMax)
      .regex(PHONE_REGEX, t.validation.phoneInvalid),
    gender: z.string().default('Male'),
    dateOfBirth: z
      .string()
      .optional()
      .nullable()
      .refine(
        (val) => {
          if (!val) return true;
          const age = calculateAge(val);
          return age !== null && age >= 10 && age <= 100;
        },
        { message: t.validation.ageRangeMember }
      ),
    address: z.string().max(200, t.validation.addressMax).optional().nullable(),
    heightCm: z.preprocess(
      (v) => (v === '' || v === null || v === undefined ? undefined : Number(v)),
      z
        .number({ invalid_type_error: t.validation.heightRange })
        .min(50, t.validation.heightRange)
        .max(250, t.validation.heightRange)
        .optional()
    ),
    weightKg: z.preprocess(
      (v) => (v === '' || v === null || v === undefined ? undefined : Number(v)),
      z
        .number({ invalid_type_error: t.validation.weightRange })
        .min(20, t.validation.weightRange)
        .max(300, t.validation.weightRange)
        .optional()
    ),
    fitnessGoal: z.string().max(200).optional().nullable(),
    healthNotes: z.string().max(500).optional().nullable(),
    membershipPackage: z.string().default('Basic'),
  });
}

export function buildMemberUpdateSchema(t: TranslationDictionary) {
  return z.object({
    fullName: z.string().trim().min(1, t.validation.required).max(100, t.validation.fullNameMax),
    email: z.string().trim().email(t.validation.emailInvalid).max(100),
    phone: z
      .string()
      .trim()
      .min(1, t.validation.required)
      .max(15, t.validation.phoneMax)
      .regex(PHONE_REGEX, t.validation.phoneInvalid),
    heightCm: z.preprocess(
      (v) => (v === '' || v === null || v === undefined ? undefined : Number(v)),
      z.number().min(50, t.validation.heightRange).max(250, t.validation.heightRange).optional()
    ),
    weightKg: z.preprocess(
      (v) => (v === '' || v === null || v === undefined ? undefined : Number(v)),
      z.number().min(20, t.validation.weightRange).max(300, t.validation.weightRange).optional()
    ),
    remainingPtSessions: z.preprocess(
      (v) => (v === '' || v === null || v === undefined ? undefined : Number(v)),
      z.number().int().min(0).max(1000).optional()
    ),
    membershipPackage: z.string().min(1, t.validation.required),
    membershipStatus: z.string().min(1, t.validation.required),
    isActive: z.boolean(),
  });
}

export function buildTrainerCreateSchema(t: TranslationDictionary) {
  return z.object({
    username: z.string().trim().min(3, t.validation.usernameMin).max(50, t.validation.usernameMax),
    fullName: z.string().trim().min(1, t.validation.required).max(100, t.validation.fullNameMax),
    email: z.string().trim().min(1, t.validation.required).email(t.validation.emailInvalid).max(100),
    phone: z
      .string()
      .trim()
      .min(1, t.validation.required)
      .max(15, t.validation.phoneMax)
      .regex(PHONE_REGEX, t.validation.phoneInvalid),
    gender: z.string().default('Male'),
    dateOfBirth: z
      .string()
      .optional()
      .nullable()
      .refine(
        (val) => {
          if (!val) return true;
          const age = calculateAge(val);
          return age !== null && age >= 18 && age <= 60;
        },
        { message: t.validation.ageRangeTrainer }
      ),
    specialty: z.string().min(1, t.validation.required),
    certifications: z.string().max(200).default(''),
    hourlyRate: z.coerce
      .number()
      .min(100000, t.validation.hourlyRateRange)
      .max(5000000, t.validation.hourlyRateRange),
    maxMembers: z.coerce
      .number()
      .int()
      .min(2, t.validation.maxMembersRange)
      .max(50, t.validation.maxMembersRange)
      .refine((n) => n % 2 === 0, { message: t.validation.maxMembersEven }),
  });
}

export function buildTrainerUpdateSchema(t: TranslationDictionary) {
  return z.object({
    fullName: z.string().trim().min(1, t.validation.required).max(100, t.validation.fullNameMax),
    email: z.string().trim().email(t.validation.emailInvalid).max(100),
    phone: z
      .string()
      .trim()
      .min(1, t.validation.required)
      .max(15, t.validation.phoneMax)
      .regex(PHONE_REGEX, t.validation.phoneInvalid),
    specialty: z.string().min(1, t.validation.required),
    certifications: z.string().max(200).default(''),
    hourlyRate: z.coerce
      .number()
      .min(100000, t.validation.hourlyRateRange)
      .max(5000000, t.validation.hourlyRateRange),
    maxMembers: z.coerce
      .number()
      .int()
      .min(2, t.validation.maxMembersRange)
      .max(50, t.validation.maxMembersRange)
      .refine((n) => n % 2 === 0, { message: t.validation.maxMembersEven }),
    isActive: z.boolean(),
  });
}

export function buildStaffCreateSchema(t: TranslationDictionary) {
  return z.object({
    username: z.string().trim().min(3, t.validation.usernameMin).max(50, t.validation.usernameMax),
    fullName: z.string().trim().min(1, t.validation.required).max(100, t.validation.fullNameMax),
    email: z.string().trim().min(1, t.validation.required).email(t.validation.emailInvalid).max(100),
    phone: z
      .string()
      .trim()
      .min(1, t.validation.required)
      .max(15, t.validation.phoneMax)
      .regex(PHONE_REGEX, t.validation.phoneInvalid),
    gender: z.string().default('Female'),
    dateOfBirth: z
      .string()
      .optional()
      .nullable()
      .refine(
        (val) => {
          if (!val) return true;
          const age = calculateAge(val);
          return age !== null && age >= 18 && age <= 65;
        },
        { message: t.validation.ageRangeStaff }
      ),
    workShift: z.string().min(1, t.validation.required),
    counterNumber: z.coerce
      .number()
      .int()
      .min(1, t.validation.counterRange)
      .max(20, t.validation.counterRange),
    department: z.string().trim().min(1, t.validation.required).max(50),
  });
}

export function buildStaffUpdateSchema(t: TranslationDictionary) {
  return z.object({
    fullName: z.string().trim().min(1, t.validation.required).max(100, t.validation.fullNameMax),
    email: z.string().trim().email(t.validation.emailInvalid).max(100),
    phone: z
      .string()
      .trim()
      .min(1, t.validation.required)
      .max(15, t.validation.phoneMax)
      .regex(PHONE_REGEX, t.validation.phoneInvalid),
    workShift: z.string().min(1, t.validation.required),
    counterNumber: z.coerce
      .number()
      .int()
      .min(1, t.validation.counterRange)
      .max(20, t.validation.counterRange),
    department: z.string().trim().min(1, t.validation.required).max(50),
    isOnDuty: z.boolean(),
    isActive: z.boolean(),
  });
}

export function buildProductSchema(t: TranslationDictionary) {
  return z.object({
    name: z.string().trim().min(1, t.validation.required).max(100),
    description: z.string().max(500).optional().nullable(),
    price: z.coerce
      .number()
      .min(100, t.validation.priceRange)
      .max(100000000, t.validation.priceRange),
    stockQuantity: z.coerce
      .number()
      .int()
      .min(0, t.validation.stockRange)
      .max(100000, t.validation.stockRange),
    category: z.string().min(1, t.validation.required).max(50),
    imageUrl: z.string().max(500).optional().nullable(),
    isActive: z.boolean().optional(),
  });
}

export function buildPackageSchema(t: TranslationDictionary) {
  return z.object({
    code: z.string().trim().min(1, t.validation.required).max(30),
    name: z.string().trim().min(1, t.validation.required).max(100),
    price: z.coerce
      .number()
      .min(0, t.validation.priceRange)
      .max(100000000, t.validation.priceRange),
    durationMonths: z.coerce.number().int().min(1, t.validation.required).max(60),
    includedPtSessions: z.coerce.number().int().min(0).max(500),
    description: z.string().max(500).optional().nullable(),
    isActive: z.boolean().optional(),
  });
}
