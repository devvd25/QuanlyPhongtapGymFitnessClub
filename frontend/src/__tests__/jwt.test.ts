import { describe, expect, it } from 'vitest';
import { decodeJwtPayload, isTokenExpired } from '../utils/jwt';

function makeFakeJwt(payload: Record<string, unknown>): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = btoa(JSON.stringify(payload))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  return `${header}.${body}.signature`;
}

describe('jwt utilities', () => {
  it('decodes sub, name, role, and exp from standard backend JWT', () => {
    const futureExp = Math.floor(Date.now() / 1000) + 3600;
    const token = makeFakeJwt({ sub: '0', name: 'admin', role: 'Admin', exp: futureExp });

    const decoded = decodeJwtPayload(token);

    expect(decoded).not.toBeNull();
    expect(decoded?.sub).toBe('0');
    expect(decoded?.name).toBe('admin');
    expect(decoded?.role).toBe('Admin');
    expect(isTokenExpired(decoded!)).toBe(false);
  });

  it('marks past exp as expired', () => {
    const pastExp = Math.floor(Date.now() / 1000) - 60;
    const token = makeFakeJwt({ sub: '8', name: 'vu105135', role: 'Member', exp: pastExp });

    const decoded = decodeJwtPayload(token);

    expect(decoded).not.toBeNull();
    expect(isTokenExpired(decoded!)).toBe(true);
  });

  it('returns null for malformed token', () => {
    expect(decodeJwtPayload('not-a-jwt')).toBeNull();
  });
});
