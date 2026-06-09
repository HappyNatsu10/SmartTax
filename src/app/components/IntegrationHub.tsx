import { CreditCard, ShoppingCart, Zap, Plus } from 'lucide-react';
import { GatewayCard } from './GatewayCard';
import { WebhookMonitor } from './WebhookMonitor';

interface IntegrationHubProps {
  onConnectGateway: (gateway: string) => void;
  webhookEvents: any[];
}

export function IntegrationHub({ onConnectGateway, webhookEvents }: IntegrationHubProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="mb-2">Integration Hub</h2>
        <p className="text-sm text-muted-foreground">
          Connect your payment gateways for automatic transaction tracking
        </p>
      </div>

      {/* Gateway Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <GatewayCard
          name="Paystack"
          icon={CreditCard}
          connected={false}
          onConnect={() => onConnectGateway('paystack')}
        />
        <GatewayCard
          name="Flutterwave"
          icon={Zap}
          connected={false}
          onConnect={() => onConnectGateway('flutterwave')}
        />
        <GatewayCard
          name="Shopify"
          icon={ShoppingCart}
          connected={false}
          onConnect={() => onConnectGateway('shopify')}
        />
      </div>

      {/* Webhook Monitor */}
      <WebhookMonitor events={webhookEvents} />

      {/* Manual Override */}
      <button className="w-full p-4 rounded-xl border-2 border-dashed border-border hover:border-primary hover:bg-primary/5 transition-all flex items-center justify-center gap-2 text-muted-foreground hover:text-primary">
        <Plus className="w-5 h-5" />
        <span className="font-medium">Add Offline Sale (Cash on Delivery)</span>
      </button>
    </div>
  );
}
