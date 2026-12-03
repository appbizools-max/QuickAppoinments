/**
 * Custom 404 page for Admin Panel.
 */
import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#F7F8F9] p-6 text-center">
      <h1 className="text-3xl font-bold text-gray-900">404</h1>
      <p className="mt-2 text-sm text-gray-500">The requested admin page was not found.</p>
      <Link
        href="/dashboard"
        className="mt-5 rounded-lg bg-[#127947] px-4 py-2 text-sm font-medium text-white hover:bg-[#0f663c]"
      >
        Back to Dashboard
      </Link>
    </main>
  );
}

