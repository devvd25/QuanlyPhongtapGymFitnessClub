import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { authApi } from '../api/authApi';
import { getStoredToken, setStoredToken } from '../api/http';
import type { JwtUser, LoginRequest } from '../types/auth';
import { decodeJwtPayload, isTokenExpired } from '../utils/jwt';

interface AuthContextValue {
  token: string | null;
  user: JwtUser | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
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
    setStoredToken(null);
    setAuthState({ token: null, user: null });
  }, []);

  const login = useCallback(async (credentials: LoginRequest) => {
    const res = await authApi.login(credentials);
    const decoded = decodeJwtPayload(res.token);
    if (!decoded) {
      throw new Error('Invalid JWT token returned by server.');
    }
    setStoredToken(res.token);
    setAuthState({ token: res.token, user: decoded });
    return decoded;
  }, []);

  useEffect(() => {
    if (!user?.exp) return;
    const msUntilExpiry = user.exp * 1000 - Date.now();
    if (msUntilExpiry <= 0) {
      logout();
      return;
    }
    const timer = window.setTimeout(logout, Math.min(msUntilExpiry, 2_147_483_647));
    return () => window.clearTimeout(timer);
  }, [user, logout]);

  const value: AuthContextValue = {
    token,
    user,
    isAuthenticated: Boolean(token && user),
    isAdmin: user?.role === 'Admin',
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
