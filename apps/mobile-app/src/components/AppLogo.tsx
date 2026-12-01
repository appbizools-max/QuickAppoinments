/**
 * Shared application logo component using src/Assets/Icon.jpg.
 */
import { Image } from 'react-native';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const appIcon = require('../Assets/Icon.jpg') as number;

interface AppLogoProps {
  size?: number;
}

export function AppLogo({ size = 56 }: AppLogoProps) {
  return (
    <Image
      source={appIcon}
      style={{ width: size, height: size, borderRadius: 12 }}
      resizeMode="cover"
      accessibilityLabel="Quick Appointment logo"
    />
  );
}

