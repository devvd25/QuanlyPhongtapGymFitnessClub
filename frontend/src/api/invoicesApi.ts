import { apiRequest } from './http';
import type { InvoiceCreateDto, InvoiceResponseDto, InvoiceUpdateDto } from '../types/invoice';

export const invoicesApi = {
  getAll: (params?: {
    search?: string;
    status?: string;
    userId?: number;
    staffId?: number;
  }) =>
    apiRequest<InvoiceResponseDto[]>('/api/Invoices', {
      query: params,
    }),

  getMine: () => apiRequest<InvoiceResponseDto[]>('/api/Invoices/my'),

  getById: (id: number) => apiRequest<InvoiceResponseDto>(`/api/Invoices/${id}`),

  create: (payload: InvoiceCreateDto) =>
    apiRequest<InvoiceResponseDto>('/api/Invoices', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  update: (id: number, payload: InvoiceUpdateDto) =>
    apiRequest<{ message: string }>(`/api/Invoices/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  delete: (id: number) =>
    apiRequest<{ message: string }>(`/api/Invoices/${id}`, {
      method: 'DELETE',
    }),
};
