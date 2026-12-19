'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { refreshSession, USE_MOCKS } from '@/lib/api-client';
import type { AuthUser } from '@/types/api';

interface AuthCtx { user: AuthUser | null; ready: boolean; setSession: (u: AuthUser | null) => void }
const Ctx = createContext<AuthCtx | null>(null);
const MOCK_KEY = 'mock-session-v1'; // mock mode only

/** On load, silently restores the session from the httpOnly refresh cookie. No tokens or passwords touch browser storage. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    (async () => {
      try {
        if (USE_MOCKS) { const raw = sessionStorage.getItem(MOCK_KEY); if (raw) setUser(JSON.parse(raw) as AuthUser); }
        else { const r = await refreshSession(); if (r) setUser(r.user as AuthUser); }
      } catch { /* not signed in */ }
      setReady(true);
    })();
  }, []);
  const setSession = useCallback((u: AuthUser | null) => {
    setUser(u);
    if (USE_MOCKS) { try { if (u) sessionStorage.setItem(MOCK_KEY, JSON.stringify(u)); else sessionStorage.removeItem(MOCK_KEY); } catch { /* ignore */ } }
  }, []);
  const value = useMemo(() => ({ user, ready, setSession }), [user, ready, setSession]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth(): AuthCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('useAuth must be used within AuthProvider');
  return c;
}
