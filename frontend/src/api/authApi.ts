import { apiRequest } from './http';
import type { LoginRequest, LoginResponse } from '../types/auth';

export const authApi = {
  login: (payload: LoginRequest) =>
    apiRequest<LoginResponse>('/api/Auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  refresh: (refreshToken: string) =>
    apiRequest<LoginResponse>('/api/Auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    }),

  revoke: (refreshToken: string) =>
    apiRequest<{ message: string }>('/api/Auth/revoke', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    }),

  changePassword: (payload: { currentPassword: string; newPassword: string }) =>
    apiRequest<{ message: string }>('/api/Auth/change-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  me: () => apiRequest<Record<string, unknown>>('/api/Auth/me'),
};
