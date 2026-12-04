/**
 * Customer Home screen matching the clean white & emerald-green layout:
 * - Top location bar + avatar, search bar, emerald promo banner
 * - "WHAT'S ON YOUR MIND?" 4x2 service grid
 * - "Express 15-Min Slots" horizontal carousel
 * - Interactive filter chips + "Top Studios" feed
 * - Unserviceable-location guard (no businesses shown when unavailable)
 */
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuthFlow } from '@/features/shared/auth/hooks';
import { mobileApiClient } from '@/services';
import { useModeStore, type SelectedLocation } from '@/store';

const MIND_SERVICES = [
  { id: 'haircut', label: 'Haircut', emoji: '💇' },
  { id: 'beard', label: 'Beard Trim', emoji: '🧔' },
  { id: 'cleanup', label: 'Clean Up', emoji: '✨' },
  { id: 'headspa', label: 'Head Spa', emoji: '💆' },
  { id: 'color', label: 'Hair Color', emoji: '🎨' },
  { id: 'bodyspa', label: 'Body Spa', emoji: '🧖' },
  { id: 'detan', label: 'Detan', emoji: '🌿' },
  { id: 'all', label: 'View All', emoji: 'grid' },
];

const EXPRESS_SLOTS = [
  {
    id: 'exp-1',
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
    id: 'exp-2',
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
    id: 'exp-3',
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

const TOP_STUDIOS = [
  {
    id: 'st-1',
    name: 'Atelier Hair & Grooming Co.',
    services: 'Haircut · Beard Styling · Scalp Detox',
    badge: '25% OFF UPTO ₹250',
    badgeBg: 'bg-[#C85A17]',
    nextSlot: 'Next slot: 2:15 PM · 10 mins away',
    rating: 4.9,
    trustText: 'Hygiene & Tool Sterilized',
    priceAvg: 599,
    categoryIds: ['haircut', 'beard', 'headspa', 'color'],
    image:
      'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'st-2',
    name: 'Botanica Wellness & Spa',
    services: 'Ayurvedic Spa · Aromatherapy · Facials',
    badge: 'FREE HEAD MASSAGE',
    badgeBg: 'bg-[#127947]',
    nextSlot: 'Next slot: 3:00 PM · 1.1 km',
    rating: 4.8,
    trustText: '1,240+ bookings this month',
    priceAvg: 999,
    categoryIds: ['bodyspa', 'cleanup', 'detan', 'headspa'],
    image:
      'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'st-3',
    name: 'Verde Skin & Grooming Bar',
    services: 'Detan · Clean Up · Express Trim',
    badge: 'FLAT ₹150 OFF',
    badgeBg: 'bg-[#127947]',
    nextSlot: 'Next slot: 3:30 PM · 1.8 km',
    rating: 4.6,
    trustText: 'Dermatologist Approved Care',
    priceAvg: 449,
    categoryIds: ['cleanup', 'detan', 'beard', 'haircut'],
    image:
      'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=900&q=80',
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

  const isServiceable = Boolean(selectedLocation?.isServiceable);

  const filteredStudios = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TOP_STUDIOS.filter((studio) => {
      if (selectedCategory && selectedCategory !== 'all') {
        if (!studio.categoryIds.includes(selectedCategory)) return false;
      }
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
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      {/* Top Location + Avatar Header */}
      <View className="bg-white px-5 pb-3 pt-2">
        <View className="flex-row items-center justify-between">
          <Pressable
            onPress={() => {
              setError(null);
              setPincodeInput(selectedLocation?.pincode ?? '');
              setShowLocationModal(true);
            }}
            className="flex-1 flex-row items-center pr-3 active:opacity-75"
          >
            <View className="mr-2.5 h-8 w-8 items-center justify-center rounded-full bg-[#EAF7F0]">
              <Text className="text-sm text-[#127947]">➤</Text>
            </View>
            <View className="flex-1">
              <View className="flex-row items-center gap-1">
                <Text className="font-bold text-[17px] text-gray-900" numberOfLines={1}>
                  {cityLabel}
                </Text>
                <Text className="text-xs text-gray-500">▾</Text>
              </View>
              <Text className="font-sans text-[11px] text-gray-500" numberOfLines={1}>
                {subLocationLabel}
              </Text>
            </View>
          </Pressable>

          <View className="flex-row items-center gap-2.5">
            <Pressable
              onPress={() => {
                setError(null);
                setPincodeInput(selectedLocation?.pincode ?? '');
                setShowLocationModal(true);
              }}
              className="h-9 w-9 items-center justify-center rounded-full bg-[#EAF7F0] active:opacity-80"
            >
              <Text className="text-sm text-[#127947]">🏷️</Text>
            </Pressable>

            <Pressable
              onPress={() => router.push('/(customer)/(tabs)/profile')}
              className="h-9 w-9 items-center justify-center rounded-full border border-[#D8EFE2] bg-[#EAF7F0] active:opacity-80"
            >
              <Text className="font-bold text-xs text-[#127947]">
                {getInitials(user?.fullName)}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Search Input */}
        <View className="mt-3.5 h-12 flex-row items-center rounded-2xl border border-gray-200/80 bg-[#F4F6F5] px-3.5">
          <Text className="mr-2.5 text-sm text-gray-400">🔍</Text>
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search 'Haircut', 'Beard', or studios..."
            placeholderTextColor="#6B7280"
            className="flex-1 font-medium text-[13px] text-gray-900"
          />
          {searchQuery.length > 0 ? (
            <Pressable onPress={() => setSearchQuery('')} hitSlop={8}>
              <Text className="font-semibold text-xs text-gray-500">✕</Text>
            </Pressable>
          ) : (
            <Text className="text-sm text-[#127947]">🎙️</Text>
          )}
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
        <ScrollView
          className="flex-1 bg-[#FAFAFA]"
          contentContainerStyle={{ paddingBottom: 28 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Green Promotional Hero Card */}
          <View className="px-5 pt-3">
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

          {/* WHAT'S ON YOUR MIND? 4x2 Grid */}
          <View className="mt-6 px-5">
            <View className="mb-3.5 flex-row items-center justify-between">
              <Text className="font-bold text-xs tracking-wider text-gray-800">
                WHAT&apos;S ON YOUR MIND?
              </Text>
              <Text className="font-semibold text-xs text-[#127947]">8 services</Text>
            </View>

            <View className="flex-row flex-wrap justify-between gap-y-4">
              {MIND_SERVICES.map((item) => {
                const isAll = item.id === 'all';
                const isSelected = selectedCategory === item.id;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() =>
                      setSelectedCategory(isAll ? null : isSelected ? null : item.id)
                    }
                    style={{ width: '23%' }}
                    className="items-center"
                  >
                    <View
                      className={`h-16 w-16 items-center justify-center rounded-2xl border ${
                        isAll
                          ? 'border-[#D8EFE2] bg-[#EAF7F0]'
                          : isSelected
                            ? 'border-[#127947] bg-[#EAF7F0]'
                            : 'border-gray-200/80 bg-white'
                      }`}
                    >
                      {isAll ? (
                        <View className="h-6 w-6 flex-row flex-wrap justify-between gap-1">
                          <View className="h-2.5 w-2.5 rounded-sm bg-[#127947]" />
                          <View className="h-2.5 w-2.5 rounded-sm bg-[#127947]" />
                          <View className="h-2.5 w-2.5 rounded-sm bg-[#127947]" />
                          <View className="h-2.5 w-2.5 rounded-sm bg-[#127947]" />
                        </View>
                      ) : (
                        <Text className="text-2xl">{item.emoji}</Text>
                      )}
                    </View>
                    <Text
                      className={`mt-1.5 text-center font-medium text-[11px] ${
                        isSelected ? 'font-bold text-[#127947]' : 'text-gray-700'
                      }`}
                      numberOfLines={1}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Express 15-Min Slots Horizontal Carousel */}
          <View className="mt-7">
            <View className="flex-row items-center justify-between px-5">
              <View>
                <Text className="font-bold text-base text-gray-900">Express 15-Min Slots</Text>
                <Text className="mt-0.5 font-sans text-[11px] text-gray-500">
                  Zero wait time · Walk in right now
                </Text>
              </View>
              <Text className="font-bold text-base text-[#127947]">→</Text>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 12, gap: 12 }}
            >
              {EXPRESS_SLOTS.map((slot) => (
                <View
                  key={slot.id}
                  className="w-40 overflow-hidden rounded-2xl border border-gray-200/80 bg-white"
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
                      <View className="rounded bg-[#127947] px-1.5 py-0.5">
                        <Text className="font-bold text-[10px] text-white">{slot.rating} ★</Text>
                      </View>
                      <Text className="font-sans text-[11px] text-gray-500">· {slot.distance}</Text>
                    </View>
                    <Text className="mt-1.5 font-semibold text-[11px] text-gray-800">
                      {slot.priceText}
                    </Text>
                  </View>
                </View>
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
                    <View
                      key={studio.id}
                      className="overflow-hidden rounded-3xl border border-gray-200/80 bg-white shadow-sm"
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
                          <Text className="text-sm">{isFav ? '❤️' : '🤍'}</Text>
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
                          <View className="rounded-lg bg-[#127947] px-2 py-0.5">
                            <Text className="font-bold text-[11px] text-white">
                              {studio.rating} ★
                            </Text>
                          </View>
                        </View>

                        <Text className="mt-1 font-sans text-xs text-gray-500">
                          {studio.services}
                        </Text>

                        <View className="mt-3 flex-row items-center justify-between border-t border-gray-100 pt-2.5">
                          <Text className="font-semibold text-[11px] text-[#127947]">
                            ✓ {studio.trustText}
                          </Text>
                          <Text className="font-bold text-xs text-gray-800">
                            ₹{studio.priceAvg} avg
                          </Text>
                        </View>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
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
    </SafeAreaView>
  );
}
