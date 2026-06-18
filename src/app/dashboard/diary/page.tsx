'use client'

import { useState, useEffect } from 'react'
import { useStore } from '@/store/useStore'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, BarChart, Bar, Legend,
} from 'recharts'
import {
  BookOpen, Plus, Car, Zap, UtensilsCrossed,
  ShoppingBag, Recycle, Calendar, TrendingDown,
  Leaf, X, ChevronDown, ChevronUp,
} from 'lucide-react'

// ─── Types ────────────────────────────────────────────────────────────────────
interface DiaryEntry {
  id: string
  date: string
  travel:       { mode: string; km: number }
  electricity:  number   // kWh
  food:         string   // 'vegan' | 'vegetarian' | 'omnivore' | 'heavy-meat'
  purchases:    string   // description
  waste:        string   // 'recycled' | 'mixed' | 'none'
  co2:          number   // calculated kg
  notes:        string
}

// ─── CO₂ calculator ───────────────────────────────────────────────────────────
function calcCO2(entry: Omit<DiaryEntry, 'id' | 'co2'>): number {
  const travelFactor: Record<string, number> = {
    car: 0.21, bus: 0.089, train: 0.041, bike: 0, walk: 0, flight: 0.255,
  }
  const foodFactor: Record<string, number> = {
    'vegan': 1.5, 'vegetarian': 2.0, 'omnivore': 3.8, 'heavy-meat': 7.2,
  }
  const wasteFactor: Record<string, number> = {
    recycled: 0.1, mixed: 0.5, none: 1.2,
  }
  const travel = (travelFactor[entry.travel.mode] ?? 0.21) * entry.travel.km
  const elec   = entry.electricity * 0.82
  const food   = foodFactor[entry.food] ?? 3.8
  const waste  = wasteFactor[entry.waste] ?? 0.5
  return Math.round((travel + elec + food + waste) * 10) / 10
}

// ─── Shared styles ────────────────────────────────────────────────────────────
const card: React.CSSProperties = {
  backgroundColor: 'var(--card)',
  border: '1px solid var(--card-border)',
  borderRadius: '20px',
  padding: '24px',
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  border: '1px solid var(--input-border)',
  borderRadius: '12px',
  padding: '10px 14px',
  fontSize: '14px',
  backgroundColor: 'var(--input-bg)',
  color: 'var(--input-text)',
  outline: 'none',
  boxSizing: 'border-box',
}

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '11px',
  fontWeight: 600,
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  color: 'var(--text-muted)',
  marginBottom: '6px',
}

const CAT_ICONS: Record<string, any> = {
  travel: Car, electricity: Zap, food: UtensilsCrossed,
  purchases: ShoppingBag, waste: Recycle,
}

