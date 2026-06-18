'use client'

import { useState, useEffect } from 'react'
import { useStore } from '@/store/useStore'
import {
  Trophy, Flame, Star, CheckCircle2, Circle,
  Zap, Leaf, Recycle, Bus, Droplets, TreePine,
  ShoppingBag, Lightbulb, Wind, RefreshCw,
} from 'lucide-react'

// ─── Types ────────────────────────────────────────────────────────────────────
interface Challenge {
  id: string
  title: string
  description: string
  points: number
  category: 'transport' | 'energy' | 'food' | 'waste' | 'shopping' | 'nature'
  icon: any
  difficulty: 'easy' | 'medium' | 'hard'
  co2Saved: number // kg
}

// ─── Data ─────────────────────────────────────────────────────────────────────
const ALL_CHALLENGES: Challenge[] = [
  // Transport
  { id: 'c1',  title: 'Walk it out',           description: 'Walk or cycle for all trips under 2 km today.',        points: 20, category: 'transport', icon: Zap,         difficulty: 'easy',   co2Saved: 2.3  },
  { id: 'c2',  title: 'Bus rider',             description: 'Use public transport for at least one trip today.',    points: 25, category: 'transport', icon: Bus,         difficulty: 'easy',   co2Saved: 1.8  },
  { id: 'c3',  title: 'Car-free day',          description: 'Go the entire day without using a private car.',       points: 50, category: 'transport', icon: Zap,         difficulty: 'medium', co2Saved: 4.6  },
  { id: 'c4',  title: 'Remote work day',       description: 'Work from home and skip your commute entirely.',       points: 35, category: 'transport', icon: Wind,        difficulty: 'medium', co2Saved: 3.2  },
  // Energy
  { id: 'c5',  title: 'Lights out',            description: 'Turn off all unused lights and standby devices today.',points: 15, category: 'energy',    icon: Lightbulb,   difficulty: 'easy',   co2Saved: 0.8  },
  { id: 'c6',  title: 'Cold shower',           description: 'Take a cold or lukewarm shower to save hot water.',   points: 15, category: 'energy',    icon: Droplets,    difficulty: 'easy',   co2Saved: 0.5  },
  { id: 'c7',  title: 'Unplug everything',     description: 'Unplug all chargers and appliances when not in use.', points: 20, category: 'energy',    icon: Zap,         difficulty: 'easy',   co2Saved: 0.6  },
  { id: 'c8',  title: 'Solar research',        description: 'Spend 20 min researching rooftop solar options.',     points: 10, category: 'energy',    icon: Wind,        difficulty: 'easy',   co2Saved: 0.0  },
  // Food
  { id: 'c9',  title: 'Meat-free meal',        description: 'Replace one meal today with a plant-based option.',   points: 20, category: 'food',      icon: Leaf,        difficulty: 'easy',   co2Saved: 1.5  },
  { id: 'c10', title: 'Vegan day',             description: 'Go fully plant-based for the entire day.',            points: 45, category: 'food',      icon: Leaf,        difficulty: 'medium', co2Saved: 3.0  },
  { id: 'c11', title: 'Zero food waste',       description: 'Finish all leftovers and waste no food today.',       points: 25, category: 'food',      icon: Recycle,     difficulty: 'medium', co2Saved: 1.2  },
  { id: 'c12', title: 'Local produce',         description: 'Buy only locally grown produce today.',               points: 20, category: 'food',      icon: Leaf,        difficulty: 'easy',   co2Saved: 0.9  },
  // Waste
  { id: 'c13', title: 'Reusable bottle',       description: 'Carry and use a reusable water bottle all day.',      points: 10, category: 'waste',     icon: Droplets,    difficulty: 'easy',   co2Saved: 0.3  },
  { id: 'c14', title: 'Zero plastic',          description: 'Refuse all single-use plastic for the entire day.',   points: 30, category: 'waste',     icon: Recycle,     difficulty: 'medium', co2Saved: 0.5  },
  { id: 'c15', title: 'Recycle session',       description: 'Sort and recycle all recyclable waste in your home.', points: 20, category: 'waste',     icon: Recycle,     difficulty: 'easy',   co2Saved: 0.7  },
  { id: 'c16', title: 'Start composting',      description: 'Set up or contribute to a compost bin today.',        points: 35, category: 'waste',     icon: Recycle,     difficulty: 'medium', co2Saved: 1.0  },
  // Shopping
  { id: 'c17', title: 'No new purchases',      description: 'Buy nothing new today — borrow, swap, or go without.',points: 25, category: 'shopping',  icon: ShoppingBag, difficulty: 'medium', co2Saved: 2.0  },
  { id: 'c18', title: 'Second-hand find',      description: 'Buy something second-hand instead of new.',           points: 30, category: 'shopping',  icon: ShoppingBag, difficulty: 'medium', co2Saved: 3.5  },
  // Nature
  { id: 'c19', title: 'Plant a tree',          description: 'Plant a tree or donate to a tree-planting project.',  points: 60, category: 'nature',    icon: TreePine,    difficulty: 'hard',   co2Saved: 21.0 },
  { id: 'c20', title: 'Nature cleanup',        description: 'Spend 30 min cleaning litter from a public space.',   points: 40, category: 'nature',    icon: Leaf,        difficulty: 'medium', co2Saved: 0.0  },
]

