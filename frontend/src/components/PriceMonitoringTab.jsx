import React, { useState, useEffect } from 'react'
import {
  TrendingDown,
  Bell,
  Plus,
  Trash2,
  CheckCircle2,
  Clock,
  ArrowDownRight,
  Sparkles,
  Tag,
  DollarSign
} from 'lucide-react'

export default function PriceMonitoringTab() {
  const [alerts, setAlerts] = useState([])
  const [newTitle, setNewTitle] = useState('')
  const [currentPrice, setCurrentPrice] = useState('')
  const [targetPrice, setTargetPrice] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    fetchAlerts()
  }, [])

  const fetchAlerts = async () => {
    try {
      const res = await fetch('/api/monitoring/alerts')
      if (res.ok) {
        const data = await res.json()
        setAlerts(data)
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handleCreateAlert = async (e) => {
    e.preventDefault()
    if (!newTitle || !targetPrice || isSubmitting) return

    try {
      setIsSubmitting(true)
      const res = await fetch('/api/monitoring/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product_id: `prod_${Date.now()}`,
          product_title: newTitle,
          current_price: parseFloat(currentPrice) || parseFloat(targetPrice) * 1.1,
          target_price: parseFloat(targetPrice),
          currency: 'INR'
        })
      })
      if (res.ok) {
        setNewTitle('')
        setCurrentPrice('')
        setTargetPrice('')
        fetchAlerts()
      }
    } catch (err) {
      console.error(err)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteAlert = async (id) => {
    try {
      await fetch(`/api/monitoring/alerts/${id}`, { method: 'DELETE' })
      setAlerts(alerts.filter((a) => a.id !== id))
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-800">
        <div>
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
            <TrendingDown className="w-5 h-5 text-rose-400" />
            Price Monitoring & Drop Alerts (Step 15)
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Track selected products for price reductions across Amazon, Flipkart, and Croma.
          </p>
        </div>

        <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-rose-500/15 text-rose-300 border border-rose-500/30 flex items-center gap-1.5">
          <Bell className="w-3.5 h-3.5" />
          {alerts.length} Active Price Watches
        </span>
      </div>

      {/* Add New Price Watch Form */}
      <form onSubmit={handleCreateAlert} className="glass-panel p-5 rounded-3xl border border-slate-800 space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
          <Plus className="w-3.5 h-3.5 text-indigo-400" />
          Add Product to Price Watch List
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="md:col-span-2">
            <input
              type="text"
              placeholder="Product Name e.g. ASUS TUF Gaming A15"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <input
              type="number"
              placeholder="Current Price (₹)"
              value={currentPrice}
              onChange={(e) => setCurrentPrice(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-mono"
            />
          </div>
          <div className="flex gap-2">
            <input
              type="number"
              placeholder="Target Price (₹)"
              value={targetPrice}
              onChange={(e) => setTargetPrice(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-mono"
            />
            <button
              type="submit"
              disabled={isSubmitting || !newTitle || !targetPrice}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shrink-0 transition-all disabled:opacity-50"
            >
              Watch
            </button>
          </div>
        </div>
      </form>

      {/* Active Alerts List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {alerts.map((alert) => {
          const discount = alert.current_price - alert.target_price
          return (
            <div key={alert.id} className="glass-panel p-5 rounded-3xl border border-slate-800 space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <h4 className="text-sm font-bold text-white line-clamp-2">
                    {alert.product_title}
                  </h4>
                  <button
                    onClick={() => handleDeleteAlert(alert.id)}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-950/60 border border-slate-800/80">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-semibold">Current Price</span>
                    <p className="text-base font-bold text-white font-mono">₹{alert.current_price.toLocaleString()}</p>
                  </div>
                  <ArrowDownRight className="w-5 h-5 text-emerald-400" />
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-semibold">Target Price</span>
                    <p className="text-base font-bold text-emerald-400 font-mono">₹{alert.target_price.toLocaleString()}</p>
                  </div>
                </div>

                {/* Price History Points */}
                {alert.history && alert.history.length > 0 && (
                  <div className="space-y-1.5 pt-2">
                    <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-indigo-400" /> Price History Trend (Amazon)
                    </span>
                    <div className="space-y-1 text-xs">
                      {alert.history.map((h, i) => (
                        <div key={i} className="flex justify-between text-slate-300 py-0.5 border-b border-slate-800/40 text-[11px]">
                          <span className="text-slate-500 font-mono">{h.date}</span>
                          <span className="font-mono font-bold text-slate-200">₹{h.price.toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-[11px]">
                <span className="text-emerald-400 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Active Monitor Active
                </span>
                <span className="text-slate-500 font-mono">
                  Alerts on ₹{discount > 0 ? discount.toLocaleString() : 0} drop
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
