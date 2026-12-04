/**
 * Root index route: displays branded SplashScreen for 4 seconds, then glides only
 * the logo left before seamlessly entering (auth)/login, (vendor), or (customer).
 */
import { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, Easing } from 'react-native';
import { useRouter } from 'expo-router';
import { SplashScreen } from '@/components';
import { useModeStore } from '@/store';

const SCREEN_WIDTH = Dimensions.get('window').width;

export default function Index() {
  const router = useRouter();
  const { isHydrated, isAuthenticated, activeMode, canSwitchToVendor } = useModeStore();
  const [minSplashDone, setMinSplashDone] = useState(false);
  const logoSlideX = useRef(new Animated.Value(0)).current;
  const hasNavigated = useRef(false);

  useEffect(() => {
    const timer = setTimeout(() => setMinSplashDone(true), 2000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isHydrated || !minSplashDone || hasNavigated.current) return;
    hasNavigated.current = true;

    const target = !isAuthenticated
      ? '/(auth)/login'
      : activeMode === 'vendor' && canSwitchToVendor
        ? '/(vendor)/(tabs)/dashboard'
        : '/(customer)/(tabs)/home';

    Animated.timing(logoSlideX, {
      toValue: -SCREEN_WIDTH,
      duration: 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start(() => {
      router.replace(target);
    });
  }, [isHydrated, minSplashDone, isAuthenticated, activeMode, canSwitchToVendor, router, logoSlideX]);

  return <SplashScreen logoTranslateX={logoSlideX} />;
}
