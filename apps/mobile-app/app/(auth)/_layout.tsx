/**
 * Auth stack layout for shared phone/OTP authentication.
 * TODO: Configure stack transitions and headers in Phase 2.
 */
import { Stack } from 'expo-router';

export default function AuthLayout() {
  return <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }} />;
}

