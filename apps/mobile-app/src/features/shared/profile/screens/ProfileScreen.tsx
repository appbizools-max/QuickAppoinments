/**
 * Shared Profile screen for Customer and Vendor modes displaying authenticated user details,
 * roles, vendor status, mode switching, and sign-out.
 */
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useModeStore } from '@/store';

function getInitials(name?: string | null): string {
  if (!name) return 'QA';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'QA';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function ProfileScreen() {
  const router = useRouter();
  const { isAuthenticated, user, activeMode, canSwitchToVendor, setActiveMode, signOut } =
    useModeStore();

  const handleModeSwitch = () => {
    const nextMode = activeMode === 'vendor' ? 'customer' : 'vendor';
    setActiveMode(nextMode);
    router.replace(
      nextMode === 'vendor' ? '/(vendor)/(tabs)/dashboard' : '/(customer)/(tabs)/home',
    );
  };

  const handleSignOut = async () => {
    await signOut();
    router.replace('/(auth)/login');
  };

  if (!isAuthenticated || !user) {
    return (
      <ScrollView className="flex-1 bg-[#FAFAFA]" contentContainerStyle={{ padding: 20 }}>
        <View className="mt-6 rounded-2xl border border-gray-200/80 bg-white p-6 shadow-sm">
          <View className="h-14 w-14 items-center justify-center rounded-2xl border border-[#D8EFE2] bg-[#EAF7F0]">
            <Text className="font-bold text-lg text-[#127947]">QA</Text>
          </View>
          <Text className="mt-4 font-bold text-xl text-gray-900">Guest Mode</Text>
          <Text className="mt-1.5 font-sans text-sm leading-5 text-gray-500">
            Sign in with your mobile number to view your profile, track appointments, and manage
            your account.
          </Text>
          <Pressable
            onPress={() => router.push('/(auth)/login')}
            className="mt-6 items-center rounded-xl bg-[#127947] py-3.5 active:opacity-90"
          >
            <Text className="font-semibold text-sm text-white">Sign In with Phone</Text>
          </Pressable>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView className="flex-1 bg-[#FAFAFA]" contentContainerStyle={{ padding: 20, gap: 16 }}>
      {/* User Summary Card */}
      <View className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-sm">
        <View className="flex-row items-center gap-4">
          <View className="h-14 w-14 items-center justify-center rounded-2xl border border-[#D8EFE2] bg-[#EAF7F0]">
            <Text className="font-bold text-lg text-[#127947]">
              {getInitials(user.fullName)}
            </Text>
          </View>
          <View className="flex-1">
            <Text className="font-bold text-lg text-gray-900">{user.fullName || 'User'}</Text>
            <Text className="mt-0.5 font-medium text-xs text-gray-500">{user.phone}</Text>
          </View>
          <View className="rounded-full bg-[#EAF7F0] px-3 py-1">
            <Text className="font-semibold text-[11px] text-[#127947]">
              {user.isActive ? 'Active' : 'Inactive'}
            </Text>
          </View>
        </View>
      </View>

      {/* Account Details */}
      <View className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-sm">
        <Text className="font-semibold text-xs uppercase tracking-wider text-gray-400">
          Account Details
        </Text>

        <View className="mt-4 gap-3.5">
          <View className="flex-row items-center justify-between border-b border-gray-100 pb-3">
            <Text className="font-sans text-xs text-gray-500">Phone</Text>
            <Text className="font-medium text-xs text-gray-900">{user.phone}</Text>
          </View>

          <View className="flex-row items-center justify-between border-b border-gray-100 pb-3">
            <Text className="font-sans text-xs text-gray-500">Email</Text>
            <Text className="font-medium text-xs text-gray-900">
              {user.email ?? 'Not provided'}
            </Text>
          </View>

          <View className="flex-row items-center justify-between border-b border-gray-100 pb-3">
            <Text className="font-sans text-xs text-gray-500">Roles</Text>
            <View className="flex-row flex-wrap justify-end gap-1.5">
              {user.roles.map((role) => (
                <View key={role} className="rounded-full bg-[#EAF7F0] px-2.5 py-0.5">
                  <Text className="font-semibold text-[11px] text-[#127947]">{role}</Text>
                </View>
              ))}
            </View>
          </View>

          <View className="flex-row items-center justify-between">
            <Text className="font-sans text-xs text-gray-500">Vendor Profile</Text>
            <Text className="font-medium text-xs text-gray-900">
              {user.vendor
                ? `${user.vendor.businessName} (${user.vendor.status})`
                : 'Customer account'}
            </Text>
          </View>
        </View>
      </View>

      {/* Mode Switcher (Approved Vendors only) */}
      {canSwitchToVendor ? (
        <View className="rounded-2xl border border-[#D8EFE2] bg-[#F5FBF7] p-5">
          <Text className="font-semibold text-sm text-gray-900">
            {activeMode === 'vendor' ? 'Vendor Mode Active' : 'Switch to Vendor Mode'}
          </Text>
          <Text className="mt-1 font-sans text-xs text-gray-600">
            {activeMode === 'vendor'
              ? 'Return to browsing and booking local services as a customer.'
              : 'Manage your services, availability, and incoming appointments.'}
          </Text>
          <Pressable
            onPress={handleModeSwitch}
            className="mt-4 items-center rounded-xl bg-[#127947] py-3 active:opacity-90"
          >
            <Text className="font-semibold text-xs text-white">
              {activeMode === 'vendor' ? 'Switch to Customer Mode' : 'Open Vendor Dashboard'}
            </Text>
          </Pressable>
        </View>
      ) : null}

      {/* Sign Out */}
      <Pressable
        onPress={() => void handleSignOut()}
        className="items-center rounded-xl border border-red-200 bg-white py-3.5 active:bg-red-50"
      >
        <Text className="font-semibold text-sm text-red-600">Sign Out</Text>
      </Pressable>
    </ScrollView>
  );
}
