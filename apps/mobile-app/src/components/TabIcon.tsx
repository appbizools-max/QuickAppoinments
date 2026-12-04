/**
 * Lightweight tab bar icon indicator (zero native dependencies, no APK rebuild needed).
 */
import { Text, View } from 'react-native';

export type TabIconName =
  | 'home'
  | 'search'
  | 'bookings'
  | 'profile'
  | 'dashboard'
  | 'appointments'
  | 'calendar';

const ICON_MAP: Record<TabIconName, string> = {
  home: '⌂',
  search: '⌕',
  bookings: '◫',
  profile: '◉',
  dashboard: '◰',
  appointments: '◷',
  calendar: '▦',
};

export function TabIcon({
  name,
  focused,
  color,
}: {
  name: TabIconName;
  focused: boolean;
  color: string;
}) {
  return (
    <View
      className={`h-7 w-10 items-center justify-center rounded-full ${
        focused ? 'bg-[#EAF7F0]' : 'bg-transparent'
      }`}
    >
      <Text style={{ color, fontSize: 16, fontWeight: focused ? '700' : '500' }}>
        {ICON_MAP[name]}
      </Text>
    </View>
  );
}
