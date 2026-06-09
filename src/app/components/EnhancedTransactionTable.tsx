import { AlertCircle, CheckCircle2, Eye } from 'lucide-react';

interface Transaction {
  id: string;
  date: string;
  customer: string;
  grossAmount: number;
  vatAmount: number;
  netRevenue: number;
  hasReceipt: boolean;
  gateway: string;
}

interface EnhancedTransactionTableProps {
  transactions: Transaction[];
  onViewTransaction: (transaction: Transaction) => void;
  postThreshold: boolean;
}

export function EnhancedTransactionTable({ transactions, onViewTransaction, postThreshold }: EnhancedTransactionTableProps) {
  return (
    <div className="p-6 rounded-2xl border border-border bg-card/50 backdrop-blur-sm">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-semibold mb-1">Enhanced Revenue Ledger</h3>
          {postThreshold && (
            <p className="text-xs text-muted-foreground">
              VAT enforcement active • Section 157 compliance required
            </p>
          )}
        </div>
        <button className="px-4 py-2 rounded-lg border border-border hover:bg-muted transition-colors text-sm font-medium">
          Export FIRS/NRS Audit File
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">Date</th>
              <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">Customer</th>
              {postThreshold && (
                <>
                  <th className="text-right py-3 px-4 text-sm font-semibold text-muted-foreground">Gross Amount</th>
                  <th className="text-right py-3 px-4 text-sm font-semibold text-muted-foreground">7.5% VAT</th>
                  <th className="text-right py-3 px-4 text-sm font-semibold text-muted-foreground">Net Revenue</th>
                </>
              )}
              {!postThreshold && (
                <th className="text-right py-3 px-4 text-sm font-semibold text-muted-foreground">Amount</th>
              )}
              <th className="text-center py-3 px-4 text-sm font-semibold text-muted-foreground">Status</th>
              <th className="text-right py-3 px-4 text-sm font-semibold text-muted-foreground">Action</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((txn) => (
              <tr
                key={txn.id}
                className="border-b border-border hover:bg-muted/30 transition-colors"
              >
                <td className="py-4 px-4 text-sm">{txn.date}</td>
                <td className="py-4 px-4">
                  <div className="text-sm font-medium">{txn.customer}</div>
                  <div className="text-xs text-muted-foreground">{txn.gateway}</div>
                </td>

                {postThreshold ? (
                  <>
                    <td className="py-4 px-4 text-right font-['JetBrains_Mono'] text-sm">
                      ₦{txn.grossAmount.toLocaleString()}
                    </td>
                    <td className="py-4 px-4 text-right font-['JetBrains_Mono'] text-sm text-orange-600">
                      ₦{txn.vatAmount.toLocaleString()}
                    </td>
                    <td className="py-4 px-4 text-right font-['JetBrains_Mono'] text-sm font-semibold text-green-600">
                      ₦{txn.netRevenue.toLocaleString()}
                    </td>
                  </>
                ) : (
                  <td className="py-4 px-4 text-right font-['JetBrains_Mono'] text-sm font-semibold">
                    ₦{txn.grossAmount.toLocaleString()}
                  </td>
                )}

                <td className="py-4 px-4 text-center">
                  {txn.hasReceipt ? (
                    <div className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-green-100 text-green-700">
                      <CheckCircle2 className="w-3 h-3" />
                      <span className="text-xs">Verified</span>
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-red-100 text-red-700">
                      <AlertCircle className="w-3 h-3" />
                      <span className="text-xs">Action Required</span>
                    </div>
                  )}
                </td>

                <td className="py-4 px-4 text-right">
                  <button
                    onClick={() => onViewTransaction(txn)}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground hover:opacity-90 transition-opacity text-sm"
                  >
                    <Eye className="w-4 h-4" />
                    <span>View</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {postThreshold && (
        <div className="mt-4 p-4 rounded-xl bg-blue-50 border border-blue-200">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-900">
              <strong>Section 157 Compliance:</strong> All transactions must have verifiable digital receipts.
              Transactions flagged in red require immediate attention to maintain NTA 2025 compliance.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
