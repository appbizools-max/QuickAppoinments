/**
 * Admin sidebar navigation component with logo and placeholder links.
 * TODO: Wire active route highlighting, role-based visibility, and badge counts in Phase 4+.
 */
import Image from 'next/image';
import Link from 'next/link';
import appLogo from '@/Assets/Icon.jpg';

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Vendors', href: '/vendors' },
  { label: 'Branches', href: '/branches' },
  { label: 'Customers', href: '/customers' },
  { label: 'Appointments', href: '/appointments' },
  { label: 'Plans', href: '/plans' },
  { label: 'Subscriptions', href: '/subscriptions' },
  { label: 'Locations', href: '/locations' },
  { label: 'Categories', href: '/categories' },
  { label: 'Reviews', href: '/reviews' },
  { label: 'Payments', href: '/payments' },
  { label: 'Notifications', href: '/notifications' },
  { label: 'Settings', href: '/settings' },
  { label: 'Profile', href: '/profile' },
];

export function Sidebar() {
  return (
    <aside className="w-64 shrink-0 border-r bg-white p-4">
      <Link href="/dashboard" className="mb-6 flex items-center gap-2.5">
        <Image
          src={appLogo}
          alt="Quick Appointment logo"
          width={32}
          height={32}
          className="rounded-md object-cover"
        />
        <span className="text-base font-bold text-gray-900">Booking Admin</span>
      </Link>
      <nav className="space-y-1">
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="block rounded-md px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
