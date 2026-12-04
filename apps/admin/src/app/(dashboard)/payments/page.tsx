/**
 * Razorpay subscription payments log page.
 * TODO: Connect to Phase 4+ payments & invoices API via hooks.
 */
const PAYMENTS = [
  { id: 'pay_P9x12a', vendor: 'Nizam Heritage Salon', method: 'UPI', amount: '₹399', status: 'Captured', paidAt: '12 Nov 2026' },
  { id: 'pay_P9x11b', vendor: 'Metro Auto Care', method: 'Card', amount: '₹1,999', status: 'Captured', paidAt: '18 Aug 2026' },
];

export default function PaymentsPage() {
  return (
    <div className="space-y-4">
      <div>
        <div className="text-[11px] font-medium text-gray-500">Revenue / Payments</div>
        <h1 className="mt-0.5 text-xl font-bold tracking-tight text-gray-900">Payments</h1>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-gray-100 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
              <th className="px-4 py-2.5">Razorpay ID</th>
              <th className="px-4 py-2.5">Vendor</th>
              <th className="px-4 py-2.5">Method</th>
              <th className="px-4 py-2.5">Paid At</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="px-4 py-2.5 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {PAYMENTS.map((p) => (
              <tr key={p.id} className="hover:bg-gray-50">
                <td className="px-4 py-2.5 font-mono text-[11px] text-gray-700">{p.id}</td>
                <td className="px-4 py-2.5 font-semibold text-gray-900">{p.vendor}</td>
                <td className="px-4 py-2.5 text-gray-600">{p.method}</td>
                <td className="px-4 py-2.5 text-gray-600">{p.paidAt}</td>
                <td className="px-4 py-2.5">
                  <span className="rounded-full bg-[#EAF7F0] px-2 py-0.5 text-[10px] font-semibold text-[#127947]">
                    {p.status}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-right font-semibold text-gray-900">{p.amount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
