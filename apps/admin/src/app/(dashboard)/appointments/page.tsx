/**
 * Appointments monitoring page.
 * TODO: Connect to Phase 4+ appointments API via hooks.
 */
const APPOINTMENTS = [
  { code: 'QA-10421', customer: 'Priya Menon', branch: 'Nizam Heritage Salon', service: 'Haircut & Styling', slot: 'Today, 04:30 PM', amount: '₹699', status: 'Confirmed' },
  { code: 'QA-10420', customer: 'Rahul Verma', branch: 'Veda Hair Lounge', service: 'Beard Trim', slot: 'Today, 03:00 PM', amount: '₹299', status: 'Completed' },
  { code: 'QA-10419', customer: 'Sneha Iyer', branch: 'Aura Luxe Spa & Nails', service: 'Aroma Facial', slot: 'Today, 02:00 PM', amount: '₹1,499', status: 'Pending' },
];

export default function AppointmentsPage() {
  return (
    <div className="space-y-4">
      <div>
        <div className="text-[11px] font-medium text-gray-500">Operations / Appointments</div>
        <h1 className="mt-0.5 text-xl font-bold tracking-tight text-gray-900">Appointments</h1>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-gray-100 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
              <th className="px-4 py-2.5">Booking Code</th>
              <th className="px-4 py-2.5">Customer</th>
              <th className="px-4 py-2.5">Branch</th>
              <th className="px-4 py-2.5">Service</th>
              <th className="px-4 py-2.5">Slot (IST)</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="px-4 py-2.5 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {APPOINTMENTS.map((a) => (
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
                <td className="px-4 py-2.5 text-right font-semibold text-gray-900">{a.amount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
