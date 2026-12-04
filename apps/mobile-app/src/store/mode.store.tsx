/**
 * Global auth and active mode store ('customer' | 'vendor').
 * Vendor mode is selectable only when /users/me confirms VENDOR role + APPROVED vendor status.
 */
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getMe, logout as apiLogout } from '@booking-platform/api-client';
import { RoleName, VendorStatus, type AuthResponse, type UserProfile } from '@booking-platform/types';
import {
  clearStoredTokens,
  getStoredAccessToken,
  getStoredRefreshToken,
  mobileApiClient,
  saveStoredTokens,
  setAuthFailureHandler,
} from '@/services';

export type AppMode = 'customer' | 'vendor';

export interface SelectedLocation {
  pincode: string;
  city: string;
  state: string;
  district: string;
  isServiceable: boolean;
  businessCount: number;
}

interface ModeStoreValue {
  isHydrated: boolean;
  isAuthenticated: boolean;
  user: UserProfile | null;
  activeMode: AppMode;
  canSwitchToVendor: boolean;
  selectedLocation: SelectedLocation | null;
  setSelectedLocation: (location: SelectedLocation | null) => void;
  setActiveMode: (mode: AppMode) => void;
  signInWithAuth: (auth: AuthResponse) => Promise<void>;
  updateLocalUser: (user: UserProfile) => void;
  refreshUser: () => Promise<void>;
  signOut: () => Promise<void>;
}

const ModeContext = createContext<ModeStoreValue | null>(null);

function isApprovedVendor(user: UserProfile | null): boolean {
  if (!user) return false;
  return (
    user.roles.includes(RoleName.VENDOR) &&
    user.vendor?.status === VendorStatus.APPROVED
  );
}

export function ModeProvider({ children }: { children: React.ReactNode }) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [activeMode, setActiveModeState] = useState<AppMode>('customer');
  const [selectedLocation, setSelectedLocation] = useState<SelectedLocation | null>(null);

  const canSwitchToVendor = isApprovedVendor(user);

  const resetSession = useCallback(() => {
    setUser(null);
    setActiveModeState('customer');
  }, []);

  useEffect(() => {
    setAuthFailureHandler(resetSession);
    return () => setAuthFailureHandler(null);
  }, [resetSession]);

  const refreshUser = useCallback(async () => {
    try {
      const token = await getStoredAccessToken();
      if (!token) {
        resetSession();
        return;
      }
      const profile = await getMe(mobileApiClient);
      setUser(profile);
      if (!isApprovedVendor(profile)) {
        setActiveModeState('customer');
      }
    } catch {
      await clearStoredTokens();
      resetSession();
    } finally {
      setIsHydrated(true);
    }
  }, [resetSession]);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const setActiveMode = useCallback(
    (mode: AppMode) => {
      if (mode === 'vendor' && !isApprovedVendor(user)) {
        return;
      }
      setActiveModeState(mode);
    },
    [user],
  );

  const signInWithAuth = useCallback(async (auth: AuthResponse) => {
    await saveStoredTokens(auth.tokens);
    setUser(auth.user);
    if (!isApprovedVendor(auth.user)) {
      setActiveModeState('customer');
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      const refreshToken = await getStoredRefreshToken();
      if (refreshToken) {
        await apiLogout(mobileApiClient, refreshToken).catch(() => undefined);
      }
    } finally {
      await clearStoredTokens();
      resetSession();
    }
  }, [resetSession]);

  return (
    <ModeContext.Provider
      value={{
        isHydrated,
        isAuthenticated: user !== null,
        user,
        activeMode,
        canSwitchToVendor,
        selectedLocation,
        setSelectedLocation,
        setActiveMode,
        signInWithAuth,
        updateLocalUser: setUser,
        refreshUser,
        signOut,
      }}
    >
      {children}
    </ModeContext.Provider>
  );
}

export function useModeStore(): ModeStoreValue {
  const context = useContext(ModeContext);
  if (!context) {
    throw new Error('useModeStore must be used within ModeProvider');
  }
  return context;
}
