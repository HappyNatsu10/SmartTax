import { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Plug,
  FileText,
  MessageSquare,
  Menu,
  X,
  PiggyBank,
  History,
  Lock,
  User,
  Building,
  LogOut,
  FileSpreadsheet,
  CheckCircle,
  AlertTriangle,
  LogIn,
  Home
} from 'lucide-react';
import { VelocityGauge } from './components/VelocityGauge';
import { OverflowMonitor } from './components/OverflowMonitor';
import { APIHeartbeat } from './components/APIHeartbeat';
import { StatusBadge } from './components/StatusBadge';
import { IntegrationHub } from './components/IntegrationHub';
import { RAGAssistant } from './components/RAGAssistant';
import { TrendChart } from './components/TrendChart';
import { EmptyState } from './components/EmptyState';
import { APIOnboarding } from './components/APIOnboarding';
import { TransactionDetail } from './components/TransactionDetail';
import { BreachModal } from './components/BreachModal';
import { LiabilityPreview } from './components/LiabilityPreview';
import { TaxProvisioning } from './components/TaxProvisioning';
import { EnhancedTransactionTable } from './components/EnhancedTransactionTable';
import { LandingPage } from './components/LandingPage';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
import { LoginPage } from './components/LoginPage';

type Page = 'landing' | 'dashboard' | 'integrations' | 'transactions' | 'ai-assistant' | 'tax-provisioning' | 'tax-reports' | 'login';

