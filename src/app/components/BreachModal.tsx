import { AlertTriangle, CheckCircle2, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface BreachModalProps {
  isOpen: boolean;
  onClose: () => void;
  turnover: number;
}

export function BreachModal({ isOpen, onClose, turnover }: BreachModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 z-50"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-card rounded-3xl border-2 border-[#1B263B] max-w-2xl w-full overflow-hidden shadow-2xl"
          >
            {/* Animated Header */}
            <div className="relative bg-gradient-to-br from-[#1B263B] to-[#0d1520] p-8 text-white overflow-hidden">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring' }}
                className="absolute top-4 right-4 w-32 h-32 bg-[#FFB703] rounded-full opacity-20 blur-3xl"
              />

              <div className="relative flex items-start gap-4">
                <motion.div
                  initial={{ rotate: -180, scale: 0 }}
                  animate={{ rotate: 0, scale: 1 }}
                  transition={{ delay: 0.3, type: 'spring' }}
                  className="w-16 h-16 rounded-2xl bg-[#FFB703] flex items-center justify-center flex-shrink-0"
                >
                  <AlertTriangle className="w-8 h-8 text-[#1B263B]" />
                </motion.div>

                <div>
                  <motion.h2
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="text-2xl font-bold mb-2"
                  >
                    Threshold Reached
                  </motion.h2>
                  <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="text-white/80 text-sm"
                  >
                    Critical Compliance Event • NTA 2025
                  </motion.p>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="p-8 space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="p-6 rounded-2xl bg-gradient-to-br from-orange-50 to-amber-50 border-2 border-[#FFB703]/30"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-[#FFB703] flex items-center justify-center">
                    <FileText className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-[#1B263B]">Status Transition</h3>
                    <p className="text-xs text-[#1B263B]/60">Effective Immediately</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 rounded-lg bg-white/50">
                    <span className="text-sm text-muted-foreground">Previous Status</span>
                    <span className="px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-semibold">
                      TAX EXEMPT (SMALL COMPANY)
                    </span>
                  </div>

                  <div className="flex items-center justify-center">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.8, type: 'spring' }}
                    >
                      <svg className="w-6 h-6 text-[#FFB703]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                      </svg>
                    </motion.div>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-lg bg-white/50">
                    <span className="text-sm text-muted-foreground">Current Status</span>
                    <span className="px-3 py-1 rounded-full bg-[#1B263B] text-white text-xs font-semibold">
                      LIABILITY ACTIVE (MEDIUM COMPANY)
                    </span>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9 }}
                className="p-6 rounded-2xl border-2 border-[#1B263B]/20 bg-gradient-to-br from-background to-muted/30"
              >
                <h3 className="font-semibold mb-4 text-[#1B263B]">New Compliance Obligations</h3>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#1B263B] flex-shrink-0 mt-0.5" />
                    <div>
                      <div className="font-medium text-sm">4% Development Levy</div>
                      <div className="text-xs text-muted-foreground">Applied to assessable profit</div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#1B263B] flex-shrink-0 mt-0.5" />
                    <div>
                      <div className="font-medium text-sm">Company Income Tax (CIT)</div>
                      <div className="text-xs text-muted-foreground">As per NTA 2025 corporate rates</div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#1B263B] flex-shrink-0 mt-0.5" />
                    <div>
                      <div className="font-medium text-sm">Mandatory VAT Reporting</div>
                      <div className="text-xs text-muted-foreground">Real-time Section 157 compliance required</div>
                    </div>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.0 }}
                className="p-4 rounded-xl bg-[#1B263B]/5 border border-[#1B263B]/20"
              >
                <div className="text-center">
                  <div className="text-xs text-muted-foreground mb-1">Current Annual Turnover</div>
                  <div className="text-3xl font-['JetBrains_Mono'] font-bold text-[#1B263B]">
                    ₦{(turnover / 1000000).toFixed(2)}M
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-border bg-muted/30">
              <button
                onClick={onClose}
                className="w-full py-4 rounded-xl bg-[#1B263B] text-white font-semibold hover:opacity-90 transition-opacity"
              >
                I Understand - Continue to Dashboard
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
