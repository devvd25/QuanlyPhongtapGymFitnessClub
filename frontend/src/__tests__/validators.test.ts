import { describe, expect, it } from 'vitest';
import {
  buildMemberRegisterSchema,
  buildTrainerCreateSchema,
  buildStaffCreateSchema,
  buildPackageSchema,
  validateUploadFile,
} from '../utils/validators';
import { calculateBmi, formatDateTime, formatPackageOptionLabel } from '../utils/format';
import { viDict } from '../i18n/vi';

describe('trainer validation matching Backend rules (no redundant password required)', () => {
  const schema = buildTrainerCreateSchema(viDict);

  it('rejects odd maxMembers and age outside 18-60', () => {
    const tooYoungDob = new Date(new Date().getFullYear() - 16, 0, 1).toISOString().slice(0, 10);
    const result = schema.safeParse({
      username: 'pt_test',
      fullName: 'Nguyen Van PT',
      email: 'pt@example.com',
      phone: '0901234567',
      gender: 'Male',
      dateOfBirth: tooYoungDob,
      specialty: 'Gym',
      certifications: 'NASM',
      hourlyRate: 300000,
      maxMembers: 7,
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const paths = result.error.issues.map((i) => i.path[0]);
      expect(paths).toContain('maxMembers');
      expect(paths).toContain('dateOfBirth');
    }
  });

  it('accepts valid trainer without password field', () => {
    const validDob = new Date(new Date().getFullYear() - 25, 0, 1).toISOString().slice(0, 10);
    const result = schema.safeParse({
      username: 'pt_valid',
      fullName: 'Tran Huu PT',
      email: 'ptvalid@example.com',
      phone: '0901234568',
      gender: 'Male',
      dateOfBirth: validDob,
      specialty: 'Boxing',
      certifications: 'ACE',
      hourlyRate: 450000,
      maxMembers: 12,
    });

    expect(result.success).toBe(true);
  });
});

describe('staff validation matching Backend rules (no redundant password required)', () => {
  const schema = buildStaffCreateSchema(viDict);

  it('rejects counterNumber outside 1..20', () => {
    const result = schema.safeParse({
      username: 'staff1',
      fullName: 'Le Thu Ngan',
      email: 'staff@example.com',
      phone: '0901234569',
      gender: 'Female',
      workShift: 'Morning',
      counterNumber: 25,
      department: 'Reception',
    });

    expect(result.success).toBe(false);
  });

  it('accepts valid staff without password field', () => {
    const result = schema.safeParse({
      username: 'staff_valid',
      fullName: 'Le Thu Ngan',
      email: 'staff@example.com',
      phone: '0901234569',
      gender: 'Female',
      workShift: 'Morning',
      counterNumber: 2,
      department: 'Reception',
    });

    expect(result.success).toBe(true);
  });
});

describe('membership package validation and dynamic label formatting', () => {
  it('validates membership package schema', () => {
    const schema = buildPackageSchema(viDict);
    expect(
      schema.safeParse({
        code: 'VIP',
        name: 'Gói VIP',
        price: 800000,
        durationMonths: 3,
        includedPtSessions: 6,
        description: 'Gói nâng cao 3 tháng kèm 6 buổi PT',
        isActive: true,
      }).success
    ).toBe(true);

    expect(
      schema.safeParse({
        code: '',
        name: '',
        price: -10,
        durationMonths: 0,
        includedPtSessions: -1,
      }).success
    ).toBe(false);
  });

  it('formats dynamic package label with price, duration, and PT sessions', () => {
    const labelVi = formatPackageOptionLabel(
      {
        id: 2,
        code: 'VIP',
        name: 'Gói VIP',
        price: 800000,
        durationMonths: 3,
        includedPtSessions: 6,
        description: '',
        isActive: true,
      },
      'vi'
    );
    expect(labelVi).toContain('Gói VIP');
    expect(labelVi).toContain('800.000');
    expect(labelVi).toContain('3');
    expect(labelVi).toContain('6 PT');
  });
});

describe('BMI calculation helper', () => {
  it('calculates BMI value and category accurately', () => {
    const normal = calculateBmi(170, 65);
    expect(normal).not.toBeNull();
    expect(normal?.bmi).toBeCloseTo(22.5, 1);
    expect(normal?.category).toBe('normal');

    expect(calculateBmi(null, 65)).toBeNull();
    expect(calculateBmi(170, undefined)).toBeNull();
  });
});

describe('upload file validation (10MB & extension whitelist)', () => {
  it('accepts valid image, pdf, and docx under 10MB', () => {
    const png = new File([new Uint8Array(1024)], 'avatar.png', { type: 'image/png' });
    const pdf = new File([new Uint8Array(1024)], 'contract.pdf', { type: 'application/pdf' });
    const docx = new File([new Uint8Array(1024)], 'plan.docx', {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });

    expect(validateUploadFile(png, viDict)).toBeNull();
    expect(validateUploadFile(pdf, viDict)).toBeNull();
    expect(validateUploadFile(docx, viDict)).toBeNull();
  });

  it('rejects unsupported extension and files > 10MB', () => {
    const exe = new File([new Uint8Array(100)], 'virus.exe', { type: 'application/octet-stream' });
    const huge = new File([new Uint8Array(10)], 'huge.png', { type: 'image/png' });
    Object.defineProperty(huge, 'size', { value: 11 * 1024 * 1024 });

    expect(validateUploadFile(exe, viDict)).not.toBeNull();
    expect(validateUploadFile(huge, viDict)).not.toBeNull();
  });
});

describe('API UTC timestamp formatting', () => {
  it('treats timezone-naive SQL Server ISO timestamps as UTC', () => {
    expect(formatDateTime('2026-11-25T09:31:00', 'vi')).toBe(
      formatDateTime('2026-11-25T09:31:00Z', 'vi')
    );
  });
});

describe('member registration validation', () => {
  const schema = buildMemberRegisterSchema(viDict);

  it('rejects future dateOfBirth and produces localized error for non-numeric heightCm', () => {
    const res = schema.safeParse({
      username: 'newmember',
      email: 'newmember@example.com',
      password: 'Password123',
      fullName: 'Trần Minh Quân',
      phone: '0905123456',
      gender: 'Male',
      dateOfBirth: '2099-01-01',
      heightCm: 'abc',
      membershipPackage: 'Basic',
    });

    expect(res.success).toBe(false);
    if (!res.success) {
      const dobIssue = res.error.issues.find((i) => i.path[0] === 'dateOfBirth');
      const heightIssue = res.error.issues.find((i) => i.path[0] === 'heightCm');
      expect(dobIssue).toBeDefined();
      expect(heightIssue).toBeDefined();
      expect(heightIssue?.message).not.toContain('Expected number');
    }
  });
});
