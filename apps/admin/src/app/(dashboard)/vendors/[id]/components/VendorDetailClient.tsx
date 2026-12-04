/**
 * Full-screen Vendor Detail client view with summary KPIs and 5 separate tabs on one screen:
 * Overview, Services / Menu, Appointments, Payments & Plan, Calls & Support.
 * TODO: Connect to Phase 4+ admin vendor detail, payments, menu, appointments, and call logs APIs.
 */
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
import { SAMPLE_VENDORS } from '../../components/vendor-preview-data';

type DetailTab = 'overview' | 'menu' | 'appointments' | 'payments' | 'calls';

const TABS: Array<{ key: DetailTab; label: string }> = [
  { key: 'overview', label: 'Business Overview' },
  { key: 'menu', label: 'Services / Menu' },
  { key: 'appointments', label: 'Appointments' },
  { key: 'payments', label: 'Payments & Plan' },
  { key: 'calls', label: 'Calls & Support' },
];

const SAMPLE_MENU = [
  { name: 'Signature Haircut & Styling', category: 'Salon & Hair', duration: '45 mins', price: '₹599', active: true },
  { name: 'Beard Grooming & Hot Towel', category: 'Salon & Hair', duration: '30 mins', price: '₹349', active: true },
  { name: 'De-Tan & Express Facial', category: 'Spa & Wellness', duration: '40 mins', price: '₹899', active: true },
  { name: 'Hair Spa & Scalp Therapy', category: 'Salon & Hair', duration: '60 mins', price: '₹1,299', active: false },
];

const SAMPLE_APPOINTMENTS = [
  { code: 'QA-10421', customer: 'Priya Menon', branch: 'Indiranagar', service: 'Signature Haircut & Styling', slot: '03 Dec, 04:30 PM', status: 'Confirmed', amount: '₹599' },
  { code: 'QA-10412', customer: 'Rahul Verma', branch: 'HSR Layout', service: 'Beard Grooming & Hot Towel', slot: '02 Dec, 01:00 PM', status: 'Completed', amount: '₹349' },
  { code: 'QA-10398', customer: 'Ankit Sharma', branch: 'Indiranagar', service: 'De-Tan & Express Facial', slot: '01 Dec, 06:00 PM', status: 'Completed', amount: '₹899' },
];

const SAMPLE_PAYMENTS = [
  { id: 'pay_P9x901', date: '15 Nov 2026', plan: 'Standard (Monthly)', method: 'UPI', amount: '₹199', status: 'Captured' },
  { id: 'pay_P9x744', date: '15 Oct 2026', plan: 'Standard (Monthly)', method: 'UPI', amount: '₹199', status: 'Captured' },
  { id: 'pay_P9x512', date: '15 Sep 2026', plan: 'Standard (Monthly)', method: 'Card', amount: '₹199', status: 'Captured' },
];

const SAMPLE_CALLS = [
  { date: '01 Dec 2026, 11:20 IST', type: 'Support Call', duration: '6m 12s', agent: 'Ananya R.', note: 'Asked about adding a 3rd branch in Whitefield.' },
  { date: '16 Nov 2026, 15:05 IST', type: 'Onboarding Call', duration: '9m 40s', agent: 'Kiran M.', note: 'Verified GST and Shop & Establishment documents.' },
  { date: '04 Nov 2026, 10:15 IST', type: 'Billing Inquiry', duration: '3m 50s', agent: 'Ananya R.', note: 'Clarified 30-day Standard trial renewal date.' },
];

