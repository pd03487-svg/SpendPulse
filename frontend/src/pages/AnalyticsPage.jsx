import React, { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  TrendingUp,
  TrendingDown,
  PieChart as PieIcon,
  BarChart3,
  Calendar,
  Zap,
  Target,
  ArrowUpRight,
  ArrowDownRight,
  Flame,
  Award,
  Plus,
  Layers,
  Sparkles
} from 'lucide-react'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from 'recharts'
import { useExpense } from '../context/ExpenseContext'
import CategoryIcon from '../components/common/CategoryIcon'

export default function AnalyticsPage() {
  const {
    monthlyStats,
    categoryStats,
    transactions,
    formatAmount,
    currency,
    categories,
    currentMonthBudgets,
  } = useExpense()

  const [timeRange, setTimeRange] = useState('all') // 'all', '6m', '3m'
  const isMobile = window.innerWidth <= 768
  const hasTransactions = transactions.length > 0

  // Filtered monthly stats based on range
  const filteredMonthlyStats = useMemo(() => {
    if (timeRange === '3m') return monthlyStats.slice(-3)
    if (timeRange === '6m') return monthlyStats.slice(-6)
    return monthlyStats
  }, [monthlyStats, timeRange])

  // Daily Spending distribution across days 1 to 31
  const dailySpendingData = useMemo(() => {
    const dayMap = {}
    for (let i = 1; i <= 31; i++) {
      dayMap[i] = 0
    }

    transactions.forEach((tx) => {
      if (tx.type === 'expense') {
        const day = parseInt(tx.date.split('-')[2], 10)
        if (day >= 1 && day <= 31) {
          dayMap[day] += tx.amount
        }
      }
    })

    return Object.entries(dayMap).map(([day, amount]) => ({
      day: `Day ${day}`,
      dayNum: parseInt(day, 10),
      amount: Math.round(amount),
    }))
  }, [transactions])

  // Highest spending day
  const peakDay = useMemo(() => {
    let max = { day: 'None', amount: 0 }
    dailySpendingData.forEach((d) => {
      if (d.amount > max.amount) {
        max = d
      }
    })
    return max
  }, [dailySpendingData])

  // Budget vs Actual for Top Categories
  const budgetVsActualData = useMemo(() => {
    return currentMonthBudgets
      .filter((b) => b.budget > 0 || b.spent > 0)
      .slice(0, 6)
      .map((b) => ({
        name: b.name.length > 14 ? b.name.substring(0, 12) + '...' : b.name,
        fullName: b.name,
        spent: b.spent,
        budget: b.budget,
        color: b.color,
      }))
  }, [currentMonthBudgets])

  // Summary Metrics for Analytics
  const analyticsSummary = useMemo(() => {
    const totalExp = transactions
      .filter((t) => t.type === 'expense')
      .reduce((acc, c) => acc + c.amount, 0)
    const totalInc = transactions
      .filter((t) => t.type === 'income')
      .reduce((acc, c) => acc + c.amount, 0)

    const cycles = Math.max(monthlyStats.length, 1)
    const avgMonthlyExp = totalExp / cycles
    const avgMonthlyInc = totalInc / cycles
    const topCategory = categoryStats.expenses[0] || { name: 'None', total: 0, percentage: '0' }

    return {
      totalExp,
      totalInc,
      avgMonthlyExp,
      avgMonthlyInc,
      topCategory,
    }
  }, [transactions, monthlyStats, categoryStats])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Top Header & Range Switcher */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
        }}
      >
        <div>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>
            Financial Intelligence & Trends
          </h2>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
            Visual cash flow patterns, category distributions, and monthly velocity
          </p>
        </div>

        {hasTransactions && (
          <div className="tab-group">
            <button
              onClick={() => setTimeRange('all')}
              className={`tab-btn ${timeRange === 'all' ? 'active' : ''}`}
            >
              All History
            </button>
            <button
              onClick={() => setTimeRange('6m')}
              className={`tab-btn ${timeRange === '6m' ? 'active' : ''}`}
            >
              6 Months
            </button>
            <button
              onClick={() => setTimeRange('3m')}
              className={`tab-btn ${timeRange === '3m' ? 'active' : ''}`}
            >
              3 Months
            </button>
          </div>
        )}
      </div>

      {!hasTransactions ? (
        /* Empty State */
        <div
          className="card"
          style={{
            padding: '3rem 2rem',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: '50%',
              backgroundColor: 'var(--primary-light)',
              color: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '1rem',
            }}
          >
            <BarChart3 size={26} />
          </div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
            No Financial Data to Analyze Yet
          </h3>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', maxWidth: '480px', margin: '0 auto 1.5rem auto' }}>
            Start recording your income and expenses to generate automatic cash flow analytics, breakdown charts, and billing heatmaps.
          </p>
          <Link to="/transactions" className="btn btn-primary btn-sm">
            <Plus size={15} />
            <span>Go to Transactions</span>
          </Link>
        </div>
      ) : (
        <>
          {/* KPI Highlight Strip */}
          <div className="stat-grid">
            <div className="stat-card">
              <div className="stat-top">
                <span className="stat-label">Avg. Monthly Income</span>
                <div className="stat-icon" style={{ backgroundColor: 'var(--income-light)', color: 'var(--income)' }}>
                  <TrendingUp size={18} />
                </div>
              </div>
              <div className="stat-value amount-income">
                +{formatAmount(analyticsSummary.avgMonthlyInc)}
              </div>
              <div className="stat-meta">Monthly inflow average</div>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span className="stat-label">Avg. Monthly Expense</span>
                <div className="stat-icon" style={{ backgroundColor: 'var(--expense-light)', color: 'var(--expense)' }}>
                  <TrendingDown size={18} />
                </div>
              </div>
              <div className="stat-value amount-expense">
                -{formatAmount(analyticsSummary.avgMonthlyExp)}
              </div>
              <div className="stat-meta">Monthly outflow velocity</div>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span className="stat-label">Top Expense Category</span>
                <div className="stat-icon" style={{ backgroundColor: 'var(--warning-light)', color: 'var(--warning)' }}>
                  <Flame size={18} />
                </div>
              </div>
              <div
                style={{
                  fontSize: '1.25rem',
                  fontWeight: 700,
                  color: 'var(--text-primary)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
                title={analyticsSummary.topCategory.name}
              >
                {analyticsSummary.topCategory.name}
              </div>
              <div className="stat-meta">
                <span className="badge badge-warning" style={{ fontSize: '0.72rem' }}>
                  {analyticsSummary.topCategory.percentage}% of spending
                </span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span className="stat-label">Peak Spending Day</span>
                <div className="stat-icon" style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}>
                  <Zap size={18} />
                </div>
              </div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {peakDay.day}
              </div>
              <div className="stat-meta">
                <span>Peak volume: {formatAmount(peakDay.amount)}</span>
              </div>
            </div>
          </div>

          {/* Chart Row 1: Cash Flow Area Chart + Category Breakdown Donut */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fit, minmax(340px, 1fr))',
              gap: '1.25rem',
            }}
          >
            {/* Monthly Cash Flow Area Chart */}
            <div className="card" style={{ padding: '1.25rem' }}>
              <div style={{ marginBottom: '1rem' }}>
                <h3 className="card-title" style={{ fontSize: '1.05rem', fontWeight: 700 }}>
                  <BarChart3 size={18} color="var(--primary)" />
                  <span>Monthly Cash Flow Trajectory</span>
                </h3>
                <p className="card-subtitle">Income vs Expense trends over cycles</p>
              </div>
              <div style={{ width: '100%', height: 260 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={filteredMonthlyStats} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="incGrad2" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#34C759" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#34C759" stopOpacity={0.0} />
                      </linearGradient>
                      <linearGradient id="expGrad2" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#FF3B30" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#FF3B30" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                    <XAxis dataKey="shortLabel" stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                    <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} tickFormatter={(v) => `${currency.symbol}${v}`} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--bg-secondary)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: 'var(--radius-md)',
                        color: 'var(--text-primary)',
                        fontSize: '0.82rem',
                        boxShadow: 'var(--shadow-md)',
                      }}
                      formatter={(val) => [formatAmount(val), '']}
                    />
                    <Legend verticalAlign="top" height={32} iconType="circle" wrapperStyle={{ fontSize: '0.8rem' }} />
                    <Area type="monotone" dataKey="income" name="Income" stroke="#34C759" strokeWidth={2.5} fill="url(#incGrad2)" />
                    <Area type="monotone" dataKey="expense" name="Expense" stroke="#FF3B30" strokeWidth={2.5} fill="url(#expGrad2)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Category Expense Donut Chart */}
            <div className="card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <h3 className="card-title" style={{ fontSize: '1.05rem', fontWeight: 700 }}>
                  <PieIcon size={18} color="var(--primary)" />
                  <span>Expense Proportions</span>
                </h3>
                <p className="card-subtitle">Spending breakdown across active categories</p>
              </div>

              <div style={{ width: '100%', height: 170, position: 'relative' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryStats.expenses}
                      dataKey="total"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={75}
                      paddingAngle={3}
                    >
                      {categoryStats.expenses.map((entry, index) => (
                        <Cell key={`pie-cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--bg-secondary)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: 'var(--radius-md)',
                        color: 'var(--text-primary)',
                        fontSize: '0.82rem',
                        boxShadow: 'var(--shadow-md)',
                      }}
                      formatter={(val) => [formatAmount(val), 'Spent']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Clean Legend List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginTop: '0.5rem', maxHeight: 110, overflowY: 'auto' }}>
                {categoryStats.expenses.slice(0, 5).map((cat) => (
                  <div key={cat.categoryId} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                      <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: cat.color, flexShrink: 0 }} />
                      <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{cat.name}</span>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <span style={{ fontWeight: 600 }}>{formatAmount(cat.total)}</span>
                      <span style={{ color: 'var(--text-secondary)', fontSize: '0.74rem' }}>{cat.percentage}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Chart Row 2: Day of Month Heatmap + Budget vs Actual */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fit, minmax(340px, 1fr))',
              gap: '1.25rem',
            }}
          >
            {/* Day of Month Spending Bar Chart */}
            <div className="card" style={{ padding: '1.25rem' }}>
              <div style={{ marginBottom: '1rem' }}>
                <h3 className="card-title" style={{ fontSize: '1.05rem', fontWeight: 700 }}>
                  <Calendar size={18} color="var(--primary)" />
                  <span>Day-of-Month Outflow Distribution</span>
                </h3>
                <p className="card-subtitle">Spending volume across days 1–31 to identify recurring peaks</p>
              </div>
              <div style={{ width: '100%', height: 230 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dailySpendingData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                    <XAxis dataKey="dayNum" stroke="var(--text-muted)" fontSize={10} interval={isMobile ? 4 : 2} tickLine={false} />
                    <YAxis stroke="var(--text-muted)" fontSize={10} tickLine={false} tickFormatter={(v) => `${currency.symbol}${v}`} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--bg-secondary)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: 'var(--radius-md)',
                        color: 'var(--text-primary)',
                        fontSize: '0.82rem',
                        boxShadow: 'var(--shadow-md)',
                      }}
                      formatter={(val) => [formatAmount(val), 'Volume']}
                      labelFormatter={(lbl) => `Day ${lbl} of month`}
                    />
                    <Bar dataKey="amount" name="Spent" fill="var(--primary)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Category Budget vs Actual */}
            <div className="card" style={{ padding: '1.25rem' }}>
              <div style={{ marginBottom: '1rem' }}>
                <h3 className="card-title" style={{ fontSize: '1.05rem', fontWeight: 700 }}>
                  <Target size={18} color="var(--primary)" />
                  <span>Budget vs. Actual Spent</span>
                </h3>
                <p className="card-subtitle">Comparison of active limits vs current expenses</p>
              </div>
              <div style={{ width: '100%', height: 230 }}>
                {budgetVsActualData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={budgetVsActualData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                      <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={10} tickLine={false} />
                      <YAxis stroke="var(--text-muted)" fontSize={10} tickLine={false} tickFormatter={(v) => `${currency.symbol}${v}`} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--bg-secondary)',
                          border: '1px solid var(--border-subtle)',
                          borderRadius: 'var(--radius-md)',
                          color: 'var(--text-primary)',
                          fontSize: '0.82rem',
                          boxShadow: 'var(--shadow-md)',
                        }}
                        formatter={(val) => [formatAmount(val), '']}
                        labelFormatter={(name, payload) => payload?.[0]?.payload?.fullName || name}
                      />
                      <Legend verticalAlign="top" height={32} iconType="circle" wrapperStyle={{ fontSize: '0.8rem' }} />
                      <Bar dataKey="spent" name="Spent" fill="var(--expense)" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="budget" name="Budget Limit" fill="var(--info)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                    No budget targets set yet. Set limits in the Budgets tab!
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Category Breakdown Detailed Table */}
          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Category Distribution Overview</h3>
                <p className="card-subtitle">Detailed breakdown of all category transaction volumes</p>
              </div>
            </div>

            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Type</th>
                    <th>Count</th>
                    <th style={{ textAlign: 'right' }}>Total Volume</th>
                    <th style={{ textAlign: 'right' }}>% Share</th>
                  </tr>
                </thead>
                <tbody>
                  {categoryStats.expenses.map((c) => (
                    <tr key={c.categoryId}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span
                            style={{
                              width: 28,
                              height: 28,
                              borderRadius: 'var(--radius-sm)',
                              backgroundColor: c.color + '18',
                              color: c.color,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <CategoryIcon name={c.icon} size={15} color={c.color} />
                          </span>
                          <span style={{ fontWeight: 600 }}>{c.name}</span>
                        </div>
                      </td>
                      <td>
                        <span className="badge badge-expense" style={{ fontSize: '0.7rem' }}>Expense</span>
                      </td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                        {c.count} transactions
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 600 }} className="amount-expense">
                        -{formatAmount(c.total)}
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 600, fontSize: '0.84rem' }}>{c.percentage}%</td>
                    </tr>
                  ))}
                  {categoryStats.income.map((c) => (
                    <tr key={c.categoryId}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span
                            style={{
                              width: 28,
                              height: 28,
                              borderRadius: 'var(--radius-sm)',
                              backgroundColor: c.color + '18',
                              color: c.color,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <CategoryIcon name={c.icon} size={15} color={c.color} />
                          </span>
                          <span style={{ fontWeight: 600 }}>{c.name}</span>
                        </div>
                      </td>
                      <td>
                        <span className="badge badge-income" style={{ fontSize: '0.7rem' }}>Income</span>
                      </td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                        {c.count} deposits
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 600 }} className="amount-income">
                        +{formatAmount(c.total)}
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 600, fontSize: '0.84rem' }}>{c.percentage}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