const BADGES = [
  { id: 'green-beginner',          emoji: '🌱', label: 'Green Beginner',          desc: 'Complete your first challenge',  threshold: 1   },
  { id: 'carbon-warrior',          emoji: '🌿', label: 'Carbon Warrior',          desc: 'Complete 5 challenges',          threshold: 5   },
  { id: 'planet-protector',        emoji: '🌳', label: 'Planet Protector',        desc: 'Complete 10 challenges',         threshold: 10  },
  { id: 'sustainability-champion', emoji: '♻️', label: 'Sustainability Champion', desc: 'Complete 20 challenges',         threshold: 20  },
  { id: 'net-zero-hero',           emoji: '🏆', label: 'Net Zero Hero',           desc: 'Complete 50 challenges',         threshold: 50  },
]

const CATEGORIES = ['all', 'transport', 'energy', 'food', 'waste', 'shopping', 'nature'] as const
type Category = typeof CATEGORIES[number]

const CAT_COLOR: Record<string, string> = {
  transport: '#22c55e',
  energy:    '#3b82f6',
  food:      '#f59e0b',
  waste:     '#ec4899',
  shopping:  '#8b5cf6',
  nature:    '#34d399',
}

const DIFF_COLOR: Record<string, string> = {
  easy:   '#22c55e',
  medium: '#f59e0b',
  hard:   '#ef4444',
}

const card: React.CSSProperties = {
  backgroundColor: 'var(--card)',
  border: '1px solid var(--card-border)',
  borderRadius: '20px',
  padding: '24px',
}

