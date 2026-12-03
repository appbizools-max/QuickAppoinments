/**
 * Admin authentication hook calling Next.js auth route handlers (cookie-backed).
 */
'use client';

import { useCallback, useEffect, useState } from 'react';
import type { UserProfile } from '@booking-platform/types';

export function useAdminAuth() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isHydrating, setIsHydrating] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchMe = useCallback(async () => {
    setIsHydrating(true);
    try {
      const res = await fetch('/api/auth/me', { credentials: 'same-origin' });
      if (res.ok) {
        const data = (await res.json()) as { user: UserProfile };
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setIsHydrating(false);
    }
  }, []);

  useEffect(() => {
    void fetchMe();
  }, [fetchMe]);

  const login = useCallback(async (email: string, password: string) => {
    setError(null);
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { user?: UserProfile; message?: string };
      if (!res.ok) {
        setError(data.message ?? 'Invalid credentials');
        return false;
      }
      setUser(data.user ?? null);
      window.location.assign('/dashboard');
      return true;
    } catch {
      setError('Unable to reach server');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
    setUser(null);
    window.location.assign('/login');
  }, []);

  return { user, isHydrating, isLoading, error, login, logout, refetch: fetchMe };
}
