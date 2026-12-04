/**
 * Subscriptions management page.
 * TODO: Connect to Phase 4+ subscriptions API via hooks.
 */
const SUBSCRIPTIONS = [
  { vendor: 'Nizam Heritage Salon', plan: 'Premium', cycle: 'Monthly', status: 'Active', lockedPrice: '₹399', periodEnd: '12 Dec 2026' },
  { vendor: 'Aura Luxe Spa & Nails', plan: 'Standard', cycle: 'Monthly', status: 'Trialing', lockedPrice: '₹0 (30d trial)', periodEnd: '17 Dec 2026' },
  { vendor: 'Veda Hair Lounge', plan: 'Basic', cycle: 'Free', status: 'Active', lockedPrice: '₹0', periodEnd: '—' },
];

export default function SubscriptionsPage() {
  return (
    <div className="space-y-4">
      <div>
        <div className="text-[11px] font-medium text-gray-500">Revenue / Subscriptions</div>
        <h1 className="mt-0.5 text-xl font-bold tracking-tight text-gray-900">Subscriptions</h1>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-gray-100 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
              <th className="px-4 py-2.5">Vendor</th>
              <th className="px-4 py-2.5">Plan</th>
              <th className="px-4 py-2.5">Billing Cycle</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="px-4 py-2.5">Period End</th>
              <th className="px-4 py-2.5 text-right">Locked Price</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {SUBSCRIPTIONS.map((s) => (
              <tr key={s.vendor} className="hover:bg-gray-50">
                <td className="px-4 py-2.5 font-semibold text-gray-900">{s.vendor}</td>
                <td className="px-4 py-2.5 text-gray-700">{s.plan}</td>
                <td className="px-4 py-2.5 text-gray-600">{s.cycle}</td>
                <td className="px-4 py-2.5">
                  <span className="rounded-full bg-[#EAF7F0] px-2 py-0.5 text-[10px] font-semibold text-[#127947]">
                    {s.status}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-gray-600">{s.periodEnd}</td>
                <td className="px-4 py-2.5 text-right font-semibold text-gray-900">{s.lockedPrice}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
