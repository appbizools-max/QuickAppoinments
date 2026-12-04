/**
 * Customer Home screen with uniform Ionicons flat icons, dark-green & white
 * notification/profile buttons, clean search bar (no search/mic icons),
 * emerald promo banner, 4x2 category grid, express slots, and top studios feed.
 */
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  PermissionsAndroid,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useAuthFlow } from '@/features/shared/auth/hooks';
import { STUDIOS_CATALOG } from '@/features/customer/business/data/studios';
import { mobileApiClient } from '@/services';
import { useModeStore, type SelectedLocation } from '@/store';

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

const CATEGORY_PILLS: Array<{ id: string; label: string; icon: IoniconName }> = [
  { id: 'haircut', label: 'Haircut', icon: 'cut-outline' },
  { id: 'beard', label: 'Beard', icon: 'sparkles-outline' },
  { id: 'cleanup', label: 'Facial', icon: 'water-outline' },
  { id: 'bodyspa', label: 'Spa', icon: 'leaf-outline' },
  { id: 'headspa', label: 'Wellness', icon: 'flower-outline' },
];

const EXPRESS_SLOTS = [
  {
    id: 'st-1',
    name: 'Kanso Grooming',
    slot: 'Slot 2:15 PM',
    rating: '4.9',
    distance: '0.4 km',
    priceText: 'Cut from ₹499',
    priceValue: 499,
    image:
      'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'st-2',
    name: 'Botanica Rituals',
    slot: 'Slot 2:30 PM',
    rating: '4.8',
    distance: '1.1 km',
    priceText: 'Spa from ₹899',
    priceValue: 899,
    image:
      'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'st-3',
    name: 'Atelier Hair Studio',
    slot: 'Slot 2:45 PM',
    rating: '4.7',
    distance: '1.5 km',
    priceText: 'Beard from ₹299',
    priceValue: 299,
    image:
      'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=600&q=80',
  },
];

