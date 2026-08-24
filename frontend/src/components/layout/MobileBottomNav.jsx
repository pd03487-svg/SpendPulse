import React from 'react'
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  ReceiptText,
  PieChart,
  Target,
  Plus,
} from 'lucide-react'
import { useExpense } from '../../context/ExpenseContext'

export default function MobileBottomNav({ onOpenAddModal }) {
  const { currentMonthBudgets } = useExpense()
  const exceededCount = currentMonthBudgets.filter((b) => b.status === 'exceeded').length

  const navItems = [
    { to: '/dashboard', label: 'Home', icon: LayoutDashboard },
    { to: '/transactions', label: 'Ledger', icon: ReceiptText },
    { type: 'action' }, // Center action button
    { to: '/budgets', label: 'Budgets', icon: Target, badge: exceededCount > 0 ? exceededCount : null },
    { to: '/analytics', label: 'Analytics', icon: PieChart },
  ]

  return (
    <nav
      className="mobile-bottom-nav"
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        height: 'calc(62px + env(safe-area-inset-bottom, 0px))',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        backgroundColor: 'var(--bg-secondary)',
        borderTop: '1px solid var(--border-subtle)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-around',
        zIndex: 50,
        boxShadow: '0 -2px 10px rgba(0, 0, 0, 0.04)',
      }}
    >
      {navItems.map((item, idx) => {
        if (item.type === 'action') {
          return (
            <button
              key="add-action"
              onClick={() => onOpenAddModal('expense')}
              className="mobile-nav-fab"
              style={{
                width: 48,
                height: 48,
                borderRadius: '50%',
                backgroundColor: 'var(--primary)',
                color: '#ffffff',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 14px rgba(0, 122, 255, 0.4)',
                cursor: 'pointer',
                margin: '0 4px',
                marginTop: -16,
                transition: 'transform 0.15s ease',
              }}
              aria-label="Add Transaction"
            >
              <Plus size={24} strokeWidth={2.5} />
            </button>
          )
        }

        const Icon = item.icon
        return (
          <NavLink
            key={item.to}
            to={item.to}
            style={({ isActive }) => ({
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '2px',
              padding: '6px 12px',
              color: isActive ? 'var(--primary)' : 'var(--text-secondary)',
              textDecoration: 'none',
              fontSize: '0.72rem',
              fontWeight: isActive ? 700 : 500,
              transition: 'all 0.15s ease',
              position: 'relative',
              minWidth: 54,
            })}
          >
            {({ isActive }) => (
              <>
                <div style={{ position: 'relative' }}>
                  <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
                  {item.badge && (
                    <span
                      style={{
                        position: 'absolute',
                        top: -3,
                        right: -6,
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        backgroundColor: 'var(--expense)',
                      }}
                    />
                  )}
                </div>
                <span>{item.label}</span>
              </>
            )}
          </NavLink>
        )
      })}
    </nav>
  )
}
