/**
 * Vendors & Subscribers view with Active, Trialing, Inactive, and Expired filters.
 * Clicking any row opens the full-screen /vendors/[id] detail page.
 * TODO: Connect to Phase 4+ admin subscribers API via hooks.
 */
'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent } from '@/components/ui';

type PlanFilter = 'All' | 'Standard' | 'Premium' | 'Basic';
type SubStatusFilter = 'All' | 'Active' | 'Trialing' | 'Inactive' | 'Expired';

interface ActiveSubscriberItem {
  id: string;
  businessName: string;
  locality: string;
  city: string;
  owner: string;
  phone: string;
  plan: Exclude<PlanFilter, 'All'>;
  subscriptionStatus: Exclude<SubStatusFilter, 'All'>;
  billingCycle: 'Monthly' | 'Yearly' | 'Free';
  branchesUsed: string;
  renewsAt: string;
  mrr: string;
}

const SUBSCRIBERS: ActiveSubscriberItem[] = [
  {
    id: '2',
    businessName: 'Nizam Heritage Salon',
    locality: 'Jubilee Hills',
    city: 'Hyderabad',
    owner: 'Farhan Siddiqui',
    phone: '+91 98490 22311',
    plan: 'Premium',
    subscriptionStatus: 'Active',
    billingCycle: 'Monthly',
    branchesUsed: '3 / 10',
    renewsAt: '12 Dec 2026',
    mrr: '₹399',
  },
  {
    id: '5',
    businessName: 'Aura Luxe Spa & Nails',
    locality: 'Indiranagar',
    city: 'Bengaluru',
    owner: 'Kavya Rao',
    phone: '+91 98451 77210',
    plan: 'Standard',
    subscriptionStatus: 'Trialing',
    billingCycle: 'Monthly',
    branchesUsed: '2 / 3',
    renewsAt: 'Trial ends in 14d',
    mrr: '₹0 (Trial)',
  },
  {
    id: '6',
    businessName: 'Metro Auto Care',
    locality: 'HSR Layout',
    city: 'Bengaluru',
    owner: 'Suresh Gowda',
    phone: '+91 99801 33412',
    plan: 'Standard',
    subscriptionStatus: 'Active',
    billingCycle: 'Yearly',
    branchesUsed: '3 / 3',
    renewsAt: '18 Aug 2027',
    mrr: '₹167',
  },
  {
    id: '3',
    businessName: 'Veda Hair Lounge',
    locality: 'Koramangala',
    city: 'Bengaluru',
    owner: 'Meera Nair',
    phone: '+91 99001 44520',
    plan: 'Basic',
    subscriptionStatus: 'Active',
    billingCycle: 'Free',
    branchesUsed: '1 / 1',
    renewsAt: 'Never expires',
    mrr: '₹0',
  },
  {
    id: '4',
    businessName: 'Deccan Wellness Spa',
    locality: 'Madhapur',
    city: 'Hyderabad',
    owner: 'Rohan Kulkarni',
    phone: '+91 97012 88901',
    plan: 'Standard',
    subscriptionStatus: 'Expired',
    billingCycle: 'Monthly',
    branchesUsed: '1 / 3',
    renewsAt: 'Expired 22 Nov 2026',
    mrr: '₹0',
  },
  {
    id: '7',
    businessName: 'Urban Trim Studio',
    locality: 'Whitefield',
    city: 'Bengaluru',
    owner: 'Vikram Shetty',
    phone: '+91 98860 11209',
    plan: 'Basic',
    subscriptionStatus: 'Inactive',
    billingCycle: 'Free',
    branchesUsed: '0 / 1',
    renewsAt: 'Paused by vendor',
    mrr: '₹0',
  },
];

function SubscriptionStatusBadge({ status }: { status: ActiveSubscriberItem['subscriptionStatus'] }) {
  switch (status) {
    case 'Active':
      return (
        <span className="inline-flex rounded-full bg-[#EAF7F0] px-2 py-0.5 text-[10px] font-semibold text-[#127947]">
          Active
        </span>
      );
    case 'Trialing':
      return (
        <span className="inline-flex rounded-full border border-[#127947]/30 bg-white px-2 py-0.5 text-[10px] font-semibold text-[#127947]">
          Trialing
        </span>
      );
    case 'Expired':
      return (
        <span className="inline-flex rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-semibold text-red-700">
          Expired
        </span>
      );
    case 'Inactive':
      return (
        <span className="inline-flex rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-semibold text-gray-600">
          Inactive
        </span>
      );
  }
}

