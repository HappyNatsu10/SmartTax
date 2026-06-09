import { Activity } from 'lucide-react';

interface APIHeartbeatProps {
  status: 'connected' | 'syncing' | 'disconnected';
  provider: string;
  lastSync?: string;
}

export function APIHeartbeat({ status, provider, lastSync }: APIHeartbeatProps) {
  return (
    <div className="p-4 rounded-xl border border-border bg-card/50 backdrop-blur-sm">
      <div className="flex items-center gap-3">
        <div className="relative">
          <Activity className="w-5 h-5 text-muted-foreground" />
          {status === 'syncing' && (
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
            </span>
          )}
        </div>
        <div className="flex-1">
          <div className="text-sm font-medium">API Heartbeat</div>
          <div className="text-xs text-muted-foreground flex items-center gap-2">
            {status === 'syncing' && (
              <>
                <span className="text-green-600 font-medium">Live Syncing...</span>
                <span>• {provider}</span>
              </>
            )}
            {status === 'connected' && (
              <>
                <span className="text-blue-600 font-medium">Connected</span>
                <span>• {provider}</span>
              </>
            )}
            {status === 'disconnected' && (
              <span className="text-orange-600 font-medium">Disconnected</span>
            )}
          </div>
          {lastSync && (
            <div className="text-xs text-muted-foreground mt-1">
              Last sync: {lastSync}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
