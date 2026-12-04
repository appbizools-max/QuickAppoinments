/**
 * Customers & registered users directory page connected to PostgreSQL via /api/admin/customers.
 */
'use client';

import { useEffect, useState } from 'react';
import type { UserProfile } from '@booking-platform/types';

type CustomerRow = UserProfile & { createdAt: string };

export default function CustomersPage() {
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCustomers = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/customers', { cache: 'no-store' });
      const data = (await res.json()) as { users?: CustomerRow[]; message?: string };
      if (!res.ok) {
        throw new Error(data.message ?? 'Failed to fetch customers');
      }
      setCustomers(data.users ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load customers');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadCustomers();
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[11px] font-medium text-gray-500">Operations / Customers</div>
          <h1 className="mt-0.5 text-xl font-bold tracking-tight text-gray-900">
            Customers ({customers.length})
          </h1>
        </div>
        <button
          type="button"
          onClick={() => void loadCustomers()}
          disabled={isLoading}
          className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          {isLoading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {error}
        </div>
      ) : null}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-gray-100 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
              <th className="px-4 py-2.5">User</th>
              <th className="px-4 py-2.5">Phone</th>
              <th className="px-4 py-2.5">Email</th>
              <th className="px-4 py-2.5">Roles</th>
              <th className="px-4 py-2.5">Vendor</th>
              <th className="px-4 py-2.5">Joined</th>
              <th className="px-4 py-2.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {isLoading && customers.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-gray-400">
                  Loading registered users...
                </td>
              </tr>
            ) : customers.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-gray-400">
                  No users found yet.
                </td>
              </tr>
            ) : (
              customers.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="px-4 py-2.5 font-semibold text-gray-900">
                    {c.fullName || 'Unnamed User'}
                  </td>
                  <td className="px-4 py-2.5 text-gray-600">{c.phone}</td>
                  <td className="px-4 py-2.5 text-gray-500">{c.email ?? '—'}</td>
                  <td className="px-4 py-2.5">
                    <div className="flex flex-wrap gap-1">
                      {c.roles.map((role) => (
                        <span
                          key={role}
                          className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-semibold text-gray-700"
                        >
                          {role}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-2.5 text-gray-600">
                    {c.vendor ? `${c.vendor.businessName} (${c.vendor.status})` : '—'}
                  </td>
                  <td className="px-4 py-2.5 text-gray-500">
                    {new Date(c.createdAt).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </td>
                  <td className="px-4 py-2.5">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        c.isActive
                          ? 'bg-[#EAF7F0] text-[#127947]'
                          : 'bg-red-50 text-red-600'
                      }`}
                    >
                      {c.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
