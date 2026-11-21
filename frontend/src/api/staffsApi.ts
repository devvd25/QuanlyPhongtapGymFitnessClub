import { apiRequest } from './http';
import type { StaffCreateDto, StaffResponseDto, StaffUpdateDto } from '../types/staff';

export const staffsApi = {
  getAll: (params?: { search?: string; workShift?: string; isOnDuty?: boolean }) =>
    apiRequest<StaffResponseDto[]>('/api/Staffs', {
      query: params,
    }),

  getById: (id: number) => apiRequest<StaffResponseDto>(`/api/Staffs/${id}`),

  create: (payload: StaffCreateDto) =>
    apiRequest<StaffResponseDto>('/api/Staffs', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  update: (id: number, payload: StaffUpdateDto) =>
    apiRequest<{ message: string }>(`/api/Staffs/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  toggleDuty: (id: number) =>
    apiRequest<{ message: string; isOnDuty: boolean }>(`/api/Staffs/${id}/toggle-duty`, {
      method: 'PATCH',
    }),

  delete: (id: number) =>
    apiRequest<{ message: string }>(`/api/Staffs/${id}`, {
      method: 'DELETE',
    }),
};
