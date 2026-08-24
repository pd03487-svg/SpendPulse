import React, { useState } from 'react'
import {
  Scale,
  ShoppingCart,
  ExternalLink,
  Award,
  Star,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Zap,
  ArrowRight,
  ShieldCheck,
  Smartphone,
  Cpu,
  BatteryCharging,
  Layers,
  Check,
  Sliders,
  Filter,
  TrendingDown,
  Info
} from 'lucide-react'

export default function ProductComparisonView({ comparedProducts = [], bestOverall, bestValue, bestAlt }) {
  const [filterQuery, setFilterQuery] = useState('')
  const [sortBy, setSortBy] = useState('score') // score, price_asc, rating
  const [selectedProduct, setSelectedProduct] = useState(null)

  if (!comparedProducts || comparedProducts.length === 0) return null

  // Sort & Filter
  const filtered = comparedProducts
    .filter((p) => (p.name || '').toLowerCase().includes(filterQuery.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === 'score') return (b.score || 0) - (a.score || 0)
      if (sortBy === 'price_asc') return (a.price_numeric || 0) - (b.price_numeric || 0)
      if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0)
      return 0
    })

  // Extract all distinct spec keys
  const allSpecKeys = Array.from(
    new Set(comparedProducts.flatMap((p) => Object.keys(p.specs || {})))
  )

  const getBadgeStyle = (badge) => {
    switch (badge) {
      case 'Best Overall':
        return 'bg-gradient-to-r from-amber-500/20 to-yellow-500/20 text-amber-300 border-amber-500/40 shadow-amber-500/10'
      case 'Best Value':
        return 'bg-gradient-to-r from-emerald-500/20 to-teal-500/20 text-emerald-300 border-emerald-500/40 shadow-emerald-500/10'
      case 'High Performance Alternative':
      case 'Top Contender':
        return 'bg-gradient-to-r from-indigo-500/20 to-cyan-500/20 text-indigo-300 border-indigo-500/40 shadow-indigo-500/10'
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700'
    }
  }

  return (
    <section className="space-y-8 animate-fade-in">
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-800">
        <div>
          <h3 className="text-xl font-extrabold text-white flex items-center gap-2.5">
            <Scale className="w-6 h-6 text-indigo-400" />
            Top Recommendations & Side-by-Side Comparison Hub
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Evaluated against your parameters, ranked with 5-factor weighted scoring, and backed by verified seller links.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-900 border border-slate-800 text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-transparent text-white focus:outline-none cursor-pointer"
            >
              <option value="score" className="bg-slate-900">Sort by: AI Match Score</option>
              <option value="price_asc" className="bg-slate-900">Sort by: Price (Lowest First)</option>
              <option value="rating" className="bg-slate-900">Sort by: User Rating</option>
            </select>
          </div>

          <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            {comparedProducts.length} Models Ranked
          </span>
        </div>
      </div>

      {/* Top Contender Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((p, idx) => {
          const breakdown = p.score_breakdown
          return (
            <div
              key={p.id || idx}
              className={`glass-panel p-5 rounded-3xl border flex flex-col justify-between transition-all hover:scale-[1.01] ${
                p.badge === 'Best Overall'
                  ? 'border-amber-500/50 bg-gradient-to-b from-amber-500/5 via-slate-900/60 to-slate-900/90 shadow-xl shadow-amber-500/10'
                  : p.badge === 'Best Value'
                  ? 'border-emerald-500/50 bg-gradient-to-b from-emerald-500/5 via-slate-900/60 to-slate-900/90 shadow-xl shadow-emerald-500/10'
                  : 'border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="space-y-4">
                {/* Header Badge & Score */}
                <div className="flex items-center justify-between">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-extrabold tracking-wide uppercase border shadow-sm ${getBadgeStyle(
                      p.badge
                    )}`}
                  >
                    {p.badge || 'Recommended Option'}
                  </span>
                  <div className="flex items-center gap-1 bg-slate-900/90 px-2.5 py-1 rounded-xl border border-slate-700">
                    <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                    <span className="text-xs font-bold text-white font-mono">{p.score}/10</span>
                  </div>
                </div>

                {/* Title and Price */}
                <div>
                  <h4 className="text-base font-bold text-white leading-snug line-clamp-2">
                    {p.name}
                  </h4>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-2xl font-black text-emerald-400 font-mono tracking-tight">
                      {p.price_inr}
                    </span>
                    {p.original_price_inr && (
                      <span className="text-xs text-slate-500 line-through font-mono">
                        {p.original_price_inr}
                      </span>
                    )}
                    {p.discount && (
                      <span className="text-xs font-bold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded-md border border-rose-500/20">
                        {p.discount}
                      </span>
                    )}
                  </div>
                </div>

                {/* 5-Factor Score Radar / Metric Bars */}
                {breakdown && (
                  <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-2 text-[11px]">
                    <div className="flex justify-between text-slate-400 font-semibold">
                      <span>Score Breakdown</span>
                      <span className="text-indigo-400 font-mono">{breakdown.overall_score}/10</span>
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-slate-300">
                        <span>Requirement Match (40%)</span>
                        <span className="font-mono text-indigo-300">{breakdown.requirement_match_score}/10</span>
                      </div>
                      <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${breakdown.requirement_match_score * 10}%` }} />
                      </div>

                      <div className="flex items-center justify-between text-slate-300">
                        <span>Value / Price (25%)</span>
                        <span className="font-mono text-emerald-300">{breakdown.value_price_score}/10</span>
                      </div>
                      <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${breakdown.value_price_score * 10}%` }} />
                      </div>

                      <div className="flex items-center justify-between text-slate-300">
                        <span>Technical Specs (20%)</span>
                        <span className="font-mono text-cyan-300">{breakdown.technical_specs_score}/10</span>
                      </div>
                      <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-cyan-500 h-full rounded-full" style={{ width: `${breakdown.technical_specs_score * 10}%` }} />
                      </div>
                    </div>
                  </div>
                )}

                {/* Key Specs Pill List */}
                <div className="space-y-1.5 text-xs text-slate-300">
                  {Object.entries(p.specs || {})
                    .slice(0, 4)
                    .map(([key, val]) => (
                      <div key={key} className="flex items-start justify-between gap-2 py-0.5 border-b border-slate-800/40">
                        <span className="text-slate-400 font-medium shrink-0">{key}:</span>
                        <span className="text-right text-slate-200 truncate font-mono text-[11px]">{val}</span>
                      </div>
                    ))}
                </div>

                {/* AI Rationale */}
                {p.why_recommended && (
                  <p className="text-xs text-slate-400 italic bg-slate-900/40 p-2.5 rounded-xl border border-slate-800/60 leading-relaxed">
                    💡 {p.why_recommended}
                  </p>
                )}
              </div>

              {/* Direct Store Buy Button */}
              <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between gap-3">
                <span className="text-[11px] text-slate-400 font-mono">
                  Sold on: <strong className="text-white">{p.best_store || 'Amazon'}</strong>
                </span>

                <a
                  href={p.best_buy_url || `https://www.amazon.in/s?k=${encodeURIComponent(p.name)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-600/20 active:scale-95 transition-all"
                >
                  <ShoppingCart className="w-3.5 h-3.5" />
                  <span>View Offer</span>
                  <ExternalLink className="w-3 h-3 ml-0.5" />
                </a>
              </div>
            </div>
          )
        })}
      </div>

      {/* Side-by-Side Comprehensive Spec Matrix */}
      <div className="glass-panel p-5 rounded-3xl border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-bold text-white flex items-center gap-2">
            <Sliders className="w-4 h-4 text-cyan-400" />
            Side-by-Side Specification Matrix
          </h4>
          <span className="text-xs text-slate-500 font-mono">
            {allSpecKeys.length} Technical Attributes Compared
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                <th className="p-3 w-1/4">Specification</th>
                {comparedProducts.map((p, i) => (
                  <th key={i} className="p-3 min-w-[200px] text-slate-200">
                    {p.name.slice(0, 35)}...
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              <tr className="bg-slate-900/30">
                <td className="p-3 font-semibold text-emerald-400">Verified Price</td>
                {comparedProducts.map((p, i) => (
                  <td key={i} className="p-3 font-mono font-bold text-emerald-400 text-sm">
                    {p.price_inr}
                  </td>
                ))}
              </tr>
              <tr className="bg-slate-900/20">
                <td className="p-3 font-semibold text-amber-400">AI Match Score</td>
                {comparedProducts.map((p, i) => (
                  <td key={i} className="p-3 font-mono font-bold text-amber-300">
                    {p.score}/10 ({p.badge})
                  </td>
                ))}
              </tr>
              {allSpecKeys.map((key) => (
                <tr key={key} className="hover:bg-slate-900/40 transition-colors">
                  <td className="p-3 font-medium text-slate-400">{key}</td>
                  {comparedProducts.map((p, i) => (
                    <td key={i} className="p-3 text-slate-200 font-mono text-[11px]">
                      {p.specs[key] || '—'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
