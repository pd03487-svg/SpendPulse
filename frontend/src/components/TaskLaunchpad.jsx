import React, { useState } from 'react'
import { useAgent } from '../context/AgentContext'
import {
  ShoppingCart,
  Sparkles,
  ArrowRight,
  Shield,
  Sliders,
  ChevronDown,
  ChevronUp,
  Laptop,
  Scale,
  Headphones,
  Smartphone,
  Tv,
  Armchair,
  Search,
  CheckCircle2,
  Tag,
  DollarSign,
  Cpu,
  Layers,
  Zap
} from 'lucide-react'

const ICON_MAP = {
  Laptop,
  Scale,
  Headphones,
  Smartphone,
  Tv,
  Armchair
}

const POPULAR_QUERIES = [
  'Find me a laptop under ₹70,000 for Java development and basic machine learning with at least 16 GB RAM',
  'Compare MacBook Air M3 vs ASUS Zenbook 14 OLED vs Lenovo ThinkPad for programming',
  'Best wireless noise-cancelling headphones under ₹25,000 for work calls and travel',
  'Find 55-inch 4K OLED or Mini-LED Smart TVs with 120Hz refresh rate and Dolby Atmos',
  'Best ergonomic high-back full mesh office desk chairs with lumbar support under ₹20,000',
  'Compare OnePlus 12R vs Samsung Galaxy S23 FE with best camera and battery under ₹45,000'
]

