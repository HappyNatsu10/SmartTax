import 'dotenv/config';
import pg from 'pg';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const sqliteDbPath = path.resolve(__dirname, '../smarttax.db');
export const isPostgres = !!process.env.DATABASE_URL && (process.env.DATABASE_URL.startsWith('postgres://') || process.env.DATABASE_URL.startsWith('postgresql://'));
let pgPool = null;
let sqliteDb = null;
if (isPostgres) {
    console.log('Production mode: Connecting to hosted PostgreSQL database...');
    pgPool = new pg.Pool({
        connectionString: process.env.DATABASE_URL,
        ssl: process.env.NODE_ENV === 'production' || process.env.DATABASE_URL?.includes('neon.tech')
            ? { rejectUnauthorized: false }
            : undefined
    });
}
else {
    console.log('Development mode: Connecting to local SQLite database...');
    const sqlite3 = require('sqlite3');
    const sqlite = sqlite3.verbose();
    sqliteDb = new sqlite.Database(sqliteDbPath, (err) => {
        if (err) {
            console.error('Failed to connect to the SQLite database:', err.message);
        }
        else {
            console.log('Connected to the SQLite database at:', sqliteDbPath);
        }
    });
}
// Helper to convert SQLite "?" placeholders to PostgreSQL "$1, $2..."
function convertSql(sql) {
    let index = 1;
    return sql.replace(/\?/g, () => `$${index++}`);
}
export const query = {
    async run(sql, params = []) {
        if (isPostgres && pgPool) {
            const convertedSql = convertSql(sql);
            const res = await pgPool.query(convertedSql, params);
            return { lastID: 0, changes: res.rowCount || 0 };
        }
        else {
            return new Promise((resolve, reject) => {
                if (!sqliteDb)
                    return reject(new Error('SQLite DB not initialized'));
                sqliteDb.run(sql, params, function (err) {
                    if (err)
                        reject(err);
                    else
                        resolve({ lastID: this.lastID, changes: this.changes });
                });
            });
        }
    },
    async get(sql, params = []) {
        if (isPostgres && pgPool) {
            const convertedSql = convertSql(sql);
            const res = await pgPool.query(convertedSql, params);
            return res.rows[0];
        }
        else {
            return new Promise((resolve, reject) => {
                if (!sqliteDb)
                    return reject(new Error('SQLite DB not initialized'));
                sqliteDb.get(sql, params, (err, row) => {
                    if (err)
                        reject(err);
                    else
                        resolve(row);
                });
            });
        }
    },
    async all(sql, params = []) {
        if (isPostgres && pgPool) {
            const convertedSql = convertSql(sql);
            const res = await pgPool.query(convertedSql, params);
            return res.rows;
        }
        else {
            return new Promise((resolve, reject) => {
                if (!sqliteDb)
                    return reject(new Error('SQLite DB not initialized'));
                sqliteDb.all(sql, params, (err, rows) => {
                    if (err)
                        reject(err);
                    else
                        resolve(rows);
                });
            });
        }
    },
    async exec(sql) {
        if (isPostgres && pgPool) {
            await pgPool.query(sql);
        }
        else {
            return new Promise((resolve, reject) => {
                if (!sqliteDb)
                    return reject(new Error('SQLite DB not initialized'));
                sqliteDb.exec(sql, (err) => {
                    if (err)
                        reject(err);
                    else
                        resolve();
                });
            });
        }
    }
};
export async function initDatabase() {
    console.log('Initializing database schema...');
    // Auto-detect schema update
    let needsRecreate = false;
    try {
        if (isPostgres && pgPool) {
            const columns = await query.all("SELECT column_name FROM information_schema.columns WHERE table_name = 'transactions'");
            if (columns.length > 0) {
                const hasUserId = columns.some((col) => col.column_name === 'user_id');
                if (!hasUserId) {
                    needsRecreate = true;
                }
            }
        }
        else {
            const columns = await query.all("PRAGMA table_info(transactions)");
            if (columns.length > 0) {
                const hasUserId = columns.some((col) => col.name === 'user_id');
                if (!hasUserId) {
                    needsRecreate = true;
                }
            }
        }
    }
    catch (e) {
        // Table doesn't exist, fine
    }
    if (needsRecreate) {
        console.log("Old non-tenant schema detected. Dropping old tables to recreate with multi-tenant user partitioning...");
        const tables = ['settings', 'vat_reports', 'tax_reports', 'webhook_events', 'transactions', 'gateways', 'users'];
        for (const t of tables) {
            await query.exec(`DROP TABLE IF EXISTS ${t};`);
        }
    }
    // Create tables using dialect-specific definitions
    if (isPostgres) {
        await query.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(255) PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        company_name VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS gateways (
        user_id VARCHAR(255) NOT NULL,
        id VARCHAR(255) NOT NULL,
        name VARCHAR(255) NOT NULL,
        api_key TEXT,
        webhook_secret TEXT,
        status VARCHAR(50) CHECK(status IN ('connected', 'syncing', 'disconnected')) NOT NULL DEFAULT 'disconnected',
        connected_at VARCHAR(255),
        PRIMARY KEY (user_id, id),
        UNIQUE (user_id, name),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS transactions (
        id VARCHAR(255) PRIMARY KEY,
        user_id VARCHAR(255) NOT NULL DEFAULT 'usr_default',
        date VARCHAR(255) NOT NULL,
        customer VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        gross_amount DOUBLE PRECISION NOT NULL,
        vat_amount DOUBLE PRECISION NOT NULL,
        net_revenue DOUBLE PRECISION NOT NULL,
        has_receipt INTEGER DEFAULT 1,
        gateway VARCHAR(255) NOT NULL,
        status VARCHAR(255) NOT NULL,
        raw_data TEXT NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS webhook_events (
        id VARCHAR(255) PRIMARY KEY,
        user_id VARCHAR(255) NOT NULL DEFAULT 'usr_default',
        event VARCHAR(255) NOT NULL,
        timestamp VARCHAR(255) NOT NULL,
        status VARCHAR(50) CHECK(status IN ('success', 'pending')) NOT NULL,
        amount DOUBLE PRECISION,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS tax_reports (
        id VARCHAR(255) PRIMARY KEY,
        user_id VARCHAR(255) NOT NULL DEFAULT 'usr_default',
        year INTEGER NOT NULL,
        turnover DOUBLE PRECISION NOT NULL,
        expenses DOUBLE PRECISION NOT NULL,
        assessable_profit DOUBLE PRECISION NOT NULL,
        levy_owed DOUBLE PRECISION NOT NULL,
        cit_owed DOUBLE PRECISION DEFAULT 0,
        status VARCHAR(50) CHECK(status IN ('paid', 'filed', 'exempt')) NOT NULL,
        filed_at VARCHAR(255) NOT NULL,
        UNIQUE(user_id, year),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS vat_reports (
        id VARCHAR(255) PRIMARY KEY,
        user_id VARCHAR(255) NOT NULL DEFAULT 'usr_default',
        month VARCHAR(255) NOT NULL,
        sales_volume DOUBLE PRECISION NOT NULL,
        vat_collected DOUBLE PRECISION NOT NULL,
        filed_at VARCHAR(255) NOT NULL,
        status VARCHAR(50) CHECK(status IN ('paid', 'remitted')) NOT NULL,
        UNIQUE(user_id, month),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS settings (
        user_id VARCHAR(255) NOT NULL DEFAULT 'usr_default',
        key VARCHAR(255) NOT NULL,
        value VARCHAR(255) NOT NULL,
        PRIMARY KEY(user_id, key),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );
    `);
    }
    else {
        await query.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        company_name TEXT NOT NULL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS gateways (
        user_id TEXT NOT NULL,
        id TEXT NOT NULL,
        name TEXT NOT NULL,
        api_key TEXT,
        webhook_secret TEXT,
        status TEXT CHECK(status IN ('connected', 'syncing', 'disconnected')) NOT NULL DEFAULT 'disconnected',
        connected_at TEXT,
        PRIMARY KEY (user_id, id),
        UNIQUE (user_id, name),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS transactions (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL DEFAULT 'usr_default',
        date TEXT NOT NULL,
        customer TEXT NOT NULL,
        email TEXT NOT NULL,
        gross_amount REAL NOT NULL,
        vat_amount REAL NOT NULL,
        net_revenue REAL NOT NULL,
        has_receipt INTEGER DEFAULT 1,
        gateway TEXT NOT NULL,
        status TEXT NOT NULL,
        raw_data TEXT NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS webhook_events (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL DEFAULT 'usr_default',
        event TEXT NOT NULL,
        timestamp TEXT NOT NULL,
        status TEXT CHECK(status IN ('success', 'pending')) NOT NULL,
        amount REAL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS tax_reports (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL DEFAULT 'usr_default',
        year INTEGER NOT NULL,
        turnover REAL NOT NULL,
        expenses REAL NOT NULL,
        assessable_profit REAL NOT NULL,
        levy_owed REAL NOT NULL,
        cit_owed REAL DEFAULT 0,
        status TEXT CHECK(status IN ('paid', 'filed', 'exempt')) NOT NULL,
        filed_at TEXT NOT NULL,
        UNIQUE(user_id, year),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS vat_reports (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL DEFAULT 'usr_default',
        month TEXT NOT NULL,
        sales_volume REAL NOT NULL,
        vat_collected REAL NOT NULL,
        filed_at TEXT NOT NULL,
        status TEXT CHECK(status IN ('paid', 'remitted')) NOT NULL,
        UNIQUE(user_id, month),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS settings (
        user_id TEXT NOT NULL DEFAULT 'usr_default',
        key TEXT NOT NULL,
        value TEXT NOT NULL,
        PRIMARY KEY(user_id, key),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );
    `);
    }
    // Seed default user account: usr_default (Covenant E-Shop Ltd)
    await query.run(`
    INSERT INTO users (id, email, password, company_name)
    VALUES (?, ?, ?, ?) ON CONFLICT (id) DO NOTHING
  `, [
        'usr_default',
        'admin@smarttax.app',
        'password123',
        'Covenant E-Shop Ltd'
    ]);
    // Seed second user account: usr_apex (Apex Devices Ltd)
    await query.run(`
    INSERT INTO users (id, email, password, company_name)
    VALUES (?, ?, ?, ?) ON CONFLICT (id) DO NOTHING
  `, [
        'usr_apex',
        'merchant@apexdevices.com',
        'password123',
        'Apex Devices Ltd'
    ]);
    // Seed default settings for usr_default
    await query.run('INSERT INTO settings (user_id, key, value) VALUES (?, ?, ?) ON CONFLICT (user_id, key) DO NOTHING', ['usr_default', 'threshold', '50000000']);
    await query.run('INSERT INTO settings (user_id, key, value) VALUES (?, ?, ?) ON CONFLICT (user_id, key) DO NOTHING', ['usr_default', 'has_connected_gateway', '1']);
    // Seed default settings for usr_apex
    await query.run('INSERT INTO settings (user_id, key, value) VALUES (?, ?, ?) ON CONFLICT (user_id, key) DO NOTHING', ['usr_apex', 'threshold', '50000000']);
    await query.run('INSERT INTO settings (user_id, key, value) VALUES (?, ?, ?) ON CONFLICT (user_id, key) DO NOTHING', ['usr_apex', 'has_connected_gateway', '1']);
    // Seed default gateways for usr_default
    await query.run(`
    INSERT INTO gateways (user_id, id, name, api_key, webhook_secret, status, connected_at)
    VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT (user_id, id) DO NOTHING
  `, [
        'usr_default',
        'gtw_paystack',
        'Paystack',
        'sk_live_mock_paystack_secret_key_12345',
        'whsec_mock_paystack_webhook_secret_67890',
        'syncing',
        new Date().toISOString()
    ]);
    // Seed default gateways for usr_apex
    await query.run(`
    INSERT INTO gateways (user_id, id, name, api_key, webhook_secret, status, connected_at)
    VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT (user_id, id) DO NOTHING
  `, [
        'usr_apex',
        'gtw_paystack',
        'Paystack',
        'sk_live_mock_paystack_secret_key_67890',
        'whsec_mock_paystack_webhook_secret_99990',
        'syncing',
        new Date().toISOString()
    ]);
    // Seed default transactions
    const countTxns = await query.get('SELECT count(*) as count FROM transactions');
    const countVal = countTxns ? Number(countTxns.count) : 0;
    if (countVal === 0) {
        console.log('Seeding transaction mock data for usr_default and usr_apex...');
        // User Default transactions
        const defaultTxns = [
            {
                id: 'TXN_892451234',
                user_id: 'usr_default',
                date: 'May 11, 2026',
                customer: 'Adewale Johnson',
                email: 'adewale@example.com',
                gross_amount: 45000,
                vat_amount: 3375,
                net_revenue: 41625,
                gateway: 'Paystack',
                status: 'Success'
            },
            {
                id: 'TXN_892451235',
                user_id: 'usr_default',
                date: 'May 10, 2026',
                customer: 'Chioma Okafor',
                email: 'chioma@example.com',
                gross_amount: 128500,
                vat_amount: 9638,
                net_revenue: 118862,
                gateway: 'Paystack',
                status: 'Success'
            },
            {
                id: 'TXN_892451236',
                user_id: 'usr_default',
                date: 'May 9, 2026',
                customer: 'Emeka Nnamdi',
                email: 'emeka@example.com',
                gross_amount: 75000,
                vat_amount: 5625,
                net_revenue: 69375,
                gateway: 'Paystack',
                status: 'Success'
            }
        ];
        // User Apex transactions
        const apexTxns = [
            {
                id: 'TXN_892451237',
                user_id: 'usr_apex',
                date: 'May 8, 2026',
                customer: 'Tunde Bakare',
                email: 'tunde@example.com',
                gross_amount: 95000,
                vat_amount: 7125,
                net_revenue: 87875,
                gateway: 'Paystack',
                status: 'Success'
            },
            {
                id: 'TXN_892451238',
                user_id: 'usr_apex',
                date: 'May 7, 2026',
                customer: 'Halima Ibrahim',
                email: 'halima@example.com',
                gross_amount: 50000,
                vat_amount: 3750,
                net_revenue: 46250,
                gateway: 'Paystack',
                status: 'Success'
            }
        ];
        for (const txn of [...defaultTxns, ...apexTxns]) {
            await query.run(`
        INSERT INTO transactions (id, user_id, date, customer, email, gross_amount, vat_amount, net_revenue, has_receipt, gateway, status, raw_data)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, 'Success', ?)
      `, [
                txn.id, txn.user_id, txn.date, txn.customer, txn.email, txn.gross_amount, txn.vat_amount, txn.net_revenue, txn.gateway,
                JSON.stringify({ event: 'charge.success', data: { id: txn.id, amount: txn.gross_amount * 100, customer: { email: txn.email } } })
            ]);
        }
    }
    // Seed default webhook events
    const countEvents = await query.get('SELECT count(*) as count FROM webhook_events');
    const countEvVal = countEvents ? Number(countEvents.count) : 0;
    if (countEvVal === 0) {
        console.log('Seeding webhook events for usr_default and usr_apex...');
        const seedEvents = [
            { id: 'evt_1', user_id: 'usr_default', event: 'charge.success', timestamp: '2 minutes ago', status: 'success', amount: 45000 },
            { id: 'evt_2', user_id: 'usr_default', event: 'charge.success', timestamp: '15 minutes ago', status: 'success', amount: 128500 },
            { id: 'evt_3', user_id: 'usr_default', event: 'refund.processed', timestamp: '1 hour ago', status: 'success', amount: 20000 },
            { id: 'evt_4', user_id: 'usr_apex', event: 'charge.success', timestamp: '5 minutes ago', status: 'success', amount: 95000 },
            { id: 'evt_5', user_id: 'usr_apex', event: 'charge.success', timestamp: '30 minutes ago', status: 'success', amount: 50000 }
        ];
        for (const ev of seedEvents) {
            await query.run(`
        INSERT INTO webhook_events (id, user_id, event, timestamp, status, amount)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [
                ev.id, ev.user_id, ev.event, ev.timestamp, ev.status, ev.amount
            ]);
        }
    }
    // Seed historical tax reports
    const countReports = await query.get('SELECT count(*) as count FROM tax_reports');
    const countRepVal = countReports ? Number(countReports.count) : 0;
    if (countRepVal === 0) {
        console.log('Seeding historical tax reports...');
        const seedReports = [
            { id: 'rep_default_2023', user_id: 'usr_default', year: 2023, turnover: 32450000, expenses: 12150000, assessable_profit: 20300000, levy_owed: 0, status: 'exempt', filed_at: 'June 18, 2024' },
            { id: 'rep_default_2024', user_id: 'usr_default', year: 2024, turnover: 48800000, expenses: 16400000, assessable_profit: 32400000, levy_owed: 0, status: 'exempt', filed_at: 'June 25, 2025' },
            { id: 'rep_apex_2023', user_id: 'usr_apex', year: 2023, turnover: 12450000, expenses: 4150000, assessable_profit: 8300000, levy_owed: 0, status: 'exempt', filed_at: 'June 18, 2024' },
            { id: 'rep_apex_2024', user_id: 'usr_apex', year: 2024, turnover: 15800000, expenses: 5400000, assessable_profit: 10400000, levy_owed: 0, status: 'exempt', filed_at: 'June 25, 2025' }
        ];
        for (const rep of seedReports) {
            await query.run(`
        INSERT INTO tax_reports (id, user_id, year, turnover, expenses, assessable_profit, levy_owed, cit_owed, status, filed_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
      `, [
                rep.id, rep.user_id, rep.year, rep.turnover, rep.expenses, rep.assessable_profit, rep.levy_owed, rep.status, rep.filed_at
            ]);
        }
    }
    // Seed default monthly VAT reports
    const countVatReports = await query.get('SELECT count(*) as count FROM vat_reports');
    const countVatVal = countVatReports ? Number(countVatReports.count) : 0;
    if (countVatVal === 0) {
        console.log('Seeding monthly VAT reports...');
        const seedVatReports = [
            { id: 'vat_default_2026_03', user_id: 'usr_default', month: '2026-03', sales_volume: 8500000, vat_collected: 637500, filed_at: 'Apr 18, 2026', status: 'remitted' },
            { id: 'vat_default_2026_04', user_id: 'usr_default', month: '2026-04', sales_volume: 12000000, vat_collected: 900000, filed_at: 'May 19, 2026', status: 'remitted' },
            { id: 'vat_apex_2026_03', user_id: 'usr_apex', month: '2026-03', sales_volume: 3500000, vat_collected: 262500, filed_at: 'Apr 18, 2026', status: 'remitted' },
            { id: 'vat_apex_2026_04', user_id: 'usr_apex', month: '2026-04', sales_volume: 4000000, vat_collected: 300000, filed_at: 'May 19, 2026', status: 'remitted' }
        ];
        for (const vatRep of seedVatReports) {
            await query.run(`
        INSERT INTO vat_reports (id, user_id, month, sales_volume, vat_collected, filed_at, status)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `, [
                vatRep.id, vatRep.user_id, vatRep.month, vatRep.sales_volume, vatRep.vat_collected, vatRep.filed_at, vatRep.status
            ]);
        }
    }
    console.log('Database initialization complete!');
}
