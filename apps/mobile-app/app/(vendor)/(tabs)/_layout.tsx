/**
 * Vendor bottom tabs layout (dashboard, appointments, calendar, profile).
 * TODO: Add tab icons and badge counts in Phase 2.
 */
import { Tabs } from 'expo-router';

export default function VendorTabsLayout() {
  return (
    <Tabs>
      <Tabs.Screen name="dashboard" options={{ title: 'Dashboard' }} />
      <Tabs.Screen name="appointments" options={{ title: 'Appointments' }} />
      <Tabs.Screen name="calendar" options={{ title: 'Slots' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}

