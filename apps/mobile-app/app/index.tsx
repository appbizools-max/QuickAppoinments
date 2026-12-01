/**
 * Root index route: routes unauthenticated users to (auth)/login,
 * approved vendors in vendor mode to (vendor), and customers to (customer).
 */
import { ActivityIndicator, View } from 'react-native';
import { Redirect } from 'expo-router';
import { useModeStore } from '@/store';

export default function Index() {
  const { isHydrated, isAuthenticated, activeMode, canSwitchToVendor } = useModeStore();

  if (!isHydrated) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator />
      </View>
    );
  }

  if (!isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  if (activeMode === 'vendor' && canSwitchToVendor) {
    return <Redirect href="/(vendor)/(tabs)/dashboard" />;
  }

  return <Redirect href="/(customer)/(tabs)/home" />;
}
