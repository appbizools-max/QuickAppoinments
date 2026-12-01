/**
 * Admin top header bar displaying the logged-in admin and a logout button.
 */
'use client';

import { useAdminAuth } from '@/hooks';

export function Header() {
  const { user, logout } = useAdminAuth();

  return (
    <header className="flex h-14 items-center justify-between border-b bg-white px-6">
      <span className="text-sm font-medium text-gray-600">Service Appointment Booking Platform</span>
      <div className="flex items-center gap-4">
        <span className="text-xs text-gray-600">
          {user ? `${user.fullName} (${user.email ?? user.phone})` : 'Admin'}
        </span>
        <button
          type="button"
          onClick={() => void logout()}
          className="rounded-md border border-gray-300 px-3 py-1 text-xs font-medium text-gray-700 hover:bg-gray-100"
        >
          Logout
        </button>
      </div>
    </header>
  );
}
