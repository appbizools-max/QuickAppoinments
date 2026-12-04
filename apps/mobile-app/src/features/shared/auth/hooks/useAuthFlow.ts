/**
 * Hook encapsulating phone OTP request, verification, resend timer, pincode lookup,
 * and profile completion.
 */
import { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { ApiError, requestOtp, updateMe, verifyOtp } from '@booking-platform/api-client';
import { RoleName, VendorStatus } from '@booking-platform/types';
import { otpRequestSchema, otpVerifySchema, updateProfileSchema } from '@booking-platform/validation';
import { mobileApiClient } from '@/services';
import { useModeStore, type SelectedLocation } from '@/store';

export function useAuthFlow(initialPhone = '') {
  const router = useRouter();
  const { signInWithAuth, updateLocalUser, setActiveMode } = useModeStore();
  const [isLoading, setIsLoading] = useState(false);
  const [isLookingUpPincode, setIsLookingUpPincode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorStatus, setErrorStatus] = useState<number | null>(null);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = setInterval(() => {
      setCooldownSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldownSeconds]);

  const lookupPincode = useCallback(async (pincode: string): Promise<SelectedLocation | null> => {
    const clean = pincode.replace(/\D/g, '').slice(0, 6);
    if (clean.length !== 6) return null;

    setError(null);
    setErrorStatus(null);
    setIsLookingUpPincode(true);
    try {
      const result = await mobileApiClient.get<SelectedLocation>(
        `/api/v1/locations/pincode/${clean}`,
      );
      return result;
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Invalid or unknown pincode');
      setErrorStatus(err instanceof ApiError ? err.status : null);
      return null;
    } finally {
      setIsLookingUpPincode(false);
    }
  }, []);

  const sendOtp = useCallback(
    async (
      rawPhone: string,
      navigateToOtp = true,
      options?: { pendingName?: string; role?: 'user' | 'vendor'; mode?: 'login' | 'register' },
    ) => {
      setError(null);
      setErrorStatus(null);
      const parsed = otpRequestSchema.safeParse({ phone: rawPhone, mode: options?.mode });
      if (!parsed.success) {
        setError(parsed.error.issues[0]?.message ?? 'Invalid phone number');
        return false;
      }

      setIsLoading(true);
      try {
        const res = await requestOtp(mobileApiClient, parsed.data.phone, options?.mode);
        setCooldownSeconds(res.resendCooldownSeconds);
        if (navigateToOtp) {
          router.push({
            pathname: '/(auth)/otp',
            params: {
              phone: parsed.data.phone,
              ...(options?.pendingName ? { name: options.pendingName } : {}),
              ...(options?.role ? { role: options.role } : {}),
            },
          });
        }
        return true;
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Unable to send OTP');
        setErrorStatus(err instanceof ApiError ? err.status : null);
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [router],
  );

  const submitOtp = useCallback(
    async (
      code: string,
      phone = initialPhone,
      options?: { pendingName?: string; role?: 'user' | 'vendor' },
    ) => {
      setError(null);
      const parsed = otpVerifySchema.safeParse({
        phone,
        code,
        deviceInfo: `${Platform.OS}-${Platform.Version}`,
      });
      if (!parsed.success) {
        setError(parsed.error.issues[0]?.message ?? 'Invalid OTP');
        return false;
      }

      setIsLoading(true);
      try {
        const auth = await verifyOtp(mobileApiClient, parsed.data);
        await signInWithAuth(auth);

        let finalUser = auth.user;
        if (
          options?.pendingName &&
          options.pendingName.trim().length >= 2 &&
          (!finalUser.fullName || finalUser.fullName === 'User')
        ) {
          finalUser = await updateMe(mobileApiClient, { fullName: options.pendingName.trim() });
          updateLocalUser(finalUser);
        }

        const isApprovedVendor =
          finalUser.roles.includes(RoleName.VENDOR) &&
          finalUser.vendor?.status === VendorStatus.APPROVED;

        if (options?.role === 'vendor' && isApprovedVendor) {
          setActiveMode('vendor');
          router.replace('/(vendor)/(tabs)/dashboard');
        } else if (!finalUser.fullName || finalUser.fullName === 'User') {
          router.replace('/(auth)/profile-complete');
        } else {
          router.replace('/(customer)/(tabs)/home');
        }
        return true;
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'OTP verification failed');
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [initialPhone, router, setActiveMode, signInWithAuth, updateLocalUser],
  );

  const completeProfile = useCallback(
    async (fullName: string, email?: string) => {
      setError(null);
      const parsed = updateProfileSchema.safeParse({
        fullName,
        email: email && email.trim().length > 0 ? email.trim() : null,
      });
      if (!parsed.success) {
        setError(parsed.error.issues[0]?.message ?? 'Invalid profile details');
        return false;
      }

      setIsLoading(true);
      try {
        const updated = await updateMe(mobileApiClient, parsed.data);
        updateLocalUser(updated);
        router.replace('/(customer)/(tabs)/home');
        return true;
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Failed to save profile');
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [router, updateLocalUser],
  );

  return {
    isLoading,
    isLookingUpPincode,
    error,
    errorStatus,
    setError,
    cooldownSeconds,
    lookupPincode,
    sendOtp,
    submitOtp,
    completeProfile,
  };
}
