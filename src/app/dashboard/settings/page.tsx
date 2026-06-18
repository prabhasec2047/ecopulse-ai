'use client'

import { useState, useEffect } from 'react'
import { useStore } from '@/store/useStore'
import { useTheme } from 'next-themes'
import { auth } from '@/lib/firebase'
import { updateProfile, updatePassword, EmailAuthProvider, reauthenticateWithCredential, signOut } from 'firebase/auth'
import { useRouter } from 'next/navigation'
import {
  Settings, User, Bell, Shield, Palette,
  LogOut, Trash2, Eye, EyeOff, Check,
  Sun, Moon, Monitor, Leaf, Save, AlertCircle,
  ChevronRight,
} from 'lucide-react'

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
  transition: 'border-color 0.15s',
}

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '12px',
  fontWeight: 600,
  textTransform: 'uppercase' as const,
  letterSpacing: '0.05em',
  color: 'var(--text-muted)',
  marginBottom: '6px',
}

const sectionTitle: React.CSSProperties = {
  fontSize: '15px',
  fontWeight: 700,
  color: 'var(--text)',
  marginBottom: '16px',
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
}

// ─── Toggle switch ────────────────────────────────────────────────────────────
function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <div
      onClick={() => onChange(!on)}
      style={{ width: '42px', height: '24px', borderRadius: '999px', backgroundColor: on ? '#16a34a' : 'var(--card-border)', cursor: 'pointer', position: 'relative', transition: 'background 0.2s', flexShrink: 0 }}
    >
      <div style={{ position: 'absolute', top: '3px', left: on ? '21px' : '3px', width: '18px', height: '18px', borderRadius: '50%', backgroundColor: '#fff', transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }} />
    </div>
  )
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function SettingsPage() {
  const { user, reset } = useStore()
  const { theme, setTheme } = useTheme()
  const router = useRouter()
  const [mounted, setMounted] = useState(false)
  const [activeSection, setActiveSection] = useState('profile')

  // Profile
  const [displayName, setDisplayName] = useState(user?.displayName ?? '')
  const [profileSaved, setProfileSaved] = useState(false)
  const [profileError, setProfileError] = useState('')
  const [savingProfile, setSavingProfile] = useState(false)

  // Password
  const [currentPw, setCurrentPw]   = useState('')
  const [newPw, setNewPw]           = useState('')
  const [confirmPw, setConfirmPw]   = useState('')
  const [showPw, setShowPw]         = useState(false)
  const [pwSaved, setPwSaved]       = useState(false)
  const [pwError, setPwError]       = useState('')
  const [savingPw, setSavingPw]     = useState(false)

  // Preferences
  const [notifications, setNotifications] = useState({ dailyReminder: true, weeklyReport: true, challengeAlerts: true, streakAlerts: true })
  const [units, setUnits]                  = useState<'metric' | 'imperial'>('metric')
  const [currency, setCurrency]            = useState('INR')
  const [prefSaved, setPrefSaved]          = useState(false)

  useEffect(() => {
    setMounted(true)
    setDisplayName(user?.displayName ?? '')
    try {
      const saved = localStorage.getItem('eco_prefs')
      if (saved) {
        const p = JSON.parse(saved)
        if (p.notifications) setNotifications(p.notifications)
        if (p.units)         setUnits(p.units)
        if (p.currency)      setCurrency(p.currency)
      }
    } catch {}
  }, [user])

  async function saveProfile() {
    if (!displayName.trim()) { setProfileError('Name cannot be empty.'); return }
    setSavingProfile(true); setProfileError('')
    try {
      if (auth.currentUser) await updateProfile(auth.currentUser, { displayName: displayName.trim() })
      setProfileSaved(true)
      setTimeout(() => setProfileSaved(false), 3000)
    } catch {
      setProfileError('Failed to update profile. Please try again.')
    } finally { setSavingProfile(false) }
  }

  async function savePassword() {
    if (newPw.length < 8)      { setPwError('New password must be at least 8 characters.'); return }
    if (newPw !== confirmPw)   { setPwError('Passwords do not match.'); return }
    setSavingPw(true); setPwError('')
    try {
      const u = auth.currentUser
      if (u && u.email) {
        const cred = EmailAuthProvider.credential(u.email, currentPw)
        await reauthenticateWithCredential(u, cred)
        await updatePassword(u, newPw)
        setPwSaved(true)
        setCurrentPw(''); setNewPw(''); setConfirmPw('')
        setTimeout(() => setPwSaved(false), 3000)
      }
    } catch (e: any) {
      const msgs: Record<string, string> = {
        'auth/wrong-password':       'Current password is incorrect.',
        'auth/too-many-requests':    'Too many attempts. Please wait.',
        'auth/requires-recent-login':'Please sign out and sign in again before changing your password.',
      }
      setPwError(msgs[e.code] ?? 'Failed to update password.')
    } finally { setSavingPw(false) }
  }

  function savePreferences() {
    localStorage.setItem('eco_prefs', JSON.stringify({ notifications, units, currency }))
    setPrefSaved(true)
    setTimeout(() => setPrefSaved(false), 3000)
  }

  async function handleSignOut() {
    await signOut(auth)
    reset()
    router.push('/')
  }

  function handleClearData() {
    if (confirm('This will clear all your local Carbon Twin data, diary entries, and challenges. This cannot be undone. Continue?')) {
      reset()
      localStorage.removeItem('eco_prefs')
      localStorage.removeItem('eco_fav_cards')
      localStorage.removeItem('eco_fav_quotes')
      alert('Local data cleared.')
    }
  }

  const SECTIONS = [
    { id: 'profile',       icon: User,    label: 'Profile'       },
    { id: 'appearance',    icon: Palette, label: 'Appearance'    },
    { id: 'notifications', icon: Bell,    label: 'Notifications' },
    { id: 'security',      icon: Shield,  label: 'Security'      },
    { id: 'data',          icon: Trash2,  label: 'Data & Privacy'},
  ]

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px', padding: '0 4px' }}>

      {/* ── Header ── */}
      <div>
        <h1 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text)', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Settings size={22} color="#22c55e" /> Settings
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '4px', marginBottom: 0 }}>
          Manage your profile, appearance, and preferences.
        </p>
      </div>

      <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start', flexWrap: 'wrap' }}>

        {/* ── Sidebar nav ── */}
        <div style={{ ...card, padding: '12px', width: '200px', flexShrink: 0, minWidth: '160px' }}>
          {SECTIONS.map(s => (
            <button key={s.id} onClick={() => setActiveSection(s.id)}
              style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', borderRadius: '11px', fontSize: '13px', fontWeight: 500, border: 'none', cursor: 'pointer', transition: 'all 0.15s', backgroundColor: activeSection === s.id ? 'rgba(34,197,94,0.1)' : 'transparent', color: activeSection === s.id ? '#22c55e' : 'var(--text-muted)', marginBottom: '2px', textAlign: 'left' }}>
              <s.icon size={15} />
              {s.label}
              {activeSection === s.id && <ChevronRight size={12} style={{ marginLeft: 'auto' }} />}
            </button>
          ))}

          <div style={{ height: '1px', backgroundColor: 'var(--card-border)', margin: '10px 0' }} />

          <button onClick={handleSignOut}
            style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', borderRadius: '11px', fontSize: '13px', fontWeight: 500, border: 'none', cursor: 'pointer', backgroundColor: 'transparent', color: '#ef4444', textAlign: 'left' }}>
            <LogOut size={15} /> Sign out
          </button>
        </div>

        {/* ── Content area ── */}
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '16px' }}>

          {/* ── PROFILE ── */}
          {activeSection === 'profile' && (
            <div style={card}>
              <div style={sectionTitle}><User size={16} color="#22c55e" /> Profile</div>

              {/* Avatar */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px', padding: '16px', background: 'var(--bg-secondary)', borderRadius: '14px', border: '1px solid var(--card-border)' }}>
                <div style={{ width: '56px', height: '56px', borderRadius: '50%', backgroundColor: 'rgba(34,197,94,0.15)', border: '2px solid rgba(34,197,94,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', fontWeight: 700, color: '#22c55e', flexShrink: 0 }}>
                  {displayName?.[0]?.toUpperCase() ?? user?.email?.[0]?.toUpperCase() ?? 'U'}
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '15px', color: 'var(--text)' }}>{displayName || 'Your Name'}</div>
                  <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '2px' }}>{user?.email}</div>
                  <div style={{ marginTop: '6px', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: '#22c55e', background: 'rgba(34,197,94,0.1)', padding: '2px 8px', borderRadius: '999px', width: 'fit-content' }}>
                    <Leaf size={10} /> EcoPulse Member
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label style={labelStyle}>Display name</label>
                  <input value={displayName} onChange={e => setDisplayName(e.target.value)}
                    style={inputStyle} placeholder="Your name"
                    onFocus={e => (e.target.style.borderColor = '#22c55e')}
                    onBlur={e => (e.target.style.borderColor = 'var(--input-border)')}
                  />
                </div>

                <div>
                  <label style={labelStyle}>Email address</label>
                  <input value={user?.email ?? ''} disabled
                    style={{ ...inputStyle, opacity: 0.6, cursor: 'not-allowed' }} />
                  <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>Email cannot be changed here.</p>
                </div>

                {profileError && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#ef4444', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '10px', padding: '10px 14px' }}>
                    <AlertCircle size={14} /> {profileError}
                  </div>
                )}

                <button onClick={saveProfile} disabled={savingProfile}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px', backgroundColor: profileSaved ? 'rgba(34,197,94,0.1)' : '#16a34a', color: profileSaved ? '#22c55e' : '#fff', border: profileSaved ? '1px solid rgba(34,197,94,0.3)' : 'none', borderRadius: '12px', padding: '11px 20px', fontSize: '13px', fontWeight: 600, cursor: savingProfile ? 'not-allowed' : 'pointer', opacity: savingProfile ? 0.7 : 1, transition: 'all 0.2s', width: 'fit-content' }}>
                  {profileSaved ? <><Check size={14} /> Saved!</> : <><Save size={14} /> Save changes</>}
                </button>
              </div>
            </div>
          )}

          {/* ── APPEARANCE ── */}
          {activeSection === 'appearance' && (
            <div style={card}>
              <div style={sectionTitle}><Palette size={16} color="#22c55e" /> Appearance</div>

              <div style={{ marginBottom: '20px' }}>
                <label style={labelStyle}>Theme</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                  {[
                    { value: 'light', icon: Sun,     label: 'Light' },
                    { value: 'dark',  icon: Moon,    label: 'Dark'  },
                    { value: 'system',icon: Monitor, label: 'System'},
                  ].map(t => {
                    const active = mounted && theme === t.value
                    return (
                      <button key={t.value} onClick={() => setTheme(t.value)}
                        style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', padding: '16px 12px', borderRadius: '14px', border: active ? '2px solid #22c55e' : '1px solid var(--card-border)', background: active ? 'rgba(34,197,94,0.06)' : 'var(--bg-secondary)', cursor: 'pointer', transition: 'all 0.2s' }}>
                        <t.icon size={20} color={active ? '#22c55e' : 'var(--text-muted)'} />
                        <span style={{ fontSize: '12px', fontWeight: 600, color: active ? '#22c55e' : 'var(--text-muted)' }}>{t.label}</span>
                        {active && <Check size={12} color="#22c55e" />}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div>
                  <label style={labelStyle}>Units</label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {(['metric', 'imperial'] as const).map(u => (
                      <button key={u} onClick={() => setUnits(u)}
                        style={{ flex: 1, padding: '10px', borderRadius: '11px', fontSize: '13px', fontWeight: 600, border: units === u ? '2px solid #22c55e' : '1px solid var(--card-border)', background: units === u ? 'rgba(34,197,94,0.06)' : 'var(--bg-secondary)', color: units === u ? '#22c55e' : 'var(--text-muted)', cursor: 'pointer', textTransform: 'capitalize' }}>
                        {u} {u === 'metric' ? '(km, kg)' : '(mi, lbs)'}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label style={labelStyle}>Currency</label>
                  <select value={currency} onChange={e => setCurrency(e.target.value)} style={inputStyle}>
                    {[['INR', '₹ Indian Rupee'], ['USD', '$ US Dollar'], ['EUR', '€ Euro'], ['GBP', '£ British Pound'], ['JPY', '¥ Japanese Yen']].map(([v, l]) => (
                      <option key={v} value={v}>{l}</option>
                    ))}
                  </select>
                </div>
              </div>

              <button onClick={savePreferences}
                style={{ marginTop: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px', backgroundColor: prefSaved ? 'rgba(34,197,94,0.1)' : '#16a34a', color: prefSaved ? '#22c55e' : '#fff', border: prefSaved ? '1px solid rgba(34,197,94,0.3)' : 'none', borderRadius: '12px', padding: '11px 20px', fontSize: '13px', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s', width: 'fit-content' }}>
                {prefSaved ? <><Check size={14} /> Saved!</> : <><Save size={14} /> Save preferences</>}
              </button>
            </div>
          )}

          {/* ── NOTIFICATIONS ── */}
          {activeSection === 'notifications' && (
            <div style={card}>
              <div style={sectionTitle}><Bell size={16} color="#22c55e" /> Notifications</div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {[
                  { key: 'dailyReminder',  label: 'Daily eco reminder',    desc: 'Get a morning nudge to log your activities and check challenges.' },
                  { key: 'weeklyReport',   label: 'Weekly report',         desc: 'Receive your AI-generated weekly sustainability summary.' },
                  { key: 'challengeAlerts',label: 'Challenge alerts',      desc: 'Be notified when new daily challenges are available.' },
                  { key: 'streakAlerts',   label: 'Streak reminders',      desc: 'Get reminded before your streak is about to break.' },
                ].map(n => (
                  <div key={n.key}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', padding: '14px 16px', borderRadius: '14px', background: 'var(--bg-secondary)', border: '1px solid var(--card-border)', marginBottom: '8px' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text)', marginBottom: '2px' }}>{n.label}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.5 }}>{n.desc}</div>
                    </div>
                    <Toggle
                      on={notifications[n.key as keyof typeof notifications]}
                      onChange={v => setNotifications(prev => ({ ...prev, [n.key]: v }))}
                    />
                  </div>
                ))}
              </div>

              <button onClick={savePreferences}
                style={{ marginTop: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px', backgroundColor: prefSaved ? 'rgba(34,197,94,0.1)' : '#16a34a', color: prefSaved ? '#22c55e' : '#fff', border: prefSaved ? '1px solid rgba(34,197,94,0.3)' : 'none', borderRadius: '12px', padding: '11px 20px', fontSize: '13px', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s', width: 'fit-content' }}>
                {prefSaved ? <><Check size={14} /> Saved!</> : <><Save size={14} /> Save preferences</>}
              </button>
            </div>
          )}

          {/* ── SECURITY ── */}
          {activeSection === 'security' && (
            <div style={card}>
              <div style={sectionTitle}><Shield size={16} color="#22c55e" /> Security</div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label style={labelStyle}>Current password</label>
                  <div style={{ position: 'relative' }}>
                    <input type={showPw ? 'text' : 'password'} value={currentPw}
                      onChange={e => setCurrentPw(e.target.value)}
                      style={{ ...inputStyle, paddingRight: '40px' }} placeholder="••••••••"
                      onFocus={e => (e.target.style.borderColor = '#22c55e')}
                      onBlur={e => (e.target.style.borderColor = 'var(--input-border)')}
                    />
                    <button type="button" onClick={() => setShowPw(v => !v)}
                      style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 0 }}>
                      {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label style={labelStyle}>New password</label>
                  <input type={showPw ? 'text' : 'password'} value={newPw}
                    onChange={e => setNewPw(e.target.value)}
                    style={inputStyle} placeholder="Min. 8 characters"
                    onFocus={e => (e.target.style.borderColor = '#22c55e')}
                    onBlur={e => (e.target.style.borderColor = 'var(--input-border)')}
                  />
                </div>

                <div>
                  <label style={labelStyle}>Confirm new password</label>
                  <input type={showPw ? 'text' : 'password'} value={confirmPw}
                    onChange={e => setConfirmPw(e.target.value)}
                    style={inputStyle} placeholder="Repeat new password"
                    onFocus={e => (e.target.style.borderColor = '#22c55e')}
                    onBlur={e => (e.target.style.borderColor = 'var(--input-border)')}
                  />
                </div>

                {/* Password strength */}
                {newPw.length > 0 && (
                  <div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>Password strength</div>
                    <div style={{ height: '5px', backgroundColor: 'var(--card-border)', borderRadius: '999px' }}>
                      <div style={{ height: '100%', borderRadius: '999px', transition: 'width 0.3s', width: newPw.length < 8 ? '25%' : newPw.length < 12 ? '60%' : '100%', backgroundColor: newPw.length < 8 ? '#ef4444' : newPw.length < 12 ? '#f59e0b' : '#22c55e' }} />
                    </div>
                    <div style={{ fontSize: '11px', marginTop: '3px', color: newPw.length < 8 ? '#ef4444' : newPw.length < 12 ? '#f59e0b' : '#22c55e' }}>
                      {newPw.length < 8 ? 'Too short' : newPw.length < 12 ? 'Good' : 'Strong'}
                    </div>
                  </div>
                )}

                {pwError && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#ef4444', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '10px', padding: '10px 14px' }}>
                    <AlertCircle size={14} /> {pwError}
                  </div>
                )}

                <button onClick={savePassword} disabled={savingPw}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px', backgroundColor: pwSaved ? 'rgba(34,197,94,0.1)' : '#16a34a', color: pwSaved ? '#22c55e' : '#fff', border: pwSaved ? '1px solid rgba(34,197,94,0.3)' : 'none', borderRadius: '12px', padding: '11px 20px', fontSize: '13px', fontWeight: 600, cursor: savingPw ? 'not-allowed' : 'pointer', opacity: savingPw ? 0.7 : 1, transition: 'all 0.2s', width: 'fit-content' }}>
                  {pwSaved ? <><Check size={14} /> Password updated!</> : <><Shield size={14} /> Update password</>}
                </button>
              </div>
            </div>
          )}

          {/* ── DATA & PRIVACY ── */}
          {activeSection === 'data' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={card}>
                <div style={sectionTitle}><Trash2 size={16} color="#22c55e" /> Data & Privacy</div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {[
                    { label: 'Carbon Twin data',  desc: 'Your AI-generated carbon twin, health scores, and recommendations.',  stored: 'Zustand + Firestore' },
                    { label: 'Diary entries',      desc: 'Daily activity logs and CO₂ calculations.',                           stored: 'Zustand (local)'     },
                    { label: 'Challenges',         desc: 'Completed challenges, points, and streak data.',                      stored: 'Zustand (local)'     },
                    { label: 'Flash card favs',    desc: 'Your saved EcoFlash cards and favourite quotes.',                     stored: 'localStorage'        },
                    { label: 'Settings',           desc: 'Theme, units, currency, and notification preferences.',               stored: 'localStorage'        },
                  ].map(item => (
                    <div key={item.label} style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px', padding: '14px 16px', borderRadius: '14px', background: 'var(--bg-secondary)', border: '1px solid var(--card-border)' }}>
                      <div>
                        <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text)', marginBottom: '2px' }}>{item.label}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.5 }}>{item.desc}</div>
                      </div>
                      <span style={{ fontSize: '10px', fontWeight: 600, padding: '3px 8px', borderRadius: '999px', backgroundColor: 'rgba(34,197,94,0.1)', color: '#22c55e', whiteSpace: 'nowrap', flexShrink: 0, marginTop: '2px' }}>
                        {item.stored}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Danger zone */}
              <div style={{ ...card, border: '1px solid rgba(239,68,68,0.25)', background: 'rgba(239,68,68,0.02)' }}>
                <div style={{ ...sectionTitle, color: '#ef4444' }}>
                  <AlertCircle size={16} color="#ef4444" /> Danger zone
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', padding: '14px 16px', borderRadius: '14px', background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.15)' }}>
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text)', marginBottom: '2px' }}>Clear local data</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Removes all local data. Your account is kept.</div>
                    </div>
                    <button onClick={handleClearData}
                      style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '10px', fontSize: '12px', fontWeight: 600, border: '1px solid rgba(239,68,68,0.3)', background: 'transparent', color: '#ef4444', cursor: 'pointer', flexShrink: 0, whiteSpace: 'nowrap' }}>
                      <Trash2 size={13} /> Clear data
                    </button>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', padding: '14px 16px', borderRadius: '14px', background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.15)' }}>
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text)', marginBottom: '2px' }}>Sign out</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Sign out from all devices.</div>
                    </div>
                    <button onClick={handleSignOut}
                      style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '10px', fontSize: '12px', fontWeight: 600, border: '1px solid rgba(239,68,68,0.3)', background: 'transparent', color: '#ef4444', cursor: 'pointer', flexShrink: 0, whiteSpace: 'nowrap' }}>
                      <LogOut size={13} /> Sign out
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}