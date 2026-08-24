import React, { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import {
  Target,
  Plus,
  AlertTriangle,
  CheckCircle2,
  AlertCircle,
  Edit2,
  Trash2,
  TrendingUp,
  TrendingDown,
  Layers,
  Sparkles,
  ShieldCheck,
  Check,
  X
} from 'lucide-react'
import { useExpense } from '../context/ExpenseContext'
import CategoryIcon from '../components/common/CategoryIcon'

export default function BudgetsPage() {
  const { onOpenCategoryModal } = useOutletContext()
  const {
    categories,
    deleteCategory,
    updateBudget,
    currentMonthBudgets,
    formatAmount,
    currency,
  } = useExpense()

  const [editingBudgetId, setEditingBudgetId] = useState(null)
  const [tempBudgetVal, setTempBudgetVal] = useState('')
  const [activeTab, setActiveTab] = useState('budgets') // 'budgets', 'categories'

  // Aggregated monthly budget metrics
  const totalAllocatedBudget = currentMonthBudgets.reduce((acc, b) => acc + (b.budget || 0), 0)
  const totalBudgetSpent = currentMonthBudgets.reduce((acc, b) => acc + (b.spent || 0), 0)
  const overallPercentage = totalAllocatedBudget > 0 ? (totalBudgetSpent / totalAllocatedBudget) * 100 : 0
  const overallRemaining = totalAllocatedBudget - totalBudgetSpent

  const budgetedCategories = currentMonthBudgets.filter((b) => b.budget > 0)
  const exceededCount = currentMonthBudgets.filter((b) => b.status === 'exceeded').length
  const warningCount = currentMonthBudgets.filter((b) => b.status === 'warning').length

  const handleStartEditBudget = (cat) => {
    setEditingBudgetId(cat.id)
    setTempBudgetVal(cat.budget ? String(cat.budget) : '')
  }

  const handleSaveBudget = (catId) => {
    updateBudget(catId, parseFloat(tempBudgetVal) || 0)
    setEditingBudgetId(null)
  }

  const incomeCategories = categories.filter((c) => c.type === 'income')
  const expenseCategories = categories.filter((c) => c.type === 'expense')

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Top Header & Tab Switcher */}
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
            Category Budgets & Limits
          </h2>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
            Set category spending targets and monitor your monthly financial pace
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <div className="tab-group">
            <button
              onClick={() => setActiveTab('budgets')}
              className={`tab-btn ${activeTab === 'budgets' ? 'active' : ''}`}
            >
              Monthly Budgets
            </button>
            <button
              onClick={() => setActiveTab('categories')}
              className={`tab-btn ${activeTab === 'categories' ? 'active' : ''}`}
            >
              Manage Categories
            </button>
          </div>

          <button onClick={() => onOpenCategoryModal(null, 'expense')} className="btn btn-primary btn-sm">
            <Plus size={15} />
            <span>New Category</span>
          </button>
        </div>
      </div>

      {activeTab === 'budgets' ? (
        <>
          {/* Monthly Budget High-Level Overview Card */}
          <div
            className="card"
            style={{
              padding: '1.5rem',
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-lg)',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            {totalAllocatedBudget === 0 ? (
              /* Clean Empty Budget State */
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '1rem 0' }}>
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: '50%',
                    backgroundColor: 'var(--primary-light)',
                    color: 'var(--primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '0.75rem',
                  }}
                >
                  <Target size={24} />
                </div>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
                  No Monthly Budget Targets Configured
                </h3>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', maxWidth: '520px', lineHeight: 1.4, margin: 0 }}>
                  Assign monthly limits to your categories below by tapping the edit button. SpendPulse will track your spending pace and warn you before you exceed your target.
                </p>
              </div>
            ) : (
              /* Configured Budget Stats */
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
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
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
                      <span style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                        Monthly Budget Health
                      </span>
                      {exceededCount > 0 ? (
                        <span className="badge badge-expense" style={{ fontSize: '0.72rem' }}>
                          {exceededCount} Exceeded
                        </span>
                      ) : warningCount > 0 ? (
                        <span className="badge badge-warning" style={{ fontSize: '0.72rem' }}>
                          {warningCount} Near Limit
                        </span>
                      ) : (
                        <span className="badge badge-income" style={{ fontSize: '0.72rem' }}>
                          All on Track
                        </span>
                      )}
                    </div>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: 0 }}>
                      Active tracking across {budgetedCategories.length} configured {budgetedCategories.length === 1 ? 'category' : 'categories'}
                    </p>
                  </div>

                  {/* 3 Metric Pills */}
                  <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap' }}>
                    <div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase' }}>
                        Total Budget
                      </div>
                      <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                        {formatAmount(totalAllocatedBudget)}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase' }}>
                        Total Spent
                      </div>
                      <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--expense)' }}>
                        {formatAmount(totalBudgetSpent)}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase' }}>
                        Remaining
                      </div>
                      <div
                        style={{
                          fontSize: '1.3rem',
                          fontWeight: 700,
                          color: overallRemaining >= 0 ? 'var(--income)' : 'var(--expense)',
                        }}
                      >
                        {overallRemaining >= 0 ? '+' : ''}{formatAmount(overallRemaining)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Progress Bar & Status Line */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.4rem' }}>
                    <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
                      {overallPercentage.toFixed(1)}% of total monthly budget spent
                    </span>
                    <span style={{ fontWeight: 600, color: overallRemaining >= 0 ? 'var(--income)' : 'var(--expense)' }}>
                      {overallRemaining >= 0 ? `${formatAmount(overallRemaining)} left` : `${formatAmount(Math.abs(overallRemaining))} over limit`}
                    </span>
                  </div>
                  <div className="progress-bar-bg" style={{ height: 8 }}>
                    <div
                      className="progress-bar-fill"
                      style={{
                        width: `${Math.min(overallPercentage, 100)}%`,
                        backgroundColor:
                          overallPercentage > 100
                            ? 'var(--expense)'
                            : overallPercentage >= 80
                            ? 'var(--warning)'
                            : 'var(--income)',
                      }}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Category Budget Cards Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '1rem',
            }}
          >
            {currentMonthBudgets.map((cat) => {
              const isEditing = editingBudgetId === cat.id
              const hasBudget = cat.budget > 0

              let badgeClass = 'badge-neutral'
              let badgeLabel = 'No Limit'
              let barColor = 'var(--primary)'

              if (hasBudget) {
                if (cat.status === 'exceeded') {
                  badgeClass = 'badge-expense'
                  badgeLabel = 'Exceeded'
                  barColor = 'var(--expense)'
                } else if (cat.status === 'warning') {
                  badgeClass = 'badge-warning'
                  badgeLabel = 'Near Limit'
                  barColor = 'var(--warning)'
                } else {
                  badgeClass = 'badge-income'
                  badgeLabel = 'On Track'
                  barColor = 'var(--income)'
                }
              }

              return (
                <div
                  key={cat.id}
                  className="card"
                  style={{
                    padding: '1.15rem',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '0.85rem',
                    borderColor: hasBudget && cat.status === 'exceeded' ? 'rgba(255, 59, 48, 0.3)' : 'var(--border-subtle)',
                    backgroundColor: hasBudget && cat.status === 'exceeded' ? 'rgba(255, 59, 48, 0.03)' : 'var(--bg-secondary)',
                  }}
                >
                  {/* Category Header */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                      <span
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: 'var(--radius-md)',
                          backgroundColor: cat.color + '18',
                          color: cat.color,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <CategoryIcon name={cat.icon} size={18} color={cat.color} />
                      </span>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.92rem', color: 'var(--text-primary)' }}>
                          {cat.name}
                        </div>
                        <span className={`badge ${badgeClass}`} style={{ fontSize: '0.68rem', padding: '0.15rem 0.5rem' }}>
                          {badgeLabel}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleStartEditBudget(cat)}
                      className="btn-icon"
                      style={{ width: 32, height: 32 }}
                      title="Edit Category Target"
                    >
                      <Edit2 size={14} />
                    </button>
                  </div>

                  {/* Spending & Budget Numbers */}
                  <div>
                    <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                      <span style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                        {formatAmount(cat.spent)}
                      </span>
                      <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                        limit: {hasBudget ? formatAmount(cat.budget) : 'None'}
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="progress-bar-bg" style={{ height: 6 }}>
                      <div
                        className="progress-bar-fill"
                        style={{
                          width: `${hasBudget ? Math.min(cat.percentage, 100) : 0}%`,
                          backgroundColor: barColor,
                        }}
                      />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginTop: '0.35rem', color: 'var(--text-secondary)' }}>
                      <span>{hasBudget ? `${cat.rawPercentage.toFixed(0)}% used` : 'Tap edit to set limit'}</span>
                      {hasBudget && (
                        <span style={{ fontWeight: 600, color: cat.remaining >= 0 ? 'var(--income)' : 'var(--expense)' }}>
                          {cat.remaining >= 0 ? `${formatAmount(cat.remaining)} left` : `${formatAmount(Math.abs(cat.remaining))} over`}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Inline Edit Form */}
                  {isEditing && (
                    <div
                      style={{
                        display: 'flex',
                        gap: '0.4rem',
                        alignItems: 'center',
                        padding: '0.45rem',
                        backgroundColor: 'var(--bg-tertiary)',
                        borderRadius: 'var(--radius-md)',
                      }}
                    >
                      <input
                        type="number"
                        step="any"
                        placeholder="Limit (e.g. 300)"
                        value={tempBudgetVal}
                        onChange={(e) => setTempBudgetVal(e.target.value)}
                        className="form-input"
                        style={{ padding: '0.35rem 0.5rem', fontSize: '0.82rem', height: 32 }}
                        autoFocus
                      />
                      <button onClick={() => handleSaveBudget(cat.id)} className="btn btn-primary btn-sm" style={{ padding: '0.35rem 0.65rem', height: 32 }}>
                        <Check size={14} />
                      </button>
                      <button onClick={() => setEditingBudgetId(null)} className="btn btn-secondary btn-sm" style={{ padding: '0.35rem 0.65rem', height: 32 }}>
                        <X size={14} />
                      </button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </>
      ) : (
        /* Categories Manager Tab */
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem' }}>
          {/* Expense Categories */}
          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title" style={{ color: 'var(--expense)' }}>
                  <TrendingDown size={18} />
                  <span>Expense Categories ({expenseCategories.length})</span>
                </h3>
                <p className="card-subtitle">Categories for tracking outgoing payments</p>
              </div>
              <button
                onClick={() => onOpenCategoryModal(null, 'expense')}
                className="btn btn-secondary btn-sm"
              >
                <Plus size={14} />
                <span>Add</span>
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', padding: '1rem' }}>
              {expenseCategories.map((c) => (
                <div
                  key={c.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.65rem 0.85rem',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--bg-tertiary)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <span
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 'var(--radius-sm)',
                        backgroundColor: c.color + '18',
                        color: c.color,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <CategoryIcon name={c.icon} size={16} color={c.color} />
                    </span>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{c.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        Budget: {c.budget > 0 ? formatAmount(c.budget) : 'None'}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.25rem' }}>
                    <button
                      onClick={() => onOpenCategoryModal(c, 'expense')}
                      className="btn-icon"
                      style={{ width: 30, height: 30 }}
                      title="Edit"
                    >
                      <Edit2 size={13} />
                    </button>
                    <button
                      onClick={() => deleteCategory(c.id)}
                      className="btn-icon"
                      style={{ width: 30, height: 30, color: 'var(--expense)' }}
                      title="Delete"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Income Categories */}
          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title" style={{ color: 'var(--income)' }}>
                  <TrendingUp size={18} />
                  <span>Income Categories ({incomeCategories.length})</span>
                </h3>
                <p className="card-subtitle">Categories for tracking deposits and revenues</p>
              </div>
              <button
                onClick={() => onOpenCategoryModal(null, 'income')}
                className="btn btn-secondary btn-sm"
              >
                <Plus size={14} />
                <span>Add</span>
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', padding: '1rem' }}>
              {incomeCategories.map((c) => (
                <div
                  key={c.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.65rem 0.85rem',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--bg-tertiary)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <span
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 'var(--radius-sm)',
                        backgroundColor: c.color + '18',
                        color: c.color,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <CategoryIcon name={c.icon} size={16} color={c.color} />
                    </span>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{c.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Deposit Channel</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.25rem' }}>
                    <button
                      onClick={() => onOpenCategoryModal(c, 'income')}
                      className="btn-icon"
                      style={{ width: 30, height: 30 }}
                      title="Edit"
                    >
                      <Edit2 size={13} />
                    </button>
                    <button
                      onClick={() => deleteCategory(c.id)}
                      className="btn-icon"
                      style={{ width: 30, height: 30, color: 'var(--expense)' }}
                      title="Delete"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
