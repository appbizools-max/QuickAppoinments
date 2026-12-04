/**
 * Pending vendor approvals queue preview card.
 * TODO: Wire Review and Approve buttons to Phase 4 vendor approval endpoints.
 */
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui';

interface PendingVendorPreview {
  id: string;
  businessName: string;
  location: string;
  submittedAgo: string;
  highlighted?: boolean;
}

const PENDING_VENDORS: PendingVendorPreview[] = [
  {
    id: '1',
    businessName: 'Aarav Grooming Studio',
    location: 'Indiranagar, Bengaluru',
    submittedAgo: '18 mins ago',
    highlighted: true,
  },
  {
    id: '2',
    businessName: 'Kaya & Co. Wellness',
    location: 'Jubilee Hills, Hyderabad',
    submittedAgo: '42 mins ago',
  },
  {
    id: '3',
    businessName: 'Veda Hair Lounge',
    location: 'Koramangala, Bengaluru',
    submittedAgo: '1 hr ago',
  },
];

export function PendingApprovalsCard() {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Pending approvals</CardTitle>
        <Link
          href="/vendors/pending-approval"
          className="text-xs font-semibold text-[#127947] hover:underline"
        >
          View all (12)
        </Link>
      </CardHeader>
      <CardContent className="space-y-2.5">
        {PENDING_VENDORS.map((vendor) => (
          <div
            key={vendor.id}
            className={`flex flex-col justify-between gap-2.5 rounded-lg border p-3 sm:flex-row sm:items-center ${
              vendor.highlighted
                ? 'border-[#BFE5CE] bg-[#F2FAF5]'
                : 'border-gray-200 bg-white'
            }`}
          >
            <div className="min-w-0">
              <div className="truncate text-xs font-semibold text-gray-900">
                {vendor.businessName}
              </div>
              <div className="mt-0.5 text-[11px] text-gray-500">
                {vendor.location} · {vendor.submittedAgo}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <Link
                href={`/vendors/${vendor.id}`}
                className="rounded-md border border-gray-200 bg-white px-2.5 py-1 text-[11px] font-medium text-gray-700 hover:bg-gray-50"
              >
                Review
              </Link>
              <button
                type="button"
                className="rounded-md bg-[#127947] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-[#0f663c]"
              >
                Approve
              </button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