export function ActiveVendorsClient() {
  const router = useRouter();
  const [planFilter, setPlanFilter] = useState<PlanFilter>('All');
  const [statusFilter, setStatusFilter] = useState<SubStatusFilter>('All');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SUBSCRIBERS.filter((item) => {
      if (planFilter !== 'All' && item.plan !== planFilter) return false;
      if (statusFilter !== 'All' && item.subscriptionStatus !== statusFilter) return false;
      if (
        q &&
        !item.businessName.toLowerCase().includes(q) &&
        !item.city.toLowerCase().includes(q) &&
        !item.owner.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [planFilter, statusFilter, search]);

  return (
    <div className="space-y-4">
      <div>
        <div className="text-[11px] font-medium text-gray-500">Vendors / Subscribers</div>
        <h1 className="mt-0.5 text-xl font-bold tracking-tight text-gray-900">Active Vendors</h1>
        <p className="mt-0.5 text-xs text-gray-500">
          All registered vendor subscriptions including active, trialing, inactive, and expired accounts.
        </p>
      </div>

      {/* Summary strip */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-[11px] font-medium text-gray-500">Active subscribers</div>
            <div className="mt-1.5 text-xl font-bold text-[#127947]">124</div>
            <div className="mt-1 text-[11px] text-gray-500">Live &amp; accepting bookings</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-[11px] font-medium text-gray-500">On 30-day Standard trial</div>
            <div className="mt-1.5 text-xl font-bold text-gray-900">18</div>
            <div className="mt-1 text-[11px] text-gray-500">Expiring within 30 days</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-[11px] font-medium text-gray-500">Inactive / Expired</div>
            <div className="mt-1.5 text-xl font-bold text-red-600">14</div>
            <div className="mt-1 text-[11px] text-gray-500">8 expired · 6 inactive</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-[11px] font-medium text-gray-500">Active subscription MRR</div>
            <div className="mt-1.5 text-xl font-bold text-gray-900">₹4,82,500</div>
            <div className="mt-1 text-[11px] text-gray-500">0% commission model</div>
          </CardContent>
        </Card>
      </div>

      {/* Filter bar */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter by vendor, owner, or city..."
          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-800 placeholder:text-gray-400 focus:border-[#127947] focus:outline-none sm:max-w-xs"
        />

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by plan"
            value={planFilter}
            onChange={(e) => setPlanFilter(e.target.value as PlanFilter)}
            className="rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-700 focus:border-[#127947] focus:outline-none"
          >
            <option value="All">All plans</option>
            <option value="Premium">Premium</option>
            <option value="Standard">Standard</option>
            <option value="Basic">Basic</option>
          </select>

          <select
            aria-label="Filter by subscription status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as SubStatusFilter)}
            className="rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-700 focus:border-[#127947] focus:outline-none"
          >
            <option value="All">All statuses</option>
            <option value="Active">Active</option>
            <option value="Trialing">Trialing</option>
            <option value="Inactive">Inactive</option>
            <option value="Expired">Expired</option>
          </select>
        </div>
      </div>

      {/* Full-width subscribers table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-gray-100 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                <th className="px-4 py-2.5">Vendor</th>
                <th className="px-4 py-2.5">City</th>
                <th className="px-4 py-2.5">Plan</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5">Cycle</th>
                <th className="px-4 py-2.5">Branches</th>
                <th className="px-4 py-2.5">Renewal / Expiry</th>
                <th className="px-4 py-2.5 text-right">MRR</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-xs text-gray-500">
                    No vendors match the current filters.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr
                    key={item.id}
                    onMouseEnter={() => router.prefetch(`/vendors/${item.id}`)}
                    onClick={() => router.push(`/vendors/${item.id}`)}
                    className="cursor-pointer transition-colors hover:bg-[#EAF7F0]/40"
                  >
                    <td className="px-4 py-2.5">
                      <div className="font-semibold text-gray-900">{item.businessName}</div>
                      <div className="text-[11px] text-gray-500">
                        {item.owner} · {item.phone}
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-gray-600">
                      {item.locality}, {item.city}
                    </td>
                    <td className="px-4 py-2.5 font-medium text-gray-800">{item.plan}</td>
                    <td className="px-4 py-2.5">
                      <SubscriptionStatusBadge status={item.subscriptionStatus} />
                    </td>
                    <td className="px-4 py-2.5 text-gray-600">{item.billingCycle}</td>
                    <td className="px-4 py-2.5 text-gray-600">{item.branchesUsed}</td>
                    <td className="px-4 py-2.5 text-gray-600">{item.renewsAt}</td>
                    <td className="px-4 py-2.5 text-right font-semibold text-gray-900">
                      {item.mrr}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
