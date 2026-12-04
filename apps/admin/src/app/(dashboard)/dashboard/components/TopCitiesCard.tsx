/**
 * Top cities breakdown table card.
 * TODO: Connect to Phase 4+ location & revenue summary endpoint.
 */
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui';

const CITY_ROWS = [
  { city: 'Bengaluru', activeVendors: 94, bookingsToday: 812, mrr: '₹3,04,500' },
  { city: 'Hyderabad', activeVendors: 54, bookingsToday: 472, mrr: '₹1,78,000' },
];

export function TopCitiesCard() {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Top cities</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-gray-100 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                <th className="px-4 py-2.5">City</th>
                <th className="px-4 py-2.5">Active Vendors</th>
                <th className="px-4 py-2.5">Bookings Today</th>
                <th className="px-4 py-2.5 text-right">MRR</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {CITY_ROWS.map((row) => (
                <tr key={row.city} className="hover:bg-gray-50/70">
                  <td className="px-4 py-2.5 font-semibold text-gray-900">{row.city}</td>
                  <td className="px-4 py-2.5 text-gray-600">{row.activeVendors}</td>
                  <td className="px-4 py-2.5 text-gray-600">{row.bookingsToday}</td>
                  <td className="px-4 py-2.5 text-right font-semibold text-gray-900">
                    {row.mrr}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
