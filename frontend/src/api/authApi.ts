import { apiRequest } from './http';
import type { LoginRequest, LoginResponse } from '../types/auth';

export const authApi = {
  login: (payload: LoginRequest) =>
    apiRequest<LoginResponse>('/api/Users/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
