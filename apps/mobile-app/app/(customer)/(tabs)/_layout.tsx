/**
 * Customer bottom tabs layout (home, search, bookings, profile).
 * TODO: Add tab icons and badge counts in Phase 2.
 */
import { Tabs } from 'expo-router';

export default function CustomerTabsLayout() {
  return (
    <Tabs>
      <Tabs.Screen name="home" options={{ title: 'Home' }} />
      <Tabs.Screen name="search" options={{ title: 'Search' }} />
      <Tabs.Screen name="bookings" options={{ title: 'Bookings' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}

