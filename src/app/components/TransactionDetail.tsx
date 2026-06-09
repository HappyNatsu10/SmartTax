import { X, Copy, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';

interface Transaction {
  id: string;
  amount?: number;
  grossAmount?: number;
  vatAmount?: number;
  netRevenue?: number;
  customer: string;
  email?: string;
  date: string;
  status?: string;
  gateway: string;
  rawData?: any;
}

interface TransactionDetailProps {
  transaction: Transaction;
  onClose: () => void;
}

export function TransactionDetail({ transaction, onClose }: TransactionDetailProps) {
  const [copied, setCopied] = useState(false);

  const amount = transaction.grossAmount ?? transaction.amount ?? 0;
  const vat = transaction.vatAmount ?? (amount * 0.075);
  const net = transaction.netRevenue ?? (amount - vat);
  const email = transaction.email ?? 'customer@example.com';
  const status = transaction.status ?? 'Success';
  const rawData = transaction.rawData ?? {};

  const handleCopy = () => {
    navigator.clipboard.writeText(JSON.stringify(rawData, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-y-0 right-0 w-full max-w-2xl bg-card border-l border-border shadow-2xl z-50 flex flex-col animate-in slide-in-from-right duration-300">
      {/* Header */}
      <div className="p-6 border-b border-border bg-gradient-to-r from-primary/5 to-transparent">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">Transaction Details</h2>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-lg hover:bg-muted flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-medium">
            {status}
          </span>
          <span className="text-xs text-muted-foreground">• {transaction.gateway}</span>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Amount Card */}
        <div className="p-6 rounded-xl bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200">
          <div className="text-sm text-green-700 mb-2">Transaction Amount</div>
          <div className="text-4xl font-['JetBrains_Mono'] font-bold text-green-900">
            ₦{amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </div>
        </div>

        {/* Customer Info */}
        <div className="p-5 rounded-xl border border-border bg-muted/30">
          <h3 className="mb-4 font-semibold">Customer Information</h3>
          <div className="space-y-3">
            <div>
              <div className="text-xs text-muted-foreground mb-1">Name</div>
              <div className="font-medium">{transaction.customer}</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground mb-1">Email</div>
              <div className="font-medium">{email}</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground mb-1">Date & Time</div>
              <div className="font-medium">{transaction.date}</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground mb-1">Transaction ID</div>
              <div className="font-['JetBrains_Mono'] text-sm">{transaction.id}</div>
            </div>
          </div>
        </div>

        {/* Tax-Ready Invoice */}
        <div className="p-5 rounded-xl border-2 border-dashed border-primary/30 bg-primary/5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold">Tax-Ready Invoice</h3>
            <CheckCircle2 className="w-5 h-5 text-green-600" />
          </div>
          <p className="text-sm text-muted-foreground mb-4">
            This transaction has been processed and verified for NTA 2025 compliance.
          </p>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Gross Amount</span>
              <span className="font-['JetBrains_Mono']">₦{amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Gateway Fees (1.5%)</span>
              <span className="font-['JetBrains_Mono']">₦{(amount * 0.015).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">VAT Computed (7.5%)</span>
              <span className="font-['JetBrains_Mono'] text-orange-600">₦{vat.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="border-t border-border pt-2 flex justify-between font-semibold">
              <span>Net Revenue</span>
              <span className="font-['JetBrains_Mono'] text-green-600">₦{net.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
            </div>
          </div>
        </div>

        {/* Raw JSON Data */}
        <div className="p-5 rounded-xl border border-border bg-muted/30">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold">Raw JSON Data</h3>
            <button
              onClick={handleCopy}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-background hover:bg-muted transition-colors text-sm"
            >
              {copied ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-green-600" />
                  <span className="text-green-600">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
          <pre className="p-4 rounded-lg bg-[#1e1e1e] text-green-400 text-xs overflow-x-auto font-['JetBrains_Mono']">
            {JSON.stringify(rawData, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  );
}
