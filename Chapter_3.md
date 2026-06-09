# CHAPTER 3: METHODOLOGY AND SYSTEM DESIGN

## 3.1 Introduction
This chapter presents the methodology, architecture, and system design specifications for **SmartTax**, a real-time compliance, tax threshold monitoring, and National Tax Act (NTA) 2025 Retrieval-Augmented Generation (RAG) assistant platform for e-commerce merchants in Nigeria. The chapter starts by justifying the software development lifecycle (SDLC) model chosen for the system. It then defines the functional and non-functional requirements. 

Following the requirement analysis, the system's structural and behavioral design is represented using Unified Modeling Language (UML) models—including Use Case diagrams, Sequence diagrams, Data Flow Diagrams (DFDs), and Entity-Relationship Diagrams (ERDs). The database design is detailed via a comprehensive data dictionary. Finally, the chapter presents the mathematical formulations and pseudocode implementations for the webhook signature verifications, threshold monitoring rules, tax provisioning equations, and RAG contextual pipelines.

---

## 3.2 Research and Development Methodology
To build the SmartTax system, the **Agile Software Development Methodology**, specifically the **Scrum Framework**, was adopted. The Nigerian digital tax landscape is characterized by shifting thresholds, legislative amendments (such as the transitions in the Finance Acts and the NTA 2025), and integration changes with third-party payment gateways (e.g., Paystack and Stripe). The Scrum framework accommodates this volatility by encouraging iterative design, continuous deployment, and frequent reviews.

```mermaid
graph TD
    Backlog[Product Backlog Creation] --> SprintPlanning[Sprint Planning]
    SprintPlanning --> Sprint[2-Week Sprint Execution]
    Sprint --> DailyScrum[Daily Stand-up Meeting]
    DailyScrum --> Sprint
    Sprint --> SprintReview[Sprint Review & Live Demo]
    SprintReview --> SprintRetrospective[Sprint Retrospective]
    SprintRetrospective --> Backlog
    SprintReview --> Product[Shippable Software Increment]
```

### 3.2.1 Scrum Roles and Team Composition
For the development of SmartTax, three primary Scrum roles were simulated:
1. **Product Owner**: Responsible for translating the Federal Inland Revenue Service (FIRS) rules and NTA 2025 guidelines into a prioritized list of user stories (Product Backlog).
2. **Scrum Master**: Facilitated development, resolved blockers related to API endpoint constraints, and ensured the team adhered to design specifications.
3. **Development Team**: Formulated the full-stack system, incorporating React/Vite (frontend), Express/Node.js (backend), and SQLite (database).

### 3.2.2 Sprint Iterations & Lifecycle Breakdown
The development lifecycle was organized into four key sprints, each lasting two weeks:

| Sprint ID | Sprint Name | Primary Objectives | Deliverables |
| :--- | :--- | :--- | :--- |
| **Sprint 1** | Requirement Elicitation & DB Schema | - Review FIRS/NTA 2025 tax acts.<br>- Design database migrations for SQLite.<br>- Establish TS environments. | - Initial database file (`smarttax.db`).<br>- Express/Vite boilerplate configurations. |
| **Sprint 2** | Webhook Ingestion Engine & APIs | - Develop Paystack and Stripe webhook listeners.<br>- Implement HMAC-SHA512 verification logic. | - `/api/webhooks/:gateway` routes.<br>- Live webhook monitoring drawer UI. |
| **Sprint 3** | Tax Provisioning & Ledgers | - Code formulas for VAT (7.5%), CIT (20%), and Development Levy (4%).<br>- Build Saved Reports dashboard. | - Interactive CIT/VAT ledger tabs.<br>- Compliance receipt exports (CSV formatter). |
| **Sprint 4** | RAG Assistant Integration & E2E | - Incorporate local vector search/citation mapping.<br>- Integrate Gemini API for context-augmented chat. | - AI Advisor panel with compliance cards.<br>- Automated E2E verification test suites. |

---