const CAT_COLORS: Record<string, string> = {
  travel: '#22c55e', electricity: '#3b82f6', food: '#f59e0b',
  purchases: '#8b5cf6', waste: '#ec4899',
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function DiaryPage() {
  const { diaryEntries, addDiaryEntry } = useStore()
  const [showForm, setShowForm] = useState(false)
  const [wide, setWide]         = useState(true)
  const [expanded, setExpanded] = useState<string | null>(null)
  const [form, setForm] = useState({
    travel_mode: 'car', travel_km: '10',
    electricity: '8', food: 'omnivore',
    purchases: '', waste: 'mixed', notes: '',
  })

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)')
    setWide(mq.matches)
    const h = (e: MediaQueryListEvent) => setWide(e.matches)
    mq.addEventListener('change', h)
    return () => mq.removeEventListener('change', h)
  }, [])

  function set(key: string, val: string) {
    setForm(f => ({ ...f, [key]: val }))
  }

  function handleSubmit() {
    const today = new Date().toISOString().split('T')[0]
    const entry = {
      date: today,
      travel:      { mode: form.travel_mode, km: parseFloat(form.travel_km) || 0 },
      electricity: parseFloat(form.electricity) || 0,
      food:        form.food,
      purchases:   form.purchases,
      waste:       form.waste,
      notes:       form.notes,
    }
    const co2 = calcCO2(entry)
    addDiaryEntry({ id: Date.now().toString(), ...entry, co2 })
    setShowForm(false)
    setForm({ travel_mode: 'car', travel_km: '10', electricity: '8', food: 'omnivore', purchases: '', waste: 'mixed', notes: '' })
  }

  // Chart data — last 14 entries
  const chartData = [...diaryEntries]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-14)
    .map(e => ({
      date:        e.date.slice(5),   // MM-DD
      co2:         e.co2,
      travel:      Math.round((e as any).travel?.km * 0.21 * 10) / 10 || 0,
      electricity: Math.round((e as any).electricity * 0.82 * 10) / 10 || 0,
      food:        ({ vegan: 1.5, vegetarian: 2.0, omnivore: 3.8, 'heavy-meat': 7.2 } as any)[(e as any).food] ?? 3.8,
    }))

  const totalEntries  = diaryEntries.length
  const totalCO2      = diaryEntries.reduce((s, e) => s + e.co2, 0)
  const avgCO2        = totalEntries ? (totalCO2 / totalEntries).toFixed(1) : '0'
  const bestDay       = diaryEntries.length ? Math.min(...diaryEntries.map(e => e.co2)) : 0

  const sortedEntries = [...diaryEntries].sort((a, b) => b.date.localeCompare(a.date))

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px', padding: '0 4px' }}>

      {/* ── Header ── */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text)', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <BookOpen size={22} color="#22c55e" /> Carbon Diary
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '4px', marginBottom: 0 }}>
            Log your daily activities and track your carbon footprint over time.
          </p>
        </div>
        <button
          onClick={() => setShowForm(v => !v)}
          style={{ display: 'flex', alignItems: 'center', gap: '7px', backgroundColor: '#16a34a', color: '#fff', border: 'none', borderRadius: '12px', padding: '10px 18px', fontSize: '13px', fontWeight: 600, cursor: 'pointer', transition: 'background 0.15s' }}
          onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#22c55e')}
          onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#16a34a')}
        >
          <Plus size={15} /> {showForm ? 'Cancel' : 'Log today'}
        </button>
      </div>

      {/* ── Stats ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '14px' }}>
        {[
          { label: 'Total Entries',  value: totalEntries,           icon: BookOpen,    color: '#22c55e', bg: 'rgba(34,197,94,0.1)'  },
          { label: 'Total CO₂ (kg)', value: totalCO2.toFixed(1),    icon: Leaf,        color: '#3b82f6', bg: 'rgba(59,130,246,0.1)' },
          { label: 'Daily Avg (kg)', value: avgCO2,                  icon: TrendingDown,color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
          { label: 'Best Day (kg)',  value: bestDay.toFixed(1),      icon: Leaf,        color: '#34d399', bg: 'rgba(52,211,153,0.1)' },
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

      {/* ── Log form ── */}
      {showForm && (
        <div style={{ ...card, border: '1px solid rgba(34,197,94,0.25)', background: 'rgba(34,197,94,0.02)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
            <div style={{ fontWeight: 600, fontSize: '15px', color: 'var(--text)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Plus size={16} color="#22c55e" /> Log Today — {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
            </div>
            <button onClick={() => setShowForm(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '4px' }}>
              <X size={16} />
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: wide ? 'repeat(3, 1fr)' : '1fr', gap: '16px' }}>

            {/* Travel */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#22c55e', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                <Car size={13} /> Travel
              </div>
              <div>
                <label style={labelStyle}>Mode</label>
                <select value={form.travel_mode} onChange={e => set('travel_mode', e.target.value)} style={inputStyle}>
                  {['car', 'bus', 'train', 'bike', 'walk', 'flight'].map(m => (
                    <option key={m} value={m} style={{ textTransform: 'capitalize' }}>{m.charAt(0).toUpperCase() + m.slice(1)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Distance (km)</label>
                <input type="number" value={form.travel_km} onChange={e => set('travel_km', e.target.value)} style={inputStyle} min="0" />
              </div>
            </div>

            {/* Energy + Food */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#3b82f6', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                <Zap size={13} /> Energy & Food
              </div>
              <div>
                <label style={labelStyle}>Electricity used (kWh)</label>
                <input type="number" value={form.electricity} onChange={e => set('electricity', e.target.value)} style={inputStyle} min="0" step="0.1" />
              </div>
              <div>
                <label style={labelStyle}>Diet today</label>
                <select value={form.food} onChange={e => set('food', e.target.value)} style={inputStyle}>
                  <option value="vegan">Vegan</option>
                  <option value="vegetarian">Vegetarian</option>
                  <option value="omnivore">Omnivore</option>
                  <option value="heavy-meat">Heavy meat</option>
                </select>
              </div>
            </div>

            {/* Waste + Shopping */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#ec4899', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                <Recycle size={13} /> Waste & Shopping
              </div>
              <div>
                <label style={labelStyle}>Waste disposal</label>
                <select value={form.waste} onChange={e => set('waste', e.target.value)} style={inputStyle}>
                  <option value="recycled">Fully recycled</option>
                  <option value="mixed">Mixed</option>
                  <option value="none">No recycling</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Purchases made</label>
                <input type="text" value={form.purchases} onChange={e => set('purchases', e.target.value)} placeholder="e.g. groceries, clothes…" style={inputStyle} />
              </div>
            </div>
          </div>

          {/* Notes */}
          <div style={{ marginTop: '14px' }}>
            <label style={labelStyle}>Notes (optional)</label>
            <textarea value={form.notes} onChange={e => set('notes', e.target.value)}
              placeholder="How was your eco day? Any sustainable choices you made?"
              rows={2}
              style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.5 }} />
          </div>

          {/* CO₂ preview */}
          <div style={{ marginTop: '14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--text-muted)' }}>
              Estimated CO₂:
              <strong style={{ fontSize: '16px', color: '#22c55e' }}>
                {calcCO2({
                  date: '', notes: form.notes, purchases: form.purchases,
                  travel: { mode: form.travel_mode, km: parseFloat(form.travel_km) || 0 },
                  electricity: parseFloat(form.electricity) || 0,
                  food: form.food, waste: form.waste,
                })} kg
              </strong>
            </div>
            <button onClick={handleSubmit}
              style={{ display: 'flex', alignItems: 'center', gap: '7px', backgroundColor: '#16a34a', color: '#fff', border: 'none', borderRadius: '11px', padding: '10px 20px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
              onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#22c55e')}
              onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#16a34a')}
            >
              <Plus size={14} /> Save entry
            </button>
          </div>
        </div>
      )}

      {/* ── Chart ── */}
      {chartData.length > 1 && (
        <div style={{ display: 'grid', gridTemplateColumns: wide ? '1fr 1fr' : '1fr', gap: '16px' }}>
          {/* Line chart */}
          <div style={card}>
            <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text)', marginBottom: '2px' }}>CO₂ over time</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>Daily kg CO₂ — last 14 entries</div>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={chartData}>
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

          {/* Stacked bar */}
          <div style={card}>
            <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text)', marginBottom: '2px' }}>Breakdown by category</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>kg CO₂ per source</div>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={chartData.slice(-7)}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--card-border)" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} />
                <YAxis tick={{ fontSize: 10, fill: 'var(--text-muted)' }} />
                <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: '10px', fontSize: 12, color: 'var(--text)' }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="travel"      fill="#22c55e" stackId="a" radius={[0,0,0,0]} />
                <Bar dataKey="electricity" fill="#3b82f6" stackId="a" />
                <Bar dataKey="food"        fill="#f59e0b" stackId="a" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* ── Entries list ── */}
      <div style={card}>
        <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text)', marginBottom: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Calendar size={15} color="#22c55e" /> Journal entries
          </span>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)', background: 'var(--bg-secondary)', border: '1px solid var(--card-border)', padding: '2px 8px', borderRadius: '999px' }}>
            {totalEntries} total
          </span>
        </div>

        {sortedEntries.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 20px' }}>
            <div style={{ fontSize: '40px', marginBottom: '12px' }}>📔</div>
            <div style={{ fontWeight: 600, color: 'var(--text)', marginBottom: '6px' }}>No entries yet</div>
            <p style={{ fontSize: '14px', color: 'var(--text-muted)', margin: 0 }}>
              Click "Log today" to start your carbon diary.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {sortedEntries.map(entry => {
              const isExpanded = expanded === entry.id
              const e = entry as any
              const co2Color = entry.co2 < 5 ? '#22c55e' : entry.co2 < 10 ? '#f59e0b' : '#ef4444'
              return (
                <div key={entry.id}
                  style={{ border: '1px solid var(--card-border)', borderRadius: '14px', overflow: 'hidden', transition: 'border 0.2s' }}>
                  {/* Row */}
                  <div
                    onClick={() => setExpanded(isExpanded ? null : entry.id)}
                    style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 16px', cursor: 'pointer', backgroundColor: isExpanded ? 'var(--bg-secondary)' : 'transparent', transition: 'background 0.15s' }}
                    onMouseEnter={e2 => { if (!isExpanded) (e2.currentTarget as HTMLElement).style.backgroundColor = 'var(--bg-secondary)' }}
                    onMouseLeave={e2 => { if (!isExpanded) (e2.currentTarget as HTMLElement).style.backgroundColor = 'transparent' }}
                  >
                    {/* Date */}
                    <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(34,197,94,0.1)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <span style={{ fontSize: '13px', fontWeight: 700, color: '#22c55e', lineHeight: 1 }}>
                        {entry.date.slice(8)}
                      </span>
                      <span style={{ fontSize: '9px', color: '#22c55e', textTransform: 'uppercase' }}>
                        {new Date(entry.date + 'T00:00:00').toLocaleDateString('en', { month: 'short' })}
                      </span>
                    </div>

                    {/* Summary chips */}
                    <div style={{ flex: 1, display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      {[
                        { icon: Car,             val: `${e.travel?.km ?? 0}km ${e.travel?.mode ?? ''}`,    color: '#22c55e' },
                        { icon: Zap,             val: `${e.electricity ?? 0} kWh`,                         color: '#3b82f6' },
                        { icon: UtensilsCrossed, val: e.food ?? 'omnivore',                                 color: '#f59e0b' },
                        { icon: Recycle,         val: e.waste ?? 'mixed',                                   color: '#ec4899' },
                      ].map(({ icon: Icon, val, color }) => (
                        <div key={val} style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: 'var(--text-muted)', background: 'var(--bg-secondary)', border: '1px solid var(--card-border)', padding: '3px 8px', borderRadius: '999px' }}>
                          <Icon size={10} color={color} />
                          <span style={{ textTransform: 'capitalize' }}>{val}</span>
                        </div>
                      ))}
                    </div>

                    {/* CO₂ + expand */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '16px', fontWeight: 700, color: co2Color }}>{entry.co2} kg</div>
                        <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>CO₂</div>
                      </div>
                      {isExpanded ? <ChevronUp size={14} color="var(--text-muted)" /> : <ChevronDown size={14} color="var(--text-muted)" />}
                    </div>
                  </div>

                  {/* Expanded detail */}
                  {isExpanded && (
                    <div style={{ padding: '14px 16px', borderTop: '1px solid var(--card-border)', backgroundColor: 'var(--bg-secondary)', display: 'grid', gridTemplateColumns: wide ? 'repeat(3, 1fr)' : '1fr', gap: '10px' }}>
                      {[
                        { label: '🚗 Travel',      value: `${e.travel?.km ?? 0} km by ${e.travel?.mode ?? 'car'}` },
                        { label: '⚡ Electricity', value: `${e.electricity ?? 0} kWh` },
                        { label: '🥗 Food',        value: e.food ?? 'omnivore' },
                        { label: '🛍️ Purchases',  value: e.purchases || '—' },
                        { label: '♻️ Waste',       value: e.waste ?? 'mixed' },
                        { label: '📝 Notes',       value: e.notes || '—' },
                      ].map(d => (
                        <div key={d.label}>
                          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '2px' }}>{d.label}</div>
                          <div style={{ fontSize: '13px', color: 'var(--text)', textTransform: 'capitalize' }}>{d.value}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}