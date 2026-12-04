/**
 * 7-day grouped bar chart comparing completed appointments across cities.
 * TODO: Connect to Phase 4+ analytics endpoint.
 */
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui';

interface DayTrend {
  day: string;
  blr: number;
  hyd: number;
}

const WEEKLY_TREND: DayTrend[] = [
  { day: 'Mon', blr: 68, hyd: 50 },
  { day: 'Tue', blr: 78, hyd: 56 },
  { day: 'Wed', blr: 60, hyd: 42 },
  { day: 'Thu', blr: 84, hyd: 66 },
  { day: 'Fri', blr: 90, hyd: 70 },
  { day: 'Sat', blr: 98, hyd: 76 },
  { day: 'Sun', blr: 64, hyd: 48 },
];

export function AppointmentsTrendCard() {
  return (
    <Card className="h-full">
      <CardHeader className="items-start">
        <div>
          <CardTitle>Appointments trend</CardTitle>
          <CardDescription>Daily completed bookings across Bengaluru &amp; Hyderabad</CardDescription>
        </div>
        <div className="flex items-center gap-4 text-xs text-gray-600">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#127947]" />
            Bengaluru
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#B9E2CB]" />
            Hyderabad
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <div className="relative flex h-44 items-end justify-between gap-2.5 pt-3">
          {/* Subtle horizontal grid lines */}
          <div className="pointer-events-none absolute inset-x-0 bottom-6 top-3 flex flex-col justify-between">
            <div className="border-t border-gray-100" />
            <div className="border-t border-gray-100" />
            <div className="border-t border-gray-100" />
            <div className="border-t border-gray-100" />
          </div>

          {WEEKLY_TREND.map((item) => (
            <div key={item.day} className="relative z-10 flex flex-1 flex-col items-center gap-1.5">
              <div className="flex h-36 items-end gap-1">
                <div
                  style={{ height: `${item.blr}%` }}
                  className="w-3 rounded-t-sm bg-[#127947] transition-all sm:w-3.5"
                  title={`Bengaluru (${item.day})`}
                />
                <div
                  style={{ height: `${item.hyd}%` }}
                  className="w-3 rounded-t-sm bg-[#B9E2CB] transition-all sm:w-3.5"
                  title={`Hyderabad (${item.day})`}
                />
              </div>
              <span className="text-[11px] font-medium text-gray-500">{item.day}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
