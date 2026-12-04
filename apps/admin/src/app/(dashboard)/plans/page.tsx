/**
 * Plans & pricing management page matching PartnerOps design.
 * TODO: Connect Edit price, Default trial, and Save changes to Phase 4+ admin plans APIs.
 */
'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui';

interface PlanCardItem {
  code: 'BASIC' | 'STANDARD' | 'PREMIUM';
  name: string;
  monthlyPrice: string;
  yearlyLine: string;
  popular?: boolean;
}

const INITIAL_PLANS: PlanCardItem[] = [
  {
    code: 'BASIC',
    name: 'Basic',
    monthlyPrice: '₹0',
    yearlyLine: '₹0 / year · 32 active vendors',
  },
  {
    code: 'STANDARD',
    name: 'Standard',
    monthlyPrice: '₹199',
    yearlyLine: '₹1,999 / year · 74 active vendors',
    popular: true,
  },
  {
    code: 'PREMIUM',
    name: 'Premium',
    monthlyPrice: '₹399',
    yearlyLine: '₹3,999 / year · 42 active vendors',
  },
];

const INITIAL_MATRIX = [
  { key: 'max_appointments_per_month', label: 'Appointments / month', basic: '50', standard: '300', premium: 'Unlimited' },
  { key: 'max_branches', label: 'Branches included', basic: '1', standard: '3', premium: '10' },
  { key: 'sms_reminders', label: 'SMS reminders', basic: '—', standard: 'Included', premium: 'Included' },
  { key: 'whatsapp_reminders', label: 'WhatsApp reminders', basic: '—', standard: 'Included', premium: 'Included' },
  { key: 'search_boost', label: 'Search ranking boost', basic: '0', standard: '1', premium: '2' },
  { key: 'verified_badge', label: 'Verified badge', basic: '—', standard: 'Included', premium: 'Included' },
  { key: 'support_level', label: 'Support level', basic: 'Chat', standard: 'Chat & Call', premium: 'Priority' },
];

export default function PlansPage() {
  const [editingCode, setEditingCode] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col justify-between gap-2.5 sm:flex-row sm:items-end">
        <div>
          <div className="text-[11px] font-medium text-gray-500">Revenue / Plans &amp; pricing</div>
          <h1 className="mt-0.5 text-xl font-bold tracking-tight text-gray-900">
            Plans &amp; pricing
          </h1>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-600 shadow-sm">
          <span>Default trial:</span>
          <span className="font-semibold text-gray-900">30 days</span>
        </div>
      </div>

      {/* 3 Plan Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {INITIAL_PLANS.map((plan) => (
          <Card
            key={plan.code}
            className={
              plan.popular ? 'border-[#127947] ring-1 ring-[#127947]/20' : 'border-gray-200'
            }
          >
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-gray-900">{plan.name}</span>
                  {plan.popular ? (
                    <span className="rounded-full bg-[#EAF7F0] px-2 py-0.5 text-[10px] font-semibold text-[#127947]">
                      Popular
                    </span>
                  ) : null}
                </div>

                <button
                  type="button"
                  onClick={() => setEditingCode(editingCode === plan.code ? null : plan.code)}
                  className={
                    plan.popular
                      ? 'rounded-md border border-[#127947]/30 bg-white px-2.5 py-1 text-[11px] font-medium text-[#127947] hover:bg-[#EAF7F0]/50'
                      : 'rounded-md border border-gray-200 bg-white px-2.5 py-1 text-[11px] font-medium text-gray-700 hover:bg-gray-50'
                  }
                >
                  {editingCode === plan.code ? 'Done' : 'Edit price'}
                </button>
              </div>

              <div className="mt-3 flex items-baseline gap-1">
                <span
                  className={`text-2xl font-bold ${
                    plan.popular ? 'text-[#127947]' : 'text-gray-900'
                  }`}
                >
                  {plan.monthlyPrice}
                </span>
                <span className="text-xs text-gray-500">/ mo</span>
              </div>

              <p className="mt-1.5 text-[11px] text-gray-500">{plan.yearlyLine}</p>

              {editingCode === plan.code ? (
                <div className="mt-3 flex items-center gap-2 border-t border-gray-100 pt-2.5">
                  <input
                    type="number"
                    defaultValue={plan.monthlyPrice.replace(/[₹,]/g, '')}
                    className="w-24 rounded-md border border-gray-300 px-2 py-1 text-xs focus:border-[#127947] focus:outline-none"
                  />
                  <span className="text-[11px] text-gray-500">INR / month</span>
                </div>
              ) : null}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Feature Matrix */}
      <Card>
        <CardHeader>
          <CardTitle>Feature matrix</CardTitle>
          <div className="flex items-center gap-2.5">
            {savedNotice ? (
              <span className="text-[11px] font-medium text-[#127947]">Saved</span>
            ) : null}
            <button
              type="button"
              onClick={() => setSavedNotice(true)}
              className="rounded-lg bg-[#127947] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0f663c]"
            >
              Save changes
            </button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-100 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                  <th className="px-4 py-2.5">Feature</th>
                  <th className="px-4 py-2.5">Basic</th>
                  <th className="px-4 py-2.5">Standard</th>
                  <th className="px-4 py-2.5">Premium</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {INITIAL_MATRIX.map((row) => (
                  <tr key={row.key} className="hover:bg-gray-50">
                    <td className="px-4 py-2.5 font-medium text-gray-800">{row.label}</td>
                    <td className="px-4 py-2.5 text-gray-600">{row.basic}</td>
                    <td
                      className={`px-4 py-2.5 font-medium ${
                        row.standard === 'Included' || row.standard === '300'
                          ? 'text-[#127947]'
                          : 'text-gray-700'
                      }`}
                    >
                      {row.standard}
                    </td>
                    <td
                      className={`px-4 py-2.5 font-medium ${
                        row.premium === 'Included' || row.premium === 'Unlimited'
                          ? 'text-[#127947]'
                          : 'text-gray-800'
                      }`}
                    >
                      {row.premium}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
