'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import {
  Leaf,
  Zap,
  BarChart3,
  MessageCircle,
  Trophy,
  ArrowRight,
  Globe2,
  TrendingDown,
  Sun,
  Moon,
} from 'lucide-react'
import { useTheme } from 'next-themes'

const FEATURES = [
  { icon: Zap, title: 'Carbon Twin AI', desc: 'A digital twin of your environmental impact — current vs future green you.' },
  { icon: BarChart3, title: 'Health Score', desc: 'Live 0–100 score across transport, energy, food, shopping & waste.' },
  { icon: TrendingDown, title: 'Carbon Time Machine', desc: 'Simulate stopping your car, going solar, or eating less meat — see the 1yr impact.' },
  { icon: MessageCircle, title: 'AI Eco Coach', desc: 'Gemini-powered chatbot with personalised plans and weekly goals.' },
  { icon: Trophy, title: 'Challenges & Badges', desc: 'Daily eco challenges, streaks, and achievement badges to stay motivated.' },
  { icon: Globe2, title: 'Impact Reports', desc: 'Downloadable PDF reports with trends, AI recommendations, and predictions.' },
]

const STATS = [
  { value: '4.7T', label: 'tonnes CO₂ emitted globally per year' },
  { value: '73%', label: 'footprint reduction possible with plant-based diet' },
  { value: '21kg', label: 'CO₂ absorbed by one mature tree per year' },
]

export default function HomePage() {
  const [mounted, setMounted] = useState(false)
  const { resolvedTheme, setTheme } = useTheme()

  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg)', color: 'var(--text)' }}>
      <nav
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 50,
          height: '64px',
          borderBottom: '1px solid var(--card-border)',
          backgroundColor: 'var(--bg)',
          backdropFilter: 'blur(10px)',
        }}
      >
        <div style={{ maxWidth: '1152px', margin: '0 auto', height: '100%', padding: '0 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Leaf size={24} color="#22c55e" />
            <span style={{ fontWeight: 700, fontSize: '20px' }}>
              EcoPulse <span style={{ color: '#22c55e' }}>AI</span>
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {mounted && (
              <button
                onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
                style={{
                  border: '1px solid var(--card-border)',
                  background: 'transparent',
                  color: 'var(--text)',
                  width: '40px',
                  height: '40px',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {resolvedTheme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              </button>
            )}

            <Link href="/auth/login" style={{ textDecoration: 'none', color: 'var(--text-muted)' }}>
              Sign in
            </Link>

            <Link href="/auth/register" style={{ textDecoration: 'none', backgroundColor: '#16a34a', color: 'white', padding: '10px 16px', borderRadius: '8px', fontWeight: 600 }}>
              Get started
            </Link>
          </div>
        </div>
      </nav>

      <section style={{ paddingTop: '160px', paddingBottom: '80px', textAlign: 'center', maxWidth: '900px', margin: '0 auto', paddingLeft: '16px', paddingRight: '16px' }}>
        <div style={{ display: 'inline-block', marginBottom: '24px', padding: '8px 16px', borderRadius: '999px', border: '1px solid rgba(34,197,94,.2)', background: 'rgba(34,197,94,.08)', color: '#22c55e', fontSize: '14px' }}>
          AI-powered · Built for the planet
        </div>

        <h1 style={{ fontSize: '72px', fontWeight: 800, lineHeight: 1.05, marginBottom: '24px' }}>
          Meet your
          <br />
          <span style={{ color: '#22c55e' }}>Carbon Twin</span>
        </h1>

        <p style={{ maxWidth: '700px', margin: '0 auto 40px', color: 'var(--text-muted)', fontSize: '22px', lineHeight: 1.7 }}>
          EcoPulse AI creates a digital mirror of your environmental impact and shows you exactly how today's choices shape tomorrow's planet.
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <Link href="/auth/register" style={{ textDecoration: 'none', backgroundColor: '#16a34a', color: 'white', padding: '14px 24px', borderRadius: '12px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
            Build your Carbon Twin <ArrowRight size={18} />
          </Link>

          <Link href="/auth/login" style={{ textDecoration: 'none', border: '1px solid var(--card-border)', color: 'var(--text)', padding: '14px 24px', borderRadius: '12px', fontWeight: 600 }}>
            Sign in
          </Link>
        </div>
      </section>

      <section style={{ padding: '48px 16px', borderTop: '1px solid var(--card-border)', borderBottom: '1px solid var(--card-border)', backgroundColor: 'var(--bg-secondary)' }}>
        <div style={{ maxWidth: '900px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: '24px', textAlign: 'center' }}>
          {STATS.map((s) => (
            <div key={s.label}>
              <div style={{ fontSize: '32px', fontWeight: 700, color: '#22c55e' }}>{s.value}</div>
              <div style={{ color: 'var(--text-muted)' }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      <section style={{ padding: '96px 16px' }}>
        <div style={{ maxWidth: '1152px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '64px' }}>
            <h2 style={{ fontSize: '40px', fontWeight: 700 }}>Everything in one platform</h2>
            <p style={{ color: 'var(--text-muted)', maxWidth: '600px', margin: '16px auto 0' }}>
              From AI coaching to gamified challenges — EcoPulse gives you every tool to reduce your footprint.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', gap: '20px' }}>
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div key={title} style={{ backgroundColor: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: '20px', padding: '24px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(34,197,94,.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
                  <Icon size={20} color="#22c55e" />
                </div>
                <h3 style={{ marginBottom: '8px' }}>{title}</h3>
                <p style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section style={{ padding: '80px 16px' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center', border: '1px solid rgba(34,197,94,.2)', borderRadius: '24px', padding: '48px', background: 'rgba(34,197,94,.05)' }}>
          <Leaf size={40} color="#22c55e" />
          <h2 style={{ marginTop: '16px', fontSize: '36px' }}>Start your green journey today</h2>
          <p style={{ color: 'var(--text-muted)', margin: '16px 0 32px' }}>
            Takes 3 minutes to set up your Carbon Twin. Free forever.
          </p>
          <Link href="/auth/register" style={{ textDecoration: 'none', backgroundColor: '#16a34a', color: 'white', padding: '14px 24px', borderRadius: '12px', fontWeight: 600 }}>
            Create your Carbon Twin
          </Link>
        </div>
      </section>

      <footer style={{ borderTop: '1px solid var(--card-border)', padding: '32px 16px', color: 'var(--text-muted)' }}>
        <div style={{ maxWidth: '1152px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          <div>EcoPulse AI © {new Date().getFullYear()}</div>
          <div>Built with ♻️ for a sustainable future</div>
        </div>
      </footer>
    </div>
  )
}