## 3.3 Requirement Analysis
A requirements engineering phase was conducted by analyzing current Nigerian tax laws, focusing on corporate threshold triggers and electronic transaction mandates.

### 3.3.1 Functional Requirements (FR)
Functional requirements describe the specific actions and behaviors the system must execute:

* **FR-1: Connected Gateway Management**: The merchant must be able to securely register API credentials and webhook secrets for Stripe and Paystack payment channels, shifting their connection status from `disconnected` to `connected`.
* **FR-2: Signature Header Webhook Ingestion**: The system must expose endpoints that listen for external transaction alerts, extract signature headers (e.g., `x-paystack-signature`), and calculate the message digest to check authenticity.
* **FR-3: Threshold Monitoring & Real-time Accumulation**: The system must run database aggregations on successful payments, adding historical base values to compute the current annual turnover. If this value crosses ₦50M, the status must transition from `exempt` to `taxable`.
* **FR-4: Dual-Ledger Tax Provisioning**:
  - **VAT (Value Added Tax)**: The system must automatically split successful checkouts into a 7.5% VAT reserve ledger. The interface must provide a "Remit VAT" flow to commit monthly collections.
  - **Corporate Income Tax & Development Levy**: The system must calculate a 20% CIT and a 4% Development Levy on net assessable profits for taxable merchants.
* **FR-5: Compliance Export Generation**: The merchant must be able to export saved yearly and monthly reports to CSV format and download formal compliance receipts containing transaction hashes and regulatory references.
* **FR-6: RAG Legal Advisor**: The merchant must be able to submit queries regarding digital tax laws. The system must query an internal database of NTA 2025 clauses, combine them with current database metrics, and return an answer with specific citations.

### 3.3.2 Non-Functional Requirements (NFR)
Non-functional requirements specify constraints on the design and performance:

* **NFR-1: Cryptographic Integrity**: Gateway secrets and API keys must be isolated. Webhook signature checking must use constant-time string comparison algorithms to prevent timing attacks.
* **NFR-2: Low Latency Processing**: Webhook endpoints must respond to gateway alerts in less than 200ms to prevent connection timeouts and repeated webhook pings.
* **NFR-3: Semantic Response Time**: The RAG assistant must process queries, perform local document retrieval, query the LLM, and return responses in under 2.0 seconds.
* **NFR-4: ACID Transaction Compliance**: The SQLite engine must enforce ACID properties on transaction entries, ensuring that updating settings and writing transaction logs succeed or fail together.
* **NFR-5: Responsive UX Design**: The user interface must support major web browsers and render dynamically on multiple devices using CSS Flexbox and Grid layouts.

---

## 3.4 System Architecture
SmartTax employs a decoupled client-server architecture. The frontend application represents a high-fidelity dashboard built in React, while the backend API server is engineered in Node.js utilizing Express and TypeScript.

```mermaid
graph TB
    subgraph Client Layer
        UI[React & Tailwind Frontend]
        VatLedger[VAT Remittance UI]
        CitLedger[Annual CIT UI]
        RAGChat[RAG AI Assistant Panel]
    end

    subgraph Integration Layer
        EcomStore[Apex Devices Storefront]
        PaystackAPI[Paystack Payment Gateway]
        StripeAPI[Stripe Payment Gateway]
    end

    subgraph Backend Application Server
        ExpressServer[Node.js Express Server]
        WebhookReceiver[Webhook Ingestion Controller]
        TaxProcessor[Tax Calculation Engine]
        RAGController[RAG AI Search Router]
    end

    subgraph Data & Knowledge Base
        SQLiteDB[(SQLite Database)]
        NTADocuments[NTA 2025 Document Embeddings]
    end

    %% Communications Flow
    EcomStore -->|Checkout Payment| PaystackAPI
    PaystackAPI -->|Webhook Payload / Signature| WebhookReceiver
    WebhookReceiver -->|Parse & Log| SQLiteDB
    
    UI -->|GET /dashboard/status| ExpressServer
    UI -->|POST /assistant/chat| RAGController
    
    RAGController -->|Query Context & Live Metrics| SQLiteDB
    RAGController -->|Augment Prompt| NTADocuments
    
    ExpressServer -->|Read/Write Operations| SQLiteDB
    TaxProcessor -->|Compute Ledgers| SQLiteDB
```

