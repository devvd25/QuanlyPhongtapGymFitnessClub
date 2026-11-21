import type { JwtUser } from '../types/auth';

export function decodeJwtPayload(token: string): JwtUser | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const json = new TextDecoder().decode(bytes);
    const data = JSON.parse(json) as Record<string, unknown>;

    const sub = String(
      data.sub ??
        data['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] ??
        ''
    );
    const name = String(
      data.name ??
        data['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] ??
        ''
    );
    const role = String(
      data.role ??
        data['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] ??
        'Member'
    );
    const exp = Number(data.exp ?? 0);

    if (!name || Number.isNaN(exp)) return null;
    return { sub, name, role, exp };
  } catch {
    return null;
  }
}

export function isTokenExpired(user: JwtUser): boolean {
  if (!user.exp) return false;
  return user.exp * 1000 <= Date.now();
}
