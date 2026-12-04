/**
 * Customer Home screen: location bar, search, categories, serviceable discovery,
 * and unserviceable-location empty state (with no business list when unavailable).
 */
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useAuthFlow } from '@/features/shared/auth/hooks';
import { mobileApiClient } from '@/services';
import { useModeStore, type SelectedLocation } from '@/store';

const CATEGORIES = [
  { id: 'salon', label: 'Salon & Spa', icon: '✂️' },
  { id: 'clinic', label: 'Clinics', icon: '🩺' },
  { id: 'dental', label: 'Dental', icon: '🦷' },
  { id: 'fitness', label: 'Fitness', icon: '🏋️' },
  { id: 'wellness', label: 'Wellness', icon: '🌿' },
  { id: 'repair', label: 'Home Care', icon: '🛠️' },
];

export function HomeScreen() {
  const { user, selectedLocation, setSelectedLocation } = useModeStore();
  const { lookupPincode, isLookingUpPincode, error, setError } = useAuthFlow();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [pincodeInput, setPincodeInput] = useState(selectedLocation?.pincode ?? '');
  const [isLoadingDefault, setIsLoadingDefault] = useState(false);

  useEffect(() => {
    if (selectedLocation) return;
    let active = true;
    setIsLoadingDefault(true);
    mobileApiClient
      .get<SelectedLocation[]>('/api/v1/locations/active', { skipAuth: true })
      .then((list) => {
        if (active && Array.isArray(list) && list.length > 0) {
          setSelectedLocation(list[0]);
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setIsLoadingDefault(false);
      });
    return () => {
      active = false;
    };
  }, [selectedLocation, setSelectedLocation]);

  const firstName = useMemo(() => {
    if (!user?.fullName || user.fullName === 'User') return null;
    return user.fullName.trim().split(/\s+/)[0] ?? null;
  }, [user]);

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return CATEGORIES;
    return CATEGORIES.filter((c) => c.label.toLowerCase().includes(q));
  }, [searchQuery]);

  const isServiceable = Boolean(selectedLocation?.isServiceable);

  const handleCheckPincode = async () => {
    setError(null);
    const result = await lookupPincode(pincodeInput);
    if (result) {
      setSelectedLocation(result);
      setShowLocationModal(false);
    }
  };

  return (
    <View className="flex-1 bg-[#FAFAFA]">
      {/* Top Location Bar */}
      <View className="flex-row items-center justify-between border-b border-gray-200/80 bg-white px-5 py-3.5">
        <View className="flex-1 pr-3">
          <Text className="font-sans text-[11px] text-gray-400">
            {firstName ? `Hi, ${firstName}` : 'Delivering services to'}
          </Text>
          <Text className="mt-0.5 font-semibold text-sm text-gray-900" numberOfLines={1}>
            {selectedLocation
              ? `📍 ${selectedLocation.city}, ${selectedLocation.state} · ${selectedLocation.pincode}`
              : '📍 Set your 6-digit pincode'}
          </Text>
        </View>

        <Pressable
          onPress={() => {
            setError(null);
            setPincodeInput(selectedLocation?.pincode ?? '');
            setShowLocationModal(true);
          }}
          className="rounded-full border border-gray-200 bg-[#F9FAFB] px-3.5 py-1.5 active:bg-gray-100"
        >
          <Text className="font-semibold text-xs text-[#127947]">
            {selectedLocation ? 'Change' : 'Set Pincode'}
          </Text>
        </Pressable>
      </View>

      {/* Main Content */}
      {isLoadingDefault && !selectedLocation ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="small" color="#127947" />
          <Text className="mt-3 font-sans text-xs text-gray-500">Checking your location...</Text>
        </View>
      ) : !isServiceable ? (
        /* Unserviceable / No-Location Empty State (NO business list shown) */
        <View className="flex-1 items-center justify-center px-8">
          <View className="h-16 w-16 items-center justify-center rounded-full bg-amber-50">
            <Text className="text-3xl">📍</Text>
          </View>
          <Text className="mt-5 text-center font-bold text-lg text-gray-900">
            We are currently not available in this location
          </Text>
          <Text className="mt-2 text-center font-sans text-sm leading-5 text-gray-500">
            {selectedLocation
              ? `No service providers are active in ${selectedLocation.city}, ${selectedLocation.state} (${selectedLocation.pincode}) yet.`
              : 'Enter your 6-digit pincode to discover salons, clinics, and local services near you.'}
          </Text>

          <Pressable
            onPress={() => {
              setError(null);
              setShowLocationModal(true);
            }}
            className="mt-6 rounded-xl bg-[#127947] px-6 py-3.5 active:opacity-90"
          >
            <Text className="font-semibold text-xs text-white">
              {selectedLocation ? 'Change Pincode' : 'Enter Pincode'}
            </Text>
          </Pressable>
        </View>
      ) : (
        /* Serviceable Home Discovery */
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ padding: 20, gap: 20 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Hero Greeting */}
          <View>
            <Text className="font-bold text-xl tracking-tight text-gray-900">
              Book trusted appointments
            </Text>
            <Text className="mt-1 font-sans text-xs text-gray-500">
              Available in {selectedLocation?.city}, {selectedLocation?.state}
            </Text>
          </View>

          {/* Search Bar */}
          <View className="h-12 flex-row items-center rounded-xl border border-gray-200 bg-white px-3.5">
            <Text className="mr-2.5 text-sm text-gray-400">🔍</Text>
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search salons, clinics, wellness..."
              placeholderTextColor="#9CA3AF"
              className="flex-1 font-medium text-sm text-gray-900"
            />
            {searchQuery.length > 0 ? (
              <Pressable onPress={() => setSearchQuery('')} hitSlop={8}>
                <Text className="font-semibold text-xs text-gray-400">✕</Text>
              </Pressable>
            ) : null}
          </View>

          {/* Categories */}
          <View>
            <View className="mb-3 flex-row items-center justify-between">
              <Text className="font-bold text-sm text-gray-900">Categories</Text>
              {selectedCategory ? (
                <Pressable onPress={() => setSelectedCategory(null)}>
                  <Text className="font-semibold text-xs text-[#127947]">Show all</Text>
                </Pressable>
              ) : null}
            </View>

            <View className="flex-row flex-wrap justify-between gap-y-3">
              {filteredCategories.map((cat) => {
                const isSelected = selectedCategory === cat.id;
                return (
                  <Pressable
                    key={cat.id}
                    onPress={() => setSelectedCategory(isSelected ? null : cat.id)}
                    style={{ width: '31.5%' }}
                    className={`items-center rounded-2xl border py-4 ${
                      isSelected
                        ? 'border-[#127947] bg-[#EAF7F0]'
                        : 'border-gray-200/80 bg-white'
                    }`}
                  >
                    <Text className="text-2xl">{cat.icon}</Text>
                    <Text
                      className={`mt-2 text-center font-semibold text-xs ${
                        isSelected ? 'text-[#127947]' : 'text-gray-800'
                      }`}
                    >
                      {cat.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Service Providers Status Card */}
          <View className="rounded-2xl border border-[#D8EFE2] bg-[#F5FBF7] p-5">
            <View className="flex-row items-center justify-between">
              <Text className="font-bold text-sm text-gray-900">
                {selectedLocation?.city} Service Hub
              </Text>
              <View className="rounded-full bg-[#EAF7F0] px-2.5 py-0.5">
                <Text className="font-semibold text-[10px] text-[#127947]">Active Area</Text>
              </View>
            </View>
            <Text className="mt-1.5 font-sans text-xs leading-5 text-gray-600">
              {(selectedLocation?.businessCount ?? 0) > 0
                ? `${selectedLocation?.businessCount} verified business(es) are live in ${selectedLocation?.pincode}.`
                : `Your location (${selectedLocation?.pincode}) is active and serviceable. Businesses in this area will appear here as vendors complete onboarding.`}
            </Text>
          </View>
        </ScrollView>
      )}

      {/* Change Location Modal */}
      <Modal
        visible={showLocationModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowLocationModal(false)}
      >
        <View className="flex-1 items-center justify-center bg-black/50 px-6">
          <View className="w-full rounded-3xl bg-white p-6 shadow-lg">
            <Text className="font-bold text-lg text-gray-900">Check Location</Text>
            <Text className="mt-1 font-sans text-xs text-gray-500">
              Enter your 6-digit pincode to check service availability.
            </Text>

            <TextInput
              value={pincodeInput}
              onChangeText={(val) => setPincodeInput(val.replace(/\D/g, '').slice(0, 6))}
              keyboardType="number-pad"
              maxLength={6}
              placeholder="Enter 6-digit pincode"
              placeholderTextColor="#9CA3AF"
              className="mt-4 h-12 rounded-xl border border-gray-200 bg-[#F9FAFB] px-3.5 font-medium text-sm text-gray-900"
            />

            {error ? (
              <Text className="mt-2 font-medium text-xs text-red-600">{error}</Text>
            ) : null}

            <View className="mt-5 flex-row gap-3">
              <Pressable
                onPress={() => setShowLocationModal(false)}
                className="flex-1 h-11 items-center justify-center rounded-xl border border-gray-200"
              >
                <Text className="font-semibold text-xs text-gray-600">Cancel</Text>
              </Pressable>

              <Pressable
                disabled={isLookingUpPincode || pincodeInput.length !== 6}
                onPress={() => void handleCheckPincode()}
                className="flex-1 h-11 items-center justify-center rounded-xl bg-[#127947] disabled:opacity-40"
              >
                {isLookingUpPincode ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text className="font-semibold text-xs text-white">Check</Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
