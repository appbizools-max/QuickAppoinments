/**
 * Root Expo Router layout: provides global mode store and root navigation stack.
 * TODO: Wrap with SafeAreaProvider, QueryClientProvider, and real auth check in Phase 2.
 */
import '../global.css';
import { Stack } from 'expo-router';
import { ModeProvider } from '@/store';

export default function RootLayout() {
  return (
    <ModeProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </ModeProvider>
  );
}

