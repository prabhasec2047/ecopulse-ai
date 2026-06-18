'use client'

import Link from 'next/link'
import { useStore } from '@/store/useStore'
import {
  RadialBarChart, RadialBar, PieChart, Pie, Cell,
  ResponsiveContainer, Tooltip,
} from 'recharts'
import { Zap, Trophy, Flame, Leaf, ArrowRight, TrendingDown, Star } from 'lucide-react'
import { useEffect, useState } from 'react'

const CAT_COLORS: Record<string, string> = {
  transport: '#22c55e',
  energy:    '#3b82f6',
  food:      '#f59e0b',
  shopping:  '#8b5cf6',
  waste:     '#ec4899',
}

const QUICK_ACTIONS = [
  { label: 'Build Carbon Twin',  href: '/dashboard/carbon-twin', icon: Zap,    iconColor: '#22c55e', bg: 'rgba(34,197,94,0.1)'  },
  { label: 'Chat with AI Coach', href: '/dashboard/ai-coach',    icon: Star,   iconColor: '#3b82f6', bg: 'rgba(59,130,246,0.1)' },
  { label: 'Daily Challenges',   href: '/dashboard/challenges',  icon: Trophy, iconColor: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
  { label: 'Log to Diary',       href: '/dashboard/diary',       icon: Leaf,   iconColor: '#a855f7', bg: 'rgba(168,85,247,0.1)' },
]

const card: React.CSSProperties = {
  backgroundColor: 'var(--card)',
  border: '1px solid var(--card-border)',
  borderRadius: '20px',
  padding: '24px',
}

export default function DashboardPage() {
  const { user, carbonTwin, challenges, streak, achievements, points } = useStore()
  const [wide, setWide] = useState(true)

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 900px)')
    setWide(mq.matches)
    const handler = (e: MediaQueryListEvent) => setWide(e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])

  const completedChallenges = challenges.filter(c => c.completed).length
  const twin = carbonTwin?.currentTwin

  const scoreData = twin ? [{ value: twin.healthScore, fill: '#22c55e' }] : []
  const breakdownData = twin
    ? Object.entries(twin.breakdown).map(([key, value]) => ({
        name: key, value, color: CAT_COLORS[key] ?? '#888',
      }))
    : []

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px', padding: '0 4px' }}>

      {/* ── Page header ── */}
      <div>
        <h1 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text)', margin: 0 }}>
          Hello, {user?.displayName?.split(' ')[0] ?? 'there'} 👋
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '4px', marginBottom: 0 }}>
          {twin
            ? `Your carbon health score is ${twin.healthScore}/100 — keep going!`
            : 'Set up your Carbon Twin to unlock your full dashboard.'}
        </p>
      </div>

      {/* ── 4 stat cards ── */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '14px',
      }}>
        {[
          { label: 'Health Score', value: twin ? `${twin.healthScore}/100` : '—', icon: Leaf,   color: '#22c55e', bg: 'rgba(34,197,94,0.1)'  },
          { label: 'Eco Points',   value: String(points),                          icon: Star,   color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
          { label: 'Day Streak',   value: String(streak.current),                  icon: Flame,  color: '#f97316', bg: 'rgba(249,115,22,0.1)' },
          { label: 'Challenges',   value: String(completedChallenges),             icon: Trophy, color: '#3b82f6', bg: 'rgba(59,130,246,0.1)' },
        ].map(s => (
          <div key={s.label} style={{ ...card, padding: '18px 20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                {s.label}
              </span>
              <div style={{ width: '28px', height: '28px', borderRadius: '8px', backgroundColor: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <s.icon size={13} color={s.color} />
              </div>
            </div>
            <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text)' }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* ── Main 2-col layout ── */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: wide ? '1fr 300px' : '1fr',
        gap: '20px',
        alignItems: 'start',
      }}>

        {/* LEFT — Carbon Twin card */}
        <div style={card}>
          {twin ? (
            <>
              {/* Card header */}
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '20px' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '15px', color: 'var(--text)' }}>Your Carbon Twin</div>
                  <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '2px' }}>
                    {twin.totalCO2.toLocaleString()} kg CO₂ / year
                  </div>
                </div>
                <Link href="/dashboard/carbon-twin"
                  style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#22c55e', textDecoration: 'none', whiteSpace: 'nowrap' }}>
                  Update <ArrowRight size={12} />
                </Link>
              </div>

              {/* Score + Pie row */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', alignItems: 'center', marginBottom: '16px' }}>

                {/* Radial score ring */}
                <div style={{ position: 'relative', width: '130px', height: '130px', flexShrink: 0 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <RadialBarChart
                      cx="50%" cy="50%"
                      innerRadius="68%" outerRadius="90%"
                      data={scoreData}
                      startAngle={90} endAngle={-270}
                    >
                      <RadialBar
                        dataKey="value"
                        cornerRadius={6}
                        background={{ fill: 'var(--card-border)' }}
                      />
                    </RadialBarChart>
                  </ResponsiveContainer>
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ fontSize: '26px', fontWeight: 700, color: '#22c55e', lineHeight: 1 }}>
                      {twin.healthScore}
                    </span>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>/ 100</span>
                  </div>
                </div>

                {/* Donut pie breakdown */}
                <div style={{ flex: 1, minWidth: '180px' }}>
                  <ResponsiveContainer width="100%" height={130}>
                    <PieChart>
                      <Pie
                        data={breakdownData}
                        dataKey="value" nameKey="name"
                        cx="50%" cy="50%"
                        innerRadius={34} outerRadius={58}
                        paddingAngle={2}
                      >
                        {breakdownData.map((entry, i) => (
                          <Cell key={i} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: '10px', fontSize: 12, color: 'var(--text)' }}
                        formatter={(v: number) => [`${v.toFixed(0)} kg`, '']}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  {/* Legend */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center', marginTop: '6px' }}>
                    {breakdownData.map(d => (
                      <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: 'var(--text-muted)' }}>
                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: d.color, flexShrink: 0 }} />
                        <span style={{ textTransform: 'capitalize' }}>{d.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Eco Detective insight */}
              {carbonTwin?.ecoDetective && (
                <div style={{ padding: '12px 14px', background: 'rgba(245,158,11,0.07)', border: '1px solid rgba(245,158,11,0.18)', borderRadius: '12px', fontSize: '13px', lineHeight: 1.5 }}>
                  <span style={{ color: '#f59e0b', fontWeight: 600 }}>🔍 Eco Detective: </span>
                  <span style={{ color: 'var(--text-muted)' }}>{carbonTwin.ecoDetective.insight}</span>
                </div>
              )}
            </>
          ) : (
            /* Empty state */
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '56px 20px', textAlign: 'center' }}>
              <div style={{ width: '68px', height: '68px', borderRadius: '20px', background: 'rgba(34,197,94,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '18px' }}>
                <Zap size={32} color="#22c55e" />
              </div>
              <div style={{ fontWeight: 600, fontSize: '16px', color: 'var(--text)', marginBottom: '8px' }}>
                No Carbon Twin yet
              </div>
              <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '24px', maxWidth: '280px', lineHeight: 1.65, margin: '0 0 24px' }}>
                Answer a few questions about your habits and AI will generate your digital carbon profile.
              </p>
              <Link href="/dashboard/carbon-twin"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', backgroundColor: '#16a34a', color: '#fff', padding: '11px 22px', borderRadius: '12px', fontSize: '14px', fontWeight: 600, textDecoration: 'none' }}
                onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#22c55e')}
                onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#16a34a')}
              >
                Build my Carbon Twin <ArrowRight size={15} />
              </Link>
            </div>
          )}
        </div>

        {/* RIGHT column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

          {/* Quick actions */}
          <div style={card}>
            <div style={{ fontWeight: 600, fontSize: '13px', color: 'var(--text)', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Quick actions
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {QUICK_ACTIONS.map(a => (
                <Link key={a.href} href={a.href}
                  style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '9px 10px', borderRadius: '11px', textDecoration: 'none', transition: 'background 0.15s' }}
                  onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'var(--bg-secondary)')}
                  onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <div style={{ width: '32px', height: '32px', borderRadius: '9px', backgroundColor: a.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <a.icon size={14} color={a.iconColor} />
                  </div>
                  <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text)', flex: 1 }}>{a.label}</span>
                  <ArrowRight size={12} color="var(--text-muted)" />
                </Link>
              ))}
            </div>
          </div>

          {/* Streak */}
          <div style={{ ...card, display: 'flex', alignItems: 'center', gap: '14px', padding: '18px 20px' }}>
            <div style={{ width: '46px', height: '46px', borderRadius: '13px', background: 'rgba(249,115,22,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Flame size={22} color="#f97316" />
            </div>
            <div>
              <div style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text)', lineHeight: 1.1 }}>
                {streak.current} day{streak.current !== 1 ? 's' : ''}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                Current streak · Best: {streak.best}
              </div>
            </div>
          </div>

          {/* Achievements */}
          <div style={card}>
            <div style={{ fontWeight: 600, fontSize: '13px', color: 'var(--text)', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Achievements
            </div>
            {achievements.length > 0 ? (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {achievements.map(badge => (
                  <span key={badge} title={badge} style={{ fontSize: '24px', cursor: 'default', lineHeight: 1 }}>
                    {badge.split(' ')[0]}
                  </span>
                ))}
              </div>
            ) : (
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0, lineHeight: 1.55 }}>
                Complete challenges to unlock badges. 🌱
              </p>
            )}
          </div>

        </div>
      </div>

      {/* ── Green Twin teaser ── */}
      {twin && carbonTwin?.greenTwin && (
        <div style={{ background: 'rgba(34,197,94,0.05)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: '20px', padding: '22px 24px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '14px' }}>
            <div style={{ flex: 1, minWidth: '240px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px', fontWeight: 600, fontSize: '15px', color: 'var(--text)', marginBottom: '5px' }}>
                <TrendingDown size={15} color="#22c55e" />
                Your Green Twin potential
              </div>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0, lineHeight: 1.55 }}>
                By making sustainable changes you could save{' '}
                <strong style={{ color: '#22c55e' }}>
                  {carbonTwin.greenTwin.potentialReduction.toLocaleString()} kg CO₂/year
                </strong>
                {' '}— equivalent to planting{' '}
                <strong style={{ color: '#22c55e' }}>{carbonTwin.greenTwin.treesEquivalent} trees</strong>.
              </p>
            </div>
            <Link href="/dashboard/carbon-twin"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: '#16a34a', color: '#fff', padding: '10px 20px', borderRadius: '12px', fontSize: '13px', fontWeight: 600, textDecoration: 'none', flexShrink: 0 }}
              onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#22c55e')}
              onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#16a34a')}
            >
              View full comparison <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      )}

    </div>
  )
}