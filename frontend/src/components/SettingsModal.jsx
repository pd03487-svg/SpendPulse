import React, { useState, useEffect } from 'react'
import { useAgent } from '../context/AgentContext'
import {
  Settings,
  X,
  Key,
  Shield,
  Eye,
  Check,
  Save,
  Cpu,
  Globe,
  Sliders,
  DollarSign,
  Scale
} from 'lucide-react'

export default function SettingsModal() {
  const { isSettingsOpen, setIsSettingsOpen, settings, updateSettings } = useAgent()
  const [formData, setFormData] = useState({ ...settings })
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    setFormData({ ...settings })
  }, [settings])

  if (!isSettingsOpen) return null

  const handleSave = async (e) => {
    e.preventDefault()
    await updateSettings(formData)
    setSaved(true)
    setTimeout(() => {
      setSaved(false)
      setIsSettingsOpen(false)
    }, 800)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-lg rounded-3xl bg-[#0f172a] border border-slate-700 p-6 sm:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Settings className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">SmartCart AI Settings</h3>
              <p className="text-xs text-slate-400">LLM Provider Keys, Scoring Weights & Browser Mode</p>
            </div>
          </div>
          <button
            onClick={() => setIsSettingsOpen(false)}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4 text-xs">
          {/* OpenAI Key */}
          <div className="space-y-1.5">
            <label className="text-slate-300 font-semibold flex items-center gap-1.5">
              <Key className="w-3.5 h-3.5 text-indigo-400" />
              OpenAI API Key (Optional)
            </label>
            <input
              type="password"
              placeholder="sk-..."
              value={formData.openai_api_key || ''}
              onChange={(e) => setFormData({ ...formData, openai_api_key: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-mono"
            />
          </div>

          {/* Gemini Key */}
          <div className="space-y-1.5">
            <label className="text-slate-300 font-semibold flex items-center gap-1.5">
              <Key className="w-3.5 h-3.5 text-cyan-400" />
              Google Gemini API Key (Optional)
            </label>
            <input
              type="password"
              placeholder="AIzaSy..."
              value={formData.gemini_api_key || ''}
              onChange={(e) => setFormData({ ...formData, gemini_api_key: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-mono"
            />
          </div>

          {/* Currency */}
          <div className="space-y-1.5">
            <label className="text-slate-300 font-semibold flex items-center gap-1.5">
              <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
              Default Pricing Currency
            </label>
            <select
              value={formData.preferred_currency || 'INR'}
              onChange={(e) => setFormData({ ...formData, preferred_currency: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="INR">₹ INR (Indian Rupee)</option>
              <option value="USD">$ USD (US Dollar)</option>
              <option value="EUR">€ EUR (Euro)</option>
            </select>
          </div>

          {/* LLM Engine */}
          <div className="space-y-1.5">
            <label className="text-slate-300 font-semibold flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-indigo-400" />
              Default Reasoning Engine
            </label>
            <select
              value={formData.default_provider || 'heuristic'}
              onChange={(e) => setFormData({ ...formData, default_provider: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="heuristic">SmartCart Heuristic / Neural Engine (Fast & Free)</option>
              <option value="openai">OpenAI (GPT-4o / GPT-4o-mini)</option>
              <option value="gemini">Google Gemini 1.5 Pro</option>
              <option value="ollama">Local Ollama</option>
            </select>
          </div>

          {/* Browser Mode */}
          <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-900 border border-slate-700">
            <div>
              <span className="text-slate-200 font-semibold block">Headless Playwright Automation</span>
              <span className="text-[11px] text-slate-400">Run browser in background with screenshot streaming</span>
            </div>
            <input
              type="checkbox"
              checked={formData.headless_browser !== false}
              onChange={(e) => setFormData({ ...formData, headless_browser: e.target.checked })}
              className="w-4 h-4 accent-indigo-500 rounded"
            />
          </div>

          {/* Save Button */}
          <div className="pt-3">
            <button
              type="submit"
              className="w-full py-3 rounded-2xl font-bold text-white bg-indigo-600 hover:bg-indigo-500 active:scale-98 transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30"
            >
              {saved ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>Settings Saved</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Configuration</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
