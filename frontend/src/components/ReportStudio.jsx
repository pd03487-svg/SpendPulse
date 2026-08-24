import React, { useState } from 'react'
import { useAgent } from '../context/AgentContext'
import {
  FileText,
  Download,
  Share2,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  Award,
  Sparkles,
  Printer,
  Copy,
  Check,
  Layers,
  Scale,
  ShoppingCart,
  Star
} from 'lucide-react'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

export default function ReportStudio() {
  const { activeTask } = useAgent()
  const [copied, setCopied] = useState(false)
  const [isExportingPdf, setIsExportingPdf] = useState(false)

  const report = activeTask?.final_report
  if (!report) {
    return (
      <div className="w-full max-w-4xl mx-auto py-20 px-4 text-center glass-panel rounded-3xl border border-slate-800">
        <div className="w-16 h-16 mx-auto rounded-3xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center mb-4">
          <FileText className="w-8 h-8 animate-pulse" />
        </div>
        <h3 className="text-xl font-bold text-white mb-2">Report in Synthesis</h3>
        <p className="text-sm text-slate-400 max-w-md mx-auto">
          SmartCart AI is extracting multi-source specifications, calculating transparent match scores, and compiling your personalized recommendation report.
        </p>
      </div>
    )
  }

  const copyMarkdown = () => {
    const md = `# SmartCart AI Shopping Intelligence Report
**Goal:** ${report.goal}
**Generated:** ${report.generated_at}
**Evidence Confidence Score:** ${report.evidence_score}%

## Executive Summary
${report.executive_summary}

## Top Recommended Products
${report.compared_products.map((p, i) => `### ${i+1}. ${p.name} (${p.badge})
- **Price:** ${p.price_inr}
- **AI Match Score:** ${p.score}/10
- **Store:** ${p.best_store}
- **Buy Link:** ${p.best_buy_url}
- **Rationale:** ${p.why_recommended}
`).join('\n')}

## Actionable Recommendations
${report.actionable_recommendations.map(r => `- ${r}`).join('\n')}
`
    navigator.clipboard.writeText(md)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handlePdfExport = () => {
    try {
      setIsExportingPdf(true)
      const doc = new jsPDF()
      
      // Document Title
      doc.setFontSize(18)
      doc.setTextColor(30, 41, 59)
      doc.text('SmartCart AI — Shopping Intelligence Report', 14, 20)

      doc.setFontSize(9)
      doc.setTextColor(100, 116, 139)
      doc.text(`Shopping Goal: "${report.goal}"`, 14, 27)
      doc.text(`Evidence Confidence Score: ${report.evidence_score}% | Verified Sources: ${report.verified_sources?.length || 0}`, 14, 32)
      doc.text(`Generated: ${new Date(report.generated_at).toLocaleString()}`, 14, 37)

      // Section 1: Executive Summary
      doc.setFontSize(12)
      doc.setTextColor(15, 23, 42)
      doc.text('1. Executive Recommendation Summary', 14, 46)

      doc.setFontSize(9)
      doc.setTextColor(51, 65, 85)
      const splitExec = doc.splitTextToSize(report.executive_summary || '', 180)
      doc.text(splitExec, 14, 52)

      let currentY = 52 + splitExec.length * 4.5 + 6

      // Section 2: Top Ranked Products Table
      if (report.compared_products && report.compared_products.length > 0) {
        doc.setFontSize(12)
        doc.setTextColor(15, 23, 42)
        doc.text('2. Ranked Products & Match Scores', 14, currentY)
        currentY += 4

        const tableRows = report.compared_products.map((p, idx) => [
          `#${idx + 1} ${p.badge}`,
          p.name.slice(0, 45) + '...',
          p.price_inr,
          `${p.score}/10`,
          p.best_store,
          p.specs?.Processor || p.specs?.CPU || 'Standard'
        ])

        autoTable(doc, {
          startY: currentY,
          head: [['Badge', 'Product Title', 'Verified Price', 'Match Score', 'Store', 'Key Processor']],
          body: tableRows,
          theme: 'striped',
          headStyles: { fillColor: [79, 70, 229], textColor: [255, 255, 255] },
          styles: { fontSize: 8 }
        })

        currentY = doc.lastAutoTable.finalY + 10
      }

      // Section 3: Actionable Recommendations
      if (currentY < 240 && report.actionable_recommendations) {
        doc.setFontSize(12)
        doc.setTextColor(15, 23, 42)
        doc.text('3. Actionable Purchase Recommendations', 14, currentY)
        currentY += 6

        doc.setFontSize(9)
        doc.setTextColor(51, 65, 85)
        report.actionable_recommendations.forEach((r) => {
          const splitRec = doc.splitTextToSize(`• ${r}`, 180)
          doc.text(splitRec, 14, currentY)
          currentY += splitRec.length * 4 + 2
        })
      }

      doc.save(`SmartCart_AI_Report_${report.task_id}.pdf`)
    } catch (e) {
      console.error('PDF Export Error:', e)
    } finally {
      setIsExportingPdf(false)
    }
  }

  const handleDownloadJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(report, null, 2))
    const dlAnchor = document.createElement('a')
    dlAnchor.setAttribute('href', dataStr)
    dlAnchor.setAttribute('download', `SmartCart_Report_${report.task_id}.json`)
    dlAnchor.click()
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in pb-16">
      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-3xl glass-panel-elevated border border-slate-800">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-400">
            Export Studio (Step 13)
          </span>
          <h2 className="text-lg font-bold text-white">SmartCart AI Intelligence Report</h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={copyMarkdown}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700 transition-all"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied' : 'Copy Markdown'}</span>
          </button>

          <button
            onClick={handleDownloadJson}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700 transition-all"
          >
            <Download className="w-4 h-4 text-cyan-400" />
            <span>JSON Data</span>
          </button>

          <button
            onClick={handlePdfExport}
            disabled={isExportingPdf}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-cyan-500 hover:opacity-90 shadow-md shadow-indigo-600/30 transition-all active:scale-95 disabled:opacity-50"
          >
            <Printer className="w-4 h-4" />
            <span>{isExportingPdf ? 'Generating PDF...' : '1-Click PDF Report'}</span>
          </button>
        </div>
      </div>

      {/* Report Container */}
      <article className="glass-panel p-6 sm:p-10 rounded-3xl border border-slate-800 space-y-8 text-slate-200">
        {/* Title */}
        <div className="border-b border-slate-800 pb-6 space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
              Confidence Score: {report.evidence_score}%
            </span>
            <span className="text-xs text-slate-400 font-mono">
              {report.compared_products?.length || 0} Models Evaluated
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white leading-snug">
            {report.goal}
          </h1>
        </div>

        {/* Executive Summary */}
        <section className="space-y-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-400">
            Executive Summary & Verdict
          </h3>
          <p className="text-sm leading-relaxed text-slate-300 bg-slate-900/60 p-4 rounded-2xl border border-slate-800/80">
            {report.executive_summary}
          </p>
        </section>

        {/* Key Findings */}
        {report.key_findings && (
          <section className="space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-400">
              Key Research Findings
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {report.key_findings.map((f, i) => (
                <div key={i} className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-900/40 border border-slate-800 text-xs text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{f}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Ranked Products Showcase */}
        {report.compared_products && report.compared_products.length > 0 && (
          <section className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-amber-400">
              Ranked Products & Detailed Specs
            </h3>
            <div className="space-y-4">
              {report.compared_products.map((p, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                        {p.badge}
                      </span>
                      <h4 className="text-sm font-bold text-white">{p.name}</h4>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-base font-black text-emerald-400 font-mono">{p.price_inr}</span>
                      <span className="text-xs text-amber-300 font-mono font-bold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                        {p.score}/10
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-400 italic">{p.why_recommended}</p>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs">
                    <span className="text-slate-500 font-mono">Retailer: {p.best_store}</span>
                    <a
                      href={p.best_buy_url || '#'}
                      target="_blank"
                      rel="noreferrer"
                      className="text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1"
                    >
                      <span>Direct Offer Link</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Actionable Recommendations */}
        {report.actionable_recommendations && (
          <section className="space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-cyan-400">
              Actionable Purchase Advice
            </h3>
            <ul className="space-y-2 text-xs text-slate-300">
              {report.actionable_recommendations.map((r, i) => (
                <li key={i} className="flex items-start gap-2 p-2.5 rounded-xl bg-cyan-500/5 border border-cyan-500/15">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0 mt-1.5" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>
    </div>
  )
}
