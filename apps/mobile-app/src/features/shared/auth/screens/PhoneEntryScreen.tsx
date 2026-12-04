/**
 * Clean Sign-In screen with User Login / Vendor Login toggle,
 * neutral mobile number input, Get OTP button, and a full-screen New User link below.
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
import { useRouter } from 'expo-router';
import { AppLogo } from '@/components';
import { useAuthFlow } from '../hooks';

type LoginRole = 'user' | 'vendor';

export function PhoneEntryScreen() {
  const router = useRouter();
  const { sendOtp, isLoading, error, errorStatus, setError } = useAuthFlow();

  const [loginRole, setLoginRole] = useState<LoginRole>('user');
  const [phone, setPhone] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const isPhoneComplete = phone.length === 10;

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
          {/* Centered Brand Logo */}
          <View className="mt-10 items-center">
            <AppLogo size={96} />
          </View>

          {/* User Login / Vendor Login Toggle */}
          <View className="mt-7 flex-row rounded-xl bg-gray-100 p-1">
            <Pressable
              onPress={() => {
                setLoginRole('user');
                setError(null);
              }}
              className={`flex-1 items-center rounded-lg py-2.5 ${
                loginRole === 'user' ? 'border border-gray-200 bg-white' : ''
              }`}
            >
              <Text
                className={`font-semibold text-xs ${
                  loginRole === 'user' ? 'text-[#127947]' : 'text-gray-500'
                }`}
              >
                User Login
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                setLoginRole('vendor');
                setError(null);
              }}
              className={`flex-1 items-center rounded-lg py-2.5 ${
                loginRole === 'vendor' ? 'border border-gray-200 bg-white' : ''
              }`}
            >
              <Text
                className={`font-semibold text-xs ${
                  loginRole === 'vendor' ? 'text-[#127947]' : 'text-gray-500'
                }`}
              >
                Vendor Login
              </Text>
            </Pressable>
          </View>

          {/* Heading */}
          <View className="mt-7 items-center">
            <Text className="text-center font-bold text-[26px] leading-8 tracking-tight text-gray-900">
              {loginRole === 'vendor' ? 'Vendor Portal' : 'Welcome back'}
            </Text>
            <Text className="mt-1.5 text-center font-sans text-[14px] leading-5 text-gray-500">
              {loginRole === 'vendor'
                ? 'Sign in to manage your business & appointments'
                : 'Enter your mobile number to receive an OTP'}
            </Text>
          </View>

          {/* Neutral Mobile Number Input */}
          <View className="mt-8">
            <Text className="mb-2 font-medium text-xs text-gray-600">Mobile Number</Text>
            <View
              className={`h-14 flex-row items-center rounded-xl border px-3.5 ${
                isFocused ? 'border-gray-800 bg-white' : 'border-gray-200 bg-[#F9FAFB]'
              }`}
            >
              <Text className="font-semibold text-[15px] text-gray-800">+91</Text>
              <View className="mx-3 h-5 w-[1px] bg-gray-200" />

              <TextInput
                value={phone}
                onChangeText={(val) => setPhone(val.replace(/\D/g, '').slice(0, 10))}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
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

            {error ? (
              errorStatus === 404 && loginRole === 'user' ? (
                <View className="mt-4 rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
                  <View className="flex-row items-start gap-3">
                    <View className="mt-0.5 h-7 w-7 items-center justify-center rounded-full bg-amber-100">
                      <Text className="font-bold text-xs text-amber-800">!</Text>
                    </View>
                    <View className="flex-1">
                      <Text className="font-semibold text-[13px] text-gray-900">
                        No account found
                      </Text>
                      <Text className="mt-0.5 font-sans text-xs leading-4 text-gray-600">
                        This mobile number isn’t registered yet. Create a new account to continue.
                      </Text>
                    </View>
                  </View>

                  <Pressable
                    onPress={() => router.push('/(auth)/register')}
                    className="mt-3.5 items-center rounded-xl border border-[#127947]/25 bg-white py-2.5 active:bg-[#F5FBF7]"
                  >
                    <Text className="font-semibold text-xs text-[#127947]">
                      Create a new account →
                    </Text>
                  </Pressable>
                </View>
              ) : (
                <View className="mt-3 rounded-xl border border-red-100 bg-red-50 px-3.5 py-2.5">
                  <Text className="font-medium text-xs text-red-600">{error}</Text>
                </View>
              )
            ) : null}

            <Pressable
              disabled={isLoading || !isPhoneComplete}
              onPress={() => void sendOtp(phone, true, { role: loginRole, mode: 'login' })}
              className="mt-6 h-14 items-center justify-center rounded-2xl bg-[#127947] active:opacity-90 disabled:opacity-40"
            >
              <Text className="font-semibold text-[15px] text-white">
                {isLoading ? 'Sending OTP...' : 'Get OTP'}
              </Text>
            </Pressable>

            {/* Full-screen New User Registration link below Get OTP */}
            {loginRole === 'user' ? (
              <View className="mt-5 items-center gap-3">
                <Pressable
                  onPress={() => router.push('/(auth)/register')}
                  className="py-1.5 active:opacity-70"
                >
                  <Text className="font-sans text-[13px] text-gray-500">
                    New user?{' '}
                    <Text className="font-semibold text-[#127947]">Create an account</Text>
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => router.replace('/(customer)/(tabs)/home')}
                  className="py-1 active:opacity-70"
                >
                  <Text className="font-medium text-xs text-gray-400">
                    Browse without signing in
                  </Text>
                </Pressable>
              </View>
            ) : null}
          </View>

          <View className="mt-auto pb-6 pt-8">
            <Text className="text-center font-sans text-[11px] leading-4 text-gray-400">
              By continuing, you agree to our Terms &amp; Privacy Policy.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
