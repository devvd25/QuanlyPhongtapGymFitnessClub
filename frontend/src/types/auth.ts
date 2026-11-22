export type UserRole = 'Admin' | 'Staff' | 'Trainer' | 'Member' | string;

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  refreshToken?: string;
  userId?: number;
  username?: string;
  fullName?: string;
  role?: UserRole;
  expiresAt?: string;
  message?: string;
}

export interface JwtUser {
  sub: string;
  name: string;
  fullName?: string;
  role: UserRole;
  exp: number;
}
