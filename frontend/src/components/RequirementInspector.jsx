import React from 'react'
import {
  Search,
  CheckCircle2,
  XCircle,
  Sliders,
  DollarSign,
  Cpu,
  Layers,
  ShieldCheck,
  AlertCircle,
  Code2,
  Tag,
  Scale
} from 'lucide-react'

export default function RequirementInspector({ parsedConstraints, stats, weights }) {
  if (!parsedConstraints) {
    return (
      <div className="glass-panel p-8 rounded-2xl border border-slate-800 text-center text-slate-400">
        <Search className="w-8 h-8 text-slate-600 mx-auto mb-2" />
        <p>No requirement constraints parsed yet. Launch a search to see the live breakdown.</p>
      </div>
    )
  }

  const {
    raw_query,
    category,
    budget_max,
    budget_min,
    currency,
    currency_symbol,
    required_specs = {},
    preferences = [],
    exclusions = [],
    use_cases = []
  } = parsedConstraints

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-800">
        <div>
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
            <Search className="w-5 h-5 text-cyan-400" />
            Requirement Parser & Constraint Inspector
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Structured JSON constraints extracted from natural-language shopping goal (Step 2 of spec).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
            Category: {category.toUpperCase()}
          </span>
          {budget_max && (
            <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              Budget Cap: {currency_symbol}{Number(budget_max).toLocaleString()}
            </span>
          )}
        </div>
      </div>

      {/* Grid: Extracted Constraints */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Card 1: Hard Specs */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center gap-2 text-indigo-400 text-sm font-bold">
            <Cpu className="w-4 h-4" />
            <h3>Mandatory Hardware Specs</h3>
          </div>
          <div className="space-y-2 text-xs">
            {Object.keys(required_specs).length > 0 ? (
              Object.entries(required_specs).map(([k, v]) => (
                <div key={k} className="flex items-center justify-between p-2 rounded-xl bg-slate-900/80 border border-slate-800">
                  <span className="text-slate-400 font-mono">{k}</span>
                  <span className="text-white font-bold">{String(v)}</span>
                </div>
              ))
            ) : (
              <p className="text-slate-500 italic">No strict hardware limits extracted.</p>
            )}
          </div>
        </div>

        {/* Card 2: Workflows & Use Cases */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center gap-2 text-emerald-400 text-sm font-bold">
            <Layers className="w-4 h-4" />
            <h3>Target Workflows & Preferences</h3>
          </div>
          <div className="space-y-2">
            {use_cases.map((uc, i) => (
              <div key={i} className="flex items-center gap-2 p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>{uc}</span>
              </div>
            ))}
            {preferences.map((p, i) => (
              <div key={i} className="flex items-center gap-2 p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-xs text-indigo-300">
                <Tag className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <span>{p}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Card 3: Exclusions & Filters */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center gap-2 text-rose-400 text-sm font-bold">
            <XCircle className="w-4 h-4" />
            <h3>Hard Exclusions & Elimination Rules</h3>
          </div>
          <div className="space-y-2">
            {exclusions.map((ex, i) => (
              <div key={i} className="flex items-center gap-2 p-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-300">
                <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                <span>{ex}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Raw JSON Constraint Viewer */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
            <Code2 className="w-4 h-4 text-cyan-400" />
            Live Structured JSON Payload
          </span>
          <span className="text-[10px] font-mono text-slate-500">
            Validated by SmartCart AI Schema
          </span>
        </div>
        <pre className="p-4 rounded-xl bg-[#060a12] border border-slate-800/80 text-xs font-mono text-cyan-300 overflow-x-auto">
          {JSON.stringify(parsedConstraints, null, 2)}
        </pre>
      </div>
    </div>
  )
}
