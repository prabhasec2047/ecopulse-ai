'use client'

/**
 * carbon-twin/page.tsx
 * The flagship feature of EcoPulse AI.
 *
 * Flow:
 *  1. User fills the 5-section habit form (FORM VIEW)
 *  2. Form is validated client-side with Zod via React Hook Form
 *  3. Validated data is POSTed to /api/carbon-twin
 *  4. Gemini AI returns a CarbonTwinData object
 *  5. Results are stored in Zustand and displayed (RESULT VIEW)
 *
 * The RESULT VIEW renders:
 *  - Hero banner with reduction % and savings
 *  - Current You vs Future Green You comparison cards
 *  - Emission radar and category bar charts (Recharts)
 *  - Carbon Time Machine — projected CO₂ over 1 year
 *  - Eco Detective AI insight
 *  - Ranked AI recommendations
 */

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useStore } from '@/store/useStore'
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  Tooltip, CartesianGrid, LineChart, Line, Legend,
} from 'recharts'
import {
  Zap, Loader2, TrendingDown, Leaf, AlertCircle,
  ArrowRight, TreePine, DollarSign, RefreshCw,
} from 'lucide-react'
import type { UserHabits } from '@/types'

// ─── Zod validation schema ────────────────────────────────────────────────────
// Client-side validation mirrors the server-side Zod schema in /api/carbon-twin
// so invalid data is caught before the network request is made.
const schema = z.object({
  carKmPerWeek:             z.coerce.number().min(0).max(5000),
  carType:                  z.enum(['petrol', 'diesel', 'electric', 'none']),
  publicTransportKmPerWeek: z.coerce.number().min(0).max(5000),
  flightsPerYear:           z.coerce.number().min(0).max(100),
  electricityKwhPerMonth:   z.coerce.number().min(0).max(10000),
  renewableEnergy:          z.boolean(),
  naturalGasUsage:          z.enum(['low', 'medium', 'high', 'none']),
  dietType:                 z.enum(['vegan', 'vegetarian', 'pescatarian', 'omnivore', 'heavy-meat']),
  foodWasteLevel:           z.enum(['low', 'medium', 'high']),
  localFoodPercent:         z.coerce.number().min(0).max(100),
  clothingItemsPerYear:     z.coerce.number().min(0).max(500),
  electronicsPerYear:       z.coerce.number().min(0).max(50),
  onlineShopping:           z.enum(['rarely', 'weekly', 'daily']),
  recyclingHabits:          z.enum(['always', 'sometimes', 'never']),
  compostingEnabled:        z.boolean(),
})
type FormData = z.infer<typeof schema>

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Maps a 0–100 health score to a traffic-light colour */
const SCORE_COLOR = (s: number) =>
  s >= 70 ? '#22c55e' : s >= 40 ? '#f59e0b' : '#ef4444'

/** Consistent colour per emission category across all charts */
const CAT_COLORS: Record<string, string> = {
  transport: '#22c55e',
  energy:    '#3b82f6',
  food:      '#f59e0b',
  shopping:  '#8b5cf6',
  waste:     '#ec4899',
}

// ─── Shared style objects ─────────────────────────────────────────────────────
// Defined once and reused to keep JSX concise and changes easy.

const card: React.CSSProperties = {
  backgroundColor: 'var(--card)',
  border: '1px solid var(--card-border)',
  borderRadius: '20px',
  padding: '24px',
}

const label: React.CSSProperties = {
  display: 'block',
  fontSize: '12px',
  fontWeight: 500,
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  color: 'var(--text-muted)',
  marginBottom: '6px',
}

/** Returns input border colour red on validation error, normal otherwise */
const inputStyle = (err = false): React.CSSProperties => ({
  width: '100%',
  border: `1px solid ${err ? '#ef4444' : 'var(--input-border)'}`,
  borderRadius: '12px',
  padding: '10px 14px',
  fontSize: '14px',
  backgroundColor: 'var(--input-bg)',
  color: 'var(--input-text)',
  outline: 'none',
  boxSizing: 'border-box',
})

// ─── ScoreRing ────────────────────────────────────────────────────────────────
/**
 * SVG circular progress ring that visualises the carbon health score.
 * Uses strokeDashoffset to fill the ring proportionally to the score.
 * Rotated -90° so the arc starts from the top.
 */
