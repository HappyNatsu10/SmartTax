import { Router } from 'express';
import { query, isPostgres } from './db.js';
export const router = Router();
// Helper to calculate turnover dynamically per user
async function getTurnoverMetrics(userId = 'usr_default') {
    const settings = await query.all('SELECT * FROM settings WHERE user_id = ?', [userId]);
    const thresholdSetting = settings.find(s => s.key === 'threshold');
    const threshold = thresholdSetting ? parseFloat(thresholdSetting.value) : 50000000;
    // Fetch sum of all successful transactions for this user
    const sumResult = await query.get(`
    SELECT SUM(gross_amount) as total FROM transactions WHERE status = 'Success' AND user_id = ?
  `, [userId]);
    const transactionTotal = sumResult?.total || 0;
    // Base turnover (representing history before the connected transactions)
    const baseTurnover = userId === 'usr_default' ? 52251500 : 18500000;
    const currentTurnover = baseTurnover + transactionTotal;
    const hasConnectedSetting = settings.find(s => s.key === 'has_connected_gateway');
    const hasConnectedGateway = hasConnectedSetting ? hasConnectedSetting.value === '1' : false;
    const status = currentTurnover < 40000000 ? 'exempt' :
        currentTurnover < 50000000 ? 'approaching' : 'taxable';
    return {
        currentTurnover,
        threshold,
        status,
        hasConnectedGateway
    };
}
// ==========================================
// 🔐 AUTHENTICATION ENDPOINTS
// ==========================================
// Login
router.post('/auth/login', async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
    }
    try {
        const user = await query.get('SELECT * FROM users WHERE email = ? AND password = ?', [email, password]);
        if (user) {
            res.json({
                success: true,
                user: {
                    id: user.id,
                    email: user.email,
                    companyName: user.company_name
                }
            });
        }
        else {
            res.status(401).json({ error: 'Invalid email or password' });
        }
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
// Register
router.post('/auth/register', async (req, res) => {
    const { email, password, companyName } = req.body;
    if (!email || !password || !companyName) {
        return res.status(400).json({ error: 'Email, password, and company name are required' });
    }
    try {
        // Check if user already exists
        const existing = await query.get('SELECT * FROM users WHERE email = ?', [email]);
        if (existing) {
            return res.status(400).json({ error: 'Account with this email already exists' });
        }
        const userId = `usr_${Date.now()}`;
        await query.run('INSERT INTO users (id, email, password, company_name) VALUES (?, ?, ?, ?)', [userId, email, password, companyName]);
        // Initialize default settings for new user
        await query.run('INSERT INTO settings (user_id, key, value) VALUES (?, ?, ?)', [userId, 'threshold', '50000000']);
        await query.run('INSERT INTO settings (user_id, key, value) VALUES (?, ?, ?)', [userId, 'has_connected_gateway', '0']);
        res.json({
            success: true,
            user: {
                id: userId,
                email,
                companyName
            }
        });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
// Get registered users/companies (public, so storefront dropdown can query it)
router.get('/users', async (req, res) => {
    try {
        const users = await query.all('SELECT id, email, company_name as "companyName" FROM users');
        res.json(users);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
// ==========================================
// 📊 DASHBOARD & METRICS ENDPOINTS
// ==========================================
// Dashboard Status
router.get('/dashboard/status', async (req, res) => {
    const userId = req.headers['x-user-id'] || 'usr_default';
    try {
        const metrics = await getTurnoverMetrics(userId);
        res.json(metrics);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
// Transactions Listing
router.get('/transactions', async (req, res) => {
    const userId = req.headers['x-user-id'] || 'usr_default';
    try {
        const orderCol = isPostgres ? 'id' : 'rowid';
        const transactions = await query.all(`SELECT * FROM transactions WHERE user_id = ? ORDER BY ${orderCol} DESC`, [userId]);
        const parsedTransactions = transactions.map(txn => ({
            ...txn,
            hasReceipt: txn.has_receipt === 1,
            rawData: JSON.parse(txn.raw_data)
        }));
        res.json(parsedTransactions);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
// Webhook Monitor Pings Listing
router.get('/webhook/events', async (req, res) => {
    const userId = req.headers['x-user-id'] || 'usr_default';
    try {
        const events = await query.all('SELECT * FROM webhook_events WHERE user_id = ? ORDER BY created_at DESC LIMIT 10', [userId]);
        res.json(events);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
// ==========================================
// 🏦 HISTORICAL SAVED TAX REPORTS
// ==========================================
// Get all saved tax reports
router.get('/tax/reports', async (req, res) => {
    const userId = req.headers['x-user-id'] || 'usr_default';
    try {
        const reports = await query.all('SELECT * FROM tax_reports WHERE user_id = ? ORDER BY year DESC', [userId]);
        res.json(reports);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
// Save/file a new tax report
router.post('/tax/reports', async (req, res) => {
    const userId = req.headers['x-user-id'] || 'usr_default';
    const { year, turnover, expenses, assessableProfit, levyOwed, citOwed, status } = req.body;
    if (!year || turnover === undefined || expenses === undefined) {
        return res.status(400).json({ error: 'Year, turnover, and expenses are required' });
    }
    try {
        const reportId = `rep_${userId}_${year}`;
        const filedAt = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        await query.run(`
      INSERT INTO tax_reports (id, user_id, year, turnover, expenses, assessable_profit, levy_owed, cit_owed, status, filed_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(user_id, year) DO UPDATE SET
        turnover = excluded.turnover,
        expenses = excluded.expenses,
        assessable_profit = excluded.assessable_profit,
        levy_owed = excluded.levy_owed,
        cit_owed = excluded.cit_owed,
        status = excluded.status,
        filed_at = excluded.filed_at
    `, [
            reportId,
            userId,
            parseInt(year),
            parseFloat(turnover),
            parseFloat(expenses),
            parseFloat(assessableProfit || 0),
            parseFloat(levyOwed || 0),
            parseFloat(citOwed || 0),
            status || 'exempt',
            filedAt
        ]);
        res.json({ success: true, message: `Tax report for Year ${year} successfully filed/saved.` });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
// Get all monthly VAT reports
router.get('/tax/vat-reports', async (req, res) => {
    const userId = req.headers['x-user-id'] || 'usr_default';
    try {
        const reports = await query.all('SELECT * FROM vat_reports WHERE user_id = ? ORDER BY month DESC', [userId]);
        res.json(reports);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
// Save/remit a monthly VAT report
router.post('/tax/vat-reports', async (req, res) => {
    const userId = req.headers['x-user-id'] || 'usr_default';
    const { month, salesVolume, vatCollected, status } = req.body;
    if (!month || salesVolume === undefined || vatCollected === undefined) {
        return res.status(400).json({ error: 'Month, sales volume, and VAT collected are required' });
    }
    try {
        const reportId = `vat_${userId}_${month.replace('-', '_')}`;
        const filedAt = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        await query.run(`
      INSERT INTO vat_reports (id, user_id, month, sales_volume, vat_collected, filed_at, status)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(user_id, month) DO UPDATE SET
        sales_volume = excluded.sales_volume,
        vat_collected = excluded.vat_collected,
        filed_at = excluded.filed_at,
        status = excluded.status
    `, [
            reportId,
            userId,
            month,
            parseFloat(salesVolume),
            parseFloat(vatCollected),
            filedAt,
            status || 'remitted'
        ]);
        res.json({ success: true, message: `VAT report for Month ${month} successfully remitted.` });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
// ==========================================
// 🔌 INTEGRATIONS & WEBHOOKS
// ==========================================
// Connect Payment Gateway
router.post('/gateways/connect', async (req, res) => {
    const userId = req.headers['x-user-id'] || 'usr_default';
    const { gateway, apiKey, webhookSecret } = req.body;
    if (!gateway) {
        return res.status(400).json({ error: 'Gateway name is required' });
    }
    try {
        await query.run(`
      INSERT INTO gateways (user_id, id, name, api_key, webhook_secret, status, connected_at)
      VALUES (?, ?, ?, ?, ?, 'connected', ?)
      ON CONFLICT(user_id, name) DO UPDATE SET
        api_key = excluded.api_key,
        webhook_secret = excluded.webhook_secret,
        status = 'connected',
        connected_at = excluded.connected_at
    `, [
            userId,
            `gtw_${gateway.toLowerCase()}`,
            gateway,
            apiKey || '',
            webhookSecret || '',
            new Date().toISOString()
        ]);
        await query.run(`
      INSERT INTO settings (user_id, key, value)
      VALUES (?, 'has_connected_gateway', '1')
      ON CONFLICT(user_id, key) DO UPDATE SET value = '1'
    `, [userId]);
        res.json({ success: true, message: `${gateway} connected successfully` });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
// Ingest Webhooks (Receives userId query parameter to identify merchant)
router.post('/webhooks/:gateway', async (req, res) => {
    const { gateway } = req.params;
    const payload = req.body;
    const userId = req.query.userId || 'usr_default';
    console.log(`Received webhook ping for user ${userId} from ${gateway}:`, JSON.stringify(payload).substring(0, 150));
    try {
        const eventType = payload.event || 'charge.success';
        const data = payload.data || {};
        const amount = data.amount ? parseFloat(data.amount) / 100 : 50000;
        const email = data.customer?.email || 'customer@example.com';
        const customerName = data.customer?.name || email.split('@')[0];
        const reference = data.reference || `TXN_${Date.now()}`;
        // Add webhook to webhook monitor list
        await query.run(`
      INSERT INTO webhook_events (id, user_id, event, timestamp, status, amount)
      VALUES (?, ?, ?, ?, 'success', ?)
    `, [
            `evt_${Date.now()}`,
            userId,
            eventType,
            'Just now',
            amount
        ]);
        if (eventType === 'charge.success') {
            const vatAmount = amount * 0.075;
            const netRevenue = amount - vatAmount;
            // Add transaction
            await query.run(`
        INSERT INTO transactions (id, user_id, date, customer, email, gross_amount, vat_amount, net_revenue, has_receipt, gateway, status, raw_data)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, 'Success', ?)
      `, [
                reference,
                userId,
                new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
                customerName,
                email,
                amount,
                vatAmount,
                netRevenue,
                gateway.charAt(0).toUpperCase() + gateway.slice(1),
                JSON.stringify(payload)
            ]);
        }
        res.json({ status: 'success', message: 'Webhook processed' });
    }
    catch (error) {
        console.error('Webhook ingestion error:', error);
        res.status(500).json({ error: error.message });
    }
});
// ==========================================
// 🤖 RAG CHAT ASSISTANT
// ==========================================
router.post('/assistant/chat', async (req, res) => {
    const userId = req.headers['x-user-id'] || 'usr_default';
    const { message } = req.body;
    if (!message) {
        return res.status(400).json({ error: 'Message is required' });
    }
    const queryLower = message.toLowerCase();
    let reply = '';
    let section = '';
    let citationText = '';
    try {
        // Fetch live company name
        const userRow = await query.get('SELECT company_name FROM users WHERE id = ?', [userId]);
        const companyName = userRow ? userRow.company_name : 'your company';
        // Fetch real-time SQLite metrics to make the AI assistant fully context-aware and data-driven
        const metrics = await getTurnoverMetrics(userId);
        const turnover = metrics.currentTurnover;
        const threshold = metrics.threshold;
        const postThreshold = turnover > threshold;
        const status = metrics.status;
        const isConnected = metrics.hasConnectedGateway;
        const formattedTurnover = (turnover / 1000000).toFixed(2);
        const formattedThreshold = (threshold / 1000000).toFixed(0);
        const remaining = Math.max(0, threshold - turnover);
        const formattedRemaining = (remaining / 1000000).toFixed(2);
        const totalExpenses = 18000000; // Hardcoded operating expenses matching frontend
        const assessableProfit = Math.max(0, turnover - totalExpenses);
        const formattedProfit = (assessableProfit / 1000000).toFixed(2);
        const levyOwed = assessableProfit * 0.04;
        const formattedLevy = (levyOwed / 1000000).toFixed(2);
        if (queryLower.includes('ad cost') || queryLower.includes('advertising') || queryLower.includes('marketing') || queryLower.includes('facebook') || queryLower.includes('google')) {
            reply = `Under NTA 2025 Section 12B, your digital advertising expenses (e.g. Facebook, Instagram, Google Ads) are 100% tax-deductible as business expenses. Currently, ${companyName} has a gross e-commerce turnover of ₦${formattedTurnover}M. With estimated operating expenses of ₦${(totalExpenses / 1000000).toFixed(2)}M, your net assessable profit is ₦${formattedProfit}M. Deducting advertising costs will lower this profit base, reducing your 4% development levy which currently stands at ₦${formattedLevy}M. Remember to keep digital invoices and dashboard screenshots as audit proof.`;
            section = 'NTA 2025 Section 12B';
            citationText = 'All expenses wholly, exclusively, necessarily, and reasonably incurred in the production of taxable income shall be allowable for deduction, subject to verifiable digital audit records...';
        }
        else if (queryLower.includes('vat') || queryLower.includes('digital download') || queryLower.includes('software') || queryLower.includes('saas') || queryLower.includes('charge')) {
            reply = `Under NTA 2025 Section 24C, standard 7.5% VAT is applicable on all digital downloads, software products, and SaaS subscriptions sold to Nigerian residents. Since your annual turnover (₦${formattedTurnover}M) has ${postThreshold ? 'breached' : 'not yet breached'} the ₦${formattedThreshold}M threshold, you must ${postThreshold ? 'actively' : 'prepare to'} enforce automated VAT collection on checkout. Small e-commerce businesses are required to register and act as VAT collection agents if selling digital services within the taxable territory.`;
            section = 'NTA 2025 Section 24C';
            citationText = 'Digital supplies, electronic services, and intangible assets delivered to customers residing within the taxable territory are subject to value-added tax at the standard rate...';
        }
        else if (queryLower.includes('whitelist') || queryLower.includes('ip') || queryLower.includes('section 157') || queryLower.includes('server') || queryLower.includes('sync')) {
            reply = `To comply with NTA Section 157, all e-commerce platforms must whitelist their payment sync servers and webhooks on the federal NRS portal. Currently, your gateway connection is ${isConnected ? 'ACTIVE and syncing transactions' : 'DISCONNECTED'}. Whitelisting ensures that automated turnover data ingestion is marked as authentic, preventing sudden compliance audits or server IP throttling.`;
            section = 'NTA 2025 Section 157(2)';
            citationText = 'All platforms facilitating electronic commerce must whitelist their digital payment sync IPs and webhooks on the Federal Revenue whitelist to ensure end-to-end data integrity...';
        }
        else if (queryLower.includes('development levy') || queryLower.includes('4%') || queryLower.includes('levy') || queryLower.includes('owe') || queryLower.includes('liability')) {
            reply = `Under NTA 2025, medium companies breaching ₦${formattedThreshold}M in turnover must pay a 4% Digital Economy Development Levy on assessable profit. Currently, your turnover is ₦${formattedTurnover}M, meaning you are classified under the ${status.toUpperCase()} category. Your assessable profit is ₦${formattedProfit}M, yielding a development levy liability of ₦${levyOwed.toLocaleString('en-US', { maximumFractionDigits: 2 })} NGN. This must be provisioned and filed before June 30th.`;
            section = 'NTA 2025 Section 45(1)';
            citationText = 'An enterprise engaged in digital operations with a verifiable turnover exceeding ₦50,000,000 per annum shall be liable to a Development Levy of 4% of its assessable profit...';
        }
        else if (queryLower.includes('status') || queryLower.includes('my data') || queryLower.includes('turnover') || queryLower.includes('threshold') || queryLower.includes('category') || queryLower.includes('compliant')) {
            reply = `Hello! Here is your real-time compliance scorecard for ${companyName}: \n\n` +
                `• Current Turnover: ₦${formattedTurnover}M\n` +
                `• Category: ${status.toUpperCase()}\n` +
                `• Gateway Connected: ${isConnected ? 'Yes (Paystack)' : 'No (Inactive)'}\n` +
                `• Threshold Limit: ₦${formattedThreshold}M\n` +
                (postThreshold
                    ? `• Threshold Status: BREACHED (over by ₦${(Math.abs(remaining) / 1000000).toFixed(2)}M). You must provision a 4% levy (₦${formattedLevy}M).`
                    : `• Remaining headroom: ₦${formattedRemaining}M left before tax obligation kicks in.`);
            section = 'NTA 2025 Compliance Status';
            citationText = 'Verifiable electronic sales records and live telemetry are used by the tax service to evaluate small company tax exemptions and digital economy development levies...';
        }
        else if (queryLower.includes('deadline') || queryLower.includes('late') || queryLower.includes('penalty') || queryLower.includes('june') || queryLower.includes('date')) {
            reply = `Under NTA 2025 Section 88, the filing deadline for your annual digital tax reports is June 30, 2026. Failing to file by this date results in an immediate administrative penalty of ₦50,000, followed by ₦25,000 for each subsequent month of default. Late payments also incur interest accrued at the Central Bank MPR + 5% rate. I recommend filing your simulated provision ledger via the "Tax Provisioning" tab immediately.`;
            section = 'NTA 2025 Section 88';
            citationText = 'Every company shall file its income returns not later than six months after the close of the financial year. Failure to file within the specified period attracts administrative penalties...';
        }
        else {
            reply = `Hello! I am your SmartTax NTA 2025 AI Consultant. Currently, ${companyName} is in the ${status.toUpperCase()} tax category with a turnover of ₦${formattedTurnover}M (syncing is ${isConnected ? 'ACTIVE' : 'INACTIVE'}). \n\n` +
                `Ask me questions like:\n` +
                `1. "Are advertising and marketing costs deductible?"\n` +
                `2. "What is my current compliance status and turnover?"\n` +
                `3. "How much do I owe under the 4% development levy?"\n` +
                `4. "What are the penalties for missing the tax deadline?"\n` +
                `5. "What are the VAT regulations on digital downloads?"`;
            section = 'NTA 2025 Overview';
            citationText = 'The National Tax Act of 2025 establishes a comprehensive digital compliance framework for digital marketplaces, online retailers, and cloud service providers...';
        }
    }
    catch (err) {
        console.error('Error constructing AI response:', err);
        reply = "As your Digital Tax Expert, I was unable to pull your live database metrics. However, under NTA 2025, please ensure your annual sales ledger is properly synced using the integrations tab to maintain audit preparedness.";
        section = 'System Error Context';
        citationText = 'Data pipeline offline. Reconnect gateway channels or check server integrity...';
    }
    res.json({
        reply,
        citation: {
            section,
            text: citationText
        }
    });
});
