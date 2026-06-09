import { useState } from 'react';
import { Key, Webhook, CheckCircle2, AlertCircle } from 'lucide-react';

interface APIOnboardingProps {
  gateway: string;
  onComplete: () => void;
  onCancel: () => void;
}

export function APIOnboarding({ gateway, onComplete, onCancel }: APIOnboardingProps) {
  const [step, setStep] = useState(1);
  const [apiKey, setApiKey] = useState('');
  const [webhookUrl] = useState('https://smarttax.app/webhook/events');

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-card rounded-2xl border border-border max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-6 border-b border-border bg-gradient-to-r from-primary/5 to-transparent">
          <h2 className="mb-2">Connect {gateway}</h2>
          <p className="text-sm text-muted-foreground">
            Configure API credentials for real-time transaction monitoring
          </p>
        </div>

        {/* Steps */}
        <div className="p-6 space-y-6">
          {/* Step 1: API Key */}
          <div className={`p-5 rounded-xl border-2 ${step >= 1 ? 'border-primary bg-primary/5' : 'border-border'}`}>
            <div className="flex items-start gap-4">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${step > 1 ? 'bg-green-500' : 'bg-primary'}`}>
                {step > 1 ? (
                  <CheckCircle2 className="w-5 h-5 text-white" />
                ) : (
                  <Key className="w-5 h-5 text-white" />
                )}
              </div>
              <div className="flex-1">
                <h3 className="mb-2">Step 1: API Secret Key</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Enter your {gateway} secret key. Find it in your {gateway} dashboard under Settings → API Keys.
                </p>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="sk_live_..."
                  className="w-full px-4 py-3 rounded-lg bg-input-background border border-border font-['JetBrains_Mono'] text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
                {step === 1 && apiKey && (
                  <button
                    onClick={() => setStep(2)}
                    className="mt-4 px-6 py-2 rounded-lg bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
                  >
                    Continue
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Step 2: Webhook Configuration */}
          <div className={`p-5 rounded-xl border-2 ${step >= 2 ? 'border-primary bg-primary/5' : 'border-border opacity-50'}`}>
            <div className="flex items-start gap-4">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${step > 2 ? 'bg-green-500' : 'bg-primary'}`}>
                {step > 2 ? (
                  <CheckCircle2 className="w-5 h-5 text-white" />
                ) : (
                  <Webhook className="w-5 h-5 text-white" />
                )}
              </div>
              <div className="flex-1">
                <h3 className="mb-2">Step 2: Configure Webhook</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Add this webhook URL to your {gateway} dashboard to receive real-time transaction events.
                </p>
                <div className="p-4 rounded-lg bg-muted border border-border">
                  <div className="text-xs text-muted-foreground mb-2">Webhook URL</div>
                  <div className="font-['JetBrains_Mono'] text-sm break-all">{webhookUrl}</div>
                </div>
                <div className="mt-4 p-4 rounded-lg bg-blue-50 border border-blue-200">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div className="text-xs text-blue-900">
                      <strong>Events to subscribe:</strong> charge.success, transfer.success, refund.processed
                    </div>
                  </div>
                </div>
                {step === 2 && (
                  <button
                    onClick={() => setStep(3)}
                    className="mt-4 px-6 py-2 rounded-lg bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
                  >
                    I've configured the webhook
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Step 3: Verification */}
          {step >= 3 && (
            <div className="p-5 rounded-xl border-2 border-green-500 bg-green-50">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="mb-2 text-green-900">Setup Complete!</h3>
                  <p className="text-sm text-green-700 mb-4">
                    Your {gateway} integration is ready. Transactions will now be automatically tracked for NTA 2025 compliance.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-border flex items-center justify-between">
          <button
            onClick={onCancel}
            className="px-6 py-2 rounded-lg border border-border hover:bg-muted transition-colors"
          >
            Cancel
          </button>
          {step === 3 && (
            <button
              onClick={onComplete}
              className="px-6 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700 transition-colors"
            >
              Complete Setup
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