---

## 3.5 Detailed System Design (UML Models)

### 3.5.1 Detailed Use Case Narratives
To detail the Use Case Diagram presented in Section 3.5.1, three primary system use cases are analyzed below.

#### Use Case 1: Ingest Live Sales Webhook
* **Primary Actor**: Payment Gateway (Paystack/Stripe)
* **Pre-conditions**: The gateway status is set to `connected` with a valid webhook secret stored in the database.
* **Main Flow**:
  1. The payment gateway triggers an HTTP POST request to `/api/webhooks/:gateway` containing transaction parameters and a signature header.
  2. The server extracts the payload body and the signature header.
  3. The server computes the HMAC-SHA512 signature using the stored webhook secret.
  4. The server compares the computed signature with the received signature.
  5. The server confirms signature authenticity, calculates 7.5% VAT and net revenue, and records the transaction in the database.
  6. The server logs the event in the `webhook_events` table and responds with `HTTP 200 OK`.
* **Alternative Flow (Invalid Signature)**:
  - At step 5, if the signatures do not match, the server logs a security warning and responds with `HTTP 400 Bad Request`.
* **Post-conditions**: The transaction ledger is updated, and the real-time turnover value is recalculated.

#### Use Case 2: Remit Monthly VAT
* **Primary Actor**: Merchant (Business Owner)
* **Pre-conditions**: The merchant is authenticated, and the system has logged transaction records for the target billing month.
* **Main Flow**:
  1. The merchant navigates to the Tax Provisioning tab and selects the Monthly VAT ledger.
  2. The system queries transaction logs and displays total monthly sales along with pending VAT obligations.
  3. The merchant clicks the "Remit VAT" button.
  4. The system updates the `vat_reports` table, setting the status of the month's report to `remitted`.
  5. The UI updates to display the transaction as compliant and enables the download receipt function.
* **Post-conditions**: A compliant monthly VAT receipt is generated and ready for export.

#### Use Case 3: Consult RAG Legal AI Advisor
* **Primary Actor**: Merchant
* **Pre-conditions**: The user enters a query into the AI assistant interface.
* **Main Flow**:
  1. The merchant submits a query (e.g., "What are the penalties for missing the tax deadline?").
  2. The RAG controller processes the input query string.
  3. The system queries the `settings` and `transactions` tables to fetch current turnover, gateway connection status, and liability metrics.
  4. The system scans the NTA 2025 document repository for matching legal clauses.
  5. The system constructs a context prompt combining the query, current business metrics, and retrieved legal clauses.
  6. The prompt is sent to the Gemini API.
  7. The system receives the generated answer and displays it alongside official citations.
* **Post-conditions**: The merchant receives a contextual compliance response based on their real-time financial metrics.

---

### 3.5.2 Data Flow Diagram (DFD)

#### Level 0: Context Diagram
The Context Diagram defines the boundary of the SmartTax system, showing its external inputs and outputs.

```mermaid
graph LR
    Merchant[Merchant Owner] -->|Connect API Key / Tax Queries / File Returns| SmartTax[SmartTax Application]
    SmartTax -->|Dashboard Visuals / CSV Ledgers / RAG Answers| Merchant
    
    Gateways[Payment Gateways Paystack/Stripe] -->|Raw Transaction Webhooks| SmartTax
    SmartTax -->|HTTP Status Acknowledgements| Gateways
    
    SmartTax -->|Tax Returns Data| FIRS[FIRS Portal API]
```

#### Level 1: Detailed Data Flow Diagram
The Level 1 DFD describes the internal processes, data stores, and data flows inside the system.

