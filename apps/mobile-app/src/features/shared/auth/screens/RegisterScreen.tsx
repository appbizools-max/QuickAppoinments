/**
 * Dedicated full-screen New User Registration screen:
 * collects Full Name, Mobile Number, and 6-digit Pincode (auto-resolving City & State),
 * and shows an unserviceable-location popup if no services are active at that pincode.
 */
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { AppLogo, BackButton } from '@/components';
import { useModeStore, type SelectedLocation } from '@/store';
import { useAuthFlow } from '../hooks';

export function RegisterScreen() {
  const router = useRouter();
  const { setSelectedLocation } = useModeStore();
  const { sendOtp, lookupPincode, isLoading, isLookingUpPincode, error, errorStatus, setError } =
    useAuthFlow();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [pincode, setPincode] = useState('');
  const [resolvedLocation, setResolvedLocation] = useState<SelectedLocation | null>(null);
  const [showUnavailableModal, setShowUnavailableModal] = useState(false);
  const [focusedField, setFocusedField] = useState<'name' | 'phone' | 'pincode' | null>(null);

  const isPhoneComplete = phone.length === 10;

  const handlePincodeChange = async (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 6);
    setPincode(digits);
    setResolvedLocation(null);

    if (digits.length === 6) {
      const result = await lookupPincode(digits);
      if (result) {
        setResolvedLocation(result);
      }
    }
  };

  const handleRegister = async () => {
    setError(null);
    if (fullName.trim().length < 2) {
      setError('Please enter your full name');
      return;
    }
    if (!isPhoneComplete) {
      setError('Please enter a valid 10-digit mobile number');
      return;
    }
    if (pincode.length !== 6) {
      setError('Please enter a valid 6-digit pincode');
      return;
    }

    const loc = resolvedLocation ?? (await lookupPincode(pincode));
    if (!loc) return;
    setResolvedLocation(loc);

    if (!loc.isServiceable) {
      setShowUnavailableModal(true);
      return;
    }

    setSelectedLocation(loc);
    await sendOtp(phone, true, { pendingName: fullName.trim(), role: 'user', mode: 'register' });
  };

  const handleBrowseFromModal = () => {
    if (resolvedLocation) {
      setSelectedLocation(resolvedLocation);
    }
    setShowUnavailableModal(false);
    router.replace('/(customer)/(tabs)/home');
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          className="px-7"
        >
          {/* Top Back Button */}
          <View className="pt-4">
            <BackButton onPress={() => router.back()} accessibilityLabel="Back to Sign In" />
          </View>

          {/* Centered Brand & Heading */}
          <View className="mt-6 items-center">
            <AppLogo size={84} />
            <Text className="mt-5 text-center font-bold text-[24px] leading-8 tracking-tight text-gray-900">
              Create your account
            </Text>
            <Text className="mt-1 text-center font-sans text-[13px] leading-5 text-gray-500">
              Enter your details and pincode to check service availability
            </Text>
          </View>

          {/* Registration Form */}
          <View className="mt-7 gap-4">
            {/* Full Name */}
            <View>
              <Text className="mb-1.5 font-medium text-xs text-gray-600">Full Name</Text>
              <View
                className={`h-14 justify-center rounded-xl border px-3.5 ${
                  focusedField === 'name'
                    ? 'border-gray-800 bg-white'
                    : 'border-gray-200 bg-[#F9FAFB]'
                }`}
              >
                <TextInput
                  value={fullName}
                  onChangeText={setFullName}
                  onFocus={() => setFocusedField('name')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="Enter your full name"
                  placeholderTextColor="#9CA3AF"
                  className="font-medium text-[15px] text-gray-900"
                />
              </View>
            </View>

            {/* Mobile Number */}
            <View>
              <Text className="mb-1.5 font-medium text-xs text-gray-600">Mobile Number</Text>
              <View
                className={`h-14 flex-row items-center rounded-xl border px-3.5 ${
                  focusedField === 'phone'
                    ? 'border-gray-800 bg-white'
                    : 'border-gray-200 bg-[#F9FAFB]'
                }`}
              >
                <Text className="font-semibold text-[15px] text-gray-800">+91</Text>
                <View className="mx-3 h-5 w-[1px] bg-gray-200" />
                <TextInput
                  value={phone}
                  onChangeText={(val) => setPhone(val.replace(/\D/g, '').slice(0, 10))}
                  onFocus={() => setFocusedField('phone')}
                  onBlur={() => setFocusedField(null)}
                  keyboardType="number-pad"
                  maxLength={10}
                  placeholder="Enter mobile number"
                  placeholderTextColor="#9CA3AF"
                  className="flex-1 font-medium text-[16px] text-gray-900"
                />
                {phone.length > 0 ? (
                  <Pressable
                    onPress={() => setPhone('')}
                    hitSlop={8}
                    className="h-6 w-6 items-center justify-center rounded-full bg-gray-200/70 active:bg-gray-300"
                  >
                    <Text className="font-semibold text-[11px] text-gray-600">✕</Text>
                  </Pressable>
                ) : null}
              </View>
            </View>

            {/* Location Pincode -> Auto City & State */}
            <View>
              <Text className="mb-1.5 font-medium text-xs text-gray-600">Location Pincode</Text>
              <View
                className={`h-14 flex-row items-center rounded-xl border px-3.5 ${
                  focusedField === 'pincode'
                    ? 'border-gray-800 bg-white'
                    : 'border-gray-200 bg-[#F9FAFB]'
                }`}
              >
                <TextInput
                  value={pincode}
                  onChangeText={(val) => void handlePincodeChange(val)}
                  onFocus={() => setFocusedField('pincode')}
                  onBlur={() => setFocusedField(null)}
                  keyboardType="number-pad"
                  maxLength={6}
                  placeholder="Enter 6-digit pincode"
                  placeholderTextColor="#9CA3AF"
                  className="flex-1 font-medium text-[15px] text-gray-900"
                />
                {isLookingUpPincode ? (
                  <ActivityIndicator size="small" color="#127947" />
                ) : null}
              </View>

              {resolvedLocation ? (
                <View className="mt-2.5 flex-row items-center justify-between rounded-xl border border-gray-200 bg-[#F9FAFB] px-3.5 py-3">
                  <View className="flex-1 pr-2">
                    <Text className="font-sans text-[10px] uppercase tracking-wider text-gray-400">
                      Detected Location
                    </Text>
                    <Text className="mt-0.5 font-semibold text-xs text-gray-900">
                      {resolvedLocation.city}, {resolvedLocation.state}
                    </Text>
                  </View>
                  <View
                    className={`rounded-full px-2.5 py-1 ${
                      resolvedLocation.isServiceable ? 'bg-[#EAF7F0]' : 'bg-amber-50'
                    }`}
                  >
                    <Text
                      className={`font-semibold text-[10px] ${
                        resolvedLocation.isServiceable ? 'text-[#127947]' : 'text-amber-700'
                      }`}
                    >
                      {resolvedLocation.isServiceable ? 'Available' : 'Not serving'}
                    </Text>
                  </View>
                </View>
              ) : (
                <Text className="mt-1.5 font-sans text-[11px] text-gray-400">
                  City &amp; State will auto-fill from your 6-digit pincode.
                </Text>
              )}
            </View>

            {error ? (
              errorStatus === 409 ? (
                <View className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
                  <View className="flex-row items-start gap-3">
                    <View className="mt-0.5 h-7 w-7 items-center justify-center rounded-full bg-amber-100">
                      <Text className="font-bold text-xs text-amber-800">!</Text>
                    </View>
                    <View className="flex-1">
                      <Text className="font-semibold text-[13px] text-gray-900">
                        Account already exists
                      </Text>
                      <Text className="mt-0.5 font-sans text-xs leading-4 text-gray-600">
                        This mobile number is already registered. Sign in with your number instead.
                      </Text>
                    </View>
                  </View>

                  <Pressable
                    onPress={() => router.back()}
                    className="mt-3.5 items-center rounded-xl border border-[#127947]/25 bg-white py-2.5 active:bg-[#F5FBF7]"
                  >
                    <Text className="font-semibold text-xs text-[#127947]">
                      Sign in instead →
                    </Text>
                  </Pressable>
                </View>
              ) : (
                <View className="rounded-xl border border-red-100 bg-red-50 px-3.5 py-2.5">
                  <Text className="font-medium text-xs text-red-600">{error}</Text>
                </View>
              )
            ) : null}

            <Pressable
              disabled={isLoading || isLookingUpPincode || !isPhoneComplete}
              onPress={() => void handleRegister()}
              className="mt-2 h-14 items-center justify-center rounded-2xl bg-[#127947] active:opacity-90 disabled:opacity-40"
            >
              <Text className="font-semibold text-[15px] text-white">
                {isLoading ? 'Sending OTP...' : 'Register & Get OTP'}
              </Text>
            </Pressable>
          </View>

          <View className="mt-auto pb-6 pt-6">
            <Text className="text-center font-sans text-[11px] leading-4 text-gray-400">
              Already have an account?{' '}
              <Text onPress={() => router.back()} className="font-semibold text-[#127947]">
                Sign In
              </Text>
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Unserviceable Location Popup Modal */}
      <Modal
        visible={showUnavailableModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowUnavailableModal(false)}
      >
        <View className="flex-1 items-center justify-center bg-black/50 px-6">
          <View className="w-full rounded-3xl bg-white p-6 shadow-lg">
            <View className="mx-auto h-14 w-14 items-center justify-center rounded-full bg-amber-50">
              <Text className="text-2xl">📍</Text>
            </View>

            <Text className="mt-4 text-center font-bold text-xl text-gray-900">Oops!</Text>
            <Text className="mt-2 text-center font-medium text-sm leading-5 text-gray-700">
              We are currently not serving at this location
            </Text>
            {resolvedLocation ? (
              <Text className="mt-1 text-center font-sans text-xs text-gray-500">
                {resolvedLocation.city}, {resolvedLocation.state} ({resolvedLocation.pincode})
              </Text>
            ) : null}

            <Pressable
              onPress={() => {
                setShowUnavailableModal(false);
                setPincode('');
                setResolvedLocation(null);
              }}
              className="mt-6 h-12 items-center justify-center rounded-xl bg-[#127947] active:opacity-90"
            >
              <Text className="font-semibold text-sm text-white">Try Another Pincode</Text>
            </Pressable>

            <Pressable
              onPress={handleBrowseFromModal}
              className="mt-2.5 h-11 items-center justify-center rounded-xl border border-gray-200 bg-white active:bg-gray-50"
            >
              <Text className="font-semibold text-xs text-gray-600">Continue Anyway</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
