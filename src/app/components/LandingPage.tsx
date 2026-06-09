import { ArrowRight, Shield, Zap, BookOpen, BarChart3, Lock } from 'lucide-react';

interface LandingPageProps {
  onLaunchConsole: () => void;
  onLogin: () => void;
}

export function LandingPage({ onLaunchConsole, onLogin }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0A1128] via-[#0d1520] to-[#121B30] text-white font-sans overflow-x-hidden relative">
      
      {/* Background glowing decorations */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-80 right-20 w-96 h-96 bg-indigo-500/10 rounded-full blur-[160px] pointer-events-none" />

      {/* Navigation */}
      <header className="container mx-auto px-6 py-6 flex items-center justify-between border-b border-white/5 relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-800 flex items-center justify-center font-bold text-white shadow-md shadow-blue-500/20">
            🏦
          </div>
          <span className="text-xl font-bold tracking-tight">SmartTax</span>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={onLogin}
            className="px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-semibold transition-all"
          >
            Log In
          </button>
          <button 
            onClick={onLaunchConsole}
            className="px-5 py-2.5 rounded-xl bg-primary hover:opacity-90 text-primary-foreground text-sm font-semibold transition-all shadow-md shadow-primary/20"
          >
            Launch Console
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-6 pt-20 pb-16 relative z-10 text-center max-w-4xl">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-blue-400 mb-6 backdrop-blur-sm">
          <Shield className="w-3.5 h-3.5" />
          <span>Fully Aligned with NTA 2025 Regulations</span>
        </div>

        <h1 className="text-5xl md:text-6xl font-bold tracking-tight leading-tight mb-6 bg-gradient-to-r from-white via-slate-100 to-blue-300 bg-clip-text text-transparent">
          E-Commerce Tax Compliance, <br />
          <span className="bg-gradient-to-r from-blue-400 to-indigo-500 bg-clip-text text-transparent">Automated in Real-Time.</span>
        </h1>

        <p className="text-lg text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
          Monitor your annual sales threshold dynamically, ingest transaction webhooks automatically, and consult our NTA 2025 RAG legal assistant to ensure complete audit readiness.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={onLaunchConsole}
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-primary hover:opacity-95 text-primary-foreground font-bold shadow-lg shadow-primary/25 flex items-center justify-center gap-2 group transition-all text-base"
          >
            <span>Start Free Compliance Check</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
          <button
            onClick={onLaunchConsole}
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 font-bold transition-all text-base flex items-center justify-center gap-2"
          >
            <Lock className="w-5 h-5 text-slate-400" />
            <span>Developer Sandbox</span>
          </button>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="container mx-auto px-6 py-16 border-t border-white/5 relative z-10 max-w-6xl">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-3">Engineered for Digital Sellers</h2>
          <p className="text-sm text-slate-400">Everything you need to keep your online shop fully compliant without manual accounting</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Card 1 */}
          <div className="p-8 rounded-3xl border border-white/5 bg-white/[0.02] backdrop-blur-sm hover:border-blue-500/20 transition-all group">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-400 mb-6 group-hover:scale-110 transition-transform">
              <BarChart3 className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-2">Threshold Velocity</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Track your exact sales proximity to the ₦50,000,000 threshold. Get automated warnings before crossing over to Medium Enterprise status.
            </p>
          </div>

          {/* Card 2 */}
          <div className="p-8 rounded-3xl border border-white/5 bg-white/[0.02] backdrop-blur-sm hover:border-indigo-500/20 transition-all group">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 mb-6 group-hover:scale-110 transition-transform">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-2">Webhook Ingestion</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Connect Paystack and Flutterwave instantly. Every successful transaction is captured in real-time, computing VAT (7.5%) automatically.
            </p>
          </div>

          {/* Card 3 */}
          <div className="p-8 rounded-3xl border border-white/5 bg-white/[0.02] backdrop-blur-sm hover:border-purple-500/20 transition-all group">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-400 mb-6 group-hover:scale-110 transition-transform">
              <BookOpen className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-2">RAG AI Assistant</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Ask any compliance question. Our context-aware retrieval assistant returns verified citations directly from the Nigerian Tax Act of 2025.
            </p>
          </div>

        </div>
      </section>

      {/* Interactive Mock Section */}
      <section className="container mx-auto px-6 py-12 relative z-10 max-w-5xl">
        <div className="p-2.5 rounded-[32px] border border-white/10 bg-white/5 shadow-2xl relative">
          <div className="absolute inset-0 bg-gradient-to-tr from-blue-600/10 to-indigo-800/10 rounded-[32px] pointer-events-none" />
          
          {/* Header Bar Mock */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/5 bg-slate-900/60 rounded-t-[22px]">
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded-full bg-red-500/60" />
              <span className="w-3.5 h-3.5 rounded-full bg-yellow-500/60" />
              <span className="w-3.5 h-3.5 rounded-full bg-green-500/60" />
            </div>
            <div className="text-xs text-slate-400 font-mono select-none">console.smarttax.app</div>
            <div className="w-4 h-4 text-transparent" />
          </div>

          {/* Body Mock */}
          <div className="bg-[#0b0f19] p-8 rounded-b-[22px] grid grid-cols-1 md:grid-cols-2 gap-8 items-center text-left">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1B263B] text-white text-xs font-semibold mb-4">
                🚀 Dynamic Tax Ledger
              </div>
              <h3 className="text-2xl font-bold mb-3">Real-Time Syncing & Auditing</h3>
              <p className="text-sm text-slate-400 leading-relaxed mb-6">
                Connect your business in under 2 minutes. Once connected, your sales ledger automatically structures net revenues, calculated VAT, and tax liabilities with complete audit-readiness.
              </p>
              <button 
                onClick={onLaunchConsole}
                className="px-5 py-2.5 rounded-xl bg-primary hover:opacity-95 text-primary-foreground font-semibold text-xs transition-all flex items-center gap-2"
              >
                <span>Launch Console App</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Simulated mini dashboard cards */}
            <div className="space-y-4">
              <div className="p-4 rounded-xl border border-white/5 bg-slate-900/40">
                <div className="flex justify-between items-center text-xs text-slate-400 mb-1">
                  <span>Gross E-Commerce Turnover</span>
                  <span className="text-green-500">Live</span>
                </div>
                <div className="text-xl font-bold font-['JetBrains_Mono']">₦52,501,500.00</div>
              </div>
              <div className="p-4 rounded-xl border border-white/5 bg-slate-900/40">
                <div className="flex justify-between items-center text-xs text-slate-400 mb-1">
                  <span>NTA 2025 Compliance Status</span>
                  <span>Category</span>
                </div>
                <div className="text-sm font-bold text-red-400">Medium Enterprise (CIT Active)</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="container mx-auto px-6 py-12 border-t border-white/5 relative z-10 text-center text-xs text-slate-500 max-w-6xl">
        <p>© 2026 SmartTax Suite. Built in accordance with Nigerian Tax Act 2025 Digital Services compliance laws.</p>
      </footer>

    </div>
  );
}
