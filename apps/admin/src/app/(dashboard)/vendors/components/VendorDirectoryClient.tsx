/**
 * Full-width Vendors Directory client table with status filter tabs.
 * Clicking any vendor opens the full-screen /vendors/[id] detail page.
 */
'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  SAMPLE_VENDORS,
  type VendorDirectoryItem,
  type VendorTabStatus,
} from './vendor-preview-data';

const TABS: Array<{ key: VendorTabStatus; count: number }> = [
  { key: 'All', count: 148 },
  { key: 'Pending', count: 12 },
  { key: 'Approved', count: 124 },
  { key: 'Free Trial', count: 18 },
  { key: 'Rejected', count: 8 },
  { key: 'Suspended', count: 4 },
];

function StatusPill({ status }: { status: VendorDirectoryItem['status'] }) {
  switch (status) {
    case 'Pending':
      return (
        <span className="inline-flex rounded-full border border-[#127947]/30 bg-[#EAF7F0] px-2.5 py-0.5 text-[10px] font-semibold text-[#127947]">
          Pending
        </span>
      );
    case 'Approved':
      return (
        <span className="inline-flex rounded-full bg-[#EAF7F0] px-2.5 py-0.5 text-[10px] font-semibold text-[#127947]">
          Approved
        </span>
      );
    case 'Rejected':
      return (
        <span className="inline-flex rounded-full bg-red-50 px-2.5 py-0.5 text-[10px] font-semibold text-red-700">
          Rejected
        </span>
      );
    case 'Suspended':
      return (
        <span className="inline-flex rounded-full bg-gray-100 px-2.5 py-0.5 text-[10px] font-semibold text-gray-600">
          Suspended
        </span>
      );
  }
}

export function VendorDirectoryClient({
  initialTab = 'All',
  breadcrumb = 'Vendors / Directory',
  title = 'Vendors',
}: {
  initialTab?: VendorTabStatus;
  breadcrumb?: string;
  title?: string;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<VendorTabStatus>(initialTab);
  const [search, setSearch] = useState('');

  const filteredVendors = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SAMPLE_VENDORS.filter((v) => {
      if (activeTab === 'Free Trial' && !v.isFreeTrial) return false;
      if (activeTab !== 'All' && activeTab !== 'Free Trial' && v.status !== activeTab) {
        return false;
      }
      if (
        q &&
        !v.businessName.toLowerCase().includes(q) &&
        !v.city.toLowerCase().includes(q) &&
        !v.owner.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [activeTab, search]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-2.5 sm:flex-row sm:items-end">
        <div>
          <div className="text-[11px] font-medium text-gray-500">{breadcrumb}</div>
          <h1 className="mt-0.5 text-xl font-bold tracking-tight text-gray-900">{title}</h1>
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search vendor, owner, or city..."
          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-800 placeholder:text-gray-400 focus:border-[#127947] focus:outline-none sm:max-w-xs"
        />
      </div>

      {/* Status tabs */}
      <div className="flex flex-wrap items-center gap-5 border-b border-gray-200">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-1.5 border-b-2 pb-2.5 text-xs font-medium transition-colors ${isActive
                ? 'border-[#127947] font-semibold text-gray-900'
                : 'border-transparent text-gray-500 hover:text-gray-800'
                }`}
            >
              <span>{tab.key}</span>
              <span
                className={`rounded-full px-1.5 py-0 text-[10px] font-semibold ${isActive ? 'bg-[#EAF7F0] text-[#127947]' : 'bg-gray-100 text-gray-500'
                  }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Full-width table card */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-gray-100 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                <th className="px-4 py-3">Vendor</th>
                <th className="px-4 py-3">Owner</th>
                <th className="px-4 py-3">City</th>
                <th className="px-4 py-3">Plan</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">MRR</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredVendors.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-xs text-gray-500">
                    No vendors in this status yet.
                  </td>
                </tr>
              ) : (
                filteredVendors.map((vendor) => (
                  <tr
                    key={vendor.id}
                    onMouseEnter={() => router.prefetch(`/vendors/${vendor.id}`)}
                    onClick={() => router.push(`/vendors/${vendor.id}`)}
                    className="cursor-pointer transition-colors hover:bg-[#EAF7F0]/40"
                  >
                    <td className="px-4 py-3">
                      <div className="font-semibold text-gray-900">{vendor.businessName}</div>
                      <div className="text-[11px] text-gray-500">{vendor.locality}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-gray-800">{vendor.owner}</div>
                      <div className="text-[11px] text-gray-500">{vendor.phone}</div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{vendor.city}</td>
                    <td className="px-4 py-3 text-gray-700">
                      <span>{vendor.plan}</span>
                      {vendor.isFreeTrial ? (
                        <span className="ml-1.5 rounded-full bg-amber-50 px-1.5 py-0.5 text-[9px] font-semibold text-amber-700">
                          Trial
                        </span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3">
                      <StatusPill status={vendor.status} />
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-gray-900">
                      {vendor.mrr}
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
