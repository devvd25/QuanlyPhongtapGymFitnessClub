import { describe, expect, it, vi, beforeEach } from 'vitest';
import { ApiError, apiRequest, parseApiErrorResponse } from '../api/http';

describe('parseApiErrorResponse', () => {
  it('parses Global Exception Middleware ErrorResponse JSON with traceId and detail', async () => {
    const response = new Response(
      JSON.stringify({
        statusCode: 400,
        message: 'Du lieu khong hop le',
        detail: 'System.Exception: stack',
        traceId: 'trace-123',
        timestamp: '2026-11-21T00:00:00Z',
      }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );

    const err = await parseApiErrorResponse(response);

    expect(err).toBeInstanceOf(ApiError);
    expect(err.statusCode).toBe(400);
    expect(err.message).toBe('Du lieu khong hop le');
    expect(err.traceId).toBe('trace-123');
    expect(err.detail).toBe('System.Exception: stack');
  });

  it('parses ASP.NET Core ValidationProblemDetails and extracts camelCase fieldErrors', async () => {
    const response = new Response(
      JSON.stringify({
        title: 'One or more validation errors occurred.',
        status: 400,
        traceId: 'val-999',
        errors: {
          MaxMembers: ['So luong hoc vien toi da phai la so chan'],
          Email: ['Email khong dung dinh dang'],
        },
      }),
      { status: 400, headers: { 'Content-Type': 'application/problem+json' } }
    );

    const err = await parseApiErrorResponse(response);

    expect(err.statusCode).toBe(400);
    expect(err.traceId).toBe('val-999');
    expect(err.fieldErrors?.maxMembers?.[0]).toContain('so chan');
    expect(err.fieldErrors?.email?.[0]).toContain('Email');
    expect(err.message).toContain('so chan');
  });

  it('falls back cleanly when 401 or 403 returns empty body', async () => {
    const response = new Response('', { status: 403 });
    const err = await parseApiErrorResponse(response);

    expect(err.statusCode).toBe(403);
    expect(err.message.length).toBeGreaterThan(0);
  });
});

describe('apiRequest', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('attaches Bearer token from localStorage when available', async () => {
    localStorage.setItem('gym_auth_token', 'abc.def.ghi');
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    );

    await apiRequest('/api/Users');

    const [, init] = fetchMock.mock.calls[0];
    const headers = init?.headers as Headers;
    expect(headers.get('Authorization')).toBe('Bearer abc.def.ghi');
  });
});