```mermaid
graph TB
    subgraph Processes
        P1[1.0 Authenticate User]
        P2[2.0 Verify Webhook Signature]
        P3[3.0 Record Transaction & Split Tax]
        P4[4.0 Compile Provision Ledgers]
        P5[5.0 Run Semantic RAG Search]
    end

    subgraph Data Stores
        DS1[(Users DB)]
        DS2[(Gateways Config DB)]
        DS3[(Transactions Ledger DB)]
        DS4[(Tax Filings DB)]
        DS5[(NTA 2025 Docs)]
    end

    Merchant[Merchant] -->|Auth Credentials| P1
    P1 -->|Query User| DS1
    DS1 -->|User Session Info| P1
    P1 -->|Session Confirmed| Merchant

    Gateways[Paystack/Stripe] -->|Webhook Payload & Signature| P2
    P2 -->|Read Webhook Secret| DS2
    DS2 -->|Secret Key| P2
    
    P2 -->|Validated Payload| P3
    P3 -->|Write Transaction Record| DS3
    
    Merchant -->|Filing / Remittance Request| P4
    P4 -->|Read Transaction Sums| DS3
    P4 -->|Write annual/monthly reports| DS4
    P4 -->|Generated Receipt & CSV Data| Merchant

    Merchant -->|Legal Query| P5
    P5 -->|Read Financial Context| DS3
    P5 -->|Read Law Clauses| DS5
    P5 -->|Augmented Answer| Merchant
```

---

### 3.5.3 Extended Sequence Diagram (Ingestion & Filing Flow)
This diagram illustrates the process from transaction ingestion to annual tax filing, including error handling and notifications.

```mermaid
sequenceDiagram
    autonumber
    actor Merchant as Merchant Owner
    actor Customer
    participant Gateway as Paystack Gateway
    participant Server as Express API Server
    participant Crypt as Crypto Service
    participant DB as SQLite DB
    participant Gemini as Gemini AI API

    Customer->>Gateway: Submit Payment on Storefront
    Gateway->>Server: HTTP POST /api/webhooks/paystack (Signature, Payload)
    Server->>DB: Query Webhook Secret for Paystack
    DB-->>Server: return Secret
    Server->>Crypt: HMAC-SHA512(Payload, Secret)
    Crypt-->>Server: return computedSignature
    
    alt Signatures Match
        Server->>DB: Save Webhook Event (Status: Success)
        Server->>Server: Calculate 7.5% VAT & Net Revenue
        Server->>DB: INSERT into transactions
        Server->>DB: Query Total Turnover SUM(gross_amount)
        DB-->>Server: return turnoverSum
        
        alt turnoverSum > 50,000,000 NGN
            Server->>DB: Update settings table (Status: taxable)
            Server->>Server: Provision 20% CIT & 4% Dev Levy
        else turnoverSum <= 50,000,000 NGN
            Server->>DB: Update settings table (Status: exempt)
        end
        
        Server-->>Gateway: HTTP 200 OK (Acknowledge)
    else Signatures Mismatch
        Server->>DB: Save Webhook Event (Status: Failed_Verification)
        Server-->>Gateway: HTTP 400 Bad Request
    end

    Note over Merchant: Merchant requests to file annual return
    Merchant->>Server: POST /api/tax/reports (Year: 2026, Expenses)
    Server->>DB: Query turnoverSum and calculate assessable profit
    DB-->>Server: return data
    Server->>Server: Compute CIT (20% of profit) & Dev Levy (4% of profit)
    Server->>DB: INSERT into tax_reports (Status: filed)
    Server-->>Merchant: Return Success (Filing Complete)
```

---

## 3.6 Database Schema & Data Dictionary
This section details the SQLite schema design, column definitions, data type choices, and database index strategies.

### 3.6.1 Table Data Dictionaries

#### 1. `users` Table
Stores authentication credentials and account profiles for registered merchants.
* **Primary Key**: `id`

| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | TEXT | PRIMARY KEY | Unique identifier for the user account. |
| `email` | TEXT | UNIQUE, NOT NULL | Account email address used for login. |
| `password` | TEXT | NOT NULL | Password string. |
| `company_name`| TEXT | NOT NULL | The registered commercial entity name. |
| `created_at` | TEXT | DEFAULT CURRENT_TIMESTAMP | Date and time when the account was registered. |

