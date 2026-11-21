import { apiRequest } from './http';
import type {
  MembershipPackageCreateDto,
  MembershipPackageDto,
  MembershipPackageUpdateDto,
} from '../types/package';

export const packagesApi = {
  getAll: (activeOnly?: boolean) =>
    apiRequest<MembershipPackageDto[]>('/api/MembershipPackages', {
      query: activeOnly !== undefined ? { activeOnly } : undefined,
    }),

  getById: (id: number) => apiRequest<MembershipPackageDto>(`/api/MembershipPackages/${id}`),

  create: (payload: MembershipPackageCreateDto) =>
    apiRequest<MembershipPackageDto>('/api/MembershipPackages', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  update: (id: number, payload: MembershipPackageUpdateDto) =>
    apiRequest<{ message: string }>(`/api/MembershipPackages/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  delete: (id: number) =>
    apiRequest<{ message: string }>(`/api/MembershipPackages/${id}`, {
      method: 'DELETE',
    }),
};
