/**
 * Minimal, transparent vector back button (chevron only, no background box).
 */
import { Pressable, View } from 'react-native';

interface BackButtonProps {
  onPress: () => void;
  accessibilityLabel?: string;
}

export function BackButton({ onPress, accessibilityLabel = 'Go back' }: BackButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={12}
      accessibilityLabel={accessibilityLabel}
      className="h-10 w-10 items-start justify-center active:opacity-60"
    >
      <View
        style={{
          width: 11,
          height: 11,
          borderLeftWidth: 2.4,
          borderBottomWidth: 2.4,
          borderColor: '#111827',
          borderBottomLeftRadius: 1.5,
          transform: [{ translateX: 2 }, { rotate: '45deg' }],
        }}
      />
    </Pressable>
  );
}