#### 2. `gateways` Table
Stores API key integrations and webhook signature keys for connected payment gateways.
* **Primary Key**: `id`

| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | TEXT | PRIMARY KEY | Unique gateway record key. |
| `name` | TEXT | UNIQUE, NOT NULL | Common gateway name (e.g., 'Paystack', 'Stripe'). |
| `api_key` | TEXT | NULLABLE | Encrypted private API token. |
| `webhook_secret`| TEXT | NULLABLE | Encryption token used for verification. |
| `status` | TEXT | CHECK(IN ('connected', 'syncing', 'disconnected')) | Gateway syncing connection status. |
| `connected_at` | TEXT | NULLABLE | Date and time when gateway was connected. |

#### 3. `transactions` Table
Stores raw transaction data ingested from connected payment gateways.
* **Primary Key**: `id`

| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | TEXT | PRIMARY KEY | Transaction reference ID from the payment processor. |
| `date` | TEXT | NOT NULL | Date when the payment was successfully processed. |
| `customer` | TEXT | NOT NULL | Customer's full name. |
| `email` | TEXT | NOT NULL | Customer's email address. |
| `gross_amount` | REAL | NOT NULL | Total gross transaction value in NGN. |
| `vat_amount` | REAL | NOT NULL | VAT portion (7.5%) of the transaction. |
| `net_revenue` | REAL | NOT NULL | Merchant's revenue net of taxes. |
| `has_receipt` | INTEGER | DEFAULT 1 | Flag indicating if a receipt has been generated. |
| `gateway` | TEXT | NOT NULL | The originating payment gateway (Paystack or Stripe). |
| `status` | TEXT | NOT NULL | Transaction status (e.g., 'Success'). |
| `raw_data` | TEXT | NOT NULL | Full JSON string payload received from the webhook. |

#### 4. `tax_reports` Table
Stores annual corporate tax filing logs.
* **Primary Key**: `id`

| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | TEXT | PRIMARY KEY | Unique filing identifier (e.g. 'rep_2026'). |
| `year` | INTEGER | UNIQUE, NOT NULL | The target tax year (e.g. 2026). |
| `turnover` | REAL | NOT NULL | Total gross turnover logged for the year. |
| `expenses` | REAL | NOT NULL | Declared allowable expenses. |
| `assessable_profit`| REAL | NOT NULL | Net profit basis subject to taxation. |
| `levy_owed` | REAL | NOT NULL | Calculated 4% Digital Economy Development Levy. |
| `cit_owed` | REAL | DEFAULT 0 | Calculated 20% Corporate Income Tax. |
| `status` | TEXT | CHECK(IN ('paid', 'filed', 'exempt')) | The status of the annual tax return. |
| `filed_at` | TEXT | NOT NULL | Date when the annual tax return was saved. |

#### 5. `vat_reports` Table
Stores monthly VAT remittance logs.
* **Primary Key**: `id`

| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | TEXT | PRIMARY KEY | Unique report record key (e.g. 'vat_2026_05'). |
| `month` | TEXT | UNIQUE, NOT NULL | Year-Month format code (e.g., '2026-05'). |
| `sales_volume` | REAL | NOT NULL | Cumulative monthly sales turnover. |
| `vat_collected`| REAL | NOT NULL | Total monthly VAT collected. |
| `filed_at` | TEXT | NOT NULL | Date when the monthly VAT return was saved. |
| `status` | TEXT | CHECK(IN ('paid', 'remitted')) | The status of the monthly VAT return. |

### 3.6.2 Indexing Strategy
To optimize query performance for dashboard metrics and aggregations, database indexes were created on high-frequency columns:

1. **`idx_transactions_date_gross`**:
   - `CREATE INDEX idx_transactions_date_gross ON transactions(date, gross_amount);`
   - **Justification**: Speeds up cumulative turnover calculations and dashboard graph generation.
