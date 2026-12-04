/**
 * Operations Dashboard page matching the PartnerOps console layout.
 * TODO: Wire live metrics from Phase 4+ admin analytics endpoints.
 */
import Link from 'next/link';
import {
  AppointmentsTrendCard,
  KpiGrid,
  PendingApprovalsCard,
  PlanDistributionCard,
  TopCitiesCard,
} from './components';

export default function DashboardPage() {
  return (
    <div className="space-y-4">
      {/* Breadcrumb + Header Row */}
      <div className="flex flex-col justify-between gap-2.5 sm:flex-row sm:items-end">
        <div>
          <div className="text-[11px] font-medium text-gray-500">Overview / Dashboard</div>
          <h1 className="mt-0.5 text-xl font-bold tracking-tight text-gray-900">
            Operations Dashboard
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-md border border-gray-200 bg-white px-3 py-1.5 text-[11px] font-medium text-gray-700 shadow-sm hover:bg-gray-50"
          >
            <svg className="h-3 w-3 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            Last 30 days
          </button>

          <Link
            href="/vendors/pending-approval"
            className="inline-flex items-center rounded-md bg-[#127947] px-3 py-1.5 text-[11px] font-semibold text-white shadow-sm hover:bg-[#0f663c]"
          >
            Review 12 Pending
          </Link>
        </div>
      </div>

      {/* KPI Row */}
      <KpiGrid />

      {/* Middle Row: Pending Approvals + Appointments Trend */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <PendingApprovalsCard />
        </div>
        <div className="lg:col-span-7">
          <AppointmentsTrendCard />
        </div>
      </div>

      {/* Bottom Row: Top Cities + Plan Distribution */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <TopCitiesCard />
        </div>
        <div className="lg:col-span-5">
          <PlanDistributionCard />
        </div>
      </div>
    </div>
  );
}
