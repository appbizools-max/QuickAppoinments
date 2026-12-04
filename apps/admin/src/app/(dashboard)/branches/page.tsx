/**
 * Branches management page.
 * TODO: Connect to Phase 4+ branches API via hooks.
 */
const BRANCHES = [
  { name: 'Indiranagar Studio', vendor: 'Aarav Grooming Studio', pincode: '560038', city: 'Bengaluru', rating: '4.8 (124)', status: 'Pending' },
  { name: 'Jubilee Hills Flagship', vendor: 'Nizam Heritage Salon', pincode: '500033', city: 'Hyderabad', rating: '4.9 (312)', status: 'Approved' },
  { name: 'Koramangala 4th Block', vendor: 'Veda Hair Lounge', pincode: '560034', city: 'Bengaluru', rating: '4.6 (89)', status: 'Approved' },
];

export default function BranchesPage() {
  return (
    <div className="space-y-4">
      <div>
        <div className="text-[11px] font-medium text-gray-500">Vendors / Branches</div>
        <h1 className="mt-0.5 text-xl font-bold tracking-tight text-gray-900">Branches</h1>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-gray-100 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
              <th className="px-4 py-2.5">Branch</th>
              <th className="px-4 py-2.5">Vendor</th>
              <th className="px-4 py-2.5">Pincode</th>
              <th className="px-4 py-2.5">City</th>
              <th className="px-4 py-2.5">Rating</th>
              <th className="px-4 py-2.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {BRANCHES.map((b) => (
              <tr key={b.name} className="hover:bg-gray-50">
                <td className="px-4 py-2.5 font-semibold text-gray-900">{b.name}</td>
                <td className="px-4 py-2.5 text-gray-700">{b.vendor}</td>
                <td className="px-4 py-2.5 text-gray-600">{b.pincode}</td>
                <td className="px-4 py-2.5 text-gray-600">{b.city}</td>
                <td className="px-4 py-2.5 text-gray-600">{b.rating}</td>
                <td className="px-4 py-2.5">
                  <span className="rounded-full bg-[#EAF7F0] px-2 py-0.5 text-[10px] font-semibold text-[#127947]">
                    {b.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
