import { LucideIcon } from 'lucide-react';

interface GatewayCardProps {
  name: string;
  icon: LucideIcon;
  connected: boolean;
  onConnect: () => void;
  logo?: string;
}

export function GatewayCard({ name, icon: Icon, connected, onConnect, logo }: GatewayCardProps) {
  return (
    <button
      onClick={onConnect}
      className="group relative p-6 rounded-2xl border-2 border-border bg-gradient-to-br from-card to-muted/20 hover:border-primary transition-all hover:shadow-lg hover:scale-105 active:scale-95"
    >
      {/* Glassmorphism overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />

      <div className="relative flex flex-col items-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-primary/5 flex items-center justify-center group-hover:bg-primary/10 transition-colors">
          {logo ? (
            <img src={logo} alt={name} className="w-10 h-10" />
          ) : (
            <Icon className="w-8 h-8 text-primary" />
          )}
        </div>

        <div className="text-center">
          <h3 className="font-semibold mb-1">{name}</h3>
          <div className="text-xs">
            {connected ? (
              <span className="px-3 py-1 rounded-full bg-green-100 text-green-700">Connected</span>
            ) : (
              <span className="px-3 py-1 rounded-full bg-muted text-muted-foreground">Connect</span>
            )}
          </div>
        </div>
      </div>
    </button>
  );
}
