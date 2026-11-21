import { apiRequest } from './http';
import type { PagedResult } from '../types/api';
import type {
  RenewMembershipDto,
  UserQueryParameters,
  UserRegisterDto,
  UserResponseDto,
  UserUpdateDto,
} from '../types/user';

export const usersApi = {
  getAll: (params: UserQueryParameters) =>
    apiRequest<PagedResult<UserResponseDto>>('/api/Users', {
      query: { ...params },
    }),

  getById: (id: number) => apiRequest<UserResponseDto>(`/api/Users/${id}`),

  register: (payload: UserRegisterDto) =>
    apiRequest<UserResponseDto>('/api/Users/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  update: (id: number, payload: UserUpdateDto) =>
    apiRequest<{ message: string }>(`/api/Users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  renew: (id: number, payload: RenewMembershipDto) =>
    apiRequest<{ message: string; user: UserResponseDto }>(`/api/Users/${id}/renew`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  usePtSession: (id: number) =>
    apiRequest<{ message: string; user: UserResponseDto }>(`/api/Users/${id}/use-pt-session`, {
      method: 'POST',
    }),

  delete: (id: number) =>
    apiRequest<{ message: string }>(`/api/Users/${id}`, {
      method: 'DELETE',
    }),
};
