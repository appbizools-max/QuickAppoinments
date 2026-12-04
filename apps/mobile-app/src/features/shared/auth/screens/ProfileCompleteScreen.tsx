/**
 * Minimal soft-green profile completion screen shown after first-time OTP signup.
 */
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppLogo } from '@/components';
import { useAuthFlow } from '../hooks';

export function ProfileCompleteScreen() {
  const { completeProfile, isLoading, error } = useAuthFlow();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');

  return (
    <SafeAreaView className="flex-1 bg-[#FAFAFA]" edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          className="px-6 pt-10"
        >
          <View className="items-start">
            <View className="rounded-2xl border border-[#D8EFE2] bg-[#EAF7F0] p-2.5">
              <AppLogo size={40} />
            </View>
            <View className="mt-4 rounded-full bg-[#EAF7F0] px-3 py-1">
              <Text className="font-semibold text-[11px] tracking-wide text-[#127947]">
                ALMOST DONE
              </Text>
            </View>
            <Text className="mt-3 font-bold text-2xl text-gray-900">Complete your profile</Text>
            <Text className="mt-1.5 font-sans text-sm leading-5 text-gray-500">
              Tell us your name so service providers know who’s booking.
            </Text>
          </View>

          <View className="mt-7 rounded-2xl border border-gray-200/80 bg-white p-5 shadow-sm">
            <View>
              <Text className="mb-1.5 font-semibold text-xs text-gray-700">Full Name *</Text>
              <TextInput
                value={fullName}
                onChangeText={setFullName}
                placeholder="e.g. Aarav Sharma"
                placeholderTextColor="#9CA3AF"
                className="rounded-xl border border-gray-200 bg-[#FAFAFA] px-4 py-3.5 font-medium text-sm text-gray-900"
              />
            </View>

            <View className="mt-4">
              <Text className="mb-1.5 font-semibold text-xs text-gray-700">
                Email (optional)
              </Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholder="aarav@example.com"
                placeholderTextColor="#9CA3AF"
                className="rounded-xl border border-gray-200 bg-[#FAFAFA] px-4 py-3.5 font-medium text-sm text-gray-900"
              />
            </View>

            {error ? (
              <View className="mt-4 rounded-xl border border-red-100 bg-red-50 px-3.5 py-2.5">
                <Text className="font-medium text-xs text-red-600">{error}</Text>
              </View>
            ) : null}

            <Pressable
              disabled={isLoading}
              onPress={() => void completeProfile(fullName, email)}
              className="mt-6 items-center rounded-xl bg-[#127947] py-3.5 active:opacity-90 disabled:opacity-50"
            >
              <Text className="font-semibold text-sm text-white">
                {isLoading ? 'Saving...' : 'Save & Continue'}
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
