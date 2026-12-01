/**
 * OTP verification screen with 30-second resend timer.
 */
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { AppLogo } from '@/components';
import { useAuthFlow } from '../hooks';

export function OtpVerifyScreen() {
  const { phone = '' } = useLocalSearchParams<{ phone?: string }>();
  const { submitOtp, sendOtp, cooldownSeconds, isLoading, error } = useAuthFlow(phone);
  const [code, setCode] = useState('');

  return (
    <View className="flex-1 justify-center bg-white px-6">
      <View className="mb-5">
        <AppLogo size={56} />
      </View>
      <Text className="text-2xl font-bold text-gray-900">Enter OTP</Text>
      <Text className="mt-1 text-sm text-gray-500">Sent to {phone}</Text>

      <TextInput
        value={code}
        onChangeText={setCode}
        keyboardType="number-pad"
        maxLength={6}
        placeholder="6-digit OTP"
        className="mt-6 rounded-lg border border-gray-300 px-4 py-3 text-center text-lg tracking-widest text-gray-900"
      />

      {error ? <Text className="mt-2 text-sm text-red-600">{error}</Text> : null}

      <Pressable
        disabled={isLoading}
        onPress={() => void submitOtp(code, phone)}
        className="mt-5 items-center rounded-lg bg-gray-900 py-3.5 disabled:opacity-50"
      >
        <Text className="text-sm font-semibold text-white">
          {isLoading ? 'Verifying...' : 'Verify & Continue'}
        </Text>
      </Pressable>

      <Pressable
        disabled={cooldownSeconds > 0 || isLoading}
        onPress={() => void sendOtp(phone, false)}
        className="mt-4 items-center py-2 disabled:opacity-50"
      >
        <Text className="text-sm font-medium text-gray-700">
          {cooldownSeconds > 0 ? `Resend OTP in ${cooldownSeconds}s` : 'Resend OTP'}
        </Text>
      </Pressable>
    </View>
  );
}