function getInitials(name?: string | null): string {
  if (!name || name === 'User') return 'QA';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'QA';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, selectedLocation, setSelectedLocation } = useModeStore();
  const { lookupPincode, isLookingUpPincode, error, setError } = useAuthFlow();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<'all' | 'under500' | 'topRated' | 'available'>(
    'all',
  );
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [pincodeInput, setPincodeInput] = useState(selectedLocation?.pincode ?? '');
  const [isLoadingDefault, setIsLoadingDefault] = useState(false);
  const [isDetectingGps, setIsDetectingGps] = useState(false);
  const [activeLocations, setActiveLocations] = useState<SelectedLocation[]>([]);

  const detectCurrentLocation = async (silentOnUnavailable = false) => {
    setIsDetectingGps(true);
    if (!silentOnUnavailable) setError(null);
    try {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: 'Location Permission',
            message: 'Allow Quick Appointment to find services near your current location.',
            buttonPositive: 'Allow',
            buttonNegative: 'Cancel',
          },
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          if (!silentOnUnavailable) setError('Location permission denied. Enter pincode manually.');
          return;
        }
      }

      const ExpoLocation = await import('expo-location');
      const perm = await ExpoLocation.requestForegroundPermissionsAsync();
      if (perm.status !== 'granted') {
        if (!silentOnUnavailable) setError('Location permission denied. Enter pincode manually.');
        return;
      }

      const pos = await ExpoLocation.getCurrentPositionAsync({
        accuracy: ExpoLocation.Accuracy.Balanced,
      });
      const addresses = await ExpoLocation.reverseGeocodeAsync({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      });
      const postal = addresses[0]?.postalCode?.replace(/\D/g, '').slice(0, 6);
      if (postal && postal.length === 6) {
        const result = await lookupPincode(postal);
        if (result) {
          setSelectedLocation(result);
          setPincodeInput(postal);
          setShowLocationModal(false);
          return;
        }
      }
      if (!silentOnUnavailable) {
        setError('Could not detect a 6-digit pincode from GPS. Please enter it below.');
      }
    } catch {
      if (!silentOnUnavailable) {
        setError('GPS requires a fresh native build (npx expo run:android). Enter pincode below.');
      }
    } finally {
      setIsDetectingGps(false);
    }
  };

  useEffect(() => {
    void detectCurrentLocation(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let active = true;
    if (!selectedLocation) setIsLoadingDefault(true);
    mobileApiClient
      .get<SelectedLocation[]>('/api/v1/locations/active', { skipAuth: true })
      .then((list) => {
        if (active && Array.isArray(list)) {
          setActiveLocations(list);
          if (!selectedLocation && list.length > 0) {
            setSelectedLocation(list[0]);
          }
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

  const isServiceable = Boolean(selectedLocation?.isServiceable);

  const filteredStudios = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return STUDIOS_CATALOG.filter((studio) => {
      if (selectedCategory && !studio.categoryIds.includes(selectedCategory)) return false;
      if (activeFilter === 'under500' && studio.priceAvg > 500) return false;
      if (activeFilter === 'topRated' && studio.rating < 4.8) return false;
      if (q) {
        const hay = `${studio.name} ${studio.services}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [searchQuery, selectedCategory, activeFilter]);

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCheckPincode = async () => {
    setError(null);
    const result = await lookupPincode(pincodeInput);
    if (result) {
      setSelectedLocation(result);
      setShowLocationModal(false);
    }
  };

  const cityLabel = selectedLocation?.city ?? 'Select Location';
  const subLocationLabel = selectedLocation
    ? `${selectedLocation.district}, ${selectedLocation.state} · ${selectedLocation.pincode}`
    : 'Tap to set your 6-digit pincode';

  return (
    <View className="flex-1 bg-[#FAFAFA]">
      {/* Forest-Green Curved Header up to Search Bar */}
      <View
        style={{
          paddingTop: insets.top + 8,
          borderBottomLeftRadius: 28,
          borderBottomRightRadius: 28,
        }}
        className="bg-[#0D432B] px-5 pb-5"
      >
        <View className="flex-row items-center justify-between">
          <Pressable
            onPress={() => {
              setError(null);
              setPincodeInput(selectedLocation?.pincode ?? '');
              setShowLocationModal(true);
            }}
            className="flex-1 flex-row items-center pr-3 active:opacity-80"
          >
            <View className="mr-2.5 items-center justify-center">
              <Ionicons name="location" size={22} color="#FDE68A" />
            </View>
            <View className="flex-1">
              <View className="flex-row items-center gap-1">
                <Text className="font-bold text-[17px] text-white" numberOfLines={1}>
                  {cityLabel}
                </Text>
                <Ionicons name="chevron-down" size={14} color="#FFFFFF" />
              </View>
              <Text className="font-sans text-[11px] text-emerald-100/85" numberOfLines={1}>
                {subLocationLabel}
              </Text>
            </View>
          </Pressable>

          {/* Notification + Profile Buttons */}
          <View className="flex-row items-center gap-2.5">
            <Pressable
              onPress={() => router.push('/(customer)/(tabs)/bookings')}
              accessibilityLabel="Notifications"
              className="h-9 w-9 items-center justify-center rounded-full border border-emerald-200/40 bg-[#127947] active:opacity-85"
            >
              <Ionicons name="notifications-outline" size={18} color="#FFFFFF" />
            </Pressable>

            <Pressable
              onPress={() => router.push('/(customer)/(tabs)/profile')}
              accessibilityLabel="Profile"
              className="h-9 w-9 items-center justify-center rounded-full border border-emerald-200/60 bg-[#127947] active:opacity-85"
            >
              <Text className="font-bold text-xs tracking-wide text-white">
                {getInitials(user?.fullName)}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* White Search Bar */}
        <View className="mt-4 h-12 flex-row items-center rounded-2xl bg-white px-4">
          <Ionicons name="search-outline" size={18} color="#0D432B" />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search salons, spas, or treatments..."
            placeholderTextColor="#6B7280"
            className="ml-2.5 flex-1 font-medium text-[13px] text-gray-900"
          />
          {searchQuery.length > 0 ? (
            <Pressable onPress={() => setSearchQuery('')} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color="#9CA3AF" />
            </Pressable>
          ) : null}
        </View>
      </View>

      {/* Main Body */}
      {isLoadingDefault && !selectedLocation ? (
        <View className="flex-1 items-center justify-center bg-[#FAFAFA]">
          <ActivityIndicator size="small" color="#127947" />
          <Text className="mt-3 font-sans text-xs text-gray-500">Checking your location...</Text>
        </View>
      ) : !isServiceable ? (
        /* Unserviceable Empty State (NO business list shown) */
        <View className="flex-1 items-center justify-center bg-[#FAFAFA] px-8">
          <View className="h-16 w-16 items-center justify-center rounded-full bg-amber-50">
            <Ionicons name="location-outline" size={30} color="#D97706" />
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
        <ScrollView
          className="flex-1 bg-[#FAFAFA]"
          contentContainerStyle={{ paddingBottom: 28 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Horizontal Category Pills Row */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 14, gap: 10 }}
          >
            {CATEGORY_PILLS.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              return (
                <Pressable
                  key={cat.id}
                  onPress={() => setSelectedCategory(isSelected ? null : cat.id)}
                  className={`rounded-full border px-4 py-2 ${
                    isSelected
                      ? 'border-[#0D432B] bg-[#0D432B]'
                      : 'border-gray-200 bg-white'
                  }`}
                >
                  <Text
                    className={`font-semibold text-xs ${
                      isSelected ? 'text-white' : 'text-gray-800'
                    }`}
                  >
                    {cat.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Green Promotional Hero Card */}
          <View className="px-5 pt-4">
            <View className="flex-row items-center justify-between overflow-hidden rounded-3xl bg-[#127947] p-5">
              <View className="flex-1 pr-3">
                <View className="self-start rounded-full bg-[#C85A17] px-2.5 py-1">
                  <Text className="font-bold text-[10px] tracking-wide text-white">
                    FLAT ₹200 OFF
                  </Text>
                </View>

                <Text className="mt-3 font-bold text-[19px] leading-6 text-white">
                  First Grooming &amp; Spa{'\n'}Booking
                </Text>

                <Text className="mt-2 font-sans text-[11px] text-emerald-100">
                  Code <Text className="font-bold underline">GREEN200</Text> · Valid today in{' '}
                  {selectedLocation?.city}
                </Text>
              </View>

              <Image
                source={{
                  uri: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=300&q=80',
                }}
                className="h-20 w-20 rounded-2xl border-2 border-white/30"
                resizeMode="cover"
              />
            </View>
          </View>

          {/* Express 15-Min Slots Horizontal Carousel */}
          <View className="mt-6">
            <View className="flex-row items-center justify-between px-5">
              <View>
                <Text className="font-bold text-base text-gray-900">Express 15-Min Slots</Text>
                <Text className="mt-0.5 font-sans text-[11px] text-gray-500">
                  Zero wait time · Walk in right now
                </Text>
              </View>
              <Ionicons name="arrow-forward" size={18} color="#127947" />
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 12, gap: 12 }}
            >
              {EXPRESS_SLOTS.map((slot) => (
                <Pressable
                  key={slot.id}
                  onPress={() =>
                    router.push({ pathname: '/(customer)/business/[id]', params: { id: slot.id } })
                  }
                  className="w-40 overflow-hidden rounded-2xl border border-gray-200/80 bg-white active:opacity-90"
                >
                  <View className="relative h-24 w-full bg-gray-100">
                    <Image
                      source={{ uri: slot.image }}
                      className="h-full w-full"
                      resizeMode="cover"
                    />
                    <View className="absolute bottom-2 left-2 rounded-md bg-[#127947] px-2 py-0.5">
                      <Text className="font-semibold text-[10px] text-white">{slot.slot}</Text>
                    </View>
                  </View>

                  <View className="p-2.5">
                    <Text className="font-bold text-xs text-gray-900" numberOfLines={1}>
                      {slot.name}
                    </Text>
                    <View className="mt-1 flex-row items-center gap-1.5">
                      <View className="flex-row items-center gap-0.5 rounded bg-[#127947] px-1.5 py-0.5">
                        <Text className="font-bold text-[10px] text-white">{slot.rating}</Text>
                        <Ionicons name="star" size={9} color="#FFFFFF" />
                      </View>
                      <Text className="font-sans text-[11px] text-gray-500">· {slot.distance}</Text>
                    </View>
                    <Text className="mt-1.5 font-semibold text-[11px] text-gray-800">
                      {slot.priceText}
                    </Text>
                  </View>
                </Pressable>
              ))}
            </ScrollView>
          </View>

          {/* Filter Chips Row */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 18, gap: 8 }}
          >
            <Pressable
              onPress={() => setActiveFilter('all')}
              className={`flex-row items-center gap-1.5 rounded-full border px-3.5 py-2 ${
                activeFilter === 'all'
                  ? 'border-[#127947] bg-[#127947]'
                  : 'border-gray-200 bg-white'
              }`}
            >
              <Ionicons
                name="options-outline"
                size={14}
                color={activeFilter === 'all' ? '#FFFFFF' : '#374151'}
              />
              <Text
                className={`font-semibold text-xs ${
                  activeFilter === 'all' ? 'text-white' : 'text-gray-700'
                }`}
              >
                Filters
              </Text>
            </Pressable>

            <Pressable
              onPress={() =>
                setActiveFilter(activeFilter === 'under500' ? 'all' : 'under500')
              }
              className={`rounded-full border px-3.5 py-2 ${
                activeFilter === 'under500'
                  ? 'border-[#127947] bg-[#EAF7F0]'
                  : 'border-gray-200 bg-white'
              }`}
            >
              <Text
                className={`font-semibold text-xs ${
                  activeFilter === 'under500' ? 'text-[#127947]' : 'text-gray-700'
                }`}
              >
                Under ₹500
              </Text>
            </Pressable>

            <Pressable
              onPress={() =>
                setActiveFilter(activeFilter === 'topRated' ? 'all' : 'topRated')
              }
              className={`rounded-full border px-3.5 py-2 ${
                activeFilter === 'topRated'
                  ? 'border-[#127947] bg-[#EAF7F0]'
                  : 'border-gray-200 bg-white'
              }`}
            >
              <Text
                className={`font-semibold text-xs ${
                  activeFilter === 'topRated' ? 'text-[#127947]' : 'text-gray-700'
                }`}
              >
                Rating 4.8+
              </Text>
            </Pressable>

            <Pressable
              onPress={() =>
                setActiveFilter(activeFilter === 'available' ? 'all' : 'available')
              }
              className={`rounded-full border px-3.5 py-2 ${
                activeFilter === 'available'
                  ? 'border-[#127947] bg-[#EAF7F0]'
                  : 'border-gray-200 bg-white'
              }`}
            >
              <Text
                className={`font-semibold text-xs ${
                  activeFilter === 'available' ? 'text-[#127947]' : 'text-gray-700'
                }`}
              >
                Available Now
              </Text>
            </Pressable>
          </ScrollView>

          {/* Top Studios Feed */}
          <View className="mt-5 px-5">
            <Text className="mb-3 font-bold text-base text-gray-900">
              Top Studios in {selectedLocation?.city}
            </Text>

            {filteredStudios.length === 0 ? (
              <View className="items-center rounded-2xl border border-gray-200 bg-white p-6">
                <Text className="font-semibold text-sm text-gray-800">
                  No studios match your filter
                </Text>
                <Pressable
                  onPress={() => {
                    setSelectedCategory(null);
                    setActiveFilter('all');
                    setSearchQuery('');
                  }}
                  className="mt-3 rounded-lg bg-[#EAF7F0] px-4 py-2"
                >
                  <Text className="font-semibold text-xs text-[#127947]">Reset Filters</Text>
                </Pressable>
              </View>
            ) : (
              <View className="gap-4">
                {filteredStudios.map((studio) => {
                  const isFav = Boolean(favorites[studio.id]);
                  return (
                    <Pressable
                      key={studio.id}
                      onPress={() =>
                        router.push({
                          pathname: '/(customer)/business/[id]',
                          params: { id: studio.id },
                        })
                      }
                      className="overflow-hidden rounded-3xl border border-gray-200/80 bg-white shadow-sm active:opacity-95"
                    >
                      <View className="relative h-44 w-full bg-gray-100">
                        <Image
                          source={{ uri: studio.image }}
                          className="h-full w-full"
                          resizeMode="cover"
                        />

                        <View
                          className={`absolute left-3 top-3 rounded-lg px-2.5 py-1 ${studio.badgeBg}`}
                        >
                          <Text className="font-bold text-[10px] tracking-wide text-white">
                            {studio.badge}
                          </Text>
                        </View>

                        <Pressable
                          onPress={() => toggleFavorite(studio.id)}
                          hitSlop={8}
                          className="absolute right-3 top-3 h-8 w-8 items-center justify-center rounded-full bg-white/95"
                        >
                          <Ionicons
                            name={isFav ? 'heart' : 'heart-outline'}
                            size={17}
                            color={isFav ? '#DC2626' : '#111827'}
                          />
                        </Pressable>

                        <View className="absolute bottom-3 left-3 rounded-lg bg-white/95 px-2.5 py-1">
                          <Text className="font-semibold text-[11px] text-gray-900">
                            {studio.nextSlot}
                          </Text>
                        </View>
                      </View>

                      <View className="p-4">
                        <View className="flex-row items-center justify-between gap-2">
                          <Text
                            className="flex-1 font-bold text-[15px] text-gray-900"
                            numberOfLines={1}
                          >
                            {studio.name}
                          </Text>
                          <View className="flex-row items-center gap-0.5 rounded-lg bg-[#127947] px-2 py-0.5">
                            <Text className="font-bold text-[11px] text-white">
                              {studio.rating}
                            </Text>
                            <Ionicons name="star" size={10} color="#FFFFFF" />
                          </View>
                        </View>

                        <Text className="mt-1 font-sans text-xs text-gray-500">
                          {studio.services}
                        </Text>

                        <View className="mt-3 flex-row items-center justify-between border-t border-gray-100 pt-2.5">
                          <View className="flex-row items-center gap-1.5">
                            <Ionicons name="checkmark-circle" size={14} color="#127947" />
                            <Text className="font-semibold text-[11px] text-[#127947]">
                              {studio.trustText}
                            </Text>
                          </View>
                          <Text className="font-bold text-xs text-gray-800">
                            ₹{studio.priceAvg} avg
                          </Text>
                        </View>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>
        </ScrollView>
      )}

      {/* Polished Bottom Sheet Location Popup */}
      <Modal
        visible={showLocationModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowLocationModal(false)}
      >
        <View className="flex-1 justify-end bg-black/50">
          <Pressable className="flex-1" onPress={() => setShowLocationModal(false)} />
          <View className="rounded-t-[28px] bg-white px-6 pb-8 pt-3 shadow-xl">
            <View className="mx-auto mb-4 h-1 w-10 rounded-full bg-gray-300" />

            {/* Header */}
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="font-bold text-lg text-gray-900">Select Location</Text>
                <Text className="mt-0.5 font-sans text-xs text-gray-500">
                  Choose where you want services delivered
                </Text>
              </View>
              <Pressable
                onPress={() => setShowLocationModal(false)}
                hitSlop={10}
                className="h-9 w-9 items-center justify-center rounded-full bg-gray-100 active:bg-gray-200"
              >
                <Ionicons name="close" size={18} color="#374151" />
              </Pressable>
            </View>

            {/* Current Selected Location Pill */}
            {selectedLocation ? (
              <View className="mt-4 flex-row items-center justify-between rounded-2xl border border-gray-200/80 bg-[#FAFAFA] px-3.5 py-2.5">
                <View className="flex-1 pr-2">
                  <Text className="font-sans text-[10px] uppercase tracking-wider text-gray-400">
                    Current Location
                  </Text>
                  <Text className="mt-0.5 font-semibold text-xs text-gray-900" numberOfLines={1}>
                    {selectedLocation.city}, {selectedLocation.state} · {selectedLocation.pincode}
                  </Text>
                </View>
                <View
                  className={`rounded-full px-2.5 py-1 ${
                    selectedLocation.isServiceable ? 'bg-[#EAF7F0]' : 'bg-amber-50'
                  }`}
                >
                  <Text
                    className={`font-semibold text-[10px] ${
                      selectedLocation.isServiceable ? 'text-[#127947]' : 'text-amber-700'
                    }`}
                  >
                    {selectedLocation.isServiceable ? 'Active' : 'Not serving'}
                  </Text>
                </View>
              </View>
            ) : null}

            {/* Use Current Location (GPS) Card */}
            <Pressable
              disabled={isDetectingGps}
              onPress={() => void detectCurrentLocation(false)}
              className="mt-4 flex-row items-center justify-between rounded-2xl border border-[#127947]/20 bg-[#F4FBF7] p-3.5 active:opacity-85 disabled:opacity-60"
            >
              <View className="flex-row items-center gap-3">
                <View className="h-10 w-10 items-center justify-center rounded-full bg-[#127947]">
                  {isDetectingGps ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Ionicons name="locate" size={18} color="#FFFFFF" />
                  )}
                </View>
                <View>
                  <Text className="font-bold text-xs text-[#0D432B]">
                    {isDetectingGps ? 'Detecting GPS location...' : 'Use my current location'}
                  </Text>
                  <Text className="mt-0.5 font-sans text-[11px] text-gray-500">
                    Auto-detect pincode using device GPS
                  </Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={16} color="#127947" />
            </Pressable>

            {/* Enter Pincode Inline Bar */}
            <Text className="mb-2 mt-5 font-semibold text-xs text-gray-700">
              Enter 6-digit pincode
            </Text>
            <View className="flex-row items-center gap-2">
              <View className="h-12 flex-1 flex-row items-center rounded-xl border border-gray-200 bg-[#F9FAFB] px-3.5">
                <Ionicons name="location-outline" size={16} color="#6B7280" />
                <TextInput
                  value={pincodeInput}
                  onChangeText={(val) => setPincodeInput(val.replace(/\D/g, '').slice(0, 6))}
                  keyboardType="number-pad"
                  maxLength={6}
                  placeholder="e.g. 560038"
                  placeholderTextColor="#9CA3AF"
                  className="ml-2 flex-1 font-semibold text-sm text-gray-900"
                />
              </View>

              <Pressable
                disabled={isLookingUpPincode || pincodeInput.length !== 6}
                onPress={() => void handleCheckPincode()}
                className="h-12 items-center justify-center rounded-xl bg-[#0D432B] px-5 active:opacity-90 disabled:opacity-40"
              >
                {isLookingUpPincode ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text className="font-semibold text-xs text-white">Apply</Text>
                )}
              </Pressable>
            </View>

            {error ? (
              <Text className="mt-2 font-medium text-xs text-red-600">{error}</Text>
            ) : null}

            {/* Quick-Pick Serviceable Areas */}
            {activeLocations.length > 0 ? (
              <View className="mt-5">
                <Text className="mb-2 font-semibold text-[11px] uppercase tracking-wider text-gray-400">
                  Available Areas
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: 8 }}
                >
                  {activeLocations.slice(0, 8).map((loc) => {
                    const isCurrent = selectedLocation?.pincode === loc.pincode;
                    return (
                      <Pressable
                        key={loc.pincode}
                        onPress={() => {
                          setSelectedLocation(loc);
                          setPincodeInput(loc.pincode);
                          setShowLocationModal(false);
                        }}
                        className={`rounded-xl border px-3 py-2 ${
                          isCurrent
                            ? 'border-[#0D432B] bg-[#0D432B]'
                            : 'border-gray-200 bg-white'
                        }`}
                      >
                        <Text
                          className={`font-semibold text-xs ${
                            isCurrent ? 'text-white' : 'text-gray-800'
                          }`}
                        >
                          {loc.city} · {loc.pincode}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>
            ) : null}
          </View>
        </View>
      </Modal>
    </View>
  );
}
