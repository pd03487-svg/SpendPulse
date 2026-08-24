import React, { useState } from 'react'
import { useOutletContext, Link } from 'react-router-dom'
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  PiggyBank,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  Calendar,
  AlertTriangle,
  ChevronRight,
  ReceiptText,
  Clock,
  Sparkles,
  ArrowRight,
  Target,
  FileSpreadsheet,
  CheckCircle2,
  DollarSign,
  Layers,
  BarChart3
} from 'lucide-react'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import { useExpense } from '../context/ExpenseContext'
import CategoryIcon from '../components/common/CategoryIcon'

export default function DashboardPage() {
  const { onOpenAddModal, onOpenEditModal } = useOutletContext()
  const {
    metrics,
    monthlyStats,
    categoryStats,
    transactions,
    deleteTransaction,
    formatAmount,
    getCategory,
    currentMonthBudgets,
    currency,
    categories,
    addTransaction,
    resetToDemoData,
  } = useExpense()

  // Quick Inline Add state
  const [quickTitle, setQuickTitle] = useState('')
  const [quickAmount, setQuickAmount] = useState('')
  const [quickType, setQuickType] = useState('expense')

  const handleQuickAdd = (e) => {
    e.preventDefault()
    if (!quickTitle.trim() || !quickAmount || Number(quickAmount) <= 0) return

    const defaultCat = categories.find((c) => c.type === quickType) || categories[0]
    addTransaction({
      title: quickTitle.trim(),
      amount: parseFloat(quickAmount),
      type: quickType,
      categoryId: defaultCat?.id || 'cat_misc',
      date: new Date().toISOString().split('T')[0],
      paymentMethod: 'Credit Card',
      tags: ['Quick Add'],
    })

    setQuickTitle('')
    setQuickAmount('')
  }

  // Recent 6 transactions
  const recentTransactions = transactions.slice(0, 6)

  // Exceeded budgets warning
  const exceededBudgets = currentMonthBudgets.filter((b) => b.status === 'exceeded')

  // Top 5 Expense Categories for Donut Chart
  const topExpenseCategories = categoryStats.expenses.slice(0, 5)
  const otherExpenseTotal = categoryStats.expenses
    .slice(5)
    .reduce((acc, curr) => acc + curr.total, 0)

  const donutData = [...topExpenseCategories]
  if (otherExpenseTotal > 0) {
    donutData.push({
      categoryId: 'other',
      name: 'Other Categories',
      color: '#64748b',
      total: otherExpenseTotal,
      percentage: ((otherExpenseTotal / (metrics.totalExpense || 1)) * 100).toFixed(1),
    })
  }

  const isMobile = window.innerWidth <= 900
  const hasTransactions = transactions.length > 0

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      {/* Over-Budget Alert Banner */}
      {exceededBudgets.length > 0 && (
        <div
          style={{
            background: 'var(--expense-light)',
            border: '1px solid rgba(255, 59, 48, 0.2)',
            borderRadius: 'var(--radius-lg)',
            padding: '1.1rem 1.4rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--expense-light)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--expense)',
                flexShrink: 0,
              }}
            >
              <AlertTriangle size={20} />
            </div>
            <div>
              <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.95rem' }}>
                Monthly Budget Limit Exceeded in {exceededBudgets.length} {exceededBudgets.length === 1 ? 'Category' : 'Categories'}
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                {exceededBudgets.map((b) => `${b.name} (${formatAmount(b.spent)} / ${formatAmount(b.budget)})`).join(', ')}
              </div>
            </div>
          </div>
          <Link to="/budgets" className="btn btn-sm btn-danger" style={{ flexShrink: 0 }}>
            Adjust Budgets →
          </Link>
        </div>
      )}

      {/* Top Metric Cards */}
      <div className="stat-grid">
        {/* Net Balance */}
        <div className="stat-card balance">
          <div className="stat-top">
            <span className="stat-label">Net Balance</span>
            <div className="stat-icon" style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}>
              <Wallet size={20} />
            </div>
          </div>
          <div className="stat-value" style={{ color: metrics.netBalance >= 0 ? 'var(--text-primary)' : 'var(--expense)' }}>
            {formatAmount(metrics.netBalance)}
          </div>
          <div className="stat-meta">
            <span className={`stat-trend ${metrics.netBalance >= 0 ? 'positive' : 'negative'}`}>
              {metrics.netBalance >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
              {metrics.savingsRate.toFixed(1)}% savings rate
            </span>
            <span>{hasTransactions ? 'all-time cash flow' : 'awaiting first entry'}</span>
          </div>
        </div>

        {/* Total Income */}
        <div className="stat-card income">
          <div className="stat-top">
            <span className="stat-label">Total Income</span>
            <div className="stat-icon" style={{ backgroundColor: 'var(--income-light)', color: 'var(--income)' }}>
              <TrendingUp size={20} />
            </div>
          </div>
          <div className="stat-value" style={{ color: 'var(--income)' }}>
            +{formatAmount(metrics.totalIncome)}
          </div>
          <div className="stat-meta">
            <span className="stat-trend positive">
              <ArrowUpRight size={14} />
              Inflow
            </span>
            <span>{transactions.filter((t) => t.type === 'income').length} total deposits</span>
          </div>
        </div>

        {/* Total Expenses */}
        <div className="stat-card expense">
          <div className="stat-top">
            <span className="stat-label">Total Expenses</span>
            <div className="stat-icon" style={{ backgroundColor: 'var(--expense-light)', color: 'var(--expense)' }}>
              <TrendingDown size={20} />
            </div>
          </div>
          <div className="stat-value" style={{ color: 'var(--expense)' }}>
            -{formatAmount(metrics.totalExpense)}
          </div>
          <div className="stat-meta">
            <span className="stat-trend negative">
              <ArrowDownRight size={14} />
              Outflow
            </span>
            <span>{transactions.filter((t) => t.type === 'expense').length} payments</span>
          </div>
        </div>

        {/* Savings Health */}
        <div className="stat-card budget">
          <div className="stat-top">
            <span className="stat-label">Savings Health</span>
            <div className="stat-icon" style={{ backgroundColor: 'var(--info-light)', color: 'var(--info)' }}>
              <PiggyBank size={20} />
            </div>
          </div>
          <div className="stat-value" style={{ color: 'var(--info)' }}>
            {metrics.savingsRate.toFixed(1)}%
          </div>
          <div className="stat-meta">
            <div className="progress-bar-bg" style={{ flex: 1, height: 6 }}>
              <div
                className="progress-bar-fill"
                style={{
                  width: `${Math.min(metrics.savingsRate, 100)}%`,
                  backgroundColor: 'var(--info)',
                }}
              />
            </div>
            <span>target &gt; 20%</span>
          </div>
        </div>
      </div>

      {/* Quick Add Bar */}
      <div
        className="card"
        style={{
          padding: '1.1rem 1.4rem',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: '1rem',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: 'var(--primary)' }} />
          <span style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            ⚡ Instant 3-Second Entry
          </span>
        </div>

        <form
          onSubmit={handleQuickAdd}
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '0.75rem',
            flex: 1,
            justifyContent: 'flex-end',
          }}
        >
          <div
            style={{
              display: 'flex',
              backgroundColor: 'var(--bg-primary)',
              borderRadius: 'var(--radius-md)',
              padding: '0.2rem',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <button
              type="button"
              onClick={() => setQuickType('expense')}
              style={{
                padding: '0.35rem 0.75rem',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.8rem',
                fontWeight: 600,
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                backgroundColor: quickType === 'expense' ? 'var(--expense)' : 'transparent',
                color: quickType === 'expense' ? '#ffffff' : 'var(--text-secondary)',
              }}
            >
              Expense
            </button>
            <button
              type="button"
              onClick={() => setQuickType('income')}
              style={{
                padding: '0.35rem 0.75rem',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.8rem',
                fontWeight: 600,
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                backgroundColor: quickType === 'income' ? 'var(--income)' : 'transparent',
                color: quickType === 'income' ? '#ffffff' : 'var(--text-secondary)',
              }}
            >
              Income
            </button>
          </div>

          <input
            type="text"
            placeholder="Title / Merchant (e.g. Starbucks)"
            value={quickTitle}
            onChange={(e) => setQuickTitle(e.target.value)}
            className="form-input"
            style={{ width: isMobile ? '100%' : '240px', padding: '0.5rem 0.85rem' }}
          />

          <div className="input-with-icon" style={{ width: isMobile ? '100%' : '140px' }}>
            <DollarSign size={16} />
            <input
              type="number"
              step="any"
              placeholder={`0.00`}
              value={quickAmount}
              onChange={(e) => setQuickAmount(e.target.value)}
              className="form-input"
              style={{ padding: '0.5rem 0.85rem 0.5rem 2.2rem', fontFamily: 'var(--font-mono)' }}
            />
          </div>

          <button
            type="submit"
            className={`btn ${quickType === 'income' ? 'btn-success' : 'btn-danger'} btn-sm`}
            style={{ padding: '0.55rem 1.1rem' }}
            disabled={!quickTitle || !quickAmount}
          >
            <Plus size={16} />
            <span>Record</span>
          </button>
        </form>
      </div>

      {/* If Clean Slate / 0 Transactions, Show Welcome Onboarding Launchpad */}
      {!hasTransactions ? (
        <div
          className="card"
          style={{
            padding: '2.5rem 2rem',
            textAlign: 'center',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: '-60px',
              left: '50%',
              transform: 'translateX(-50%)',
              width: '320px',
              height: '160px',
              background: 'radial-gradient(circle, rgba(0, 122, 255, 0.08) 0%, rgba(0, 122, 255, 0) 70%)',
              pointerEvents: 'none',
            }}
          />

          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 'var(--radius-lg)',
              background: 'linear-gradient(135deg, #007AFF 0%, #5AC8FA 100%)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              boxShadow: 'var(--shadow-md)',
              marginBottom: '1rem',
            }}
          >
            <Sparkles size={28} />
          </div>

          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.4rem' }}>
            Welcome to Your Monthly Financial Control Center
          </h2>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '580px', margin: '0 auto 2rem auto', fontSize: '0.92rem' }}>
            Your ledger is clean and ready. Start building your financial habit by logging income and expenses, setting monthly category targets, and tracking your wealth.
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '1rem',
              maxWidth: '960px',
              margin: '0 auto 2rem auto',
              textAlign: 'left',
            }}
          >
            {/* Action 1: Add Income */}
            <div
              onClick={() => onOpenAddModal('income')}
              className="stat-card"
              style={{
                cursor: 'pointer',
                borderColor: 'rgba(52, 199, 89, 0.2)',
                background: 'var(--income-light)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--income-light)',
                    color: 'var(--income)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <TrendingUp size={18} />
                </div>
                <span style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                  1. Log First Income
                </span>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0 }}>
                Record your salary, freelance earnings, or investment payouts.
              </p>
              <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--income)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                Add Income <ArrowRight size={14} />
              </span>
            </div>

            {/* Action 2: Add Expense */}
            <div
              onClick={() => onOpenAddModal('expense')}
              className="stat-card"
              style={{
                cursor: 'pointer',
                borderColor: 'rgba(255, 59, 48, 0.2)',
                background: 'var(--expense-light)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--expense-light)',
                    color: 'var(--expense)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <TrendingDown size={18} />
                </div>
                <span style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                  2. Log First Expense
                </span>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0 }}>
                Add groceries, dining, housing rent, or subscriptions.
              </p>
              <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--expense)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                Add Expense <ArrowRight size={14} />
              </span>
            </div>

            {/* Action 3: Set Budgets */}
            <Link
              to="/budgets"
              className="stat-card"
              style={{
                textDecoration: 'none',
                borderColor: 'rgba(255, 149, 0, 0.2)',
                background: 'var(--warning-light)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--warning-light)',
                    color: 'var(--warning)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Target size={18} />
                </div>
                <span style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                  3. Set Monthly Budgets
                </span>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0 }}>
                Configure monthly limits per category with warning thresholds.
              </p>
              <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--warning)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                Manage Targets <ArrowRight size={14} />
              </span>
            </Link>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem' }}>
            <button
              onClick={resetToDemoData}
              className="btn btn-secondary btn-sm"
              style={{ borderRadius: 'var(--radius-full)', padding: '0.5rem 1.25rem' }}
            >
              <Layers size={15} color="var(--primary)" />
              <span>✨ Load 4-Month Sample Dataset to Preview</span>
            </button>
          </div>
        </div>
      ) : (
        /* Visualizations Grid when data exists */
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '2fr 1fr', gap: '1.5rem' }}>
          {/* Cash Flow Area Chart */}
          <div className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">
                  <BarChart3 size={18} color="var(--primary)" />
                  <span>Cash Flow & Monthly Trajectory</span>
                </h2>
                <p className="card-subtitle">Comparison of Income vs Expenses over past months</p>
              </div>
              <Link to="/analytics" className="btn btn-secondary btn-sm">
                <span>Analytics</span>
                <ChevronRight size={14} />
              </Link>
            </div>

            <div style={{ width: '100%', height: 280, padding: '1rem 0 0 0' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyStats} margin={{ top: 10, right: 20, left: -15, bottom: 0 }}>
                  <defs>
                    <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#34C759" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#34C759" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FF3B30" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#FF3B30" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="shortLabel" stroke="var(--text-muted)" fontSize={12} tickLine={false} />
                  <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} tickFormatter={(v) => `${currency.symbol}${v}`} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--bg-secondary)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      color: 'var(--text-primary)',
                      fontSize: '0.85rem',
                      boxShadow: 'var(--shadow-lg)',
                    }}
                    formatter={(value) => [formatAmount(value), '']}
                  />
                  <Area
                    type="monotone"
                    dataKey="income"
                    name="Income"
                    stroke="#34C759"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#incomeGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="expense"
                    name="Expense"
                    stroke="#FF3B30"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#expenseGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Category Expense Donut */}
          <div className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Expense Distribution</h2>
                <p className="card-subtitle">Spending breakdown by category</p>
              </div>
            </div>

            <div style={{ width: '100%', height: 180, position: 'relative' }}>
              {donutData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={donutData}
                      dataKey="total"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={80}
                      paddingAngle={3}
                    >
                      {donutData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--bg-secondary)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: 'var(--radius-md)',
                        color: 'var(--text-primary)',
                        fontSize: '0.85rem',
                        boxShadow: 'var(--shadow-lg)',
                      }}
                      formatter={(val) => [formatAmount(val), 'Spent']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                  No expenses logged yet.
                </div>
              )}
            </div>

            {/* Donut Legend */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', padding: '0 1.25rem 1.25rem 1.25rem' }}>
              {donutData.slice(0, 4).map((item) => (
                <div
                  key={item.categoryId}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '0.82rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: item.color }} />
                    <span style={{ color: 'var(--text-secondary)' }}>{item.name}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{formatAmount(item.total)}</span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{item.percentage}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Recent Transactions Table when records exist */}
      {hasTransactions && (
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">
                <ReceiptText size={20} color="var(--primary)" />
                <span>Recent Transactions</span>
              </h2>
              <p className="card-subtitle">Showing latest records from your ledger</p>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button onClick={() => onOpenAddModal('expense')} className="btn btn-primary btn-sm">
                <Plus size={16} />
                <span>Add Record</span>
              </button>
              <Link to="/transactions" className="btn btn-secondary btn-sm">
                <span>Ledger</span>
                <ChevronRight size={14} />
              </Link>
            </div>
          </div>

          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Method</th>
                  <th>Tags</th>
                  <th style={{ textAlign: 'right' }}>Amount</th>
                  <th style={{ textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentTransactions.map((tx) => {
                  const cat = getCategory(tx.categoryId)
                  const isIncome = tx.type === 'income'
                  return (
                    <tr key={tx.id}>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                          <Calendar size={14} color="var(--text-muted)" />
                          <span>{tx.date}</span>
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                          {tx.title}
                        </div>
                        {tx.notes && (
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {tx.notes}
                          </div>
                        )}
                      </td>
                      <td>
                        <span
                          className="badge"
                          style={{
                            backgroundColor: cat.color + '20',
                            color: cat.color,
                            border: `1px solid ${cat.color}35`,
                          }}
                        >
                          <CategoryIcon name={cat.icon} size={14} color={cat.color} />
                          <span>{cat.name}</span>
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                        {tx.paymentMethod || '—'}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
                          {(tx.tags || []).slice(0, 2).map((t, idx) => (
                            <span key={idx} className="badge badge-info" style={{ fontSize: '0.7rem' }}>
                              {t}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <span
                          style={{
                            fontSize: '0.95rem',
                            fontWeight: 700,
                            fontFamily: 'var(--font-mono)',
                            color: isIncome ? 'var(--income)' : 'var(--expense)',
                          }}
                        >
                          {isIncome ? '+' : '-'}{formatAmount(tx.amount)}
                        </span>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.35rem' }}>
                          <button
                            onClick={() => onOpenEditModal(tx)}
                            className="btn btn-secondary btn-sm"
                            style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => deleteTransaction(tx.id)}
                            className="btn btn-secondary btn-sm"
                            style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem', color: 'var(--expense)' }}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

