import React from 'react'
import { useAgent } from '../context/AgentContext'
import {
  ShoppingCart,
  Sparkles,
  History,
  Settings,
  PlusCircle,
  Activity,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Database,
  Layers,
  Scale,
  Search,
  MessageSquare,
  TrendingDown,
  BrainCircuit
} from 'lucide-react'

export default function Navbar() {
  const {
    activeTask,
    setActiveTask,
    tasks,
    setIsSettingsOpen,
    setIsHistoryOpen,
    activeTab,
    setActiveTab
  } = useAgent()

  const getStatusBadge = () => {
    if (!activeTask) {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-900/80 text-slate-300 border border-slate-750">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          Autonomous Engine Ready
        </span>
      )
    }

    switch (activeTask.status) {
      case 'parsing':
      case 'planning':
      case 'searching':
      case 'navigating':
      case 'extracting':
      case 'normalizing':
      case 'filtering':
      case 'analyzing':
      case 'scoring':
      case 'recommending':
      case 'running':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/15 text-indigo-400 border border-indigo-500/30 animate-pulse">
            <span className="w-2 h-2 rounded-full bg-indigo-400 animate-ping" />
            {activeTask.status.charAt(0).toUpperCase() + activeTask.status.slice(1)} & Reasoning
          </span>
        )
      case 'awaiting_approval':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-bounce">
            <AlertTriangle className="w-3.5 h-3.5" />
            Approval Required
          </span>
        )
      case 'verifying':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
            <Activity className="w-3.5 h-3.5 animate-spin" />
            Cross-Checking Evidence
          </span>
        )
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-sm shadow-emerald-500/10">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Research Completed
          </span>
        )
      case 'paused':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-rose-500/20 text-rose-300 border border-rose-500/30">
            Paused
          </span>
        )
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-slate-800 text-slate-300">
            {activeTask.status}
          </span>
        )
    }
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800/80 bg-[#080d1a]/95 backdrop-blur-2xl px-4 lg:px-8 py-3 transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Brand */}
        <div
          className="flex items-center gap-3 cursor-pointer select-none"
          onClick={() => {
            if (activeTask) setActiveTab('cockpit')
            else setActiveTask(null)
          }}
        >
          <div className="relative flex items-center justify-center w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 via-indigo-600 to-cyan-400 shadow-lg shadow-indigo-600/30 ring-1 ring-white/20">
            <ShoppingCart className="w-5 h-5 text-white" />
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-400"></span>
            </span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-transparent">
                SmartCart AI
              </h1>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-extrabold tracking-wider bg-gradient-to-r from-amber-500/20 to-indigo-500/20 text-amber-300 border border-amber-500/30 uppercase">
                Shopping Agent
              </span>
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block">
              Autonomous Product Research, Review Analysis & Transparent Scoring
            </p>
          </div>
        </div>

        {/* Center: Live Status or View Tabs */}
        {activeTask ? (
          <nav className="hidden xl:flex items-center gap-1 bg-slate-900/90 p-1 rounded-2xl border border-slate-800 shadow-inner">
            <button
              onClick={() => setActiveTab('cockpit')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'cockpit'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Live Cockpit</span>
            </button>

            <button
              onClick={() => setActiveTab('matrix')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'matrix'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Scale className="w-3.5 h-3.5 text-amber-400" />
              <span>Comparison Matrix</span>
            </button>

            <button
              onClick={() => setActiveTab('requirements')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'requirements'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Search className="w-3.5 h-3.5 text-cyan-400" />
              <span>Requirements</span>
            </button>

            <button
              onClick={() => setActiveTab('sentiment')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'sentiment'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
              <span>Reviews & Sentiment</span>
            </button>

            <button
              onClick={() => setActiveTab('monitoring')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'monitoring'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <TrendingDown className="w-3.5 h-3.5 text-rose-400" />
              <span>Price Alerts</span>
            </button>

            <button
              onClick={() => setActiveTab('report')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'report'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-violet-400" />
              <span>Report & Export</span>
            </button>
          </nav>
        ) : (
          <div className="hidden md:flex items-center gap-2">
            {getStatusBadge()}
          </div>
        )}

        {/* Right Action Icons */}
        <div className="flex items-center gap-2">
          {activeTask && (
            <button
              onClick={() => setActiveTask(null)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 transition-all active:scale-95"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">New Search</span>
            </button>
          )}

          <button
            onClick={() => setIsHistoryOpen(true)}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/60 border border-transparent hover:border-slate-700 transition-all relative"
            title="Shopping Research History"
          >
            <History className="w-4 h-4" />
            {tasks.length > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-indigo-400" />
            )}
          </button>

          <button
            onClick={() => setIsSettingsOpen(true)}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/60 border border-transparent hover:border-slate-700 transition-all"
            title="Agent Settings & Weights"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  )
}
