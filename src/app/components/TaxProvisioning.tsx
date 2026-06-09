import { useState } from 'react';
import { PiggyBank, TrendingUp, AlertCircle, FileText, CheckCircle, ArrowRight, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';

interface TaxProvisioningProps {
  totalSales: number;
  netProfit: number;
  transactions: any[];
  vatReports: any[];
  onFileReport?: (year: number) => void;
  onFileVatReport?: (month: string, salesVolume: number, vatCollected: number) => void;
}

export function TaxProvisioning({
  totalSales,
  netProfit,
  transactions,
  vatReports,
  onFileReport,
  onFileVatReport
}: TaxProvisioningProps) {
  const [activeTab, setActiveTab] = useState<'annual' | 'monthly-vat'>('annual');

  const levyProvision = netProfit * 0.04;
  const citProvision = netProfit * 0.20; // 20% Corporate Income Tax for Medium Enterprises
  const totalAnnualProvision = levyProvision + citProvision;
  const annualProvisionPercentage = totalSales > 0 ? ((totalAnnualProvision / totalSales) * 100).toFixed(1) : '0.0';

  // Helper to map month name to format YYYY-MM
  const getMonthCode = (monthName: string, year: string): string => {
    const months: Record<string, string> = {
      Jan: '01', Feb: '02', Mar: '03', Apr: '04', May: '05', Jun: '06',
      Jul: '07', Aug: '08', Sep: '09', Oct: '10', Nov: '11', Dec: '12',
      January: '01', February: '02', March: '03', April: '04', June: '06',
      July: '07', August: '08', September: '09', October: '10', November: '11', December: '12'
    };
    const m = months[monthName] || months[monthName.substring(0, 3)] || '01';
    return `${year}-${m}`;
  };

  // Group transactions by month for VAT
  const groupedMonths: Record<string, { code: string; salesVolume: number; vatCollected: number; count: number }> = {};
  
  transactions.forEach(txn => {
    const dateStr = txn.date;
    if (typeof dateStr === 'string') {
      const parts = dateStr.split(' ');
      if (parts.length >= 3) {
        const monthName = parts[0];
        const year = parts[2];
        const key = `${monthName} ${year}`;
        const code = getMonthCode(monthName, year);

        if (!groupedMonths[key]) {
          groupedMonths[key] = { code, salesVolume: 0, vatCollected: 0, count: 0 };
        }
        groupedMonths[key].salesVolume += txn.grossAmount || 0;
        groupedMonths[key].vatCollected += txn.vatAmount || 0;
        groupedMonths[key].count += 1;
      }
    }
  });

  const monthlyVatData = Object.entries(groupedMonths).map(([key, data]) => ({
    label: key,
    ...data
  })).sort((a, b) => b.code.localeCompare(a.code));

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Tax Provisioning Ledger</h2>
        <p className="text-sm text-muted-foreground">
          Track and schedule your corporate tax filings and consumption tax remittances
        </p>
      </div>

      {/* Modern Glassmorphic Tab Switcher */}
      <div className="flex border-b border-border">
        <button
          onClick={() => setActiveTab('annual')}
          className={`px-6 py-3 text-sm font-semibold border-b-2 transition-all ${
            activeTab === 'annual'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          💼 Annual Corporate Taxes (CIT & Levy)
        </button>
        <button
          onClick={() => setActiveTab('monthly-vat')}
          className={`px-6 py-3 text-sm font-semibold border-b-2 transition-all ${
            activeTab === 'monthly-vat'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          📊 Monthly VAT Remittances (7.5%)
        </button>
      </div>

      {activeTab === 'annual' && (
        <div className="space-y-6">
          {/* Dynamic Ledger Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl border border-border bg-card/40 backdrop-blur-sm">
              <div className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-2">Annual Sales</div>
              <div className="text-2xl font-['JetBrains_Mono'] font-bold text-card-foreground">
                ₦{totalSales.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[10px] text-muted-foreground mt-1 font-sans">Turnover matching NTA threshold</div>
            </div>

            <div className="p-5 rounded-2xl border border-border bg-card/40 backdrop-blur-sm">
              <div className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-2">Assessable Profit</div>
              <div className="text-2xl font-['JetBrains_Mono'] font-bold text-[#2D6A4F]">
                ₦{netProfit.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[10px] text-muted-foreground mt-1 font-sans">Turnover less mock expenses</div>
            </div>

            <div className="p-5 rounded-2xl border border-[#FFB703]/20 bg-[#FFB703]/5">
              <div className="text-xs text-amber-600 font-semibold uppercase tracking-wider mb-2">Total Provision (CIT + Levy)</div>
              <div className="text-2xl font-['JetBrains_Mono'] font-bold text-orange-600">
                ₦{totalAnnualProvision.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[10px] text-muted-foreground mt-1 font-sans">₦{citProvision.toLocaleString('en-US')} CIT + ₦{levyProvision.toLocaleString('en-US')} Levy</div>
            </div>

            <div className="p-5 rounded-2xl border border-emerald-500/20 bg-emerald-500/5">
              <div className="text-xs text-emerald-600 font-semibold uppercase tracking-wider mb-2">Money Remaining</div>
              <div className="text-2xl font-['JetBrains_Mono'] font-bold text-emerald-600">
                ₦{(Math.max(0, netProfit - totalAnnualProvision)).toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[10px] text-muted-foreground mt-1 font-sans">Profit remaining after CIT & Levy</div>
            </div>
          </div>

          {/* The Provisioning Pot */}
          <div className="p-8 rounded-3xl border border-border bg-gradient-to-br from-card to-muted/20 shadow-sm">
            <div className="text-center mb-8">
              <div className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-[#1B263B] text-white mb-4">
                <PiggyBank className="w-5 h-5" />
                <span className="font-semibold">Corporate Tax Pot</span>
              </div>

              <div className="mb-2">
                <div className="text-5xl font-['JetBrains_Mono'] font-bold text-[#1B263B] mb-2">
                  ₦{(totalAnnualProvision / 1000000).toFixed(2)}M
                </div>
                <div className="text-sm text-muted-foreground">
                  Recommended annual tax reservation ({annualProvisionPercentage}% of turnover)
                </div>
              </div>
            </div>

            {/* Visual Breakdown */}
            <div className="space-y-6">
              {/* CIT Bar */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                    20% Corporate Income Tax (CIT)
                  </span>
                  <span className="text-sm font-['JetBrains_Mono'] font-semibold text-amber-600">
                    ₦{(citProvision / 1000000).toFixed(2)}M
                  </span>
                </div>
                <div className="h-3 bg-muted rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${totalAnnualProvision > 0 ? (citProvision / totalAnnualProvision) * 100 : 0}%` }}
                    transition={{ duration: 1, ease: 'easeOut' }}
                    className="h-full bg-gradient-to-r from-[#FFB703] to-[#ffc93c]"
                  />
                </div>
                <div className="text-xs text-muted-foreground mt-1.5 font-sans">
                  CIT is charged annually at 20% on the company's assessable profit: ₦{(netProfit / 1000000).toFixed(2)}M × 20%
                </div>
              </div>

              {/* Development Levy Bar */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-indigo-900" />
                    4% Development Levy Provision
                  </span>
                  <span className="text-sm font-['JetBrains_Mono'] font-semibold text-[#1B263B]">
                    ₦{(levyProvision / 1000000).toFixed(2)}M
                  </span>
                </div>
                <div className="h-3 bg-muted rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${totalAnnualProvision > 0 ? (levyProvision / totalAnnualProvision) * 100 : 0}%` }}
                    transition={{ duration: 1, ease: 'easeOut', delay: 0.2 }}
                    className="h-full bg-gradient-to-r from-[#1B263B] to-[#415a77]"
                  />
                </div>
                <div className="text-xs text-muted-foreground mt-1.5 font-sans">
                  Development Levy is 4% of assessable profit, dedicated to infrastructure development: ₦{(netProfit / 1000000).toFixed(2)}M × 4%
                </div>
              </div>
            </div>

            {/* Action Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
              <div className="p-5 rounded-xl border border-border bg-gradient-to-br from-green-50 to-emerald-50 text-card-foreground">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-green-600 flex items-center justify-center flex-shrink-0">
                    <TrendingUp className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm mb-1 text-green-950">Automatic Saving</h4>
                    <p className="text-xs text-muted-foreground">
                      Set up automatic transfers to a dedicated tax savings account
                    </p>
                    <button className="mt-3 text-xs px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700 transition-colors">
                      Configure Auto-Save
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-xl border border-border bg-gradient-to-br from-blue-50 to-sky-50 text-card-foreground">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center flex-shrink-0">
                    <AlertCircle className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm mb-1 text-blue-950">Optimize Profit</h4>
                    <p className="text-xs text-muted-foreground">
                      Review deductible expenses to reduce your assessable profit
                    </p>
                    <button className="mt-3 text-xs px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors">
                      Review Expenses
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-xl border border-border bg-gradient-to-br from-indigo-50 to-purple-50 text-card-foreground">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center flex-shrink-0">
                    <PiggyBank className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm mb-1 text-indigo-950">File Annual Return</h4>
                    <p className="text-xs text-muted-foreground">
                      Submit ₦{((levyProvision + citProvision) / 1000000).toFixed(2)}M annual tax return as filed.
                    </p>
                    <button
                      onClick={() => onFileReport && onFileReport(2025)}
                      className="mt-3 text-xs px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition-colors"
                    >
                      File Annual Return
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Formula */}
          <div className="p-6 rounded-2xl border border-border bg-muted/30">
            <h3 className="font-semibold mb-4">Annual Tax Calculation Formula</h3>
            <div className="font-['JetBrains_Mono'] text-sm space-y-2">
              <div className="p-3 rounded-lg bg-background border border-border">
                <span className="text-muted-foreground">Annual Tax Owed = </span>
                <span className="text-orange-500">(Net Profit × 0.20 CIT)</span>
                <span className="text-muted-foreground"> + </span>
                <span className="text-[#1B263B]">(Net Profit × 0.04 Levy)</span>
              </div>
              <div className="p-3 rounded-lg bg-background border border-border">
                <span className="text-muted-foreground">= </span>
                <span className="text-orange-500">₦{citProvision.toLocaleString('en-US')}</span>
                <span className="text-muted-foreground"> + </span>
                <span className="text-[#1B263B]">₦{levyProvision.toLocaleString('en-US')}</span>
                <span className="text-muted-foreground"> = </span>
                <span className="font-bold">₦{totalAnnualProvision.toLocaleString('en-US')}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'monthly-vat' && (
        <div className="space-y-6">
          {/* Informative educational header */}
          <div className="p-6 rounded-2xl border border-blue-500/20 bg-blue-500/5 text-sm text-card-foreground flex items-start gap-4">
            <ShieldCheck className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-blue-900 mb-1">Monthly VAT Remittance Rule (7.5%)</h4>
              <p className="text-muted-foreground text-xs leading-relaxed">
                VAT is an indirect consumption tax collected on behalf of the Federal Inland Revenue Service (FIRS) from customers at the point of sale.
                Unlike Corporate Income Tax, <strong>VAT does not reduce your company's net profits</strong>. It must be filed and remitted monthly by the <strong>21st day of the following month</strong>.
                Failing to file monthly results in a ₦50,000 late fee for the first month, ₦25,000 for each subsequent month, plus a 5% interest fee.
              </p>
            </div>
          </div>

          {/* Monthly VAT Ledger Card */}
          <div className="bg-card rounded-2xl border border-border overflow-hidden">
            <div className="p-6 border-b border-border bg-muted/20">
              <h3 className="font-semibold text-base">Monthly VAT Collections Ledger</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Calculated dynamically from transactions in your ledger</p>
            </div>

            {monthlyVatData.length === 0 ? (
              <div className="p-12 text-center text-muted-foreground text-sm">
                No monthly transactions found. Please connect your payment gateways.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-muted/40 uppercase text-xs font-semibold text-muted-foreground tracking-wider border-b border-border">
                    <tr>
                      <th className="px-6 py-4">Billing Month</th>
                      <th className="px-6 py-4">Sales Volume</th>
                      <th className="px-6 py-4">VAT Collected (7.5%)</th>
                      <th className="px-6 py-4">FIRS Filing Status</th>
                      <th className="px-6 py-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {monthlyVatData.map((data) => {
                      const isRemitted = vatReports.some(r => r.month === data.code || r.month === data.label);
                      return (
                        <tr key={data.code} className="hover:bg-muted/10 transition-colors">
                          <td className="px-6 py-4 font-bold text-card-foreground">
                            {data.label}
                          </td>
                          <td className="px-6 py-4 font-['JetBrains_Mono']">
                            ₦{data.salesVolume.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                          </td>
                          <td className="px-6 py-4 font-['JetBrains_Mono'] text-green-600 font-semibold">
                            ₦{data.vatCollected.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                              isRemitted 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {isRemitted ? (
                                <>
                                  <CheckCircle className="w-3.5 h-3.5 text-green-600" />
                                  Remitted & Compliant
                                </>
                              ) : (
                                <>
                                  <AlertCircle className="w-3.5 h-3.5 text-yellow-600" />
                                  Pending Remittance
                                </>
                              )}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            {isRemitted ? (
                              <span className="text-xs text-muted-foreground font-medium">Already Remitted</span>
                            ) : (
                              <button
                                onClick={() => onFileVatReport && onFileVatReport(data.code, data.salesVolume, data.vatCollected)}
                                className="text-xs px-3 py-1.5 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition-colors inline-flex items-center gap-1.5"
                              >
                                <ArrowRight className="w-3.5 h-3.5" />
                                Remit VAT
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
