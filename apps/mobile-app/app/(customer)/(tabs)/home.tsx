/**
 * Thin Expo Router route for Customer Home tab.
 * TODO: Render HomeScreen from @/features/customer/home/screens in Phase 4+.
 */
import { Text, View } from 'react-native';
import { AppLogo } from '@/components';

export default function CustomerHomeRoute() {
  return (
    <View className="flex-1 items-center justify-center bg-white p-6">
      <AppLogo size={64} />
      <Text className="mt-4 text-lg font-semibold">Customer Home</Text>
      <Text className="mt-1 text-sm text-gray-500">Service discovery coming in next phase.</Text>
    </View>
  );
}
