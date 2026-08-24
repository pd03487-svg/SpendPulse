import React from 'react'
import {
  MessageSquare,
  ThumbsUp,
  ThumbsDown,
  Star,
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  HeartHandshake
} from 'lucide-react'

export default function ReviewSentimentViewer({ reviewAnalysis, conflicts = [] }) {
  if (!reviewAnalysis) {
    return (
      <div className="glass-panel p-8 rounded-2xl border border-slate-800 text-center text-slate-400">
        <MessageSquare className="w-8 h-8 text-slate-600 mx-auto mb-2" />
        <p>No customer review data available. Launch a shopping search to inspect review sentiment.</p>
      </div>
    )
  }

  const {
    rating = 4.5,
    review_count = 1000,
    sentiment_score = 0.88,
    positive_themes = [],
    negative_themes = [],
    summary = '',
    pros = [],
    cons = []
  } = reviewAnalysis

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-800">
        <div>
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-emerald-400" />
            Verified Review Sentiment & Recurring Themes
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Aggregated from verified buyers across Amazon, Flipkart, Croma, and tech review forums.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5">
            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
            {rating}★ ({review_count.toLocaleString()} Reviews)
          </span>
          <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
            Sentiment: {Math.round(sentiment_score * 100)}% Positive
          </span>
        </div>
      </div>

      {/* Summary Card */}
      {summary && (
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 bg-gradient-to-r from-indigo-950/20 via-slate-900/40 to-slate-900/60 flex items-start gap-3">
          <Sparkles className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">AI Executive Sentiment Summary</h4>
            <p className="text-sm text-slate-200 mt-1 leading-relaxed">{summary}</p>
          </div>
        </div>
      )}

      {/* Grid: Positive vs Negative Themes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Positive Themes */}
        <div className="glass-panel p-5 rounded-2xl border border-emerald-500/30 bg-emerald-950/10 space-y-4">
          <div className="flex items-center gap-2 text-emerald-400 text-sm font-bold">
            <ThumbsUp className="w-4 h-4" />
            <h3>Top Praised Aspects (Positive Themes)</h3>
          </div>
          <div className="space-y-2">
            {positive_themes.map((theme, idx) => (
              <div key={idx} className="flex items-center gap-2 p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                <span>{theme}</span>
              </div>
            ))}
            {pros.map((pro, idx) => (
              <div key={`pro_${idx}`} className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-slate-300">
                <ThumbsUp className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>{pro}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Negative Themes */}
        <div className="glass-panel p-5 rounded-2xl border border-rose-500/30 bg-rose-950/10 space-y-4">
          <div className="flex items-center gap-2 text-rose-400 text-sm font-bold">
            <ThumbsDown className="w-4 h-4" />
            <h3>Reported Caveats & Trade-offs</h3>
          </div>
          <div className="space-y-2">
            {negative_themes.map((theme, idx) => (
              <div key={idx} className="flex items-center gap-2 p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-200">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0" />
                <span>{theme}</span>
              </div>
            ))}
            {cons.map((con, idx) => (
              <div key={`con_${idx}`} className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-slate-300">
                <ThumbsDown className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                <span>{con}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Discrepancies & Conflict Alerts */}
      {conflicts.length > 0 && (
        <div className="glass-panel p-5 rounded-2xl border border-amber-500/30 bg-amber-950/10 space-y-3">
          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wide">
            <AlertTriangle className="w-4 h-4" />
            Cross-Source Discrepancies Flagged by Verifier (Step 10)
          </div>
          <div className="space-y-2">
            {conflicts.map((c, i) => (
              <p key={i} className="text-xs text-amber-200/90 leading-relaxed bg-amber-500/5 p-2.5 rounded-xl border border-amber-500/20">
                ⚠️ {c}
              </p>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
