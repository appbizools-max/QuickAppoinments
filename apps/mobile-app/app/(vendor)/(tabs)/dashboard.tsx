/**
 * Thin Expo Router route for Vendor Dashboard tab.
 * TODO: Render DashboardScreen from @/features/vendor/dashboard/screens in Phase 4+.
 */
import { Text, View } from 'react-native';
import { AppLogo } from '@/components';

export default function VendorDashboardRoute() {
  return (
    <View className="flex-1 items-center justify-center bg-white p-6">
      <AppLogo size={64} />
      <Text className="mt-4 text-lg font-semibold">Vendor Dashboard</Text>
      <Text className="mt-1 text-sm text-gray-500">Business tools coming in next phase.</Text>
    </View>
  );
}