function ScoreRing({ score }: { score: number }) {
  const r     = 48
  const circ  = 2 * Math.PI * r
  const offset = circ - (score / 100) * circ
  const color  = SCORE_COLOR(score)

  return (
    <div style={{ position: 'relative', width: '120px', height: '120px', flexShrink: 0 }}>
      <svg viewBox="0 0 110 110" style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
        {/* Track ring */}
        <circle cx="55" cy="55" r={r} fill="none" stroke="var(--card-border)" strokeWidth="9" />
        {/* Progress arc — length controlled by strokeDashoffset */}
        <circle
          cx="55" cy="55" r={r} fill="none"
          stroke={color} strokeWidth="9"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1s ease' }}
        />
      </svg>
      {/* Score label overlaid in the centre */}
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ fontSize: '26px', fontWeight: 700, color }}>{score}</span>
        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>/ 100</span>
      </div>
    </div>
  )
}

// ─── CatBar ───────────────────────────────────────────────────────────────────
/**
 * Horizontal progress bar for a single emission category.
 * Width is calculated relative to the highest category value (max)
 * so bars are always comparable within the same twin card.
 */
function CatBar({ label: l, value, max, color }: {
  label: string; value: number; max: number; color: string
}) {
  const pct = Math.round((value / max) * 100)
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>
        <span style={{ textTransform: 'capitalize' }}>{l}</span>
        <span>{Math.round(value)} kg</span>
      </div>
      <div style={{ height: '6px', backgroundColor: 'var(--card-border)', borderRadius: '999px' }}>
        <div style={{ height: '100%', width: `${pct}%`, backgroundColor: color, borderRadius: '999px', transition: 'width 0.7s ease' }} />
      </div>
    </div>
  )
}

// ─── TimeMachine ──────────────────────────────────────────────────────────────
/**
 * Carbon Time Machine — projects the user's CO₂ trajectory over 1 year
 * if they adopt all the green habits recommended by their Green Twin.
 * Reduction is distributed linearly across the four time points.
 */