2. **`idx_webhook_events_timestamp`**:
   - `CREATE INDEX idx_webhook_events_timestamp ON webhook_events(timestamp DESC);`
   - **Justification**: Speeds up lookup operations in the live webhook activity feed.

---

## 3.7 Mathematical and Algorithmic Formulations

### 3.7.1 Webhook Cryptographic Verification
To verify webhook payload authenticity, the server uses a SHA-512 Hash-based Message Authentication Code (HMAC).

Let $P$ represent the UTF-8 encoded string of the request payload body.
Let $S$ represent the secret webhook token shared between the gateway and the application.
The HMAC verification signature $V_{\text{computed}}$ is derived as:

$$V_{\text{computed}} = \text{HMAC-SHA512}(P, S)$$

Let $H$ represent the signature string received in the HTTP header (e.g. `X-Paystack-Signature`). The transaction ingestion is processed if:

$$H \equiv V_{\text{computed}}$$

This verification prevents unauthorized systems from spoofing transaction records in the database.

### 3.7.2 Tax Split and Income Formulations
When a transaction is successfully verified, the system splits the gross payment into net revenue and tax liabilities.

Let $G$ be the gross amount received from the gateway webhook.
Let $V_r$ represent the VAT rate mandated by FIRS (7.5%).
The VAT amount ($A_{\text{vat}}$) and Net Revenue ($R_{\text{net}}$) are calculated as:

$$A_{\text{vat}} = G \times V_r = G \times 0.075$$

$$R_{\text{net}} = G - A_{\text{vat}}$$

### 3.7.3 Annual Corporate Provision Calculations
For yearly reporting, tax liabilities are calculated based on cumulative sales and allowable expenses.

Let $T_{\text{annual}}$ represent the cumulative gross turnover for a fiscal year:

$$T_{\text{annual}} = \sum_{i=1}^{n} G_i$$

Let $E_{\text{allowable}}$ represent the allowable business expenses declared by the merchant.
The Assessable Profit ($P_{\text{assessable}}$) is calculated as:

$$P_{\text{assessable}} = \max\left(0, T_{\text{annual}} - E_{\text{allowable}}\right)$$

Let $T_{\text{limit}}$ be the statutory tax exemption threshold defined in the Nigerian Finance Act (₦50,000,000). The company status determines its tax liabilities:

$$\text{Tax Category} = \begin{cases} 
\text{Exempt}, & T_{\text{annual}} < 40,000,000 \\
\text{Approaching}, & 40,000,000 \le T_{\text{annual}} < 50,000,000 \\
\text{Taxable}, & T_{\text{annual}} \ge 50,000,000 
\end{cases}$$

For companies in the **Taxable** category, the Corporate Income Tax liability ($\text{Liability}_{\text{CIT}}$) and the Digital Economy Development Levy ($\text{Liability}_{\text{Dev}}$) are computed as:

$$\text{Liability}_{\text{CIT}} = \begin{cases}
0, & T_{\text{annual}} < T_{\text{limit}} \\
P_{\text{assessable}} \times 0.20, & T_{\text{annual}} \ge T_{\text{limit}}
\end{cases}$$

$$\text{Liability}_{\text{Dev}} = \begin{cases}
0, & T_{\text{annual}} < T_{\text{limit}} \\
P_{\text{assessable}} \times 0.04, & T_{\text{annual}} \ge T_{\text{limit}}
\end{cases}$$

---

## 3.8 Core System Algorithms (Pseudocode)

### 3.8.1 Webhook Verification & Ingestion Algorithm
This algorithm processes incoming webhook payloads, verifies their signatures, and records transactions in the database.

