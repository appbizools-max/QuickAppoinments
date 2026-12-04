/**
 * Notifications templates and delivery log page.
 * TODO: Connect to Phase 4+ notifications API via hooks.
 */
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui';

export default function NotificationsPage() {
  return (
    <div className="space-y-4">
      <div>
        <div className="text-[11px] font-medium text-gray-500">Platform / Notifications</div>
        <h1 className="mt-0.5 text-xl font-bold tracking-tight text-gray-900">Notifications</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Notification Channels</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            { channel: 'Push (FCM)', status: 'Ready' },
            { channel: 'SMS (MSG91)', status: 'Plan-gated' },
            { channel: 'WhatsApp', status: 'Plan-gated' },
          ].map((item) => (
            <div key={item.channel} className="rounded-lg border border-gray-200 p-3">
              <div className="text-xs font-semibold text-gray-900">{item.channel}</div>
              <div className="mt-1 text-[11px] text-gray-500">{item.status}</div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
