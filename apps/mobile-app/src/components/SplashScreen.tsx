/**
 * Minimal branded Splash Screen: pure white background with centered Login logo.png.
 * Supports optional logoTranslateX so only the logo glides out on transition.
 */
import { useEffect, useRef } from 'react';
import { Animated, Image, View } from 'react-native';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const splashLogo = require('../Assets/Login logo.png') as number;

interface SplashScreenProps {
  logoTranslateX?: Animated.Value;
}

export function SplashScreen({ logoTranslateX }: SplashScreenProps) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.92)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 7,
        tension: 60,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, scaleAnim]);

  return (
    <View className="flex-1 items-center justify-center bg-white">
      <Animated.View
        style={{
          opacity: fadeAnim,
          transform: [
            { scale: scaleAnim },
            ...(logoTranslateX ? [{ translateX: logoTranslateX }] : []),
          ],
        }}
      >
        <Image
          source={splashLogo}
          style={{ width: 220, height: 220 }}
          resizeMode="contain"
          accessibilityLabel="Quick Appointment logo"
        />
      </Animated.View>
    </View>
  );
}
