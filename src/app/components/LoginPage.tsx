import { useState, useEffect } from 'react';
import { Building, Lock, User, X, ArrowLeft, Shield } from 'lucide-react';

interface LoginPageProps {
  email: string;
  setEmail: (val: string) => void;
  password: string;
  setPassword: (val: string) => void;
  companyName: string;
  setCompanyName: (val: string) => void;
  authMode: 'login' | 'register';
  setAuthMode: (mode: 'login' | 'register') => void;
  authError: string;
  setAuthError: (val: string) => void;
  authLoading: boolean;
  onSubmit: (e: React.FormEvent) => void;
  onBackToLanding: () => void;
}

export function LoginPage({
  email,
  setEmail,
  password,
  setPassword,
  companyName,
  setCompanyName,
  authMode,
  setAuthMode,
  authError,
  setAuthError,
  authLoading,
  onSubmit,
  onBackToLanding
}: LoginPageProps) {
  
  // Carousel slide state
  const [activeSlide, setActiveSlide] = useState(0);

  const slides = [
    {
      image: '/tax_analytics_carousel.png',
      title: 'Dynamic Compliance Analytics',
      description: 'Track e-commerce turnover velocity against the ₦50M threshold in real-time with automated levy estimations.'
    },
    {
      image: '/webhook_sync_carousel.png',
      title: 'Secure Webhook Ingestion',
      description: 'Automatically sync transactions from live Paystack and Flutterwave channels straight into your SQLite ledgers.'
    },
    {
      image: '/ai_advisor_carousel.png',
      title: 'RAG-Powered AI Advisor',
      description: 'Consult a context-aware legal assistant trained on official NTA 2025 clauses for instant deductions advice.'
    }
  ];

  // Auto slide interval
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen w-full flex bg-[#0B0F19] text-white overflow-hidden relative">
      {/* Background radial highlight */}
      <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-blue-900/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-indigo-950/20 rounded-full blur-[140px] pointer-events-none" />

      {/* LEFT PANE: Glassmorphic Auth Form */}
      <div className="w-full lg:w-[45%] flex flex-col justify-between p-8 lg:p-12 z-10 bg-[#0B0F19]/80 backdrop-blur-md border-r border-white/5 relative">
        {/* Header / Nav */}
        <div className="flex items-center justify-between">
          <button
            onClick={onBackToLanding}
            className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span>Back to Home</span>
          </button>
          
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-blue-500" />
            <span className="font-semibold text-sm tracking-wide">SECURE SYNC</span>
          </div>
        </div>

        {/* Auth Box Container */}
        <div className="max-w-md w-full mx-auto my-auto py-10">
          <div className="mb-8">
            <div className="inline-flex w-12 h-12 rounded-xl bg-blue-600/10 border border-blue-500/20 items-center justify-center mb-4 text-blue-400">
              <span className="text-xl">🏦</span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight">
              {authMode === 'login' ? 'Sign in to SmartTax' : 'Register your Company'}
            </h2>
            <p className="text-sm text-slate-400 mt-1.5">
              {authMode === 'login' 
                ? 'Enter your credentials to manage digital gateway thresholds' 
                : 'Configure automated NTA 2025 reporting ledger accounts'}
            </p>
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            {authError && (
              <div className="p-3.5 rounded-xl border border-red-500/20 bg-red-500/10 text-xs text-red-400 font-medium flex items-center gap-2">
                <span>⚠️</span> {authError}
              </div>
            )}

            {authMode === 'register' && (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase text-slate-400 tracking-wider">Company Name</label>
                <div className="relative">
                  <Building className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. Covenant E-Shop Ltd"
                    className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm text-white placeholder-slate-500"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase text-slate-400 tracking-wider">Email Address</label>
              <div className="relative">
                <User className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@company.com"
                  className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm text-white placeholder-slate-500"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase text-slate-400 tracking-wider">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm text-white placeholder-slate-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-lg shadow-blue-600/10 disabled:opacity-50 transition-all mt-4 flex items-center justify-center text-sm"
            >
              {authLoading 
                ? 'Authenticating...' 
                : authMode === 'login' 
                  ? 'Sign In' 
                  : 'Register Company Account'}
            </button>
          </form>

          <div className="text-center mt-6 pt-5 border-t border-white/5">
            <button
              onClick={() => {
                setAuthMode(authMode === 'login' ? 'register' : 'login');
                setAuthError('');
              }}
              className="text-xs text-slate-400 hover:text-white transition-colors"
            >
              {authMode === 'login' 
                ? "Don't have an account? Create one" 
                : "Already have an account? Sign in"}
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="text-xs text-slate-500 flex justify-between items-center border-t border-white/5 pt-4">
          <span>NTA 2025 Compliant Console</span>
          <span>v2.0.2</span>
        </div>
      </div>

      {/* RIGHT PANE: Dynamic Auto-sliding Image Slider */}
      <div className="hidden lg:block lg:flex-1 relative bg-gradient-to-br from-[#0F172A] to-[#090D1A] overflow-hidden">
        {/* Fading visual slides */}
        {slides.map((slide, idx) => (
          <div
            key={idx}
            className={`absolute inset-0 flex flex-col justify-end p-16 transition-all duration-1000 transform ${
              idx === activeSlide 
                ? 'opacity-100 scale-100 pointer-events-auto' 
                : 'opacity-0 scale-95 pointer-events-none'
            }`}
          >
            {/* Dark gradient overlay for text readability */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#090D1A] via-[#090D1A]/40 to-transparent z-10" />
            
            {/* Generated Image Background */}
            <img
              src={slide.image}
              alt={slide.title}
              className="absolute inset-0 w-full h-full object-cover opacity-60 mix-blend-screen"
            />

            {/* Slider Title & Description */}
            <div className="relative z-20 max-w-xl">
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-400 bg-blue-500/10 border border-blue-500/20 px-3 py-1 rounded-full">
                Platform Highlight
              </span>
              <h3 className="text-3xl font-bold tracking-tight text-white mt-4 mb-3">
                {slide.title}
              </h3>
              <p className="text-slate-300 text-sm leading-relaxed">
                {slide.description}
              </p>
            </div>
          </div>
        ))}

        {/* Carousel Indicator Dots */}
        <div className="absolute right-16 bottom-16 flex gap-2 z-20">
          {slides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setActiveSlide(idx)}
              className={`w-3.5 h-1.5 rounded-full transition-all duration-300 ${
                idx === activeSlide ? 'bg-blue-500 w-7' : 'bg-white/20 hover:bg-white/40'
              }`}
              title={`Slide ${idx + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
