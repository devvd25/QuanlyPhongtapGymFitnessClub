import { apiRequest } from './http';
import type { Product, ProductCreateDto, ProductUpdateDto } from '../types/product';

export const productsApi = {
  getAll: (params?: { search?: string; category?: string; inStock?: boolean }) =>
    apiRequest<Product[]>('/api/Products', {
      query: params,
    }),

  getById: (id: number) => apiRequest<Product>(`/api/Products/${id}`),

  create: (payload: ProductCreateDto) =>
    apiRequest<Product>('/api/Products', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  update: (id: number, payload: ProductUpdateDto) =>
    apiRequest<{ message: string }>(`/api/Products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  adjustStock: (id: number, quantity: number) =>
    apiRequest<{ message: string; productId: number; oldStock: number; newStock: number }>(
      `/api/Products/${id}/stock`,
      {
        method: 'PATCH',
        query: { quantity },
      }
    ),

  delete: (id: number) =>
    apiRequest<{ message: string }>(`/api/Products/${id}`, {
      method: 'DELETE',
    }),
};
