'use client'

import { useState, useEffect } from 'react'
import { useStore } from '@/store/useStore'
import {
  LineChart, Line, BarChart, Bar, RadarChart, Radar,
  PolarGrid, PolarAngleAxis, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell,
} from 'recharts'
import {
  FileText, Download, Leaf, Trophy, Flame,
  Star, TrendingDown, Zap, AlertCircle, Loader2,
} from 'lucide-react'

const card: React.CSSProperties = {
  backgroundColor: 'var(--card)',
  border: '1px solid var(--card-border)',
  borderRadius: '20px',
  padding: '24px',
}

const CAT_COLORS: Record<string, string> = {
  transport: '#22c55e', energy: '#3b82f6',
  food: '#f59e0b', shopping: '#8b5cf6', waste: '#ec4899',
}

const SCORE_COLOR = (s: number) =>
  s >= 70 ? '#22c55e' : s >= 40 ? '#f59e0b' : '#ef4444'

export default function ReportsPage() {
  const { carbonTwin, challenges, streak, achievements, points, diaryEntries, user } = useStore()
  const [generating, setGenerating] = useState(false)
  const [wide, setWide]             = useState(true)
  const [aiReport, setAiReport]     = useState<string | null>(null)
  const [loadingAI, setLoadingAI]   = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)')
    setWide(mq.matches)
    const h = (e: MediaQueryListEvent) => setWide(e.matches)
    mq.addEventListener('change', h)
    return () => mq.removeEventListener('change', h)
  }, [])

  const twin = carbonTwin?.currentTwin
  const completedChallenges = challenges.filter(c => c.completed)

  // ── Chart data ──────────────────────────────────────────────────────────────
  const diaryChart = [...diaryEntries]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-14)
    .map(e => ({ date: e.date.slice(5), co2: e.co2 }))

  const breakdownData = twin
    ? Object.entries(twin.breakdown).map(([key, val]) => ({
        name: key.charAt(0).toUpperCase() + key.slice(1),
        value: Math.round(val as number),
        color: CAT_COLORS[key] ?? '#888',
      }))
    : []

  const radarData = twin
    ? Object.entries(twin.breakdown).map(([key, val]) => ({
        category: key.charAt(0).toUpperCase() + key.slice(1),
        current:  Math.round(val as number),
        green:    Math.round(((carbonTwin?.greenTwin?.breakdown[key] ?? 0) as number)),
      }))
    : []

  const challengesByCategory = completedChallenges.reduce((acc, c) => {
    acc[c.category] = (acc[c.category] ?? 0) + 1
    return acc
  }, {} as Record<string, number>)

  const catBarData = Object.entries(challengesByCategory).map(([cat, count]) => ({
    name: cat.charAt(0).toUpperCase() + cat.slice(1), count,
  }))

  // ── AI weekly report ────────────────────────────────────────────────────────
  async function generateAIReport() {
    setLoadingAI(true)
    try {
      const res = await fetch('/api/weekly-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          healthScore:  twin?.healthScore ?? 0,
          totalCO2:     twin?.totalCO2 ?? 0,
          greenCO2:     carbonTwin?.greenTwin?.totalCO2 ?? 0,
          completed:    completedChallenges.length,
          streak:       streak.current,
          achievements: achievements.length,
          points,
          weakestArea:  twin?.weakestArea ?? 'transport',
          diaryCount:   diaryEntries.length,
        }),
      })
      const data = await res.json()
      setAiReport(data.report)
    } catch {
      setAiReport('Could not generate AI report. Please check your Gemini API key.')
    } finally {
      setLoadingAI(false)
    }
  }

  // ── PDF export ──────────────────────────────────────────────────────────────
  async function downloadPDF() {
    setGenerating(true)
    try {
      const { default: jsPDF } = await import('jspdf')
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
      const green = [22, 163, 74] as [number, number, number]
      const dark  = [15, 23, 42]  as [number, number, number]
      const grey  = [100, 116, 139] as [number, number, number]
      const W = 210; const pad = 20

      // Header bar
      doc.setFillColor(...green)
      doc.rect(0, 0, W, 40, 'F')
      doc.setTextColor(255, 255, 255)
      doc.setFontSize(22); doc.setFont('helvetica', 'bold')
      doc.text('EcoPulse AI — Weekly Report', pad, 17)
      doc.setFontSize(10); doc.setFont('helvetica', 'normal')
      doc.text(`Generated: ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}`, pad, 27)
      doc.text(`User: ${user?.displayName ?? user?.email ?? 'EcoPulse User'}`, pad, 34)

      let y = 52

      // Helper functions
      const heading = (text: string) => {
        doc.setFillColor(240, 253, 244)
        doc.roundedRect(pad - 4, y - 5, W - pad * 2 + 8, 9, 2, 2, 'F')
        doc.setTextColor(...green)
        doc.setFontSize(11); doc.setFont('helvetica', 'bold')
        doc.text(text, pad, y)
        y += 10
      }

      const row = (label: string, value: string, valueColor?: [number, number, number]) => {
        doc.setTextColor(...grey)
        doc.setFontSize(9); doc.setFont('helvetica', 'normal')
        doc.text(label, pad, y)
        doc.setTextColor(...(valueColor ?? dark))
        doc.setFont('helvetica', 'bold')
        doc.text(value, 120, y)
        y += 7
      }

      const divider = () => {
        doc.setDrawColor(226, 232, 240)
        doc.line(pad, y, W - pad, y)
        y += 6
      }

      // ── Section 1: Carbon Health Score ──
      heading('📊 Carbon Health Score')
      if (twin) {
        const scoreCol: [number, number, number] = twin.healthScore >= 70 ? [22, 163, 74] : twin.healthScore >= 40 ? [245, 158, 11] : [239, 68, 68]
        row('Overall Health Score', `${twin.healthScore} / 100`, scoreCol)
        row('Total CO₂ Emissions', `${twin.totalCO2.toLocaleString()} kg/year`)
        row('Weakest Category',    twin.weakestArea,  [239, 68, 68])
        row('Strongest Category',  twin.strongestArea,[22, 163, 74])
        if (carbonTwin?.greenTwin) {
          row('Potential Reduction', `${carbonTwin.greenTwin.potentialReduction.toLocaleString()} kg/year`, [22, 163, 74])
          row('Trees Equivalent',    `${carbonTwin.greenTwin.treesEquivalent} trees`)
          row('Est. Money Saved',    `₹${carbonTwin.greenTwin.moneySaved.toLocaleString()}`)
        }
      } else {
        doc.setTextColor(...grey); doc.setFontSize(9)
        doc.text('No Carbon Twin generated yet.', pad, y); y += 7
      }
      divider()

      // ── Section 2: Emission Breakdown ──
      heading('🌍 Emission Breakdown')
      if (twin) {
        Object.entries(twin.breakdown).forEach(([cat, val]) => {
          row(cat.charAt(0).toUpperCase() + cat.slice(1), `${Math.round(val as number)} kg CO₂`)
        })
      }
      divider()

      // ── Section 3: Gamification ──
      heading('🏆 Achievements & Gamification')
      row('Eco Points Earned',        `${points} pts`)
      row('Challenges Completed',     `${completedChallenges.length}`)
      row('Current Streak',           `${streak.current} days`)
      row('Best Streak',              `${streak.best} days`)
      row('Badges Unlocked',          `${achievements.length}`)
      if (achievements.length > 0) {
        doc.setTextColor(...grey); doc.setFontSize(9); doc.setFont('helvetica', 'normal')
        doc.text('Badges:', pad, y); y += 6
        const badgeText = achievements.join('  ·  ')
        doc.setTextColor(...dark); doc.setFont('helvetica', 'bold')
        const lines = doc.splitTextToSize(badgeText, W - pad * 2) as string[]
        lines.forEach((line: string) => { doc.text(line, pad, y); y += 6 })
      }
      divider()

      // ── Section 4: Diary Stats ──
      heading('📔 Carbon Diary')
      const totalDiaryCO2 = diaryEntries.reduce((s, e) => s + e.co2, 0)
      row('Total Diary Entries', `${diaryEntries.length}`)
      row('Total CO₂ Logged',   `${totalDiaryCO2.toFixed(1)} kg`)
      row('Daily Average',      diaryEntries.length ? `${(totalDiaryCO2 / diaryEntries.length).toFixed(1)} kg` : '—')
      divider()

      // ── Section 5: AI Insights ──
      heading('🤖 AI Recommendations')
      if (carbonTwin?.recommendations?.length) {
        carbonTwin.recommendations.slice(0, 5).forEach((r: any, i: number) => {
          doc.setTextColor(...dark); doc.setFontSize(9); doc.setFont('helvetica', 'bold')
          doc.text(`${i + 1}. ${r.area?.toUpperCase() ?? ''}`, pad, y); y += 5
          doc.setFont('helvetica', 'normal'); doc.setTextColor(...grey)
          const lines = doc.splitTextToSize(`${r.action} — ${r.impact}`, W - pad * 2 - 5) as string[]
          lines.forEach((line: string) => { doc.text(line, pad + 4, y); y += 5 })
          y += 2
          if (y > 270) { doc.addPage(); y = 20 }
        })
      } else {
        doc.setTextColor(...grey); doc.setFontSize(9)
        doc.text('Generate your Carbon Twin to receive AI recommendations.', pad, y); y += 7
      }
      divider()

      // ── Section 6: Eco Detective ──
      if (carbonTwin?.ecoDetective) {
        heading('🔍 Eco Detective Insight')
        const insight = `${carbonTwin.ecoDetective.highestSource} contributes ${carbonTwin.ecoDetective.percentage}% of your emissions. ${carbonTwin.ecoDetective.insight}`
        doc.setTextColor(...grey); doc.setFontSize(9); doc.setFont('helvetica', 'normal')
        const lines = doc.splitTextToSize(insight, W - pad * 2) as string[]
        lines.forEach((line: string) => { doc.text(line, pad, y); y += 6 })
        divider()
      }

      // ── AI Report if available ──
      if (aiReport) {
        if (y > 230) { doc.addPage(); y = 20 }
        heading('✨ AI Weekly Summary')
        doc.setTextColor(...grey); doc.setFontSize(9); doc.setFont('helvetica', 'normal')
        const lines = doc.splitTextToSize(aiReport, W - pad * 2) as string[]
        lines.forEach((line: string) => {
          if (y > 270) { doc.addPage(); y = 20 }
          doc.text(line, pad, y); y += 5
        })
      }

      // ── Footer ──
      const pages = (doc as any).internal.getNumberOfPages()
      for (let i = 1; i <= pages; i++) {
        doc.setPage(i)
        doc.setFillColor(...green)
        doc.rect(0, 287, W, 10, 'F')
        doc.setTextColor(255, 255, 255)
        doc.setFontSize(8); doc.setFont('helvetica', 'normal')
        doc.text('EcoPulse AI — Carbon Twin Platform', pad, 293)
        doc.text(`Page ${i} of ${pages}`, W - pad - 15, 293)
      }

      doc.save(`EcoPulse-Report-${new Date().toISOString().split('T')[0]}.pdf`)
    } catch (e) {
      console.error('PDF error:', e)
    } finally {
      setGenerating(false)
    }
  }

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px', padding: '0 4px' }}>

      {/* ── Header ── */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text)', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <FileText size={22} color="#22c55e" /> Sustainability Reports
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '4px', marginBottom: 0 }}>
            Your complete environmental impact summary with AI insights.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button onClick={generateAIReport} disabled={loadingAI}
            style={{ display: 'flex', alignItems: 'center', gap: '7px', backgroundColor: 'var(--card)', color: 'var(--text)', border: '1px solid var(--card-border)', borderRadius: '12px', padding: '10px 16px', fontSize: '13px', fontWeight: 600, cursor: loadingAI ? 'not-allowed' : 'pointer', opacity: loadingAI ? 0.7 : 1, transition: 'background 0.15s' }}
            onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'var(--bg-secondary)')}
            onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'var(--card)')}
          >
            {loadingAI ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <Zap size={14} color="#22c55e" />}
            {loadingAI ? 'Generating…' : 'AI Summary'}
          </button>
          <button onClick={downloadPDF} disabled={generating}
            style={{ display: 'flex', alignItems: 'center', gap: '7px', backgroundColor: '#16a34a', color: '#fff', border: 'none', borderRadius: '12px', padding: '10px 18px', fontSize: '13px', fontWeight: 600, cursor: generating ? 'not-allowed' : 'pointer', opacity: generating ? 0.7 : 1, transition: 'background 0.15s' }}
            onMouseEnter={e => { if (!generating) e.currentTarget.style.backgroundColor = '#22c55e' }}
            onMouseLeave={e => { if (!generating) e.currentTarget.style.backgroundColor = '#16a34a' }}
          >
            {generating ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <Download size={14} />}
            {generating ? 'Generating PDF…' : 'Download PDF'}
          </button>
        </div>
      </div>

      {/* ── Summary stats ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '14px' }}>
        {[
          { label: 'Health Score',  value: twin ? `${twin.healthScore}/100` : '—', icon: Leaf,        color: '#22c55e', bg: 'rgba(34,197,94,0.1)'  },
          { label: 'Eco Points',    value: points,                                  icon: Star,        color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
          { label: 'Challenges',    value: completedChallenges.length,             icon: Trophy,      color: '#3b82f6', bg: 'rgba(59,130,246,0.1)' },
          { label: 'Best Streak',   value: `${streak.best}d`,                      icon: Flame,       color: '#f97316', bg: 'rgba(249,115,22,0.1)' },
          { label: 'CO₂ Potential', value: carbonTwin?.greenTwin ? `-${carbonTwin.greenTwin.potentialReduction}kg` : '—', icon: TrendingDown, color: '#34d399', bg: 'rgba(52,211,153,0.1)' },
          { label: 'Diary Entries', value: diaryEntries.length,                    icon: FileText,    color: '#8b5cf6', bg: 'rgba(139,92,246,0.1)' },
        ].map(s => (
          <div key={s.label} style={{ ...card, padding: '16px 18px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{s.label}</span>
              <div style={{ width: '26px', height: '26px', borderRadius: '7px', backgroundColor: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <s.icon size={12} color={s.color} />
              </div>
            </div>
            <div style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text)' }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* ── AI Summary card ── */}
      {aiReport && (
        <div style={{ ...card, border: '1px solid rgba(34,197,94,0.25)', background: 'rgba(34,197,94,0.03)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(34,197,94,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Zap size={18} color="#22c55e" />
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text)' }}>✨ AI Weekly Summary</div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Generated by Gemini AI</div>
            </div>
          </div>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)', lineHeight: 1.7, margin: 0, whiteSpace: 'pre-wrap' }}>
            {aiReport}
          </p>
        </div>
      )}

      {/* ── Carbon Twin overview ── */}
      {twin ? (
        <>
          {/* Score + breakdown */}
          <div style={{ display: 'grid', gridTemplateColumns: wide ? '1fr 1fr' : '1fr', gap: '16px' }}>

            {/* Score card */}
            <div style={card}>
              <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text)', marginBottom: '16px' }}>Carbon Health Score</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                {/* Score circle */}
                <div style={{ position: 'relative', width: '100px', height: '100px', flexShrink: 0 }}>
                  <svg viewBox="0 0 100 100" style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
                    <circle cx="50" cy="50" r="42" fill="none" stroke="var(--card-border)" strokeWidth="8" />
                    <circle cx="50" cy="50" r="42" fill="none"
                      stroke={SCORE_COLOR(twin.healthScore)} strokeWidth="8"
                      strokeDasharray={`${2 * Math.PI * 42}`}
                      strokeDashoffset={`${2 * Math.PI * 42 * (1 - twin.healthScore / 100)}`}
                      strokeLinecap="round"
                      style={{ transition: 'stroke-dashoffset 1s ease' }}
                    />
                  </svg>
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ fontSize: '22px', fontWeight: 700, color: SCORE_COLOR(twin.healthScore) }}>{twin.healthScore}</span>
                    <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>/ 100</span>
                  </div>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '8px' }}>
                    {twin.totalCO2.toLocaleString()} kg CO₂/year
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#ef4444', marginBottom: '4px' }}>
                    <AlertCircle size={12} /> Weakest: <strong style={{ textTransform: 'capitalize' }}>{twin.weakestArea}</strong>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#22c55e' }}>
                    <Leaf size={12} /> Strongest: <strong style={{ textTransform: 'capitalize' }}>{twin.strongestArea}</strong>
                  </div>
                  {carbonTwin?.greenTwin && (
                    <div style={{ marginTop: '10px', padding: '8px 10px', background: 'rgba(34,197,94,0.08)', borderRadius: '10px', fontSize: '12px', color: '#22c55e', fontWeight: 600 }}>
                      🌿 Green score: {carbonTwin.greenTwin.healthScore}/100
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Pie breakdown */}
            <div style={card}>
              <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text)', marginBottom: '16px' }}>Emission Breakdown</div>
              <ResponsiveContainer width="100%" height={150}>
                <PieChart>
                  <Pie data={breakdownData} dataKey="value" nameKey="name"
                    cx="50%" cy="50%" innerRadius={36} outerRadius={60} paddingAngle={2}>
                    {breakdownData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: '10px', fontSize: 12, color: 'var(--text)' }}
                    formatter={(v: number) => [`${v} kg`, '']} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', justifyContent: 'center' }}>
                {breakdownData.map(d => (
                  <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: 'var(--text-muted)' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: d.color }} />
                    {d.name}: {d.value}kg
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Radar + Current vs Green bar */}
          <div style={{ display: 'grid', gridTemplateColumns: wide ? '1fr 1fr' : '1fr', gap: '16px' }}>
            <div style={card}>
              <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text)', marginBottom: '4px' }}>Current vs Green Twin</div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>Radar across all categories</div>
              <ResponsiveContainer width="100%" height={200}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="var(--card-border)" />
                  <PolarAngleAxis dataKey="category" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} />
                  <Radar name="Current" dataKey="current" stroke="#ef4444" fill="#ef4444" fillOpacity={0.2} />
                  <Radar name="Green"   dataKey="green"   stroke="#22c55e" fill="#22c55e" fillOpacity={0.2} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            <div style={card}>
              <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text)', marginBottom: '4px' }}>Category comparison</div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>kg CO₂ — current vs potential</div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={radarData} barGap={4}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--card-border)" />
                  <XAxis dataKey="category" tick={{ fontSize: 9, fill: 'var(--text-muted)' }} />
                  <YAxis tick={{ fontSize: 9, fill: 'var(--text-muted)' }} />
                  <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: '10px', fontSize: 11, color: 'var(--text)' }} />
                  <Bar dataKey="current" fill="#ef4444" radius={[4,4,0,0]} name="Current" />
                  <Bar dataKey="green"   fill="#22c55e" radius={[4,4,0,0]} name="Green" />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Green Twin savings */}
          {carbonTwin?.greenTwin && (
            <div style={{ background: 'rgba(34,197,94,0.05)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: '20px', padding: '22px 24px' }}>
              <div style={{ fontWeight: 600, fontSize: '15px', color: 'var(--text)', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <TrendingDown size={16} color="#22c55e" /> Green Twin Potential
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '12px' }}>
                {[
                  { label: 'CO₂ reduction',  value: `${carbonTwin.greenTwin.potentialReduction.toLocaleString()} kg`, color: '#22c55e' },
                  { label: 'New score',       value: `${carbonTwin.greenTwin.healthScore}/100`,                        color: '#22c55e' },
                  { label: 'Trees equiv.',    value: `${carbonTwin.greenTwin.treesEquivalent}`,                        color: '#34d399' },
                  { label: 'Money saved',     value: `₹${carbonTwin.greenTwin.moneySaved.toLocaleString()}`,           color: '#f59e0b' },
                ].map(({ label, value, color }) => (
                  <div key={label} style={{ textAlign: 'center', padding: '14px', background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: '14px' }}>
                    <div style={{ fontSize: '18px', fontWeight: 700, color }}>{value}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '3px' }}>{label}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      ) : (
        <div style={{ ...card, textAlign: 'center', padding: '60px 20px' }}>
          <div style={{ fontSize: '44px', marginBottom: '14px' }}>📊</div>
          <div style={{ fontWeight: 600, fontSize: '16px', color: 'var(--text)', marginBottom: '8px' }}>No Carbon Twin data yet</div>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '20px' }}>
            Generate your Carbon Twin first to see detailed reports.
          </p>
          <a href="/dashboard/carbon-twin"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', backgroundColor: '#16a34a', color: '#fff', padding: '10px 20px', borderRadius: '12px', fontSize: '13px', fontWeight: 600, textDecoration: 'none' }}>
            <Zap size={14} /> Build Carbon Twin
          </a>
        </div>
      )}

      {/* ── Diary CO₂ trend ── */}
      {diaryChart.length > 1 && (
        <div style={card}>
          <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text)', marginBottom: '4px' }}>Daily CO₂ trend</div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>From your carbon diary — last 14 entries</div>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={diaryChart}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--card-border)" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} />
              <YAxis tick={{ fontSize: 10, fill: 'var(--text-muted)' }} />
              <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: '10px', fontSize: 12, color: 'var(--text)' }}
                formatter={(v: number) => [`${v} kg`, 'CO₂']} />
              <Line type="monotone" dataKey="co2" stroke="#22c55e" strokeWidth={2.5}
                dot={{ fill: '#22c55e', r: 3 }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* ── Challenges by category ── */}
      {catBarData.length > 0 && (
        <div style={card}>
          <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text)', marginBottom: '4px' }}>Challenges completed by category</div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>How your eco effort is spread</div>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={catBarData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--card-border)" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} />
              <YAxis tick={{ fontSize: 10, fill: 'var(--text-muted)' }} allowDecimals={false} />
              <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: '10px', fontSize: 12, color: 'var(--text)' }} />
              <Bar dataKey="count" fill="#22c55e" radius={[6,6,0,0]} name="Completed" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* ── AI Recommendations list ── */}
      {carbonTwin?.recommendations?.length > 0 && (
        <div style={card}>
          <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text)', marginBottom: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span>AI Recommendations</span>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)', background: 'var(--bg-secondary)', border: '1px solid var(--card-border)', padding: '2px 8px', borderRadius: '999px' }}>
              {carbonTwin.recommendations.length} actions
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {carbonTwin.recommendations.map((r: any, i: number) => (
              <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '12px 14px', backgroundColor: 'var(--bg-secondary)', borderRadius: '12px' }}>
                <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'rgba(34,197,94,0.15)', color: '#22c55e', fontSize: '12px', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  {i + 1}
                </div>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text)', textTransform: 'capitalize' }}>
                    {r.area} — {r.action}
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>{r.impact}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}