export default function App() {
  // Authentication State with LocalStorage persistence on reload
  const [user, setUser] = useState<any>(() => {
    const savedUser = localStorage.getItem('smarttax_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Dynamic URL Hash Router (greets first-time visitors at root with 'landing')
  const getPageFromHash = (): Page => {
    const hash = window.location.hash.replace('#/', '') as Page;
    const validPages: Page[] = ['landing', 'dashboard', 'integrations', 'transactions', 'ai-assistant', 'tax-provisioning', 'tax-reports', 'login'];
    return validPages.includes(hash) ? hash : 'landing';
  };

  const [currentPage, setCurrentPage] = useState<Page>(getPageFromHash());
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [selectedGateway, setSelectedGateway] = useState('');
  const [selectedTransaction, setSelectedTransaction] = useState<any>(null);
  const [hasConnectedGateway, setHasConnectedGateway] = useState(false);
  const [showBreachModal, setShowBreachModal] = useState(false);
  const [hasSeenBreachModal, setHasSeenBreachModal] = useState(false);

  // Data Metrics States
  const [currentTurnover, setCurrentTurnover] = useState(0);
  const [threshold, setThreshold] = useState(50000000);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [webhookEvents, setWebhookEvents] = useState<any[]>([]);
  const [taxReports, setTaxReports] = useState<any[]>([]);
  const [vatReports, setVatReports] = useState<any[]>([]);

  const postThreshold = currentTurnover > threshold;

  const status: 'exempt' | 'approaching' | 'taxable' =
    currentTurnover < 40000000 ? 'exempt' :
    currentTurnover < 50000000 ? 'approaching' : 'taxable';

  // Synchronize currentPage state changes with browser hash URL
  useEffect(() => {
    window.location.hash = `#/${currentPage}`;
  }, [currentPage]);

  // Support browser Back/Forward navigation changes
  useEffect(() => {
    const handleHashChange = () => {
      setCurrentPage(getPageFromHash());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Persist user sessions in localStorage
  useEffect(() => {
    if (user) {
      localStorage.setItem('smarttax_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('smarttax_user');
    }
  }, [user]);

  // Fetch all backend data deterministically
  const fetchData = async () => {
    // If not signed in, always reset metrics to 0
    if (!user) {
      setCurrentTurnover(0);
      setTransactions([]);
      setWebhookEvents([]);
      setTaxReports([]);
      setVatReports([]);
      setHasConnectedGateway(false);
      return;
    }

    try {
      const headers: HeadersInit = {};
      if (user?.id) {
        headers['x-user-id'] = user.id;
      }
      // 1. Fetch Dashboard Status first to get the true gateway connection state
      const statusRes = await fetch(`$${API_BASE_URL}/api/dashboard/status`, { headers });
      if (statusRes.ok) {
        const statusData = await statusRes.json();
        const isConnected = statusData.hasConnectedGateway;
        
        setHasConnectedGateway(isConnected);
        setThreshold(statusData.threshold);

        if (isConnected) {
          setCurrentTurnover(statusData.currentTurnover);

          // 2. Fetch Transactions
          const txnsRes = await fetch(`$${API_BASE_URL}/api/transactions`, { headers });
          if (txnsRes.ok) {
            const txnsData = await txnsRes.json();
            // Map backend SQLite snake_case response to camelCase expected by EnhancedTransactionTable
            const mappedTxns = txnsData.map((t: any) => ({
              id: t.id,
              date: t.date,
              customer: t.customer,
              email: t.email,
              status: t.status ?? 'Success',
              rawData: t.rawData ?? {},
              gateway: t.gateway,
              grossAmount: t.gross_amount ?? 0,
              vatAmount: t.vat_amount ?? 0,
              netRevenue: t.net_revenue ?? 0,
              hasReceipt: t.has_receipt === 1 || t.has_receipt === true
            }));
            setTransactions(mappedTxns);
          }

          // 3. Fetch Webhook Events
          const eventsRes = await fetch(`$${API_BASE_URL}/api/webhook/events`, { headers });
          if (eventsRes.ok) {
            const eventsData = await eventsRes.json();
            setWebhookEvents(eventsData);
          }

          // 4. Fetch Saved Tax Reports
          const reportsRes = await fetch(`$${API_BASE_URL}/api/tax/reports`, { headers });
          if (reportsRes.ok) {
            const reportsData = await reportsRes.json();
            setTaxReports(reportsData);
          }

          // 5. Fetch Monthly VAT Reports
          const vatRes = await fetch(`$${API_BASE_URL}/api/tax/vat-reports`, { headers });
          if (vatRes.ok) {
            const vatData = await vatRes.json();
            setVatReports(vatData);
          }
        } else {
          // If logged in but gateway is inactive, zero out sensitive figures
          setCurrentTurnover(0);
          setTransactions([]);
          setWebhookEvents([]);
          setTaxReports([]);
          setVatReports([]);
        }
      }
    } catch (err) {
      console.error('Error fetching data from API backend:', err);
    }
  };

  // Re-fetch data on mount and user session changes
  useEffect(() => {
    fetchData();
  }, [user]);

  // Set up polling interval only when user is logged in
  useEffect(() => {
    if (user) {
      const interval = setInterval(fetchData, 5000);
      return () => clearInterval(interval);
    }
  }, [user]);

  // Check for breach event
  useEffect(() => {
    if (postThreshold && !hasSeenBreachModal && hasConnectedGateway) {
      setShowBreachModal(true);
    }
  }, [postThreshold, hasSeenBreachModal, hasConnectedGateway]);

  const handleBreachModalClose = () => {
    setShowBreachModal(false);
    setHasSeenBreachModal(true);
  };

  // Auth Operations
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);

    const url = authMode === 'login' 
      ? `$${API_BASE_URL}/api/auth/login` 
      : `$${API_BASE_URL}/api/auth/register`;

    const body = authMode === 'login' 
      ? { email, password } 
      : { email, password, companyName };

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setUser(data.user);
        setAuthError('');
        setCurrentPage('dashboard');
      } else {
        setAuthError(data.error || 'Authentication failed');
      }
    } catch (err) {
      console.error('Auth request error:', err);
      setAuthError('Cannot connect to authorization server. Make sure the authorization server is running.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = () => {
    setUser(null);
    setEmail('');
    setPassword('');
    setCompanyName('');
    setAuthError('');
    setHasConnectedGateway(false);
    setCurrentPage('landing');
  };

  // Tax Report Filing
  const handleFileTaxReport = async (year: number) => {
    if (!user) {
      setAuthMode('login');
      setCurrentPage('login');
      return;
    }

    try {
      const res = await fetch(`$${API_BASE_URL}/api/tax/reports`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-user-id': user.id
        },
        body: JSON.stringify({
          year,
          turnover: currentTurnover,
          expenses: totalExpenses,
          assessableProfit,
          levyOwed: developmentLevy,
          citOwed: assessableProfit * 0.20,
          status: postThreshold ? 'filed' : 'exempt'
        })
      });

      if (res.ok) {
        await fetchData();
        setCurrentPage('tax-reports');
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to file tax report.');
      }
    } catch (err) {
      console.error('Error submitting tax report:', err);
      alert('Failed to connect to backend server to file report.');
    }
  };

  // VAT Remittance filing
  const handleFileVatReport = async (month: string, salesVolume: number, vatCollected: number) => {
    if (!user) {
      setAuthMode('login');
      setCurrentPage('login');
      return;
    }

    try {
      const res = await fetch(`$${API_BASE_URL}/api/tax/vat-reports`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-user-id': user.id
        },
        body: JSON.stringify({
          month,
          salesVolume,
          vatCollected,
          status: 'remitted'
        })
      });

      if (res.ok) {
        await fetchData();
        setCurrentPage('tax-reports');
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to file VAT report.');
      }
    } catch (err) {
      console.error('Error submitting VAT report:', err);
      alert('Failed to connect to backend server to file VAT report.');
    }
  };

  const downloadAnnualReceipt = (report: any) => {
    const headers = ["Field", "Value"];
    const rows = [
      ["Document Type", "NTA Annual Corporate Income Tax Filing Receipt"],
      ["Filing ID", String(report.id)],
      ["Assessment Year", String(report.year)],
      ["Company Name", user?.companyName || "SmartTax Registered Entity"],
      ["Filing Date", report.filed_at],
      ["Annual Turnover", `NGN ${report.turnover.toLocaleString('en-US')}`],
      ["Assessable Profit", `NGN ${report.assessable_profit.toLocaleString('en-US')}`],
      ["Corporate Income Tax (20%)", `NGN ${(report.cit_owed ?? (report.assessable_profit * 0.20)).toLocaleString('en-US')}`],
      ["Development Levy (4%)", `NGN ${report.levy_owed.toLocaleString('en-US')}`],
      ["Status", report.status === 'exempt' ? "Exempt Small Company" : "Filed & Compliant"]
    ];
    
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(r => r.map(val => `"${val.replace(/"/g, '""')}"`).join(","))].join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `SmartTax_Annual_Filing_Receipt_${report.year}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadVatReceipt = (report: any) => {
    const headers = ["Field", "Value"];
    const rows = [
      ["Document Type", "FIRS Monthly Value Added Tax Remittance Receipt"],
      ["Receipt ID", String(report.id)],
      ["Billing Month", report.month],
      ["Company Name", user?.companyName || "SmartTax Registered Entity"],
      ["Remittance Date", report.filed_at],
      ["Monthly Sales Volume", `NGN ${report.sales_volume.toLocaleString('en-US')}`],
      ["VAT Collected & Remitted (7.5%)", `NGN ${report.vat_collected.toLocaleString('en-US')}`],
      ["Filing Status", "Remitted & Compliant"]
    ];
    
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(r => r.map(val => `"${val.replace(/"/g, '""')}"`).join(","))].join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `SmartTax_VAT_Receipt_${report.month}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportAnnualLedger = () => {
    if (taxReports.length === 0) return;
    const headers = ["Assessment Year", "Annual Turnover (NGN)", "Assessable Profit (NGN)", "CIT Provision (20%) (NGN)", "Levy Provision (4%) (NGN)", "Filing Date", "Status"];
    const rows = taxReports.map(r => [
      String(r.year),
      String(r.turnover),
      String(r.assessable_profit),
      String(r.cit_owed ?? (r.assessable_profit * 0.20)),
      String(r.levy_owed),
      r.filed_at,
      r.status
    ]);
    
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(r => r.map(val => `"${val.replace(/"/g, '""')}"`).join(","))].join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "SmartTax_Annual_Tax_Ledger.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportVatLedger = () => {
    if (vatReports.length === 0) return;
    const headers = ["Billing Month", "Sales Volume (NGN)", "VAT Remitted (7.5%) (NGN)", "Remittance Date", "FIRS Status"];
    const rows = vatReports.map(r => [
      r.month,
      String(r.sales_volume),
      String(r.vat_collected),
      r.filed_at,
      "Remitted & Compliant"
    ]);
    
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(r => r.map(val => `"${val.replace(/"/g, '""')}"`).join(","))].join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "SmartTax_Monthly_VAT_Ledger.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const trendData = [
    { month: 'Jan', revenue: 0 },
    { month: 'Feb', revenue: 0 },
    { month: 'Mar', revenue: 0 },
    { month: 'Apr', revenue: 0 },
    { month: 'May', revenue: 0 },
    { month: 'Jun', revenue: 0 },
    { month: 'Jul', revenue: currentTurnover },
  ];

  // Tax calculations
  const totalExpenses = 18000000; // Mock expenses
  const assessableProfit = Math.max(0, currentTurnover - totalExpenses);
  const developmentLevy = assessableProfit * 0.04;
  const filingDeadline = 'June 30, 2026';

  const navItems = [
    { id: 'dashboard' as Page, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'integrations' as Page, label: 'Integrations', icon: Plug },
    { id: 'transactions' as Page, label: 'Transactions', icon: FileText },
    { id: 'tax-reports' as Page, label: 'Tax Reports', icon: History },
    { id: 'ai-assistant' as Page, label: 'AI Assistant', icon: MessageSquare },
    ...(postThreshold ? [{ id: 'tax-provisioning' as Page, label: 'Tax Provisioning', icon: PiggyBank }] : []),
  ];

  const handleConnectGateway = (gateway: string) => {
    if (!user) {
      setAuthError('You must be logged in to connect payment gateways.');
      setAuthMode('login');
      setCurrentPage('login');
      return;
    }
    setSelectedGateway(gateway);
    setShowOnboarding(true);
  };

  const handleOnboardingComplete = async () => {
    try {
      await fetch(`$${API_BASE_URL}/api/gateways/connect`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-user-id': user.id
        },
        body: JSON.stringify({
          gateway: selectedGateway,
          apiKey: 'sk_live_mock_paystack_secret_key_12345',
          webhookSecret: 'whsec_mock_paystack_webhook_secret_67890'
        })
      });
      // Synchronously trigger data loading from the database
      await fetchData();
    } catch (err) {
      console.error('Error connecting payment gateway to backend:', err);
    }
    setShowOnboarding(false);
    setCurrentPage('dashboard');
  };

  // ==========================================
  // RENDER LANDING PAGE (DEFAULT VISITOR VIEW)
  // ==========================================
  if (currentPage === 'landing') {
    return (
      <LandingPage 
        onLaunchConsole={() => {
          setCurrentPage('dashboard');
        }} 
        onLogin={() => {
          setAuthError('');
          setAuthMode('login');
          setCurrentPage('login');
        }}
      />
    );
  }

  // ==========================================
  // RENDER SEPARATE LOGIN & REGISTRATION PAGE
  // ==========================================
  if (currentPage === 'login') {
    return (
      <LoginPage
        email={email}
        setEmail={setEmail}
        password={password}
        setPassword={setPassword}
        companyName={companyName}
        setCompanyName={setCompanyName}
        authMode={authMode}
        setAuthMode={setAuthMode}
        authError={authError}
        setAuthError={setAuthError}
        authLoading={authLoading}
        onSubmit={handleAuthSubmit}
        onBackToLanding={() => setCurrentPage('landing')}
      />
    );
  }

  return (
    <div className={`h-screen flex transition-colors duration-700 ${
      postThreshold
        ? 'bg-gradient-to-br from-[#1B263B]/5 via-background to-[#1B263B]/10'
        : 'bg-gradient-to-br from-background via-background to-muted/20'
    }`}>
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-card border-r border-border transform transition-transform lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-6 h-full flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-8">
              <div className={`w-10 h-10 rounded-xl transition-all duration-700 ${
                postThreshold
                  ? 'bg-gradient-to-br from-[#1B263B] to-[#0d1520]'
                  : 'bg-gradient-to-br from-[#2D6A4F] to-[#1B263B]'
              }`} />
              <div>
                <h1 className="text-lg font-bold">SmartTax</h1>
                <p className="text-xs text-muted-foreground">{user ? user.companyName : 'Visitor Mode'}</p>
              </div>
            </div>

            <nav className="space-y-2">
              <button
                onClick={() => setCurrentPage('landing')}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-muted text-muted-foreground transition-colors text-left"
              >
                <Home className="w-5 h-5" />
                <span className="font-medium">Home Page</span>
              </button>
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setCurrentPage(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left ${
                    currentPage === item.id
                      ? 'bg-primary text-primary-foreground'
                      : 'hover:bg-muted text-muted-foreground'
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </button>
              ))}
            </nav>
          </div>

          <div className="space-y-4 pt-6 border-t border-border">
            {user ? (
              <div className="flex items-center justify-between bg-muted/30 p-2.5 rounded-xl border border-border">
                <div className="text-xs text-muted-foreground font-medium truncate max-w-[140px]">
                  {user.email}
                </div>
                <button
                  onClick={handleSignOut}
                  title="Sign Out"
                  className="w-8 h-8 rounded-lg hover:bg-red-500/10 text-muted-foreground hover:text-red-500 flex items-center justify-center transition-colors"
                >
                  <LogOut className="w-4.5 h-4.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setAuthError('');
                  setAuthMode('login');
                  setCurrentPage('login');
                }}
                className="w-full py-2.5 rounded-xl bg-[#1B263B] hover:opacity-90 text-white font-semibold text-sm transition-all flex items-center justify-center gap-2 border border-border shadow-sm"
              >
                <LogIn className="w-4 h-4" />
                <span>Sign In / Register</span>
              </button>
            )}
            <div className="text-xs text-muted-foreground">
              <div className="mb-1">NTA 2025 Compliant</div>
              <div className="font-['JetBrains_Mono']">v2.0.2</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <main className="flex-1 lg:ml-64 flex flex-col h-screen overflow-hidden text-card-foreground">
        {/* Top Bar */}
        <header className="bg-card/80 backdrop-blur-sm border-b border-border px-6 py-4 flex items-center justify-between">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden w-10 h-10 rounded-lg hover:bg-muted flex items-center justify-center"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <div className="flex-1 lg:flex-none">
            <h2 className="text-xl font-bold capitalize">
              {currentPage === 'tax-reports' ? 'Saved Tax Reports' : navItems.find((item) => item.id === currentPage)?.label}
            </h2>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <div className="hidden sm:block">
              <APIHeartbeat
                status={hasConnectedGateway ? 'syncing' : 'disconnected'}
                provider="Paystack"
                lastSync={hasConnectedGateway ? "Just now" : "Not connected"}
              />
            </div>
            <StatusBadge status={status} />
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-background/50">
          {currentPage === 'dashboard' && (
            <div className="max-w-7xl mx-auto space-y-6">
              {/* Proximity / Velocity Check */}
              <div className="flex flex-col lg:flex-row gap-6">
                <div className="flex-1 flex justify-center items-center p-8 rounded-2xl border border-border bg-card/50 backdrop-blur-sm">
                  {postThreshold ? (
                    <OverflowMonitor
                      currentTurnover={currentTurnover}
                      threshold={threshold}
                    />
                  ) : (
                    <VelocityGauge
                      currentTurnover={currentTurnover}
                      threshold={threshold}
                      projectedDate={hasConnectedGateway ? "July 15, 2026" : "Never (Inactive)"}
                      status={hasConnectedGateway ? status : "exempt"}
                    />
                  )}
                </div>

                <div className="lg:w-96 space-y-4">
                  <div className="p-6 rounded-2xl border border-border bg-gradient-to-br from-card to-muted/20 backdrop-blur-sm">
                    <h3 className="mb-4 font-semibold">Tax Status Summary</h3>
                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Annual Turnover</span>
                        <span className="font-['JetBrains_Mono'] font-semibold">
                          ₦{(currentTurnover / 1000000).toFixed(2)}M
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Threshold</span>
                        <span className="font-['JetBrains_Mono'] font-semibold">
                          ₦{(threshold / 1000000).toFixed(0)}M
                        </span>
                      </div>
                      {!postThreshold && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Remaining</span>
                          <span className="font-['JetBrains_Mono'] font-semibold text-green-600">
                            ₦{((threshold - currentTurnover) / 1000000).toFixed(2)}M
                          </span>
                        </div>
                      )}
                      <div className="pt-3 border-t border-border flex justify-between">
                        <span className="text-muted-foreground">Current Tax Rate</span>
                        <span className={`font-['JetBrains_Mono'] font-bold ${
                          postThreshold ? 'text-[#1B263B]' : 'text-green-600'
                        }`}>
                          {postThreshold ? '4% Levy + CIT' : '0% CIT'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {!hasConnectedGateway && (
                    <div className="p-6 rounded-2xl border-2 border-dashed border-[#FFB703]/30 bg-[#FFB703]/5">
                      <div className="text-sm">
                        <div className="text-xs text-muted-foreground mb-2">📡 Status: Inactive</div>
                        <div className="font-medium mb-1">Gateway Disconnected</div>
                        <div className="text-xs text-muted-foreground">
                          {user 
                            ? "Please go to the Integrations tab and connect Paystack or Flutterwave to pull transaction records and active turnover data."
                            : "Please Sign In to active gateway channels and start threshold velocity checking."
                          }
                        </div>
                      </div>
                    </div>
                  )}

                  {postThreshold && (
                    <button
                      onClick={() => setCurrentPage('tax-provisioning')}
                      className="w-full p-4 rounded-xl border-2 border-[#1B263B] bg-gradient-to-br from-[#1B263B] to-[#0d1520] text-white hover:opacity-90 transition-opacity"
                    >
                      <div className="flex items-center gap-3">
                        <PiggyBank className="w-6 h-6 text-white" />
                        <div className="text-left flex-1">
                          <div className="font-semibold text-white">View Tax Provisioning</div>
                          <div className="text-xs text-white/60">Set aside funds for tax obligations</div>
                        </div>
                      </div>
                    </button>
                  )}
                </div>
              </div>

              {/* Trend Chart */}
              <TrendChart data={trendData} threshold={threshold} />

              {/* Telemetry & Compliance Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Compliance Checklist Widget */}
                <div className="p-6 rounded-2xl border border-border bg-card/50 backdrop-blur-sm">
                  <h3 className="font-semibold mb-4 text-base flex items-center gap-2">
                    <span>📋</span> Compliance Checklist
                  </h3>
                  <div className="space-y-3.5">
                    <div className="flex items-center gap-3">
                      <span className="text-green-500 font-bold text-base">✓</span>
                      <div className="flex-1">
                        <div className="text-sm font-medium text-card-foreground">Secure Credentials Registered</div>
                        <div className="text-xs text-muted-foreground">SmartTax ledger initialized for {user ? user.companyName : 'Guest'}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={hasConnectedGateway ? "text-green-500 font-bold text-base" : "text-amber-500 font-bold text-base"}>
                        {hasConnectedGateway ? "✓" : "○"}
                      </span>
                      <div className="flex-1">
                        <div className="text-sm font-medium text-card-foreground">Payment Gateway Integration</div>
                        <div className="text-xs text-muted-foreground">
                          {hasConnectedGateway ? "Paystack / Flutterwave live API sync active" : "Integration setup required"}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={hasConnectedGateway ? "text-green-500 font-bold text-base" : "text-slate-400 text-base"}>
                        {hasConnectedGateway ? "✓" : "○"}
                      </span>
                      <div className="flex-1">
                        <div className="text-sm font-medium text-card-foreground">Threshold Auditing</div>
                        <div className="text-xs text-muted-foreground">
                          {hasConnectedGateway ? "Evaluating turnover velocity against ₦50M" : "Awaiting API sync connection"}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={postThreshold ? "text-green-500 font-bold text-base" : "text-slate-400 text-base"}>
                        {postThreshold ? "✓" : "○"}
                      </span>
                      <div className="flex-1">
                        <div className="text-sm font-medium text-card-foreground">Tax Provisioning Pot</div>
                        <div className="text-xs text-muted-foreground">
                          {postThreshold ? "4% Development Levy provisioning pot established" : "Exempt from development levy"}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Real-time Webhook Telemetry Stream */}
                <div className="p-6 rounded-2xl border border-border bg-card/50 backdrop-blur-sm flex flex-col justify-between">
                  <div>
                    <h3 className="font-semibold mb-4 text-base flex items-center justify-between">
                      <span className="flex items-center gap-2">📡 Real-Time Webhook Feed</span>
                      {hasConnectedGateway && (
                        <span className="inline-flex h-2.5 w-2.5 rounded-full bg-green-500 animate-pulse" />
                      )}
                    </h3>
                    
                    {webhookEvents.length === 0 ? (
                      <div className="py-8 text-center text-xs text-muted-foreground">
                        {hasConnectedGateway 
                          ? "Waiting for incoming webhook events..." 
                          : "Connect a gateway to start receiving live webhook logs"}
                      </div>
                    ) : (
                      <div className="space-y-3 max-h-[180px] overflow-y-auto pr-1">
                        {webhookEvents.slice(0, 3).map((evt, idx) => (
                          <div key={idx} className="p-2.5 rounded-xl border border-border bg-muted/20 text-xs font-['JetBrains_Mono'] space-y-1">
                            <div className="flex justify-between font-semibold">
                              <span className="text-blue-500">{evt.event}</span>
                              <span className="text-green-500">200 OK</span>
                            </div>
                            <div className="text-muted-foreground flex justify-between">
                              <span>Ref: {evt.id.substring(0, 12)}...</span>
                              <span>₦{(evt.amount / 100).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <button 
                    onClick={() => setCurrentPage('integrations')}
                    className="w-full mt-4 py-2 border border-border rounded-xl hover:bg-muted text-xs font-medium transition-colors text-center block"
                  >
                    Manage Gateway Endpoints
                  </button>
                </div>
              </div>
            </div>
          )}

          {currentPage === 'integrations' && (
            <div className="max-w-5xl mx-auto space-y-6">
              {!user && (
                <div className="p-4 rounded-xl border border-yellow-500/20 bg-yellow-500/10 text-sm text-yellow-600 flex items-center gap-3">
                  <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                  <div>
                    <strong>Visitor Mode:</strong> You can view these payment gateway channels, but <strong>connecting</strong> or modifying gateway secrets requires you to be logged in.
                  </div>
                </div>
              )}
              <IntegrationHub
                onConnectGateway={handleConnectGateway}
                webhookEvents={webhookEvents}
              />
            </div>
          )}

          {currentPage === 'transactions' && (
            <div className="max-w-6xl mx-auto">
              {!hasConnectedGateway ? (
                <EmptyState
                  icon={FileText}
                  title="Payment gateway inactive"
                  description={user 
                    ? "Your account is logged in, but you haven't connected Paystack or Flutterwave yet. Click below to secure your integration channel."
                    : "You are currently viewing the system as a visitor. Sign in and configure your Paystack live sync keys to view live digital transactions."}
                  action={{
                    label: user ? 'Connect Payment Gateway' : 'Sign In to Connect',
                    onClick: () => {
                      if (user) {
                        setCurrentPage('integrations');
                      } else {
                        setAuthMode('login');
                        setCurrentPage('login');
                      }
                    },
                  }}
                />
              ) : (
                <EnhancedTransactionTable
                  transactions={transactions}
                  onViewTransaction={setSelectedTransaction}
                  postThreshold={postThreshold}
                />
              )}
            </div>
          )}

          {currentPage === 'ai-assistant' && (
            <div className="max-w-5xl mx-auto h-[calc(100vh-12rem)]">
              <RAGAssistant currentPage={currentPage} postThreshold={postThreshold} user={user} />
            </div>
          )}

          {currentPage === 'tax-provisioning' && postThreshold && (
            <TaxProvisioning
              totalSales={currentTurnover}
              netProfit={assessableProfit}
              transactions={transactions}
              vatReports={vatReports}
              onFileReport={handleFileTaxReport}
              onFileVatReport={handleFileVatReport}
            />
          )}

          {/* ==========================================
              SAVED PAST TAX REPORTS PAGE
             ========================================== */}
          {currentPage === 'tax-reports' && (
            <div className="max-w-6xl mx-auto space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold mb-2">Filed Tax Reports & Remittances</h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    Historical and finalized annual tax return filing records and monthly VAT remittances logged in SQLite
                  </p>
                </div>
                <div className="flex gap-2">
                  {taxReports.length > 0 && (
                    <button
                      onClick={exportAnnualLedger}
                      className="text-xs px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium flex items-center gap-1.5 transition-colors"
                    >
                      <FileSpreadsheet className="w-4 h-4" />
                      Export Annual CSV
                    </button>
                  )}
                  {vatReports.length > 0 && (
                    <button
                      onClick={exportVatLedger}
                      className="text-xs px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium flex items-center gap-1.5 transition-colors"
                    >
                      <FileSpreadsheet className="w-4 h-4" />
                      Export VAT CSV
                    </button>
                  )}
                </div>
              </div>

              {/* 1. Annual Corporate Income Tax Reports (CIT & Levy) */}
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-[#1B263B] flex items-center gap-2">
                  💼 Annual Income Tax Filings (CIT & Development Levy)
                </h3>
                {taxReports.length === 0 ? (
                  <div className="p-12 text-center border border-dashed rounded-2xl bg-card">
                    <FileSpreadsheet className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                    <h4 className="font-semibold text-base">No annual tax reports filed yet</h4>
                    <p className="text-xs text-muted-foreground max-w-sm mx-auto mt-1">
                      Once you breach the threshold and file your yearly tax provisioning pot, they will be logged here.
                    </p>
                  </div>
                ) : (
                  <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-muted/40 uppercase text-xs font-semibold text-muted-foreground tracking-wider border-b border-border">
                          <tr>
                            <th className="px-6 py-4">Assessment Year</th>
                            <th className="px-6 py-4">Annual Turnover</th>
                            <th className="px-6 py-4">Assessable Profit</th>
                            <th className="px-6 py-4">CIT Provision (20%)</th>
                            <th className="px-6 py-4">Levy Provision (4%)</th>
                            <th className="px-6 py-4">Filing Date</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {taxReports.map((report) => (
                            <tr key={report.id} className="hover:bg-muted/10 transition-colors">
                              <td className="px-6 py-4 font-bold text-card-foreground">
                                {report.year}
                              </td>
                              <td className="px-6 py-4 font-['JetBrains_Mono'] text-xs">
                                ₦{report.turnover.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                              </td>
                              <td className="px-6 py-4 font-['JetBrains_Mono'] text-xs">
                                ₦{report.assessable_profit.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                              </td>
                              <td className="px-6 py-4 font-['JetBrains_Mono'] text-xs font-semibold text-amber-600">
                                ₦{(report.cit_owed ?? (report.assessable_profit * 0.20)).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                              </td>
                              <td className="px-6 py-4 font-['JetBrains_Mono'] text-xs font-semibold text-[#1B263B]">
                                ₦{report.levy_owed.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                              </td>
                              <td className="px-6 py-4 text-xs text-muted-foreground">
                                {report.filed_at}
                              </td>
                              <td className="px-6 py-4">
                                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                                  report.status === 'exempt' 
                                    ? 'bg-green-100 text-green-800' 
                                    : 'bg-indigo-100 text-indigo-800'
                                }`}>
                                  {report.status === 'exempt' ? (
                                    <>
                                      <CheckCircle className="w-3.5 h-3.5 text-green-600" />
                                      Exempt Small Co.
                                    </>
                                  ) : (
                                    <>
                                      <CheckCircle className="w-3.5 h-3.5 text-indigo-600" />
                                      Filed & Compliant
                                    </>
                                  )}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-right">
                                <button 
                                  onClick={() => downloadAnnualReceipt(report)}
                                  className="text-xs px-3 py-1.5 rounded-lg border border-border hover:bg-muted transition-colors inline-flex items-center gap-1.5"
                                >
                                  <FileSpreadsheet className="w-3.5 h-3.5" />
                                  Get Receipt
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>

              {/* 2. Monthly VAT Remittances */}
              <div className="space-y-4 pt-6 border-t border-border">
                <h3 className="text-lg font-bold text-green-700 flex items-center gap-2">
                  📊 Monthly VAT Remittance Ledger (FIRS 7.5%)
                </h3>
                {vatReports.length === 0 ? (
                  <div className="p-12 text-center border border-dashed rounded-2xl bg-card">
                    <FileSpreadsheet className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                    <h4 className="font-semibold text-base">No VAT reports remitted yet</h4>
                    <p className="text-xs text-muted-foreground max-w-sm mx-auto mt-1">
                      Remit monthly VAT collected in the Tax Provisioning tab to sync records here.
                    </p>
                  </div>
                ) : (
                  <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-muted/40 uppercase text-xs font-semibold text-muted-foreground tracking-wider border-b border-border">
                          <tr>
                            <th className="px-6 py-4">Billing Month</th>
                            <th className="px-6 py-4">Sales Volume</th>
                            <th className="px-6 py-4">VAT Remitted (7.5%)</th>
                            <th className="px-6 py-4">Remittance Date</th>
                            <th className="px-6 py-4">FIRS Status</th>
                            <th className="px-6 py-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {vatReports.map((report) => (
                            <tr key={report.id} className="hover:bg-muted/10 transition-colors">
                              <td className="px-6 py-4 font-bold text-card-foreground">
                                {report.month}
                              </td>
                              <td className="px-6 py-4 font-['JetBrains_Mono'] text-xs">
                                ₦{report.sales_volume.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                              </td>
                              <td className="px-6 py-4 font-['JetBrains_Mono'] text-xs font-semibold text-green-600">
                                ₦{report.vat_collected.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                              </td>
                              <td className="px-6 py-4 text-xs text-muted-foreground">
                                {report.filed_at}
                              </td>
                              <td className="px-6 py-4">
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                  <CheckCircle className="w-3.5 h-3.5 text-green-600" />
                                  Remitted & Compliant
                                </span>
                              </td>
                              <td className="px-6 py-4 text-right">
                                <button 
                                  onClick={() => downloadVatReceipt(report)}
                                  className="text-xs px-3 py-1.5 rounded-lg border border-border hover:bg-muted transition-colors inline-flex items-center gap-1.5"
                                >
                                  <FileSpreadsheet className="w-3.5 h-3.5" />
                                  Get Receipt
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* ==========================================
          🔐 AUTHENTICATION MODAL (SLIDE IN OVERLAY)
         ========================================== */}


      {/* Modals */}
      {showOnboarding && (
        <APIOnboarding
          gateway={selectedGateway}
          onComplete={handleOnboardingComplete}
          onCancel={() => setShowOnboarding(false)}
        />
      )}

      {selectedTransaction && (
        <TransactionDetail
          transaction={selectedTransaction}
          onClose={() => setSelectedTransaction(null)}
        />
      )}

      {showBreachModal && (
        <BreachModal
          isOpen={showBreachModal}
          onClose={handleBreachModalClose}
          turnover={currentTurnover}
        />
      )}
    </div>
  );
}
