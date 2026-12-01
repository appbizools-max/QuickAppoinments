/**
 * Customer route group layout.
 * Browsing home and search is allowed without login; switches to (vendor) only for approved vendors.
 */
import { Redirect, Stack } from 'expo-router';
import { useModeStore } from '@/store';

export default function CustomerGroupLayout() {
  const { activeMode, canSwitchToVendor } = useModeStore();

  if (activeMode === 'vendor' && canSwitchToVendor) {
    return <Redirect href="/(vendor)/(tabs)/dashboard" />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
