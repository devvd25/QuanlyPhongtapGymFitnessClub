import { apiRequest, buildApiUrl, getStoredToken, parseApiErrorResponse } from './http';
import type { FileResponseDto } from '../types/file';

export const filesApi = {
  getAll: () => apiRequest<FileResponseDto[]>('/api/Files'),

  upload: (file: File) => {
    const formData = new FormData();
    formData.append('File', file);
    return apiRequest<FileResponseDto>('/api/Files/upload', {
      method: 'POST',
      body: formData,
    });
  },

  delete: (id: number) =>
    apiRequest<{ message: string }>(`/api/Files/${id}`, {
      method: 'DELETE',
    }),

  getDownloadUrl: (id: number) => buildApiUrl(`/api/Files/download/${id}`),

  downloadBlob: async (id: number): Promise<{ blob: Blob; fileName?: string }> => {
    const headers = new Headers();
    const token = getStoredToken();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    const response = await fetch(buildApiUrl(`/api/Files/download/${id}`), { headers });
    if (!response.ok) {
      throw await parseApiErrorResponse(response);
    }
    const blob = await response.blob();
    const disposition = response.headers.get('content-disposition') ?? '';
    const match = /filename\*?=(?:UTF-8'')?["']?([^;"'\n]+)["']?/i.exec(disposition);
    return {
      blob,
      fileName: match?.[1] ? decodeURIComponent(match[1]) : undefined,
    };
  },
};