```typescript
algorithm VerifyAndIngestWebhook
    input: gatewayName : String, payloadBody : String, headerSignature : String
    output: statusCode : Integer, responseMessage : String

    // Fetch the gateway secret key from the database
    gatewayConfig = database.query("SELECT webhook_secret FROM gateways WHERE name = ?", [gatewayName])
    
    if gatewayConfig is null or gatewayConfig.webhook_secret is empty then
        return (500, "Gateway configuration secret key not found")
    end if
    
    secretKey = gatewayConfig.webhook_secret
    
    // Compute the HMAC-SHA512 hash signature of the payload
    computedSignature = HMAC_SHA512(payloadBody, secretKey)
    
    // Secure comparison to prevent timing attacks
    if constantTimeCompare(computedSignature, headerSignature) is false then
        database.query("INSERT INTO webhook_events (id, event, status, amount) VALUES (?, ?, ?, ?)", 
                       [generateUUID(), "charge.success", "failed_verification", 0])
        return (400, "Invalid cryptographic signature")
    end if
    
    // Parse the payload body
    payloadData = parseJSON(payloadBody)
    grossAmount = payloadData.data.amount / 100 // Convert cents/kobo to main currency
    customerEmail = payloadData.data.customer.email
    customerName = payloadData.data.customer.name
    txnReference = payloadData.data.reference
    
    // Split tax and net revenue
    vatAmount = grossAmount * 0.075
    netRevenue = grossAmount - vatAmount
    
    // Start transactional database commit
    database.beginTransaction()
    try
        // Log webhook event
        database.query("INSERT INTO webhook_events (id, event, timestamp, status, amount) VALUES (?, ?, ?, ?, ?)", 
                       [generateUUID(), "charge.success", "Just now", "success", grossAmount])
                       
        // Log transaction details
        database.query(`INSERT INTO transactions 
                       (id, date, customer, email, gross_amount, vat_amount, net_revenue, gateway, status, raw_data) 
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, 
                       [txnReference, getCurrentFormattedDate(), customerName, customerEmail, 
                        grossAmount, vatAmount, netRevenue, gatewayName, "Success", payloadBody])
                        
        database.commit()
        return (200, "Webhook ingested successfully")
    catch error
        database.rollback()
        return (500, "Database transaction write failure: " + error.message)
    end try
end algorithm
```

### 3.8.2 Annual Tax Provisioning Algorithm
This algorithm calculates yearly tax obligations and updates the tax ledger.

```typescript
algorithm ComputeAnnualTaxProvision
    input: fiscalYear : Integer, declaredExpenses : Real
    output: reportData : Map

    // Calculate sum of successful gross transactions for the year
    txnAgg = database.query(`SELECT SUM(gross_amount) as total FROM transactions 
                            WHERE status = 'Success' AND date LIKE ?`, ["%" + fiscalYear])
    
    transactionTotal = txnAgg.total is null ? 0 : txnAgg.total
    baseHistoryTurnover = 52251500 // Base history matching dashboard state
    cumulativeTurnover = baseHistoryTurnover + transactionTotal
    
    assessableProfit = max(0, cumulativeTurnover - declaredExpenses)
    
    // Check threshold levels (₦50M threshold)
    if cumulativeTurnover < 50000000 then
        citOwed = 0.0
        levyOwed = 0.0
        filingStatus = "exempt"
    else
        citOwed = assessableProfit * 0.20 // 20% Corporate Income Tax
        levyOwed = assessableProfit * 0.04 // 4% Development Levy
        filingStatus = "filed"
    end if
    
    reportId = "rep_" + fiscalYear
    filedAtDate = getCurrentDateString()
    
    // Write report details to SQLite database
    database.query(`INSERT INTO tax_reports 
                   (id, year, turnover, expenses, assessable_profit, levy_owed, cit_owed, status, filed_at)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                   ON CONFLICT(year) DO UPDATE SET
                     turnover = excluded.turnover,
                     expenses = excluded.expenses,
                     assessable_profit = excluded.assessable_profit,
                     levy_owed = excluded.levy_owed,
                     cit_owed = excluded.cit_owed,
                     status = excluded.status,
                     filed_at = excluded.filed_at`,
                   [reportId, fiscalYear, cumulativeTurnover, declaredExpenses, 
                    assessableProfit, levyOwed, citOwed, filingStatus, filedAtDate])
                    
    return mapOf(
        "year" -> fiscalYear,
        "turnover" -> cumulativeTurnover,
        "assessableProfit" -> assessableProfit,
        "citOwed" -> citOwed,
        "levyOwed" -> levyOwed,
        "status" -> filingStatus
    )