export default function TaskLaunchpad() {
  const { templates, createTask, settings } = useAgent()
  const [goal, setGoal] = useState('Find me a laptop under ₹70,000 for Java development and basic machine learning with at least 16 GB RAM')
  const [selectedTemplate, setSelectedTemplate] = useState('laptop_ml_dev')
  const [safetyLevel, setSafetyLevel] = useState('balanced')
  const [currency, setCurrency] = useState(settings.preferred_currency || 'INR')
  const [sources, setSources] = useState(['Amazon', 'Flipkart', 'Croma', 'BestBuy'])
  const [weights, setWeights] = useState({
    requirement_match: 0.40,
    value_price: 0.25,
    technical_specs: 0.20,
    review_signal: 0.10,
    availability: 0.05
  })
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleTemplateSelect = (tmpl) => {
    setSelectedTemplate(tmpl.id)
    setGoal(tmpl.example_goal)
    if (tmpl.default_safety) setSafetyLevel(tmpl.default_safety)
  }

  const toggleSource = (sourceName) => {
    if (sources.includes(sourceName)) {
      if (sources.length > 1) {
        setSources(sources.filter((s) => s !== sourceName))
      }
    } else {
      setSources([...sources, sourceName])
    }
  }

  const handleSubmit = async (e) => {
    e?.preventDefault()
    if (!goal.trim() || isLoading) return

    try {
      setIsLoading(true)
      await createTask({
        goal: goal.trim(),
        template_id: selectedTemplate,
        safety_level: safetyLevel,
        max_steps: 12,
        llm_provider: settings.default_provider || 'heuristic',
        scoring_weights: weights,
        currency: currency,
        permitted_sources: sources
      })
    } catch (err) {
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="w-full max-w-5xl mx-auto py-8 px-4 animate-fade-in space-y-10">
      {/* Hero Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-gradient-to-r from-amber-500/15 via-indigo-500/15 to-cyan-500/15 text-amber-300 border border-amber-500/30 shadow-sm backdrop-blur-md">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Autonomous AI-Powered Smart Shopping Browser Agent</span>
        </div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight leading-tight">
          Find The Best Products.{' '}
          <span className="bg-gradient-to-r from-amber-400 via-indigo-400 to-cyan-400 bg-clip-text text-transparent">
            Verified & Scored.
          </span>
        </h1>
        <p className="text-sm sm:text-base text-slate-400 max-w-2xl mx-auto leading-relaxed">
          Describe what you need in plain English. SmartCart AI autonomously searches permitted stores, harvests deep specifications, analyzes buyer reviews, cross-checks facts, and calculates transparent weighted match scores.
        </p>
      </div>

      {/* Main Goal Input Card */}
      <form
        onSubmit={handleSubmit}
        className="glass-panel-elevated p-3 sm:p-4 rounded-3xl border border-indigo-500/30 shadow-2xl relative group"
      >
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          <div className="flex-1 flex items-center gap-3 px-3 py-2 bg-slate-900/80 rounded-2xl border border-slate-800 focus-within:border-indigo-500/60 focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all">
            <Search className="w-5 h-5 text-indigo-400 shrink-0" />
            <input
              type="text"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="e.g. Find me a laptop under ₹70,000 for Java development and basic machine learning with at least 16 GB RAM"
              className="w-full bg-transparent text-sm sm:text-base text-white placeholder-slate-500 focus:outline-none"
              disabled={isLoading}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading || !goal.trim()}
            className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl font-bold text-sm text-white bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 hover:opacity-95 active:scale-95 disabled:opacity-50 disabled:pointer-events-none shadow-lg shadow-indigo-600/30 transition-all cursor-pointer shrink-0"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <span>Launch Smart Agent</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>

        {/* Quick Suggestion Pills */}
        <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1 text-xs text-slate-400 no-scrollbar">
          <span className="font-semibold text-slate-500 shrink-0 flex items-center gap-1">
            <Tag className="w-3 h-3 text-indigo-400" /> Try:
          </span>
          {POPULAR_QUERIES.slice(0, 3).map((query, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setGoal(query)}
              className="px-2.5 py-1 rounded-lg bg-slate-900/60 hover:bg-indigo-950/40 hover:text-indigo-200 border border-slate-800/80 hover:border-indigo-500/30 truncate transition-all shrink-0 text-[11px]"
            >
              {query}
            </button>
          ))}
        </div>
      </form>

      {/* Shopping Categories / Pre-configured Presets */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-indigo-400" />
            <span>Pre-Configured Shopping Research Profiles</span>
          </h2>
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>{showAdvanced ? 'Hide Config & Weights' : 'Configure Scoring & Sources'}</span>
            {showAdvanced ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {templates.map((tmpl) => {
            const Icon = ICON_MAP[tmpl.icon] || ShoppingCart
            const isSelected = selectedTemplate === tmpl.id
            return (
              <div
                key={tmpl.id}
                onClick={() => handleTemplateSelect(tmpl)}
                className={`group p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-indigo-950/40 border-indigo-500/60 shadow-lg shadow-indigo-500/10 ring-1 ring-indigo-500/30'
                    : 'glass-panel border-slate-800/80 hover:border-slate-700 hover:bg-slate-900/40'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="p-2 rounded-xl bg-slate-900 border border-slate-800 group-hover:border-indigo-500/30 transition-colors">
                      <Icon className="w-4 h-4 text-indigo-400" />
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide bg-slate-900 text-slate-400 border border-slate-800">
                      {tmpl.badge}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white group-hover:text-indigo-200 transition-colors">
                      {tmpl.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                      {tmpl.description}
                    </p>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-slate-800/60 flex items-center justify-between text-[11px]">
                  <span className="text-slate-500 font-mono">12-Step DAG</span>
                  <span className="text-indigo-400 group-hover:translate-x-0.5 transition-transform flex items-center gap-1 font-semibold">
                    Select Profile →
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Advanced Settings Drawer: Permitted Stores & Scoring Weights */}
      {showAdvanced && (
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-6 animate-fade-in">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Permitted Sources */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <ShoppingCart className="w-3.5 h-3.5 text-amber-400" />
                Permitted E-Commerce Stores (Discovery & Crawling)
              </label>
              <div className="flex flex-wrap gap-2">
                {['Amazon', 'Flipkart', 'Croma', 'BestBuy', 'Official Store'].map((store) => {
                  const active = sources.includes(store)
                  return (
                    <button
                      key={store}
                      type="button"
                      onClick={() => toggleSource(store)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                        active
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-sm'
                          : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      {store}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Currency Preference */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                Display & Normalization Currency
              </label>
              <div className="flex gap-2">
                {[
                  { code: 'INR', sym: '₹ (INR)' },
                  { code: 'USD', sym: '$ (USD)' },
                  { code: 'EUR', sym: '€ (EUR)' }
                ].map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => setCurrency(c.code)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                      currency === c.code
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                        : 'bg-slate-900 text-slate-400 border-slate-800'
                    }`}
                  >
                    {c.sym}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Scoring Model Weights (Section 12 of spec) */}
          <div className="space-y-3 pt-3 border-t border-slate-800">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <Scale className="w-3.5 h-3.5 text-indigo-400" />
                Transparent 5-Factor Scoring Weights Model (Total: 100%)
              </label>
              <span className="text-[11px] text-slate-400 font-mono">
                Req {Math.round(weights.requirement_match * 100)}% | Val {Math.round(weights.value_price * 100)}% | Specs {Math.round(weights.technical_specs * 100)}% | Rev {Math.round(weights.review_signal * 100)}% | Avail {Math.round(weights.availability * 100)}%
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                <div className="flex justify-between font-semibold text-slate-300">
                  <span>Req Match</span>
                  <span>{Math.round(weights.requirement_match * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.10"
                  max="0.60"
                  step="0.05"
                  value={weights.requirement_match}
                  onChange={(e) => setWeights({ ...weights, requirement_match: parseFloat(e.target.value) })}
                  className="w-full accent-indigo-500"
                />
              </div>

              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                <div className="flex justify-between font-semibold text-slate-300">
                  <span>Value/Price</span>
                  <span>{Math.round(weights.value_price * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.10"
                  max="0.50"
                  step="0.05"
                  value={weights.value_price}
                  onChange={(e) => setWeights({ ...weights, value_price: parseFloat(e.target.value) })}
                  className="w-full accent-emerald-500"
                />
              </div>

              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                <div className="flex justify-between font-semibold text-slate-300">
                  <span>Tech Specs</span>
                  <span>{Math.round(weights.technical_specs * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.10"
                  max="0.50"
                  step="0.05"
                  value={weights.technical_specs}
                  onChange={(e) => setWeights({ ...weights, technical_specs: parseFloat(e.target.value) })}
                  className="w-full accent-cyan-500"
                />
              </div>

              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                <div className="flex justify-between font-semibold text-slate-300">
                  <span>Review Signal</span>
                  <span>{Math.round(weights.review_signal * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.05"
                  max="0.30"
                  step="0.05"
                  value={weights.review_signal}
                  onChange={(e) => setWeights({ ...weights, review_signal: parseFloat(e.target.value) })}
                  className="w-full accent-amber-500"
                />
              </div>

              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                <div className="flex justify-between font-semibold text-slate-300">
                  <span>Availability</span>
                  <span>{Math.round(weights.availability * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.01"
                  max="0.20"
                  step="0.01"
                  value={weights.availability}
                  onChange={(e) => setWeights({ ...weights, availability: parseFloat(e.target.value) })}
                  className="w-full accent-violet-500"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
