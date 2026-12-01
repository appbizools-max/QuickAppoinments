/**
 * Phone entry screen for mobile OTP login.
 */
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AppLogo } from '@/components';
import { useAuthFlow } from '../hooks';

export function PhoneEntryScreen() {
  const router = useRouter();
  const { sendOtp, isLoading, error } = useAuthFlow();
  const [phone, setPhone] = useState('');

  return (
    <View className="flex-1 justify-center bg-white px-6">
      <View className="mb-5">
        <AppLogo size={64} />
      </View>
      <Text className="text-2xl font-bold text-gray-900">Sign in</Text>
      <Text className="mt-1 text-sm text-gray-500">
        Enter your 10-digit Indian mobile number to continue.
      </Text>

      <TextInput
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
        placeholder="+91 98765 43210"
        className="mt-6 rounded-lg border border-gray-300 px-4 py-3 text-base text-gray-900"
      />

      {error ? <Text className="mt-2 text-sm text-red-600">{error}</Text> : null}

      <Pressable
        disabled={isLoading}
        onPress={() => void sendOtp(phone)}
        className="mt-5 items-center rounded-lg bg-gray-900 py-3.5 disabled:opacity-50"
      >
        <Text className="text-sm font-semibold text-white">
          {isLoading ? 'Sending OTP...' : 'Send OTP'}
        </Text>
      </Pressable>

      <Pressable
        onPress={() => router.replace('/(customer)/(tabs)/home')}
        className="mt-4 items-center py-2"
      >
        <Text className="text-sm text-gray-600">Browse services without signing in</Text>
      </Pressable>
    </View>
  );
}

