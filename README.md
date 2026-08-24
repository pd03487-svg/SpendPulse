# 💳 SpendPulse — Monthly Expense & Budget Tracking Platform

> **Modern, offline-first personal and business expense tracking, category budgeting, visual analytics, and 1-click PDF statement generation.**

---

## 🌟 Overview

**SpendPulse** is a high-performance, full-featured financial tracker engineered for web, mobile browsers, and Android PWA / APK deployment. It combines zero-latency client state management with an offline-first hybrid architecture, real-time category budget watchers, interactive financial charts, and professional PDF/CSV export capabilities.

---

## 🚀 Key Features

- **📊 Real-Time Financial Overview**:
  - Net Balance, Monthly Income, Monthly Expenses, and Savings Rate (%)
  - Net Cashflow Interactive Area Chart
  - Quick 3-Second Inline Transaction Entry
  - Top Spending Categories Donut Breakdown
  - Exceeded Budget Alert Banners with instant navigation

- **🎯 Category-Wise Monthly Budgeting**:
  - Set customized monthly spending limits for each category (Housing, Groceries, Dining, Utilities, Subscriptions, etc.)
  - Real-time progress bars with dynamic status indicators:
    - 🟢 **Under Budget** (<80% spent)
    - 🟡 **Warning Threshold** (80–100% spent)
    - 🔴 **Exceeded Budget** (>100% spent)
  - Custom Category Creator: Choose custom icons, colors, and types (Income vs Expense)

- **📝 Transaction Ledger**:
  - Full-text instant search across descriptions, notes, and tags
  - Multi-criteria filtering by Type, Category, and Date (This Month, Last Month, Custom Date Range)
  - Sorting by Date and Amount
  - Bulk selection with batch delete
  - Pagination with configurable page sizes

- **📈 Visual Analytics & Insights**:
  - Multi-month Income vs Expense comparative bar charts
  - Category spending distributions
  - Financial health scoring

- **📄 Statement & Report Studio**:
  - Client-side 1-click **PDF Statement Generator** (`jspdf` + `jspdf-autotable`) with styled headers and transaction tables
  - CSV export for Excel / Google Sheets
  - Full JSON Backup & Restore for seamless device migrations

- **🌍 Multi-Currency & Theming**:
  - Multi-currency support: USD (`$`), EUR (`€`), GBP (`£`), INR (`₹`), JPY (`¥`), CAD (`CA$`), AUD (`AU$`), SGD (`S$`)
  - Dark Mode (`#080c14`) and Light Mode (`#f8fafc`) with instant CSS variable switching
  - Pre-loaded with a realistic 4-month sample dataset

---

## 🏗️ System Architecture

```
+-------------------------------------------------------------------------------+
|                             CLIENT / USER BROWSER                             |
|                                                                               |
|  +-------------------------------------------------------------------------+  |
|  |                           React 18 SPA Layer                            |  |
|  |  +------------------+  +-------------------+  +----------------------+  |  |
|  |  |  Dashboard Page  |  | Transactions Page |  |   Analytics Page     |  |  |
|  |  +------------------+  +-------------------+  +----------------------+  |  |
|  |  |   Budgets Page   |  |   Reports Studio  |  |   Settings Page      |  |  |
|  |  +------------------+  +-------------------+  +----------------------+  |  |
|  +-------------------------------------------------------------------------+  |
|                                      │                                        |
|  +-----------------------------------▼-------------------------------------+  |
|  |                     ExpenseContext (State Engine)                       |  |
|  |  - Real-time Balance & Savings Rate Calculations                        |  |
|  |  - Categorization & Budget Limit Threshold Watcher                      |  |
|  |  - Multi-Currency & Locale Formatter (USD, EUR, GBP, INR, JPY, etc.)     |  |
|  |  - Recharts Visual Data Aggregators                                     |  |
|  |  - jsPDF / AutoTable Client PDF Rendering Engine                        |  |
|  |  - CSV & JSON Backup Serializer                                         |  |
|  +-------------------------------------------------------------------------+  |
|                                      │                                        |
|  +-----------------------------------▼-------------------------------------+  |
|  |                   Local Persistence (localStorage)                      |  |
|  |  - Instant offline availability with automatic schema migration        |  |
|  +-------------------------------------------------------------------------+  |
+-------------------------------------------------------------------------------+
                                       │ (Optional REST Sync)
                                       ▼
+-------------------------------------------------------------------------------+
|                       BACKEND REST SERVICE (FastAPI)                          |
|  - SQLite / SQLAlchemy Models: CategoryModel, TransactionModel, UserSettings |
|  - REST Endpoints: /api/transactions, /api/categories, /api/analytics,      |
|    /api/reports                                                               |
+-------------------------------------------------------------------------------+
```

---

## 🛠️ Quick Start

### 1. Frontend Setup (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
Open **http://localhost:3000** in your browser.

### 2. Backend Setup (FastAPI - Optional)
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
Interactive API documentation will be available at **http://localhost:8000/docs**.

---

## 📱 Mobile APK & PWA Installation
- **PWA**: Open in mobile Safari or Chrome and tap **Add to Home Screen**.
- **Android APK**: Capacitor Android configuration is included in `frontend/android`. Run `./build-apk.sh` to generate the debug APK.

