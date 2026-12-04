/**
 * Platform settings & search ranking weights page.
 * TODO: Connect to Phase 4+ app_settings and ranking_config API via hooks.
 */
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui';

export default function SettingsPage() {
  return (
    <div className="space-y-4">
      <div>
        <div className="text-[11px] font-medium text-gray-500">Platform / Settings</div>
        <h1 className="mt-0.5 text-xl font-bold tracking-tight text-gray-900">Platform Settings</h1>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>General Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs">
            <div className="flex justify-between border-b border-gray-100 pb-2">
              <span className="text-gray-500">Default Standard Trial</span>
              <span className="font-semibold text-gray-900">30 days</span>
            </div>
            <div className="flex justify-between border-b border-gray-100 pb-2">
              <span className="text-gray-500">Default Search Radius</span>
              <span className="font-semibold text-gray-900">10 km</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Support Phone</span>
              <span className="font-semibold text-gray-900">+91 80000 00000</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Search Ranking Weights</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs">
            <div className="flex justify-between border-b border-gray-100 pb-2">
              <span className="text-gray-500">Plan Boost (`plan_boost`)</span>
              <span className="font-semibold text-gray-900">0.25</span>
            </div>
            <div className="flex justify-between border-b border-gray-100 pb-2">
              <span className="text-gray-500">Rating Weight (`rating_weight`)</span>
              <span className="font-semibold text-gray-900">0.30</span>
            </div>
            <div className="flex justify-between border-b border-gray-100 pb-2">
              <span className="text-gray-500">Distance Weight (`distance_weight`)</span>
              <span className="font-semibold text-gray-900">0.25</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Relevance Weight (`relevance_weight`)</span>
              <span className="font-semibold text-gray-900">0.20</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
