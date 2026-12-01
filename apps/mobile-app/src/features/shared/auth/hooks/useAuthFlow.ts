/**
 * Hook encapsulating phone OTP request, verification, resend timer, and profile completion.
 */
import { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { ApiError, requestOtp, updateMe, verifyOtp } from '@booking-platform/api-client';
import { otpRequestSchema, otpVerifySchema, updateProfileSchema } from '@booking-platform/validation';
import { mobileApiClient } from '@/services';
import { useModeStore } from '@/store';

export function useAuthFlow(initialPhone = '') {
  const router = useRouter();
  const { signInWithAuth, updateLocalUser } = useModeStore();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = setInterval(() => {
      setCooldownSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldownSeconds]);

  const sendOtp = useCallback(
    async (rawPhone: string, navigateToOtp = true) => {
      setError(null);
      const parsed = otpRequestSchema.safeParse({ phone: rawPhone });
      if (!parsed.success) {
        setError(parsed.error.issues[0]?.message ?? 'Invalid phone number');
        return false;
      }

      setIsLoading(true);
      try {
        const res = await requestOtp(mobileApiClient, parsed.data.phone);
        setCooldownSeconds(res.resendCooldownSeconds);
        if (navigateToOtp) {
          router.push({ pathname: '/(auth)/otp', params: { phone: parsed.data.phone } });
        }
        return true;
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Unable to send OTP');
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [router],
  );

  const submitOtp = useCallback(
    async (code: string, phone = initialPhone) => {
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
        if (!auth.user.fullName || auth.user.fullName === 'User') {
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
    [initialPhone, router, signInWithAuth],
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
    error,
    cooldownSeconds,
    sendOtp,
    submitOtp,
    completeProfile,
  };
}

