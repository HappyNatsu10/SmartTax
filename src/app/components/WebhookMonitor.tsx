import { CheckCircle2, Clock } from 'lucide-react';

interface WebhookEvent {
  id: string;
  event: string;
  timestamp: string;
  status: 'success' | 'pending';
  amount?: number;
}

interface WebhookMonitorProps {
  events: WebhookEvent[];
}

export function WebhookMonitor({ events }: WebhookMonitorProps) {
  return (
    <div className="p-5 rounded-xl border border-border bg-card/50 backdrop-blur-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold">Webhook Monitor</h3>
        <span className="text-xs text-muted-foreground">Last 5 pings</span>
      </div>

      <div className="space-y-2">
        {events.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground text-sm">
            No webhook events yet
          </div>
        ) : (
          events.map((event) => (
            <div
              key={event.id}
              className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
            >
              {event.status === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0" />
              ) : (
                <Clock className="w-4 h-4 text-orange-600 flex-shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate">{event.event}</div>
                <div className="text-xs text-muted-foreground">{event.timestamp}</div>
              </div>
              {event.amount && (
                <div className="text-sm font-['JetBrains_Mono'] font-semibold text-green-600">
                  ₦{event.amount.toLocaleString()}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