export function VendorDetailClient({ vendorId }: { vendorId: string }) {
  const [activeTab, setActiveTab] = useState<DetailTab>('overview');
  const vendor = SAMPLE_VENDORS.find((v) => v.id === vendorId) ?? SAMPLE_VENDORS[0];

  return (
    <div className="space-y-4">
      {/* Top breadcrumb + actions */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <Link
            href="/vendors"
            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#127947] hover:underline"
          >
            ← Back to Vendors
          </Link>
          <div className="mt-1 flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-bold tracking-tight text-gray-900">
              {vendor.businessName}
            </h1>
            <span className="rounded-full bg-[#EAF7F0] px-2.5 py-0.5 text-[10px] font-semibold text-[#127947]">
              {vendor.isFreeTrial ? 'Free Trial' : vendor.status}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-gray-500">
            {vendor.locality} · {vendor.submittedAt}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
          >
            Reject / Suspend
          </button>
          <button
            type="button"
            className="rounded-lg bg-[#127947] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0f663c]"
          >
            Approve Vendor
          </button>
        </div>
      </div>

      {/* Summary KPI strip */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-[11px] font-medium text-gray-500">Current Plan &amp; Validity</div>
            <div className="mt-1 text-base font-bold text-gray-900">{vendor.planDetail}</div>
            <div className="mt-1 text-[11px] text-[#127947]">
              {vendor.isFreeTrial ? '14 days left · Ends 17 Dec 2026' : '2 months left · Ends 15 Feb 2027'}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-[11px] font-medium text-gray-500">Total Payments</div>
            <div className="mt-1 text-base font-bold text-gray-900">{SAMPLE_PAYMENTS.length} payments</div>
            <div className="mt-1 text-[11px] text-gray-500">
              Last paid {SAMPLE_PAYMENTS[0].date} ({SAMPLE_PAYMENTS[0].amount})
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-[11px] font-medium text-gray-500">Appointments</div>
            <div className="mt-1 text-base font-bold text-gray-900">248 total</div>
            <div className="mt-1 text-[11px] text-gray-500">42 this month · 96% completed</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-[11px] font-medium text-gray-500">Calls &amp; Support</div>
            <div className="mt-1 text-base font-bold text-gray-900">{SAMPLE_CALLS.length} calls logged</div>
            <div className="mt-1 text-[11px] text-gray-500">Last call {SAMPLE_CALLS[0].date}</div>
          </CardContent>
        </Card>
      </div>

      {/* Separate tabs on one screen */}
      <div className="flex flex-wrap items-center gap-5 border-b border-gray-200">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`border-b-2 pb-2.5 text-xs font-medium transition-colors ${
                isActive
                  ? 'border-[#127947] font-semibold text-gray-900'
                  : 'border-transparent text-gray-500 hover:text-gray-800'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle>Complete Business Information</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
              <div>
                <div className="text-[10px] font-medium text-gray-400">Business Name</div>
                <div className="mt-0.5 font-semibold text-gray-900">{vendor.businessName}</div>
              </div>
              <div>
                <div className="text-[10px] font-medium text-gray-400">Owner</div>
                <div className="mt-0.5 font-semibold text-gray-900">{vendor.owner}</div>
              </div>
              <div>
                <div className="text-[10px] font-medium text-gray-400">Primary Phone</div>
                <div className="mt-0.5 font-semibold text-gray-900">{vendor.phone}</div>
              </div>
              <div>
                <div className="text-[10px] font-medium text-gray-400">City &amp; Locality</div>
                <div className="mt-0.5 font-semibold text-gray-900">{vendor.locality}</div>
              </div>
              <div>
                <div className="text-[10px] font-medium text-gray-400">Branches</div>
                <div className="mt-0.5 font-semibold text-gray-900">{vendor.branchesSummary}</div>
              </div>
              <div>
                <div className="text-[10px] font-medium text-gray-400">Current Plan</div>
                <div className="mt-0.5 font-semibold text-gray-900">{vendor.planDetail}</div>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle>KYC Documents</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {vendor.documents.map((doc) => (
                <div
                  key={doc.name}
                  className="flex items-center justify-between rounded-lg border border-gray-200 px-3 py-2.5 text-xs"
                >
                  <span className="font-medium text-gray-800">{doc.name}</span>
                  <span
                    className={
                      doc.status === 'Verified'
                        ? 'rounded-full bg-[#EAF7F0] px-2 py-0.5 text-[10px] font-semibold text-[#127947]'
                        : 'rounded-full border border-[#127947]/30 px-2 py-0.5 text-[10px] font-semibold text-[#127947]'
                    }
                  >
                    {doc.status}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      ) : null}

      {activeTab === 'menu' ? (
        <Card>
          <CardHeader>
            <CardTitle>Services / Menu ({SAMPLE_MENU.length})</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-100 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                  <th className="px-4 py-2.5">Service Name</th>
                  <th className="px-4 py-2.5">Category</th>
                  <th className="px-4 py-2.5">Duration</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5 text-right">Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {SAMPLE_MENU.map((item) => (
                  <tr key={item.name} className="hover:bg-gray-50">
                    <td className="px-4 py-2.5 font-semibold text-gray-900">{item.name}</td>
                    <td className="px-4 py-2.5 text-gray-600">{item.category}</td>
                    <td className="px-4 py-2.5 text-gray-600">{item.duration}</td>
                    <td className="px-4 py-2.5">
                      <span
                        className={
                          item.active
                            ? 'rounded-full bg-[#EAF7F0] px-2 py-0.5 text-[10px] font-semibold text-[#127947]'
                            : 'rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-semibold text-gray-600'
                        }
                      >
                        {item.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-right font-semibold text-gray-900">
                      {item.price}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      ) : null}

      {activeTab === 'appointments' ? (
        <Card>
          <CardHeader>
            <CardTitle>Appointments History (248 total)</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-100 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                  <th className="px-4 py-2.5">Code</th>
                  <th className="px-4 py-2.5">Customer</th>
                  <th className="px-4 py-2.5">Branch</th>
                  <th className="px-4 py-2.5">Service</th>
                  <th className="px-4 py-2.5">Slot (IST)</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {SAMPLE_APPOINTMENTS.map((a) => (
                  <tr key={a.code} className="hover:bg-gray-50">
                    <td className="px-4 py-2.5 font-semibold text-gray-900">{a.code}</td>
                    <td className="px-4 py-2.5 text-gray-700">{a.customer}</td>
                    <td className="px-4 py-2.5 text-gray-600">{a.branch}</td>
                    <td className="px-4 py-2.5 text-gray-600">{a.service}</td>
                    <td className="px-4 py-2.5 text-gray-600">{a.slot}</td>
                    <td className="px-4 py-2.5">
                      <span className="rounded-full bg-[#EAF7F0] px-2 py-0.5 text-[10px] font-semibold text-[#127947]">
                        {a.status}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-right font-semibold text-gray-900">
                      {a.amount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      ) : null}

      {activeTab === 'payments' ? (
        <Card>
          <CardHeader>
            <CardTitle>Payments &amp; Plan History</CardTitle>
            <span className="text-[11px] font-medium text-[#127947]">
              {vendor.isFreeTrial ? '14 days left · Ends 17 Dec 2026' : '2 months left · Ends 15 Feb 2027'}
            </span>
          </CardHeader>
          <CardContent className="p-0">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-100 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                  <th className="px-4 py-2.5">Payment ID</th>
                  <th className="px-4 py-2.5">Payment Date</th>
                  <th className="px-4 py-2.5">Plan</th>
                  <th className="px-4 py-2.5">Method</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {SAMPLE_PAYMENTS.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-4 py-2.5 font-mono text-[11px] text-gray-700">{p.id}</td>
                    <td className="px-4 py-2.5 text-gray-700">{p.date}</td>
                    <td className="px-4 py-2.5 text-gray-600">{p.plan}</td>
                    <td className="px-4 py-2.5 text-gray-600">{p.method}</td>
                    <td className="px-4 py-2.5">
                      <span className="rounded-full bg-[#EAF7F0] px-2 py-0.5 text-[10px] font-semibold text-[#127947]">
                        {p.status}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-right font-semibold text-gray-900">
                      {p.amount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      ) : null}

      {activeTab === 'calls' ? (
        <Card>
          <CardHeader>
            <CardTitle>Calls &amp; Support Logs ({SAMPLE_CALLS.length})</CardTitle>
          </CardHeader>
          <CardContent className="divide-y divide-gray-100 p-0">
            {SAMPLE_CALLS.map((c) => (
              <div key={c.date} className="flex flex-col justify-between gap-2 px-4 py-3 sm:flex-row sm:items-center">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-gray-900">
                    <span>{c.type}</span>
                    <span className="text-[11px] font-normal text-gray-400">· {c.duration}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-gray-600">{c.note}</p>
                </div>
                <div className="shrink-0 text-right text-[11px] text-gray-500">
                  <div>{c.date}</div>
                  <div>Handled by {c.agent}</div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
