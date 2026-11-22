import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { authApi } from '../api/authApi';
import {
  getStoredRefreshToken,
  getStoredToken,
  setStoredRefreshToken,
  setStoredToken,
} from '../api/http';
import type { JwtUser, LoginRequest } from '../types/auth';
import { decodeJwtPayload, isTokenExpired } from '../utils/jwt';

interface AuthContextValue {
  token: string | null;
  user: JwtUser | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isStaffOrAdmin: boolean;
  isTrainer: boolean;
  isMember: boolean;
  login: (credentials: LoginRequest) => Promise<JwtUser>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function readInitialAuth(): { token: string | null; user: JwtUser | null } {
  const token = getStoredToken();
  if (!token) return { token: null, user: null };
  const user = decodeJwtPayload(token);
  if (!user || isTokenExpired(user)) {
    setStoredToken(null);
    return { token: null, user: null };
  }
  return { token, user };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [{ token, user }, setAuthState] = useState(readInitialAuth);

  const logout = useCallback(() => {
    const rt = getStoredRefreshToken();
    if (rt) {
      void authApi.revoke(rt).catch(() => {});
    }
    setStoredToken(null);
    setStoredRefreshToken(null);
    setAuthState({ token: null, user: null });
  }, []);

  const refreshSession = useCallback(async (): Promise<boolean> => {
    const rt = getStoredRefreshToken();
    if (!rt) return false;
    try {
      const res = await authApi.refresh(rt);
      const decoded = decodeJwtPayload(res.token);
      if (!decoded) return false;
      setStoredToken(res.token);
      if (res.refreshToken) {
        setStoredRefreshToken(res.refreshToken);
      }
      setAuthState({ token: res.token, user: decoded });
      return true;
    } catch {
      return false;
    }
  }, []);

  const login = useCallback(async (credentials: LoginRequest) => {
    const res = await authApi.login(credentials);
    const decoded = decodeJwtPayload(res.token);
    if (!decoded) {
      throw new Error('Invalid JWT token returned by server.');
    }
    setStoredToken(res.token);
    if (res.refreshToken) {
      setStoredRefreshToken(res.refreshToken);
    }
    setAuthState({ token: res.token, user: decoded });
    return decoded;
  }, []);

  // Attempt silent session restore on mount if access token expired but refresh token exists
  useEffect(() => {
    if (token || !getStoredRefreshToken()) return;
    let cancelled = false;
    void refreshSession().then((ok) => {
      if (!ok && !cancelled) {
        setStoredRefreshToken(null);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [token, refreshSession]);

  // Proactively refresh JWT 60s before expiry instead of abrupt logout
  useEffect(() => {
    if (!user?.exp) return;
    const msUntilExpiry = user.exp * 1000 - Date.now();
    const refreshLeadMs = 60_000;
    const delay = Math.max(0, msUntilExpiry - refreshLeadMs);

    const timer = window.setTimeout(() => {
      void refreshSession().then((ok) => {
        if (!ok) {
          logout();
        }
      });
    }, Math.min(delay, 2_147_483_647));

    return () => window.clearTimeout(timer);
  }, [user, refreshSession, logout]);

  const role = user?.role ?? '';
  const value: AuthContextValue = {
    token,
    user,
    isAuthenticated: Boolean(token && user),
    isAdmin: role === 'Admin',
    isStaffOrAdmin: role === 'Admin' || role === 'Staff',
    isTrainer: role === 'Trainer',
    isMember: role === 'Member',
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