function TimeMachine({ current, future }: { current: number; future: number }) {
  const reduction = current - future

  // Evenly spaced milestones from now to 1 year
  const data = [
    { period: 'Now',  co2: Math.round(current) },
    { period: '1 mo', co2: Math.round(current - reduction / 12) },
    { period: '3 mo', co2: Math.round(current - reduction / 4) },
    { period: '6 mo', co2: Math.round(current - reduction / 2) },
    { period: '1 yr', co2: Math.round(future) },
  ]

  return (
    <div style={card}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
        <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(34,197,94,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>⏳</div>
        <div>
          <div style={{ fontWeight: 600, fontSize: '15px', color: 'var(--text)' }}>Carbon Time Machine</div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Your CO₂ trajectory if you adopt all green habits</div>
        </div>
      </div>
      <div style={{ marginTop: '16px' }}>
        <ResponsiveContainer width="100%" height={160}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--card-border)" />
            <XAxis dataKey="period" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
            <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
            <Tooltip
              contentStyle={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: '10px', fontSize: 12 }}
              formatter={(value) => [
                `${Array.isArray(value) ? value[0] : value ?? 0} kg`,
                'CO₂',
              ]}
            />
            <Line type="monotone" dataKey="co2" stroke="#22c55e" strokeWidth={2.5}
              dot={{ fill: '#22c55e', r: 4 }} activeDot={{ r: 6 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

// ─── Field ────────────────────────────────────────────────────────────────────
/**
 * Generic form field that renders a number input, select, or checkbox
 * depending on the props passed. Integrates directly with React Hook Form
 * via the register prop and displays Zod validation errors inline.
 */
function Field({ label: l, name, type = 'number', options, register, error }: {
  label: string; name: string; type?: string
  options?: { value: string; label: string }[]
  register: any; error?: string
}) {
  return (
    <div>
      <label style={label}>{l}</label>
      {options ? (
        // Dropdown select
        <select {...register(name)} style={inputStyle(!!error)}>
          {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      ) : type === 'checkbox' ? (
        // Checkbox with accessible label wrapper
        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', marginTop: '4px' }}>
          <input type="checkbox" {...register(name)} style={{ accentColor: '#22c55e', width: '16px', height: '16px' }} />
          <span style={{ fontSize: '14px', color: 'var(--text)' }}>Yes</span>
        </label>
      ) : (
        // Number / text input
        <input type={type} {...register(name)} style={inputStyle(!!error)} />
      )}
      {/* Inline validation error */}
      {error && <p style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>{error}</p>}
    </div>
  )
}

// ─── Main page component ──────────────────────────────────────────────────────
export default function CarbonTwinPage() {
  const { setCarbonTwin, carbonTwin } = useStore()
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')
  // Controls which view is shown: the habit form or the AI results
  const [step, setStep]       = useState<'form' | 'result'>('form')

  // Default values represent a typical urban lifestyle for a useful first run
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      carKmPerWeek: 100, carType: 'petrol', publicTransportKmPerWeek: 20,
      flightsPerYear: 2, electricityKwhPerMonth: 300, renewableEnergy: false,
      naturalGasUsage: 'medium', dietType: 'omnivore', foodWasteLevel: 'medium',
      localFoodPercent: 20, clothingItemsPerYear: 20, electronicsPerYear: 1,
      onlineShopping: 'weekly', recyclingHabits: 'sometimes', compostingEnabled: false,
    },
  })

  /**
   * onSubmit
   * Reshapes the flat form data into the nested UserHabits structure,
   * POSTs to /api/carbon-twin, and transitions to the result view on success.
   */
  async function onSubmit(data: FormData) {
    setLoading(true); setError('')
    try {
      const habits: UserHabits = {
        transport: { carKmPerWeek: data.carKmPerWeek, carType: data.carType, publicTransportKmPerWeek: data.publicTransportKmPerWeek, flightsPerYear: data.flightsPerYear },
        energy:    { electricityKwhPerMonth: data.electricityKwhPerMonth, renewableEnergy: data.renewableEnergy, naturalGasUsage: data.naturalGasUsage },
        food:      { dietType: data.dietType, foodWasteLevel: data.foodWasteLevel, localFoodPercent: data.localFoodPercent },
        shopping:  { clothingItemsPerYear: data.clothingItemsPerYear, electronicsPerYear: data.electronicsPerYear, onlineShopping: data.onlineShopping },
        waste:     { recyclingHabits: data.recyclingHabits, compostingEnabled: data.compostingEnabled },
      }

      const res = await fetch('/api/carbon-twin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(habits),
      })

      if (!res.ok) throw new Error()
      setCarbonTwin(await res.json()) // store in Zustand + sync to Firestore
      setStep('result')
    } catch {
      setError('Failed to generate your Carbon Twin. Check your Gemini API key and try again.')
    } finally {
      setLoading(false)
    }
  }

  // ══════════════════════════════════════════════════════════════════
  //  RESULT VIEW — shown after Gemini returns the Carbon Twin data
  // ══════════════════════════════════════════════════════════════════
  if (step === 'result' && carbonTwin) {
    const { currentTwin, greenTwin, recommendations, ecoDetective } = carbonTwin

    // Max category value — used to normalise CatBar widths within each twin card
    const maxCurrent = Math.max(...Object.values(currentTwin.breakdown) as number[])

    // Recharts data — one entry per emission category
    const radarData = Object.entries(currentTwin.breakdown).map(([key, val]) => ({
      category: key.charAt(0).toUpperCase() + key.slice(1),
      current:  Math.round(val as number),
      green:    Math.round((greenTwin.breakdown[key] ?? 0) as number),
    }))

    const barData = Object.entries(currentTwin.breakdown).map(([key, val]) => ({
      name:    key.charAt(0).toUpperCase() + key.slice(1),
      Current: Math.round(val as number),
      Green:   Math.round((greenTwin.breakdown[key] ?? 0) as number),
    }))

    // Percentage footprint reduction the green twin achieves
    const pctReduction = Math.round((greenTwin.potentialReduction / currentTwin.totalCO2) * 100)

    return (
      <div style={{ maxWidth: '960px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>

        {/* ── Page header with "Update habits" button ── */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text)', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
              <Zap size={22} color="#22c55e" /> Your Carbon Twin
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '4px' }}>
              AI-generated digital representation of your environmental impact
            </p>
          </div>
          <button
            onClick={() => setStep('form')}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', border: '1px solid var(--card-border)', background: 'transparent', color: 'var(--text)', padding: '8px 16px', borderRadius: '10px', cursor: 'pointer' }}
            onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'var(--bg-secondary)')}
            onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <RefreshCw size={13} /> Update habits
          </button>
        </div>

        {/* ── Hero banner — top-level CO₂ reduction summary ── */}
        <div style={{ background: 'rgba(34,197,94,0.06)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: '20px', padding: '24px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '20px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600, fontSize: '16px', color: 'var(--text)', marginBottom: '6px' }}>
                <TrendingDown size={16} color="#22c55e" /> Your Green Twin potential
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: '14px', margin: 0 }}>
                Go green and cut your footprint by{' '}
                <strong style={{ color: '#22c55e' }}>{pctReduction}%</strong> — saving{' '}
                <strong style={{ color: '#22c55e' }}>{greenTwin.potentialReduction.toLocaleString()} kg CO₂/yr</strong>
              </p>
            </div>
            {/* Key metric mini-cards */}
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              {[
                { icon: TrendingDown, value: `${greenTwin.potentialReduction.toLocaleString()} kg`, label: 'CO₂ saved',   color: '#22c55e' },
                { icon: DollarSign,   value: `₹${greenTwin.moneySaved.toLocaleString()}`,           label: 'Money saved', color: '#f59e0b' },
                { icon: TreePine,     value: `${greenTwin.treesEquivalent} trees`,                   label: 'Equivalent',  color: '#34d399' },
              ].map(({ icon: Icon, value, label: l, color }) => (
                <div key={l} style={{ ...card, padding: '12px 16px', textAlign: 'center', minWidth: '90px' }}>
                  <Icon size={14} color={color} style={{ margin: '0 auto 4px' }} />
                  <div style={{ fontSize: '13px', fontWeight: 700, color }}>{value}</div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Twin comparison cards (Current You vs Future Green You) ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>

          {/* Current You card */}
          <div style={card}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#f87171' }} />
              <span style={{ fontWeight: 600, color: 'var(--text)' }}>Current You</span>
              <span style={{ marginLeft: 'auto', fontSize: '11px', color: 'var(--text-muted)', background: 'var(--bg-secondary)', border: '1px solid var(--card-border)', padding: '2px 8px', borderRadius: '999px' }}>Today</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '20px' }}>
              <ScoreRing score={currentTwin.healthScore} />
              <div>
                <div style={{ fontSize: '32px', fontWeight: 700, color: 'var(--text)', lineHeight: 1 }}>
                  {currentTwin.totalCO2.toLocaleString()}
                </div>
                <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '12px' }}>kg CO₂ / year</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: '#f87171' }}>
                    <AlertCircle size={13} />
                    Weakest: <strong style={{ textTransform: 'capitalize' }}>{currentTwin.weakestArea}</strong>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: '#22c55e' }}>
                    <Leaf size={13} />
                    Strongest: <strong style={{ textTransform: 'capitalize' }}>{currentTwin.strongestArea}</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Category bars — each relative to the highest category */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {Object.entries(currentTwin.breakdown).map(([key, val]) => (
                <CatBar key={key} label={key} value={val as number} max={maxCurrent} color={CAT_COLORS[key] ?? '#888'} />
              ))}
            </div>
          </div>

          {/* Future Green You card */}
          <div style={{ ...card, border: '1px solid rgba(34,197,94,0.3)', boxShadow: '0 0 24px rgba(34,197,94,0.07)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#4ade80', boxShadow: '0 0 6px #22c55e' }} />
              <span style={{ fontWeight: 600, color: '#4ade80' }}>Future Green You</span>
              <span style={{ marginLeft: 'auto', fontSize: '11px', color: '#22c55e', background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)', padding: '2px 8px', borderRadius: '999px' }}>Potential</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '20px' }}>
              <ScoreRing score={greenTwin.healthScore} />
              <div>
                <div style={{ fontSize: '32px', fontWeight: 700, color: '#4ade80', lineHeight: 1 }}>
                  {greenTwin.totalCO2.toLocaleString()}
                </div>
                <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '12px' }}>kg CO₂ / year</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                  {[
                    { icon: TrendingDown, v: `${greenTwin.potentialReduction.toLocaleString()} kg`, l: 'Saved' },
                    { icon: DollarSign,   v: `₹${greenTwin.moneySaved.toLocaleString()}`,           l: 'Money' },
                    { icon: TreePine,     v: `${greenTwin.treesEquivalent}`,                         l: 'Trees' },
                  ].map(({ icon: Icon, v, l }) => (
                    <div key={l} style={{ textAlign: 'center', padding: '8px 4px', background: 'rgba(34,197,94,0.08)', borderRadius: '10px' }}>
                      <Icon size={13} color="#22c55e" style={{ margin: '0 auto 2px' }} />
                      <div style={{ fontSize: '11px', fontWeight: 700, color: '#4ade80' }}>{v}</div>
                      <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{l}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Green category bars — same max as current for direct comparison */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {Object.entries(greenTwin.breakdown).map(([key, val]) => (
                <CatBar key={key} label={key} value={val as number} max={maxCurrent} color="#22c55e" />
              ))}
            </div>
          </div>
        </div>

        {/* ── Recharts — radar and bar side by side ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
          <div style={card}>
            <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text)', marginBottom: '2px' }}>Emission radar</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>Current vs green — all categories</div>
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="var(--card-border)" />
                <PolarAngleAxis dataKey="category" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                <Radar name="Current" dataKey="current" stroke="#ef4444" fill="#ef4444" fillOpacity={0.2} />
                <Radar name="Green"   dataKey="green"   stroke="#22c55e" fill="#22c55e" fillOpacity={0.2} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div style={card}>
            <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text)', marginBottom: '2px' }}>Category breakdown</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>kg CO₂ per category</div>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={barData} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--card-border)" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} />
                <YAxis tick={{ fontSize: 10, fill: 'var(--text-muted)' }} />
                <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 10, fontSize: 12 }}
                  formatter={(v: number) => [`${v} kg`, '']} />
                <Bar dataKey="Current" fill="#ef4444" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Green"   fill="#22c55e" radius={[4, 4, 0, 0]} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ── Eco Detective — AI insight on biggest emission source ── */}
        <div style={card}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(245,158,11,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', flexShrink: 0 }}>🔍</div>
            <div>
              <div style={{ fontWeight: 600, fontSize: '15px', color: 'var(--text)', marginBottom: '6px' }}>Eco Detective AI</div>
              <p style={{ fontSize: '14px', color: 'var(--text-muted)', margin: 0, lineHeight: 1.6 }}>
                <strong style={{ color: '#f59e0b', textTransform: 'capitalize' }}>{ecoDetective.highestSource}</strong>{' '}
                contributes <strong style={{ color: '#f59e0b' }}>{ecoDetective.percentage}%</strong> of your emissions.{' '}
                {ecoDetective.insight}
              </p>
            </div>
          </div>
        </div>

        {/* ── Carbon Time Machine ── */}
        <TimeMachine current={currentTwin.totalCO2} future={greenTwin.totalCO2} />

        {/* ── AI Recommendations — ranked action list from Gemini ── */}
        <div style={card}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <div style={{ fontWeight: 600, fontSize: '15px', color: 'var(--text)' }}>AI Recommendations</div>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)', background: 'var(--bg-secondary)', border: '1px solid var(--card-border)', padding: '2px 8px', borderRadius: '999px' }}>
              {recommendations.length} actions
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {recommendations.map((r: any, i: number) => (
              <div key={i}
                style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '12px', backgroundColor: 'var(--bg-secondary)', borderRadius: '12px', cursor: 'default' }}
                onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'var(--input-bg)')}
                onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'var(--bg-secondary)')}
              >
                {/* Rank number */}
                <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'rgba(34,197,94,0.15)', color: '#22c55e', fontSize: '12px', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  {i + 1}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text)', textTransform: 'capitalize' }}>
                    {r.area} — {r.action}
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>{r.impact}</div>
                </div>
                <ArrowRight size={14} color="var(--text-muted)" style={{ flexShrink: 0, marginTop: '2px' }} />
              </div>
            ))}
          </div>
        </div>

      </div>
    )
  }

  // ══════════════════════════════════════════════════════════════════
  //  FORM VIEW — shown before the user generates their Carbon Twin
  // ══════════════════════════════════════════════════════════════════

  // Each section maps to one category of UserHabits
  const sections = [
    {
      emoji: '🚗', title: 'Transportation',
      fields: [
        { label: 'Car km per week',            name: 'carKmPerWeek' },
        { label: 'Car type',                   name: 'carType', options: [
          { value: 'petrol', label: 'Petrol / Gas' }, { value: 'diesel', label: 'Diesel' },
          { value: 'electric', label: 'Electric' },   { value: 'none', label: 'No car' },
        ]},
        { label: 'Public transport km / week', name: 'publicTransportKmPerWeek' },
        { label: 'Flights per year',           name: 'flightsPerYear' },
      ],
    },
    {
      emoji: '⚡', title: 'Energy',
      fields: [
        { label: 'Electricity kWh / month', name: 'electricityKwhPerMonth' },
        { label: 'Natural gas usage',       name: 'naturalGasUsage', options: [
          { value: 'none', label: 'None' }, { value: 'low', label: 'Low' },
          { value: 'medium', label: 'Medium' }, { value: 'high', label: 'High' },
        ]},
        { label: 'Using renewable energy?', name: 'renewableEnergy', type: 'checkbox' },
      ],
    },
    {
      emoji: '🥗', title: 'Food',
      fields: [
        { label: 'Diet type', name: 'dietType', options: [
          { value: 'vegan', label: 'Vegan' },             { value: 'vegetarian', label: 'Vegetarian' },
          { value: 'pescatarian', label: 'Pescatarian' }, { value: 'omnivore', label: 'Omnivore' },
          { value: 'heavy-meat', label: 'Heavy meat eater' },
        ]},
        { label: 'Food waste level', name: 'foodWasteLevel', options: [
          { value: 'low', label: 'Low' }, { value: 'medium', label: 'Medium' }, { value: 'high', label: 'High' },
        ]},
        { label: 'Local food % (0–100)', name: 'localFoodPercent' },
      ],
    },
    {
      emoji: '🛍️', title: 'Shopping',
      fields: [
        { label: 'Clothing items / year',     name: 'clothingItemsPerYear' },
        { label: 'Electronics per year',      name: 'electronicsPerYear' },
        { label: 'Online shopping frequency', name: 'onlineShopping', options: [
          { value: 'rarely', label: 'Rarely' }, { value: 'weekly', label: 'Weekly' }, { value: 'daily', label: 'Daily' },
        ]},
      ],
    },
    {
      emoji: '♻️', title: 'Waste',
      fields: [
        { label: 'Recycling habits', name: 'recyclingHabits', options: [
          { value: 'always', label: 'Always' }, { value: 'sometimes', label: 'Sometimes' }, { value: 'never', label: 'Never' },
        ]},
        { label: 'Composting?', name: 'compostingEnabled', type: 'checkbox' },
      ],
    },
  ]

  return (
    <div style={{ maxWidth: '720px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>

      {/* Page header */}
      <div>
        <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text)', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
          <Zap size={22} color="#22c55e" /> Build your Carbon Twin
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '6px' }}>
          Answer honestly — AI uses this to generate your personal carbon profile.
        </p>
      </div>

      {/* Instructional hint banner */}
      <div style={{ background: 'rgba(34,197,94,0.05)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: '16px', padding: '16px', display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
        <Leaf size={16} color="#22c55e" style={{ flexShrink: 0, marginTop: '2px' }} />
        <p style={{ fontSize: '14px', color: 'var(--text-muted)', margin: 0 }}>
          Fill in all 5 sections. The more accurate your answers, the better your Carbon Twin.
          Takes about <strong style={{ color: '#22c55e' }}>3 minutes</strong>.
        </p>
      </div>

      {/* Habit form — one card per UserHabits category */}
      <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {sections.map(section => (
          <div key={section.title} style={card}>
            <div style={{ fontWeight: 600, fontSize: '15px', color: 'var(--text)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>{section.emoji}</span> {section.title}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              {section.fields.map((f: any) => (
                // Checkboxes span full width; other fields share the grid
                <div key={f.name} style={f.type === 'checkbox' ? { gridColumn: '1 / -1' } : {}}>
                  <Field
                    label={f.label} name={f.name}
                    type={f.type} options={f.options}
                    register={register}
                    error={(errors as any)[f.name]?.message}
                  />
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* API / network error */}
        {error && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#ef4444', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '12px', padding: '12px 16px' }}>
            <AlertCircle size={15} /> {error}
          </div>
        )}

        {/* Submit button — disabled and shows spinner while Gemini is working */}
        <button
          type="submit"
          disabled={loading}
          style={{ width: '100%', backgroundColor: loading ? '#15803d' : '#16a34a', color: '#fff', border: 'none', borderRadius: '14px', padding: '16px', fontSize: '15px', fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', opacity: loading ? 0.75 : 1, transition: 'background-color 0.15s' }}
          onMouseEnter={e => { if (!loading) e.currentTarget.style.backgroundColor = '#22c55e' }}
          onMouseLeave={e => { if (!loading) e.currentTarget.style.backgroundColor = '#16a34a' }}
        >
          {loading
            ? <><Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> Generating your Carbon Twin…</>
            : <><Zap size={18} /> Generate my Carbon Twin</>}
        </button>
      </form>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}