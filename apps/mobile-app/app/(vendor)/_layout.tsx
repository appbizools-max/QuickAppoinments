/**
 * Vendor (Business mode) route group layout with role/approval guard.
 */
import { Redirect, Stack } from 'expo-router';
import { useModeStore } from '@/store';

export default function VendorGroupLayout() {
  const { isAuthenticated, activeMode, canSwitchToVendor } = useModeStore();

  if (!isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  if (!canSwitchToVendor || activeMode !== 'vendor') {
    return <Redirect href="/(customer)/(tabs)/home" />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
