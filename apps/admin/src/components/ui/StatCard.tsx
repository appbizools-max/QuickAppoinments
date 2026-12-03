/**
 * KPI metric card for dashboard summaries.
 */
import type { ReactNode } from 'react';
import { Card, CardContent } from './Card';

interface StatCardProps {
  label: string;
  value: string;
  hint?: string;
  badge?: ReactNode;
}

export function StatCard({ label, value, hint, badge }: StatCardProps) {
  return (
    <Card>
      <CardContent>
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-gray-500">
            {label}
          </span>
          {badge}
        </div>
        <div className="mt-2 text-2xl font-bold text-gray-900">{value}</div>
        {hint ? <p className="mt-1 text-xs text-gray-500">{hint}</p> : null}
      </CardContent>
    </Card>
  );
}

