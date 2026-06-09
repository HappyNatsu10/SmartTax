import { TrendingUp, Calendar, DollarSign } from 'lucide-react';

interface LiabilityPreviewProps {
  assessableProfit: number;
  levyOwed: number;
  filingDeadline: string;
}

export function LiabilityPreview({ assessableProfit, levyOwed, filingDeadline }: LiabilityPreviewProps) {
  const daysUntilDeadline = Math.floor((new Date(filingDeadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));

  return (
    <div className="p-6 rounded-2xl border-2 border-[#1B263B] bg-gradient-to-br from-[#1B263B] to-[#0d1520] text-white shadow-xl">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 rounded-xl bg-white/10 backdrop-blur-sm flex items-center justify-center">
          <TrendingUp className="w-6 h-6" />
        </div>
        <div>
          <h3 className="font-semibold text-lg">4% Development Levy</h3>
          <p className="text-xs text-white/60">NTA 2025 • Medium Company Obligation</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Assessable Profit */}
        <div className="p-4 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="w-4 h-4 text-white/60" />
            <div className="text-xs text-white/60">Assessable Profit</div>
          </div>
          <div className="text-2xl font-['JetBrains_Mono'] font-bold">
            ₦{(assessableProfit / 1000000).toFixed(2)}M
          </div>
          <div className="text-xs text-white/60 mt-1">Auto-calculated from expenses</div>
        </div>

        {/* Current Levy Owed */}
        <div className="p-4 rounded-xl bg-[#FFB703]/20 backdrop-blur-sm border-2 border-[#FFB703]">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-[#FFB703]" />
            <div className="text-xs text-[#FFB703]">Current Levy Owed</div>
          </div>
          <div className="text-2xl font-['JetBrains_Mono'] font-bold text-white">
            ₦{(levyOwed / 1000000).toFixed(2)}M
          </div>
          <div className="text-xs text-[#FFB703] mt-1">4% of Assessable Profit</div>
        </div>

        {/* Filing Deadline */}
        <div className="p-4 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10">
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="w-4 h-4 text-white/60" />
            <div className="text-xs text-white/60">Filing Deadline</div>
          </div>
          <div className="text-2xl font-['JetBrains_Mono'] font-bold">
            {daysUntilDeadline}
          </div>
          <div className="text-xs text-white/60 mt-1">days remaining</div>
        </div>
      </div>

      {/* Warning Banner */}
      {daysUntilDeadline <= 30 && (
        <div className="mt-4 p-3 rounded-lg bg-red-500/20 border border-red-500/30">
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="w-4 h-4 text-red-300" />
            <span className="text-red-200">Deadline approaching: {filingDeadline}</span>
          </div>
        </div>
      )}
    </div>
  );
}
