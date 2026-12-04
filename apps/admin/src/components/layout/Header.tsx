/**
 * Admin top header bar with global search, city selector, notifications link, profile, and logout.
 */
'use client';

import Link from 'next/link';
import { useAdminAuth } from '@/hooks';

export function Header({ onMenuClick }: { onMenuClick?: () => void }) {
  const { user, logout } = useAdminAuth();

  const initials = user?.fullName
    ? user.fullName
        .split(' ')
        .map((p) => p[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'AD';

  return (
    <header className="flex h-12 items-center justify-between gap-3 border-b border-gray-200 bg-white px-4">
      <div className="flex flex-1 items-center gap-2.5">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="rounded-md border border-gray-200 p-1.5 text-gray-600 hover:bg-gray-50 lg:hidden"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <div className="relative hidden w-full max-w-xs sm:block">
          <svg
            className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.8}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z" />
          </svg>
          <input
            type="search"
            placeholder="Search vendors, bookings, pincodes..."
            className="w-full rounded-md border border-gray-200 bg-[#F7F8F9] py-1.5 pl-8 pr-3 text-xs text-gray-800 placeholder:text-gray-400 focus:border-[#127947] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <select
          aria-label="City filter"
          defaultValue="all"
          className="hidden rounded-md border border-gray-200 bg-white px-2.5 py-1 text-[11px] font-medium text-gray-700 focus:border-[#127947] focus:outline-none md:block"
        >
          <option value="all">All Cities (BLR / HYD)</option>
          <option value="bengaluru">Bengaluru</option>
          <option value="hyderabad">Hyderabad</option>
        </select>

        <Link
          href="/notifications"
          aria-label="Notifications"
          className="relative rounded-md border border-gray-200 p-1.5 text-gray-600 hover:bg-gray-50"
        >
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
          <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-[#127947]" />
        </Link>

        <Link
          href="/profile"
          className="flex items-center gap-1.5 rounded-md px-1.5 py-1 hover:bg-gray-50"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#EAF7F0] text-[10px] font-semibold text-[#127947]">
            {initials}
          </span>
          <span className="hidden text-[11px] font-medium text-gray-700 sm:inline">
            {user?.fullName ?? 'Admin'}
          </span>
        </Link>

        <button
          type="button"
          onClick={() => void logout()}
          className="rounded-md border border-gray-200 px-2.5 py-1 text-[11px] font-medium text-gray-700 hover:bg-gray-50"
        >
          Logout
        </button>
      </div>
    </header>
  );
}