// ─── Main page ────────────────────────────────────────────────────────────────
export default function ChallengesPage() {
  const { challenges, completeChallenge, addChallenge, addAchievement, updateStreak, streak, points, achievements } = useStore()
  const [filter, setFilter] = useState<Category>('all')
  const [tab, setTab] = useState<'daily' | 'all' | 'badges'>('daily')
  const [completed, setCompleted] = useState<Set<string>>(new Set())
  const [wide, setWide] = useState(true)
  const [justCompleted, setJustCompleted] = useState<string | null>(null)

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)')
    setWide(mq.matches)
    const h = (e: MediaQueryListEvent) => setWide(e.matches)
    mq.addEventListener('change', h)
    return () => mq.removeEventListener('change', h)
  }, [])

  // Load today's completed challenges from store
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0]
    const done = new Set(
      challenges
        .filter(c => c.completed && c.date === today)
        .map(c => c.id)
    )
    setCompleted(done)
  }, [challenges])

  // Pick 6 daily challenges (seeded by date so same all day)
  const todaySeed = new Date().toISOString().split('T')[0]
  const dailyChallenges = [...ALL_CHALLENGES]
    .sort((a, b) => (a.id + todaySeed).localeCompare(b.id + todaySeed))
    .slice(0, 6)

  const filtered = ALL_CHALLENGES.filter(c => filter === 'all' || c.category === filter)

  const totalCompleted  = challenges.filter(c => c.completed).length
  const totalCO2Saved   = challenges
    .filter(c => c.completed)
    .reduce((sum, c) => {
      const found = ALL_CHALLENGES.find(a => a.id === c.id)
      return sum + (found?.co2Saved ?? 0)
    }, 0)

  function handleComplete(challenge: Challenge) {
    if (completed.has(challenge.id)) return
    const today = new Date().toISOString().split('T')[0]
    addChallenge({ id: challenge.id, title: challenge.title, description: challenge.description, points: challenge.points, category: challenge.category as any, completed: true, date: today })
    completeChallenge(challenge.id)
    updateStreak()
    setJustCompleted(challenge.id)
    setTimeout(() => setJustCompleted(null), 2000)

    // Check badge unlocks
    const newTotal = totalCompleted + 1
    BADGES.forEach(b => {
      if (newTotal >= b.threshold && !achievements.includes(b.label)) {
        addAchievement(b.label)
      }
    })
  }

  const displayChallenges = tab === 'daily' ? dailyChallenges : filtered

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px', padding: '0 4px' }}>

      {/* ── Header ── */}
      <div>
        <h1 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text)', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Trophy size={22} color="#f59e0b" /> Eco Challenges
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '4px', marginBottom: 0 }}>
          Complete daily challenges, earn points, and build your green streak.
        </p>
      </div>

      {/* ── Stats row ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '14px' }}>
        {[
          { label: 'Total Points',     value: points,                        icon: Star,    color: '#f59e0b', bg: 'rgba(245,158,11,0.1)'  },
          { label: 'Completed',        value: totalCompleted,                icon: Trophy,  color: '#22c55e', bg: 'rgba(34,197,94,0.1)'   },
          { label: 'Day Streak',       value: streak.current,                icon: Flame,   color: '#f97316', bg: 'rgba(249,115,22,0.1)'  },
          { label: 'Best Streak',      value: streak.best,                   icon: Flame,   color: '#ef4444', bg: 'rgba(239,68,68,0.1)'   },
          { label: 'CO₂ Saved (kg)',   value: totalCO2Saved.toFixed(1),     icon: Leaf,    color: '#34d399', bg: 'rgba(52,211,153,0.1)'  },
          { label: 'Badges Earned',    value: achievements.length,           icon: Trophy,  color: '#8b5cf6', bg: 'rgba(139,92,246,0.1)'  },
        ].map(s => (
          <div key={s.label} style={{ ...card, padding: '16px 18px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                {s.label}
              </span>
              <div style={{ width: '26px', height: '26px', borderRadius: '7px', backgroundColor: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <s.icon size={12} color={s.color} />
              </div>
            </div>
            <div style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text)' }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* ── Streak bar ── */}
      <div style={{ background: 'rgba(249,115,22,0.06)', border: '1px solid rgba(249,115,22,0.18)', borderRadius: '16px', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'rgba(249,115,22,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Flame size={20} color="#f97316" />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '18px', color: 'var(--text)' }}>
              {streak.current} day{streak.current !== 1 ? 's' : ''}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Current green streak</div>
          </div>
        </div>
        {/* Streak dots — last 7 days visual */}
        <div style={{ display: 'flex', gap: '6px', marginLeft: 'auto' }}>
          {Array.from({ length: 7 }).map((_, i) => {
            const active = i < streak.current % 8
            return (
              <div key={i} style={{ width: '28px', height: '28px', borderRadius: '8px', backgroundColor: active ? '#f97316' : 'var(--card-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.3s' }}>
                {active && <Flame size={12} color="#fff" />}
              </div>
            )
          })}
        </div>
        <div style={{ fontSize: '12px', color: 'var(--text-muted)', flexShrink: 0 }}>
          Best: <strong style={{ color: '#f97316' }}>{streak.best}</strong>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {(['daily', 'all', 'badges'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            style={{ padding: '8px 18px', borderRadius: '10px', fontSize: '13px', fontWeight: 600, border: 'none', cursor: 'pointer', textTransform: 'capitalize', transition: 'all 0.15s', backgroundColor: tab === t ? '#16a34a' : 'var(--card)', color: tab === t ? '#fff' : 'var(--text-muted)', border: tab === t ? 'none' : '1px solid var(--card-border)' as any }}>
            {t === 'daily' ? '⚡ Today' : t === 'all' ? '🌍 All Challenges' : '🏆 Badges'}
          </button>
        ))}
      </div>

      {/* ── Badges tab ── */}
      {tab === 'badges' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
          {BADGES.map(b => {
            const earned = achievements.includes(b.label)
            return (
              <div key={b.id} style={{ ...card, textAlign: 'center', opacity: earned ? 1 : 0.45, transition: 'opacity 0.3s', border: earned ? '1px solid rgba(34,197,94,0.3)' : '1px solid var(--card-border)', boxShadow: earned ? '0 0 20px rgba(34,197,94,0.08)' : 'none' }}>
                <div style={{ fontSize: '44px', marginBottom: '10px', filter: earned ? 'none' : 'grayscale(1)' }}>
                  {b.emoji}
                </div>
                <div style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text)', marginBottom: '4px' }}>{b.label}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '10px' }}>{b.desc}</div>
                {earned ? (
                  <span style={{ fontSize: '11px', fontWeight: 600, color: '#22c55e', background: 'rgba(34,197,94,0.1)', padding: '3px 10px', borderRadius: '999px' }}>
                    ✓ Earned
                  </span>
                ) : (
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)', background: 'var(--bg-secondary)', padding: '3px 10px', borderRadius: '999px', border: '1px solid var(--card-border)' }}>
                    {totalCompleted}/{b.threshold} completed
                  </span>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* ── Challenge cards ── */}
      {tab !== 'badges' && (
        <>
          {/* Category filter — only show on All tab */}
          {tab === 'all' && (
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {CATEGORIES.map(cat => (
                <button key={cat} onClick={() => setFilter(cat)}
                  style={{ padding: '6px 14px', borderRadius: '9px', fontSize: '12px', fontWeight: 500, border: 'none', cursor: 'pointer', textTransform: 'capitalize', transition: 'all 0.15s', backgroundColor: filter === cat ? (CAT_COLOR[cat] ?? '#16a34a') : 'var(--card)', color: filter === cat ? '#fff' : 'var(--text-muted)', border: filter === cat ? 'none' : '1px solid var(--card-border)' as any }}>
                  {cat === 'all' ? '🌍 All' : cat}
                </button>
              ))}
            </div>
          )}

          {/* Section label */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              {tab === 'daily'
                ? `${dailyChallenges.filter(c => completed.has(c.id)).length} / ${dailyChallenges.length} completed today`
                : `${filtered.length} challenge${filtered.length !== 1 ? 's' : ''}`}
            </div>
            {tab === 'daily' && (
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <RefreshCw size={11} /> Refreshes daily
              </div>
            )}
          </div>

          {/* Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: wide ? 'repeat(auto-fill, minmax(300px, 1fr))' : '1fr', gap: '14px' }}>
            {displayChallenges.map(challenge => {
              const done = completed.has(challenge.id)
              const isNew = justCompleted === challenge.id
              return (
                <div key={challenge.id}
                  style={{ ...card, padding: '20px', border: done ? '1px solid rgba(34,197,94,0.35)' : '1px solid var(--card-border)', background: done ? 'rgba(34,197,94,0.04)' : 'var(--card)', transition: 'all 0.25s', position: 'relative', overflow: 'hidden' }}>

                  {/* Completed shimmer */}
                  {isNew && (
                    <div style={{ position: 'absolute', inset: 0, background: 'rgba(34,197,94,0.08)', borderRadius: '20px', animation: 'fadeOut 2s forwards', pointerEvents: 'none' }} />
                  )}

                  {/* Top row */}
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: '12px' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '12px', backgroundColor: done ? 'rgba(34,197,94,0.12)' : `${CAT_COLOR[challenge.category]}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <challenge.icon size={18} color={done ? '#22c55e' : CAT_COLOR[challenge.category]} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: '14px', color: done ? '#22c55e' : 'var(--text)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        {challenge.title}
                        {done && <CheckCircle2 size={14} color="#22c55e" />}
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px', lineHeight: 1.5 }}>
                        {challenge.description}
                      </div>
                    </div>
                  </div>

                  {/* Tags row */}
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '14px' }}>
                    <span style={{ fontSize: '10px', fontWeight: 600, padding: '2px 8px', borderRadius: '999px', backgroundColor: `${CAT_COLOR[challenge.category]}18`, color: CAT_COLOR[challenge.category], textTransform: 'capitalize' }}>
                      {challenge.category}
                    </span>
                    <span style={{ fontSize: '10px', fontWeight: 600, padding: '2px 8px', borderRadius: '999px', backgroundColor: `${DIFF_COLOR[challenge.difficulty]}18`, color: DIFF_COLOR[challenge.difficulty], textTransform: 'capitalize' }}>
                      {challenge.difficulty}
                    </span>
                    {challenge.co2Saved > 0 && (
                      <span style={{ fontSize: '10px', fontWeight: 600, padding: '2px 8px', borderRadius: '999px', backgroundColor: 'rgba(52,211,153,0.12)', color: '#34d399' }}>
                        -{challenge.co2Saved} kg CO₂
                      </span>
                    )}
                  </div>

                  {/* Points + button */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <Star size={13} color="#f59e0b" />
                      <span style={{ fontSize: '13px', fontWeight: 700, color: '#f59e0b' }}>{challenge.points} pts</span>
                    </div>
                    <button
                      onClick={() => handleComplete(challenge)}
                      disabled={done}
                      style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px', borderRadius: '10px', fontSize: '12px', fontWeight: 600, border: 'none', cursor: done ? 'not-allowed' : 'pointer', transition: 'all 0.15s', backgroundColor: done ? 'rgba(34,197,94,0.1)' : '#16a34a', color: done ? '#22c55e' : '#fff', opacity: done ? 0.8 : 1 }}
                      onMouseEnter={e => { if (!done) e.currentTarget.style.backgroundColor = '#22c55e' }}
                      onMouseLeave={e => { if (!done) e.currentTarget.style.backgroundColor = '#16a34a' }}
                    >
                      {done
                        ? <><CheckCircle2 size={13} /> Completed</>
                        : <><Circle size={13} /> Mark done</>}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}

      {/* ── Progress toward next badge ── */}
      {tab !== 'badges' && (() => {
        const next = BADGES.find(b => totalCompleted < b.threshold)
        if (!next) return null
        const prev = BADGES[BADGES.indexOf(next) - 1]
        const from = prev?.threshold ?? 0
        const pct  = Math.round(((totalCompleted - from) / (next.threshold - from)) * 100)
        return (
          <div style={{ ...card, padding: '18px 22px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '22px' }}>{next.emoji}</span>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '13px', color: 'var(--text)' }}>Next: {next.label}</div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{next.desc}</div>
                </div>
              </div>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)', flexShrink: 0 }}>
                {totalCompleted} / {next.threshold}
              </span>
            </div>
            <div style={{ height: '7px', backgroundColor: 'var(--card-border)', borderRadius: '999px', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${Math.min(pct, 100)}%`, backgroundColor: '#22c55e', borderRadius: '999px', transition: 'width 0.6s ease' }} />
            </div>
            <div style={{ fontSize: '11px', color: '#22c55e', marginTop: '5px', fontWeight: 600 }}>
              {Math.max(next.threshold - totalCompleted, 0)} more challenge{next.threshold - totalCompleted !== 1 ? 's' : ''} to unlock
            </div>
          </div>
        )
      })()}

      <style>{`
        @keyframes fadeOut {
          0%   { opacity: 1; }
          70%  { opacity: 1; }
          100% { opacity: 0; }
        }
      `}</style>
    </div>
  )
}