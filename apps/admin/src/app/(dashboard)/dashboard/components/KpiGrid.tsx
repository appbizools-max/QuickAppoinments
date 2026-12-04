/**
 * 4-column KPI summary grid for the Operations Dashboard.
 * TODO: Replace static UI preview metrics with live Phase 4+ API data via hooks.
 */
import { Card, CardContent } from '@/components/ui';

interface KpiItem {
  label: string;
  value: string;
  subtext: string;
  badgeText: string;
  badgeVariant: 'trend' | 'action';
  valueAccent?: boolean;
}

const KPI_ITEMS: KpiItem[] = [
  {
    label: 'Active vendors',
    value: '148',
    subtext: '94 in Bengaluru · 54 in Hyderabad',
    badgeText: '+12%',
    badgeVariant: 'trend',
  },
  {
    label: 'Pending approvals',
    value: '12',
    subtext: '4 submitted today (IST)',
    badgeText: 'Action',
    badgeVariant: 'action',
    valueAccent: true,
  },
  {
    label: 'Appointments today',
    value: '1,284',
    subtext: '96.2% completion rate',
    badgeText: '+8.4%',
    badgeVariant: 'trend',
  },
  {
    label: 'Monthly subscription MRR',
    value: '₹4,82,500',
    subtext: '18 trials ending in 7 days',
    badgeText: '+14%',
    badgeVariant: 'trend',
  },
];

export function KpiGrid() {
  return (
    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
      {KPI_ITEMS.map((item) => (
        <Card key={item.label}>
          <CardContent className="p-4">
            <div className="flex items-start justify-between gap-2">
              <span className="text-[11px] font-medium text-gray-500">{item.label}</span>
              <span
                className={
                  item.badgeVariant === 'action'
                    ? 'rounded-full border border-[#127947]/30 bg-[#EAF7F0] px-2 py-0 text-[10px] font-semibold text-[#127947]'
                    : 'rounded-full bg-[#EAF7F0] px-2 py-0 text-[10px] font-semibold text-[#127947]'
                }
              >
                {item.badgeText}
              </span>
            </div>
            <div
              className={`mt-1.5 text-xl font-bold tracking-tight ${
                item.valueAccent ? 'text-[#127947]' : 'text-gray-900'
              }`}
            >
              {item.value}
            </div>
            <p className="mt-1 text-[11px] text-gray-500">{item.subtext}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
