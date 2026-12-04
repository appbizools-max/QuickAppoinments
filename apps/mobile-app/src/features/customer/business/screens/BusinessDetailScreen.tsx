/**
 * Business / Studio Detail screen in the Forest & Emerald Green theme:
 * - Hero image with Back, Share, Favorite, Open Now badge & photo count
 * - Clean Studio info card (no Next slot, no Call/WhatsApp/Directions buttons)
 * - Fixed solid-white Tabs Bar on scroll (Location & Info | Services Menu | Reviews)
 * - Location & Studio Info at top with "More" toggle revealing mobile number,
 *   full address, and Monday–Sunday opening timings
 * - Service search bar + collapsible accordions + expandable "More" descriptions
 * - Horizontally swipeable Customer Reviews cards
 * - Studio Photos strip, Grid View modal & Lightbox
 */
import { useMemo, useRef, useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  Share,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useModeStore } from '@/store';
import { findStudioById } from '../data/studios';

export function BusinessDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { selectedLocation } = useModeStore();

  const studio = useMemo(() => findStudioById(id), [id]);

  const scrollRef = useRef<ScrollView>(null);
  const sectionY = useRef<{ services: number; reviews: number; gallery: number }>({
    services: 0,
    reviews: 0,
    gallery: 0,
  });

  const [isFavorite, setIsFavorite] = useState(false);
  const [activeTab, setActiveTab] = useState<'services' | 'reviews' | 'gallery'>('services');
  const [tabsY, setTabsY] = useState(0);
  const [isStickyVisible, setIsStickyVisible] = useState(false);
  const [showMoreInfo, setShowMoreInfo] = useState(false);
  const [serviceSearch, setServiceSearch] = useState('');
  const [expandedServices, setExpandedServices] = useState<Record<string, boolean>>({});
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    'haircut-styling': true,
    'beard-grooming': true,
    'head-spa': false,
  });

  const [showGalleryGrid, setShowGalleryGrid] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filteredGroups = useMemo(() => {
    const q = serviceSearch.trim().toLowerCase();
    if (!q) return studio.serviceGroups;

    return studio.serviceGroups
      .map((group) => ({
        ...group,
        services: group.services.filter((srv) => {
          const hay = `${srv.name} ${srv.specialist} ${srv.description ?? ''}`.toLowerCase();
          return hay.includes(q);
        }),
      }))
      .filter((group) => group.services.length > 0);
  }, [studio.serviceGroups, serviceSearch]);

  const totalServicesCount = useMemo(
    () => filteredGroups.reduce((sum, g) => sum + g.services.length, 0),
    [filteredGroups],
  );

  const scrollToSection = (tab: 'services' | 'reviews' | 'gallery') => {
    setActiveTab(tab);
    const y = sectionY.current[tab] ?? 0;
    const stickyOffset = insets.top + 76;
    scrollRef.current?.scrollTo({ y: Math.max(0, y - stickyOffset), animated: true });
  };

  const toggleGroup = (groupId: string) => {
    setExpandedGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  const toggleServiceDescription = (serviceId: string) => {
    setExpandedServices((prev) => ({ ...prev, [serviceId]: !prev[serviceId] }));
  };

  const handleShare = async () => {
    await Share.share({
      message: `Check out ${studio.name} (${studio.services}) on Quick Appointment!`,
    }).catch(() => undefined);
  };

  const renderTabsRow = () => (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 8 }}
    >
      <Pressable
        onPress={() => scrollToSection('services')}
        className={`rounded-full border px-4 py-2 ${
          activeTab === 'services'
            ? 'border-[#0D432B] bg-[#0D432B]'
            : 'border-gray-200 bg-white'
        }`}
      >
        <Text
          className={`font-semibold text-xs ${
            activeTab === 'services' ? 'text-white' : 'text-gray-700'
          }`}
        >
          Services Menu
        </Text>
      </Pressable>

      <Pressable
        onPress={() => scrollToSection('reviews')}
        className={`rounded-full border px-4 py-2 ${
          activeTab === 'reviews'
            ? 'border-[#0D432B] bg-[#0D432B]'
            : 'border-gray-200 bg-white'
        }`}
      >
        <Text
          className={`font-semibold text-xs ${
            activeTab === 'reviews' ? 'text-white' : 'text-gray-700'
          }`}
        >
          Reviews ({studio.reviewCount})
        </Text>
      </Pressable>

      <Pressable
        onPress={() => scrollToSection('gallery')}
        className={`rounded-full border px-4 py-2 ${
          activeTab === 'gallery'
            ? 'border-[#0D432B] bg-[#0D432B]'
            : 'border-gray-200 bg-white'
        }`}
      >
        <Text
          className={`font-semibold text-xs ${
            activeTab === 'gallery' ? 'text-white' : 'text-gray-700'
          }`}
        >
          Gallery
        </Text>
      </Pressable>
    </ScrollView>
  );

  return (
    <View className="flex-1 bg-[#FAFAFA]">
      {/* Solid White Fixed Sticky Header when scrolled past Hero & Info Card */}
      {isStickyVisible ? (
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 50,
            backgroundColor: '#FFFFFF',
            paddingTop: insets.top + 14,
            elevation: 4,
          }}
          className="border-b border-gray-200 bg-white px-5 pb-3.5 shadow-sm"
        >
          {renderTabsRow()}
        </View>
      ) : null}

      <ScrollView
        ref={scrollRef}
        className="flex-1"
        scrollEventThrottle={16}
        onScroll={(e) => {
          const y = e.nativeEvent.contentOffset.y;
          const threshold = Math.max(0, tabsY - (insets.top + 14));
          setIsStickyVisible(tabsY > 0 && y >= threshold);
        }}
        contentContainerStyle={{ paddingBottom: 36 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Hero Image Header */}
        <View className="relative h-64 w-full bg-[#0D432B]">
          <Pressable onPress={() => setLightboxIndex(0)} className="h-full w-full">
            <Image
              source={{ uri: studio.image }}
              className="h-full w-full"
              resizeMode="cover"
            />
          </Pressable>

          {/* Top Floating Controls */}
          <View
            style={{ top: insets.top + 10 }}
            className="absolute left-4 right-4 flex-row items-center justify-between"
          >
            <Pressable
              onPress={() => router.back()}
              hitSlop={8}
              className="h-10 w-10 items-center justify-center rounded-full bg-white/95 shadow-sm active:opacity-80"
            >
              <Ionicons name="arrow-back" size={20} color="#111827" />
            </Pressable>

            <View className="flex-row items-center gap-2.5">
              <Pressable
                onPress={() => void handleShare()}
                hitSlop={8}
                className="h-10 w-10 items-center justify-center rounded-full bg-white/95 shadow-sm active:opacity-80"
              >
                <Ionicons name="share-social-outline" size={18} color="#111827" />
              </Pressable>

              <Pressable
                onPress={() => setIsFavorite((prev) => !prev)}
                hitSlop={8}
                className="h-10 w-10 items-center justify-center rounded-full bg-white/95 shadow-sm active:opacity-80"
              >
                <Ionicons
                  name={isFavorite ? 'heart' : 'heart-outline'}
                  size={19}
                  color={isFavorite ? '#DC2626' : '#111827'}
                />
              </Pressable>
            </View>
          </View>

          {/* Bottom Image Badges */}
          <View className="absolute bottom-8 left-4 right-4 flex-row items-center justify-between">
            <View className="rounded-full bg-[#0D432B]/95 px-3 py-1.5">
              <Text className="font-semibold text-[11px] text-white">
                Open Now · Closes 9:30 PM
              </Text>
            </View>
            <Pressable
              onPress={() => setShowGalleryGrid(true)}
              className="rounded-full bg-white/95 px-3 py-1.5 active:opacity-85"
            >
              <Text className="font-semibold text-[11px] text-gray-800">
                {studio.photos.length} Photos
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Overlapping Studio Info Card */}
        <View className="-mt-5 rounded-t-3xl bg-white px-5 pb-4 pt-5 shadow-sm">
          <View className="flex-row items-start justify-between gap-3">
            <View className="flex-1">
              <View className="self-start rounded-md bg-[#C85A17] px-2.5 py-1">
                <Text className="font-bold text-[10px] tracking-wide text-white">
                  {studio.offerLine}
                </Text>
              </View>

              <Text className="mt-2.5 font-bold text-xl tracking-tight text-gray-900">
                {studio.name}
              </Text>
              <Text className="mt-1 font-sans text-xs text-gray-500">
                {studio.address} · {selectedLocation?.city ?? 'Bengaluru'}
              </Text>
            </View>

            <View className="items-end">
              <View className="flex-row items-center gap-1 rounded-xl bg-[#0D432B] px-2.5 py-1.5">
                <Text className="font-bold text-xs text-white">{studio.rating}</Text>
                <Ionicons name="star" size={11} color="#FFFFFF" />
              </View>
              <Text className="mt-1 font-sans text-[11px] text-gray-500">
                {studio.reviewCount} reviews
              </Text>
            </View>
          </View>
        </View>

        {/* Inline Tabs Bar */}
        <View
          onLayout={(e) => {
            setTabsY(e.nativeEvent.layout.y);
          }}
          className="border-b border-gray-200/80 bg-white px-5 py-3"
        >
          {renderTabsRow()}
        </View>

        {/* LOCATION & STUDIO INFO (Above Services Menu, with More Toggle) */}
        <View className="mt-4 px-5">
          <View className="mb-3 flex-row items-center justify-between">
            <Text className="font-bold text-xs tracking-wider text-gray-800">
              LOCATION &amp; STUDIO INFO
            </Text>
            <Pressable onPress={() => setShowMoreInfo((prev) => !prev)} hitSlop={8}>
              <Text className="font-semibold text-xs text-[#127947]">
                {showMoreInfo ? 'Less' : 'More'}
              </Text>
            </Pressable>
          </View>

          <View className="rounded-2xl border border-gray-200/80 bg-white p-4">
            <View className="flex-row items-start gap-3">
              <View className="h-9 w-9 items-center justify-center rounded-full bg-[#EAF7F0]">
                <Ionicons name="location-outline" size={18} color="#127947" />
              </View>
              <View className="flex-1">
                <Text className="font-bold text-xs text-gray-900">
                  {showMoreInfo ? studio.fullAddress : studio.address}
                </Text>
                <Text className="mt-0.5 font-sans text-[11px] text-gray-500">
                  {selectedLocation?.city ?? 'Bengaluru'}, {selectedLocation?.state ?? 'Karnataka'}{' '}
                  {selectedLocation?.pincode ?? ''}
                </Text>
              </View>
            </View>

            <View className="mt-3.5 flex-row items-start gap-3 border-t border-gray-100 pt-3.5">
              <View className="h-9 w-9 items-center justify-center rounded-full bg-[#EAF7F0]">
                <Ionicons name="time-outline" size={18} color="#127947" />
              </View>
              <View className="flex-1">
                <Text className="font-bold text-xs text-gray-900">{studio.hours}</Text>
                <Text className="mt-0.5 font-sans text-[11px] text-gray-500">
                  {studio.parkingNote}
                </Text>
              </View>
            </View>

            {showMoreInfo ? (
              <View className="mt-3.5 border-t border-gray-100 pt-3.5">
                {/* Mobile Number */}
                <View className="flex-row items-center gap-3">
                  <View className="h-9 w-9 items-center justify-center rounded-full bg-[#EAF7F0]">
                    <Ionicons name="call-outline" size={17} color="#127947" />
                  </View>
                  <View className="flex-1">
                    <Text className="font-sans text-[10px] uppercase tracking-wider text-gray-400">
                      Mobile Number
                    </Text>
                    <Text className="mt-0.5 font-bold text-xs text-gray-900">
                      {studio.phone}
                    </Text>
                  </View>
                </View>

                {/* Weekly Opening Timings (Monday - Sunday) */}
                <View className="mt-4 rounded-xl bg-[#F9FAFB] p-3">
                  <Text className="mb-2 font-bold text-[11px] uppercase tracking-wider text-gray-500">
                    Opening Timings
                  </Text>
                  <View className="gap-1.5">
                    {studio.weeklyHours.map((item) => (
                      <View
                        key={item.day}
                        className="flex-row items-center justify-between py-0.5"
                      >
                        <Text className="font-medium text-xs text-gray-700">{item.day}</Text>
                        <Text className="font-semibold text-xs text-[#127947]">{item.time}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </View>
            ) : null}

            <Pressable
              onPress={() => setShowMoreInfo((prev) => !prev)}
              className="mt-3.5 items-center rounded-xl border border-[#127947]/20 bg-[#F5FBF7] py-2.5 active:opacity-80"
            >
              <Text className="font-semibold text-xs text-[#127947]">
                {showMoreInfo ? 'Show Less Info' : 'More (Phone, Full Address & Timings)'}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* SERVICES MENU with Service Search & Expandable Descriptions */}
        <View
          onLayout={(e) => {
            sectionY.current.services = e.nativeEvent.layout.y;
          }}
          className="mt-6 px-5"
        >
          <View className="mb-3 flex-row items-center justify-between">
            <Text className="font-bold text-xs tracking-wider text-gray-800">SERVICES MENU</Text>
            <Text className="font-semibold text-xs text-[#127947]">
              {totalServicesCount} services
            </Text>
          </View>

          {/* Search Services Bar */}
          <View className="mb-3.5 h-11 flex-row items-center rounded-xl border border-gray-200 bg-white px-3.5">
            <Ionicons name="search-outline" size={16} color="#6B7280" />
            <TextInput
              value={serviceSearch}
              onChangeText={setServiceSearch}
              placeholder="Search services in this studio..."
              placeholderTextColor="#9CA3AF"
              className="ml-2.5 flex-1 font-medium text-xs text-gray-900"
            />
            {serviceSearch.length > 0 ? (
              <Pressable onPress={() => setServiceSearch('')} hitSlop={8}>
                <Ionicons name="close-circle" size={16} color="#9CA3AF" />
              </Pressable>
            ) : null}
          </View>

          {filteredGroups.length === 0 ? (
            <View className="items-center rounded-2xl border border-gray-200 bg-white p-6">
              <Text className="font-semibold text-xs text-gray-700">
                No services match &ldquo;{serviceSearch}&rdquo;
              </Text>
            </View>
          ) : (
            <View className="gap-3">
              {filteredGroups.map((group) => {
                const isExpanded =
                  serviceSearch.trim().length > 0 || Boolean(expandedGroups[group.id]);
                return (
                  <View
                    key={group.id}
                    className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white"
                  >
                    <Pressable
                      onPress={() => toggleGroup(group.id)}
                      className="flex-row items-center justify-between px-4 py-3.5"
                    >
                      <View className="flex-row items-center gap-2.5">
                        <View className="h-4 w-1 rounded-full bg-[#127947]" />
                        <Text className="font-bold text-sm text-gray-900">
                          {group.title} ({group.services.length})
                        </Text>
                      </View>
                      <Ionicons
                        name={isExpanded ? 'chevron-up' : 'chevron-down'}
                        size={18}
                        color="#4B5563"
                      />
                    </Pressable>

                    {isExpanded ? (
                      <View className="border-t border-gray-100 px-4">
                        {group.services.map((srv, idx) => {
                          const isDescExpanded = Boolean(expandedServices[srv.id]);
                          return (
                            <View
                              key={srv.id}
                              className={`py-3.5 ${idx === 0 ? '' : 'border-t border-gray-100'}`}
                            >
                              <View className="flex-row items-center gap-3">
                                <Image
                                  source={{ uri: srv.image }}
                                  className="h-14 w-14 rounded-xl bg-gray-100"
                                  resizeMode="cover"
                                />
                                <View className="flex-1">
                                  <Text className="font-bold text-[13px] text-gray-900">
                                    {srv.name}
                                  </Text>
                                  <Text className="mt-0.5 font-sans text-[11px] text-gray-500">
                                    {srv.duration} · {srv.specialist}
                                  </Text>
                                </View>
                                <View className="rounded-lg bg-[#EAF7F0] px-3 py-1.5">
                                  <Text className="font-bold text-xs text-[#127947]">
                                    ₹{srv.price}
                                  </Text>
                                </View>
                              </View>

                              {/* Vendor-added Description with More / Less */}
                              {srv.description ? (
                                <View className="mt-2 pl-[68px]">
                                  <Text
                                    numberOfLines={isDescExpanded ? undefined : 1}
                                    className="font-sans text-[11px] leading-4 text-gray-500"
                                  >
                                    {srv.description}
                                  </Text>
                                  <Pressable
                                    onPress={() => toggleServiceDescription(srv.id)}
                                    hitSlop={6}
                                    className="mt-0.5 self-start"
                                  >
                                    <Text className="font-semibold text-[11px] text-[#127947]">
                                      {isDescExpanded ? 'Less' : 'More'}
                                    </Text>
                                  </Pressable>
                                </View>
                              ) : null}
                            </View>
                          );
                        })}
                      </View>
                    ) : null}
                  </View>
                );
              })}
            </View>
          )}
        </View>

        {/* CUSTOMER REVIEWS (Horizontally Swipeable Cards) */}
        <View
          onLayout={(e) => {
            sectionY.current.reviews = e.nativeEvent.layout.y;
          }}
          className="mt-6"
        >
          <View className="mb-3 flex-row items-center justify-between px-5">
            <Text className="font-bold text-xs tracking-wider text-gray-800">
              CUSTOMER REVIEWS
            </Text>
            <View className="flex-row items-center gap-1 rounded-lg bg-[#0D432B] px-2.5 py-1">
              <Text className="font-bold text-[11px] text-white">
                {studio.rating} ★ ({studio.reviewCount})
              </Text>
            </View>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            decelerationRate="fast"
            snapToInterval={292}
            contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}
          >
            {studio.reviews.map((rev) => (
              <View
                key={rev.id}
                style={{ width: 280 }}
                className="rounded-2xl border border-gray-200/80 bg-white p-4"
              >
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center gap-2.5">
                    <View className="h-9 w-9 items-center justify-center rounded-full bg-[#EAF7F0]">
                      <Text className="font-bold text-xs text-[#127947]">{rev.initials}</Text>
                    </View>
                    <View>
                      <Text className="font-bold text-xs text-gray-900">{rev.author}</Text>
                      <Text className="font-sans text-[11px] text-gray-500">
                        {rev.service} · {rev.timeAgo}
                      </Text>
                    </View>
                  </View>
                  <View className="rounded-lg bg-[#EAF7F0] px-2 py-1">
                    <Text className="font-bold text-[11px] text-[#127947]">{rev.rating} ★</Text>
                  </View>
                </View>
                <Text className="mt-2.5 font-sans text-xs leading-5 text-gray-600">
                  {rev.comment}
                </Text>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* GALLERY / STUDIO PHOTOS */}
        <View
          onLayout={(e) => {
            sectionY.current.gallery = e.nativeEvent.layout.y;
          }}
          className="mt-6"
        >
          <View className="flex-row items-center justify-between px-5">
            <Text className="font-bold text-xs tracking-wider text-gray-800">GALLERY</Text>
            <Pressable onPress={() => setShowGalleryGrid(true)} hitSlop={8}>
              <Text className="font-semibold text-xs text-[#127947]">
                See all {studio.photos.length}
              </Text>
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 12, gap: 10 }}
          >
            {studio.photos.map((uri, idx) => (
              <Pressable
                key={idx}
                onPress={() => setLightboxIndex(idx)}
                className="active:opacity-90"
              >
                <Image
                  source={{ uri }}
                  className="h-24 w-36 rounded-2xl bg-gray-100"
                  resizeMode="cover"
                />
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </ScrollView>

      {/* Gallery Grid View Modal (See All) */}
      <Modal
        visible={showGalleryGrid}
        animationType="slide"
        onRequestClose={() => setShowGalleryGrid(false)}
      >
        <View style={{ paddingTop: insets.top }} className="flex-1 bg-white">
          <View className="flex-row items-center justify-between border-b border-gray-200 px-5 py-3.5">
            <View>
              <Text className="font-bold text-base text-gray-900">Studio Gallery</Text>
              <Text className="font-sans text-xs text-gray-500">
                {studio.name} · {studio.photos.length} photos
              </Text>
            </View>
            <Pressable
              onPress={() => setShowGalleryGrid(false)}
              className="h-9 w-9 items-center justify-center rounded-full bg-gray-100"
            >
              <Ionicons name="close" size={20} color="#111827" />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={{ padding: 16 }}>
            <View className="flex-row flex-wrap justify-between gap-y-3">
              {studio.photos.map((uri, idx) => (
                <Pressable
                  key={idx}
                  onPress={() => {
                    setShowGalleryGrid(false);
                    setLightboxIndex(idx);
                  }}
                  style={{ width: '48.5%' }}
                  className="overflow-hidden rounded-2xl bg-gray-100 active:opacity-90"
                >
                  <Image
                    source={{ uri }}
                    className="h-40 w-full"
                    resizeMode="cover"
                  />
                </Pressable>
              ))}
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* Full-Screen Photo Lightbox Viewer */}
      <Modal
        visible={lightboxIndex !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setLightboxIndex(null)}
      >
        <View className="flex-1 items-center justify-center bg-black/95 px-4">
          <Pressable
            onPress={() => setLightboxIndex(null)}
            style={{ top: insets.top + 12 }}
            className="absolute right-5 z-10 h-10 w-10 items-center justify-center rounded-full bg-white/15"
          >
            <Ionicons name="close" size={22} color="#FFFFFF" />
          </Pressable>

          {lightboxIndex !== null ? (
            <>
              <Image
                source={{ uri: studio.photos[lightboxIndex] ?? studio.image }}
                className="h-80 w-full rounded-2xl"
                resizeMode="cover"
              />

              <View className="mt-6 flex-row items-center gap-6">
                <Pressable
                  disabled={lightboxIndex <= 0}
                  onPress={() => setLightboxIndex((i) => (i !== null && i > 0 ? i - 1 : 0))}
                  className="h-11 w-11 items-center justify-center rounded-full bg-white/15 disabled:opacity-30"
                >
                  <Ionicons name="chevron-back" size={22} color="#FFFFFF" />
                </Pressable>

                <Text className="font-semibold text-sm text-white">
                  {lightboxIndex + 1} / {studio.photos.length}
                </Text>

                <Pressable
                  disabled={lightboxIndex >= studio.photos.length - 1}
                  onPress={() =>
                    setLightboxIndex((i) =>
                      i !== null && i < studio.photos.length - 1 ? i + 1 : i,
                    )
                  }
                  className="h-11 w-11 items-center justify-center rounded-full bg-white/15 disabled:opacity-30"
                >
                  <Ionicons name="chevron-forward" size={22} color="#FFFFFF" />
                </Pressable>
              </View>
            </>
          ) : null}
        </View>
      </Modal>
    </View>
  );
}
