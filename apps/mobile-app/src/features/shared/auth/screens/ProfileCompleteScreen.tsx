/**
 * Basic profile completion screen shown after first-time OTP signup.
 */
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { AppLogo } from '@/components';
import { useAuthFlow } from '../hooks';

export function ProfileCompleteScreen() {
  const { completeProfile, isLoading, error } = useAuthFlow();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');

  return (
    <View className="flex-1 justify-center bg-white px-6">
      <View className="mb-5">
        <AppLogo size={56} />
      </View>
      <Text className="text-2xl font-bold text-gray-900">Complete your profile</Text>
      <Text className="mt-1 text-sm text-gray-500">Tell us your name to get started.</Text>

      <TextInput
        value={fullName}
        onChangeText={setFullName}
        placeholder="Full name"
        className="mt-6 rounded-lg border border-gray-300 px-4 py-3 text-base text-gray-900"
      />

      <TextInput
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        placeholder="Email (optional)"
        className="mt-3 rounded-lg border border-gray-300 px-4 py-3 text-base text-gray-900"
      />

      {error ? <Text className="mt-2 text-sm text-red-600">{error}</Text> : null}

      <Pressable
        disabled={isLoading}
        onPress={() => void completeProfile(fullName, email)}
        className="mt-5 items-center rounded-lg bg-gray-900 py-3.5 disabled:opacity-50"
      >
        <Text className="text-sm font-semibold text-white">
          {isLoading ? 'Saving...' : 'Save & Continue'}
        </Text>
      </Pressable>
    </View>
  );
}

