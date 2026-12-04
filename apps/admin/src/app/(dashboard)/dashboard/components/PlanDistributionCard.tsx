/**
 * Subscription plan distribution progress card.
 * TODO: Connect to Phase 4+ plans & subscriptions metrics endpoint.
 */
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui';

const PLAN_ITEMS = [
  { label: 'Standard (₹199/mo)', vendors: 74, percent: 50, barClass: 'bg-[#127947]' },
  { label: 'Premium (₹399/mo)', vendors: 42, percent: 28, barClass: 'bg-[#127947]' },
  { label: 'Basic (Free)', vendors: 32, percent: 22, barClass: 'bg-[#B9E2CB]' },
];

export function PlanDistributionCard() {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Plan distribution</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {PLAN_ITEMS.map((plan) => (
          <div key={plan.label}>
            <div className="mb-1 flex items-center justify-between text-[11px]">
              <span className="font-medium text-gray-700">{plan.label}</span>
              <span className="font-semibold text-gray-900">{plan.vendors} vendors</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
              <div
                style={{ width: `${plan.percent}%` }}
                className={`h-full rounded-full ${plan.barClass}`}
              />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
