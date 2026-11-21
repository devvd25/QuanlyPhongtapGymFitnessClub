import { apiRequest } from './http';
import type {
  TrainerCreateDto,
  TrainerResponseDto,
  TrainerUpdateDto,
} from '../types/trainer';
import type { UserResponseDto } from '../types/user';

export const trainersApi = {
  getAll: (params?: { search?: string; specialty?: string }) =>
    apiRequest<TrainerResponseDto[]>('/api/Trainers', {
      query: params,
    }),

  getById: (id: number) => apiRequest<TrainerResponseDto>(`/api/Trainers/${id}`),

  create: (payload: TrainerCreateDto) =>
    apiRequest<TrainerResponseDto>('/api/Trainers', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  update: (id: number, payload: TrainerUpdateDto) =>
    apiRequest<{ message: string }>(`/api/Trainers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  delete: (id: number) =>
    apiRequest<{ message: string }>(`/api/Trainers/${id}`, {
      method: 'DELETE',
    }),

  getMembers: (id: number) => apiRequest<UserResponseDto[]>(`/api/Trainers/${id}/members`),

  assignMember: (trainerId: number, memberId: number) =>
    apiRequest<{ message: string }>(`/api/Trainers/${trainerId}/members/${memberId}`, {
      method: 'POST',
    }),

  unassignMember: (trainerId: number, memberId: number) =>
    apiRequest<{ message: string }>(`/api/Trainers/${trainerId}/members/${memberId}`, {
      method: 'DELETE',
    }),
};
