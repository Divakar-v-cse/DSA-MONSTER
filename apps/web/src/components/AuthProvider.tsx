'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { get, post } from '@/lib/api';
import type { User } from '@/lib/types';

type AuthStats = { problemsSolved: number; lessonsCompleted: number; bossesDefeated: number } | null;

type AuthContextValue = {
  user: User | null;
  stats: AuthStats;
  loading: boolean;
  refresh: () => Promise<User | null>;
  setUser: (u: User | null) => void;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue>({
  user: null, stats: null, loading: true, refresh: async () => null, setUser: () => {}, logout: async () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [stats, setStats] = useState<AuthStats>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await get<{ user: User; stats: AuthStats }>('/auth/me');
      setUser(data.user);
      setStats(data.stats);
      return data.user;
    } catch {
      setUser(null);
      setStats(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    const onUnauthorized = () => {
      setUser(null);
      setStats(null);
    };
    window.addEventListener('dsa:unauthorized', onUnauthorized);
    return () => window.removeEventListener('dsa:unauthorized', onUnauthorized);
  }, [refresh]);

  const logout = useCallback(async () => {
    try {
      await post('/auth/logout');
    } catch {
      /* cookie may already be gone */
    }
    setUser(null);
    setStats(null);
  }, []);

  const value = useMemo(() => ({ user, stats, loading, refresh, setUser, logout }), [user, stats, loading, refresh, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