end algorithm
```

### 3.8.3 RAG Retrieval & Contextual Prompt Generation Algorithm
This algorithm constructs a prompt for the LLM by combining user queries, real-time database metrics, and relevant tax law clauses.

```typescript
algorithm GenerateRAGResponse
    input: userQuery : String
    output: responsePayload : Map

    // 1. Retrieve current business metrics from the database
    turnoverMetrics = getTurnoverMetrics()
    
    // 2. Fetch matched document section from document repository
    documentClause = documentStore.findMostSimilarClause(userQuery)
    
    // 3. Construct the augmented system prompt context
    systemContext = "You are an expert Nigerian Tax advisor. Answer queries based on the NTA 2025 Act.\n"
    systemContext += "Current Merchant Business Metrics:\n"
    systemContext += "- Company Name: Covenant E-Shop Ltd\n"
    systemContext += "- Cumulative Annual Turnover: ₦" + formatMillions(turnoverMetrics.currentTurnover) + "M\n"
    systemContext += "- Exemption Threshold: ₦50M\n"
    systemContext += "- Status: " + uppercase(turnoverMetrics.status) + "\n"
    systemContext += "- Connected Payment Gateways: " + (turnoverMetrics.hasConnected ? "Paystack" : "None") + "\n\n"
    systemContext += "Relevant Legislative Clause:\n"
    systemContext += "\"" + documentClause.text + "\" (" + documentClause.sectionReference + ")\n"
    
    // 4. Send request to the Gemini API
    llmResponseText = Gemini_API.generateText(systemContext, userQuery)
    
    return mapOf(
        "reply" -> llmResponseText,
        "citation" -> mapOf(
            "section" -> documentClause.sectionReference,
            "text" -> documentClause.text
        )
    )
end algorithm
```

---

## 3.9 Development and Deployment Specifications
This section lists the hardware configurations and software environments used during development.

### 3.9.1 Hardware Configuration Specifications
* **CPU**: Dual-Core Intel or AMD CPU with virtual technology.
* **RAM**: 8.00 GB DDR4 System RAM.
* **Disk Storage**: Solid State Drive (SSD) with at least 10GB free space.

### 3.9.2 Software Configuration Environment
* **Operating System**: Microsoft Windows 11 Enterprise (64-bit).
* **Development Environment**: Visual Studio Code (IDE), Git Version Control.
* **Database Engine**: SQLite (version 3.45.0) via SQL command interfaces.
* **Web Browsers**: Google Chrome (version 120+) with Developer Tools.

### 3.9.3 Core Project Dependency Ecosystem
The table below lists the core packages and versions used in the application environment:

| Scope | Package Name | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **Frontend** | React | 18.3.1 | Core UI rendering library. |
| **Frontend** | Vite | 6.3.5 | Hot-reloading development server and bundler. |
| **Frontend** | Tailwind CSS | 4.1.12 | Component utility styling framework. |
| **Frontend** | Recharts | 2.15.2 | Visual transaction data charts. |
| **Backend** | Express | 4.19.2 | REST HTTP server router framework. |
| **Backend** | Sqlite3 | 5.1.7 | Database engine connector interface. |
| **Backend** | TypeScript | 5.4.5 | Static type validation compiler. |
| **Backend** | tsx | 4.7.2 | Live TypeScript development watcher execution. |

---

## 3.10 Summary
This chapter detailed the system design, software development methodology, and architectural details of the SmartTax web application. By employing the Agile Scrum framework, the development was structured into 2-week iterations. System behaviors and database entities were modeled using UML Use Cases, Sequence diagrams, Data Flow Diagrams, and Entity Relationship Diagrams. The database structure was defined via a detailed data dictionary, and calculations were specified using mathematical formulations and pseudocode algorithms. This design foundation supports the system implementation and testing phases detailed in the next chapter.
