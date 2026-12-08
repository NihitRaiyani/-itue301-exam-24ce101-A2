import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { STORAGE_KEY } from '../services/api';
import { fetchCurrentUser } from '../services/authService';

export const AuthContext = createContext(null);

const readStoredAuth = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { user: null, token: null, role: null };
    const parsed = JSON.parse(raw);
    if (!parsed?.token || !parsed?.user) {
      return { user: null, token: null, role: null };
    }
    return {
      user: parsed.user,
      token: parsed.token,
      role: parsed.user.role || parsed.role || null,
    };
  } catch {
    return { user: null, token: null, role: null };
  }
};

export function AuthProvider({ children }) {
  const initial = useMemo(() => readStoredAuth(), []);
  const [user, setUser] = useState(initial.user);
  const [token, setToken] = useState(initial.token);
  const [role, setRole] = useState(initial.role);
  const [loading, setLoading] = useState(Boolean(initial.token));

  const login = useCallback((authPayload, maybeToken) => {
    const nextUser = authPayload?.user ?? authPayload;
    const nextToken = authPayload?.token ?? maybeToken;
    const nextRole = nextUser?.role ?? null;

    setUser(nextUser);
    setToken(nextToken);
    setRole(nextRole);

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        user: nextUser,
        token: nextToken,
        role: nextRole,
      })
    );
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    setRole(null);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  useEffect(() => {
    let active = true;

    const verifySession = async () => {
      if (!initial.token) {
        setLoading(false);
        return;
      }

      try {
        const res = await fetchCurrentUser(initial.token);
        if (active && res?.user) {
          setUser(res.user);
          setRole(res.user.role);
          localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({
              user: res.user,
              token: initial.token,
              role: res.user.role,
            })
          );
        }
      } catch (err) {
        if (active && (err.status === 401 || err.status === 403)) {
          logout();
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    verifySession();
    return () => {
      active = false;
    };
  }, [initial.token, logout]);

  const value = useMemo(
    () => ({
      user,
      token,
      role,
      loading,
      isAuthenticated: Boolean(token && user),
      login,
      logout,
    }),
    [user, token, role, loading, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
