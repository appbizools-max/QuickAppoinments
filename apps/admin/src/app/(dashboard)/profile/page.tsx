/**
 * Logged-in administrator profile page.
 */
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
import { useAdminAuth } from '@/hooks';

export default function AdminProfilePage() {
  const { user, logout } = useAdminAuth();

  return (
    <div className="space-y-4">
      <div>
        <div className="text-[11px] font-medium text-gray-500">Account / Profile</div>
        <h1 className="mt-0.5 text-xl font-bold tracking-tight text-gray-900">Admin Profile</h1>
      </div>

      <Card className="max-w-lg">
        <CardHeader>
          <CardTitle>Account Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-xs">
          <div className="flex justify-between border-b border-gray-100 pb-2">
            <span className="text-gray-500">Name</span>
            <span className="font-semibold text-gray-900">{user?.fullName ?? '—'}</span>
          </div>
          <div className="flex justify-between border-b border-gray-100 pb-2">
            <span className="text-gray-500">Email</span>
            <span className="font-semibold text-gray-900">{user?.email ?? '—'}</span>
          </div>
          <div className="flex justify-between border-b border-gray-100 pb-2">
            <span className="text-gray-500">Roles</span>
            <span className="font-semibold text-[#127947]">
              {user?.roles.join(', ') ?? '—'}
            </span>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => void logout()}
              className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
            >
              Sign out of console
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
