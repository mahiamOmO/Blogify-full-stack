import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { http } from '../lib/http';
import { clearSession, getSession, setSession, tokenExpired } from '../lib/session';

const AuthContext = createContext(null);

function normUser(u = {}) {
  return {
    id: u._id || u.id,
    username: u.username,
    email: u.email,
    role: u.role || 'user',
    accountLevel: u.accountLevel || 'bronze',
    isVerified: !!u.isVerified,
    lastLogin: u.lastLogin,
    createdAt: u.createdAt,
    bio: u.bio || '',
    location: u.location || '',
  };
}

export function AuthProvider({ children }) {
  const [session, setSessionState] = useState(() => {
    const s = getSession();
    if (s?.token && !tokenExpired(s.token)) return s;
    clearSession();
    return null;
  });

  const login = useCallback(async (username, password) => {
    const res = await http('/api/v1/users/login', { method: 'POST', body: { username, password } });
    const next = { token: res.token, user: normUser(res.user) };
    setSession(next);
    setSessionState(next);
    return next.user;
  }, []);

  // The backend's register route returns the new user but no token, so sign in right after.
  const register = useCallback(
    async ({ username, email, password }) => {
      await http('/api/v1/users/register', { method: 'POST', body: { username, email, password } });
      return login(username, password);
    },
    [login]
  );

  const logout = useCallback(() => {
    clearSession();
    setSessionState(null);
  }, []);

  const value = useMemo(
    () => ({ user: session?.user || null, token: session?.token || null, login, register, logout }),
    [session, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
