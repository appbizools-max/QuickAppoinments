/**
 * Clean, minimal OTP verification screen matching the white-canvas login UI
 * with 6-digit neutral input boxes and 30-second resend countdown.
 */
import { useRef, useState } from 'react';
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
import { useLocalSearchParams, useRouter } from 'expo-router';
import { AppLogo, BackButton } from '@/components';
import { useAuthFlow } from '../hooks';

export function OtpVerifyScreen() {
  const router = useRouter();
  const { phone = '', name = '', role = 'user' } = useLocalSearchParams<{
    phone?: string;
    name?: string;
    role?: 'user' | 'vendor';
  }>();
  const { submitOtp, sendOtp, cooldownSeconds, isLoading, error } = useAuthFlow(phone);
  const [code, setCode] = useState('');
  const inputRef = useRef<TextInput>(null);

  const digits = Array.from({ length: 4 }, (_, i) => code[i] ?? '');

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
            <BackButton onPress={() => router.back()} accessibilityLabel="Back" />
          </View>

          {/* Centered Brand & Heading */}
          <View className="mt-8 items-center">
            <AppLogo size={84} />
            <Text className="mt-5 text-center font-bold text-[24px] leading-8 tracking-tight text-gray-900">
              Verify your number
            </Text>
            <Text className="mt-1.5 text-center font-sans text-[13px] leading-5 text-gray-500">
              Enter the 4-digit code sent to{' '}
              <Text className="font-semibold text-gray-900">{phone}</Text>
            </Text>
          </View>

          {/* 4-Box Neutral OTP Input */}
          <Pressable
            onPress={() => inputRef.current?.focus()}
            className="mt-9 flex-row justify-center gap-3.5"
          >
            {digits.map((digit, index) => {
              const isActive = code.length === index || (code.length === 4 && index === 3);
              return (
                <View
                  key={index}
                  className={`h-14 w-14 items-center justify-center rounded-xl border ${
                    isActive
                      ? 'border-gray-800 bg-white'
                      : digit
                        ? 'border-gray-300 bg-white'
                        : 'border-gray-200 bg-[#F9FAFB]'
                  }`}
                >
                  <Text className="font-bold text-xl text-gray-900">{digit}</Text>
                </View>
              );
            })}
          </Pressable>

          {/* Hidden numeric input for smooth typing & SMS autofill */}
          <TextInput
            ref={inputRef}
            value={code}
            onChangeText={(val) => setCode(val.replace(/\D/g, '').slice(0, 4))}
            keyboardType="number-pad"
            textContentType="oneTimeCode"
            autoComplete="sms-otp"
            maxLength={4}
            autoFocus
            style={{ position: 'absolute', opacity: 0, width: 1, height: 1 }}
          />

          {error ? (
            <View className="mt-4 rounded-xl bg-red-50 px-3.5 py-2.5">
              <Text className="font-medium text-xs text-red-600">{error}</Text>
            </View>
          ) : null}

          <Pressable
            disabled={isLoading || code.length < 4}
            onPress={() =>
              void submitOtp(code, phone, {
                pendingName: name || undefined,
                role: role === 'vendor' ? 'vendor' : 'user',
              })
            }
            className="mt-7 h-14 items-center justify-center rounded-2xl bg-[#127947] active:opacity-90 disabled:opacity-40"
          >
            <Text className="font-semibold text-[15px] text-white">
              {isLoading ? 'Verifying...' : 'Verify & Continue'}
            </Text>
          </Pressable>

          <View className="mt-5 items-center">
            <Pressable
              disabled={cooldownSeconds > 0 || isLoading}
              onPress={() => void sendOtp(phone, false)}
              className="rounded-full px-4 py-2 disabled:opacity-60"
            >
              <Text
                className={`font-semibold text-xs ${
                  cooldownSeconds > 0 ? 'text-gray-400' : 'text-[#127947]'
                }`}
              >
                {cooldownSeconds > 0
                  ? `Resend OTP in ${cooldownSeconds}s`
                  : 'Didn’t receive it? Resend OTP'}
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
