/**
 * Root Next.js App Router layout for Admin Panel.
 * TODO: Wrap with QueryClientProvider and AuthProvider in Phase 2.
 */
import type { Metadata } from 'next';
import '@/styles/globals.css';

export const metadata: Metadata = {
  title: 'Booking Platform — Admin',
  description: 'Admin portal for the Service Appointment Booking Platform',
  icons: {
    icon: '/icon.jpg',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 text-gray-900 antialiased">{children}</body>
    </html>
  );
}

