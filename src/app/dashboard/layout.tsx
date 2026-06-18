'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { auth } from '@/lib/firebase'
import { useStore } from '@/store/useStore'
import {
  Leaf, LayoutDashboard, Zap, MessageCircle, Trophy,
  BookOpen, FileText, BookMarked, Settings, LogOut,
  Menu, X, Moon, Sun,
} from 'lucide-react'
import { useTheme } from 'next-themes'
import { clearSessionCookie } from '@/lib/session'


const NAV = [
  { href: '/dashboard/dashboard',   icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/dashboard/carbon-twin', icon: Zap,             label: 'Carbon Twin' },
  { href: '/dashboard/ai-coach',    icon: MessageCircle,   label: 'AI Coach' },
  { href: '/dashboard/challenges',  icon: Trophy,          label: 'Challenges' },
  { href: '/dashboard/diary',       icon: BookOpen,        label: 'Diary' },
  { href: '/dashboard/reports',     icon: FileText,        label: 'Reports' },
  { href: '/dashboard/knowledge',   icon: BookMarked,      label: 'Knowledge' },
  { href: '/dashboard/settings',    icon: Settings,        label: 'Settings' },
]

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const { theme, setTheme } = useTheme()
  const { user, setUser, reset, hydrateFromFirestore } = useStore()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])


useEffect(() => {
  const unsub = onAuthStateChanged(auth, async firebaseUser => {
    if (firebaseUser) {
      setUser({
        uid: firebaseUser.uid,
        email: firebaseUser.email!,
        displayName: firebaseUser.displayName ?? 'User',
      })
      await hydrateFromFirestore(firebaseUser.uid)
    } else {
      router.push('/auth/login')
    }
  })
  return unsub
}, [])

async function handleSignOut() {
  await clearSessionCookie()
  await signOut(auth)
  reset()
  router.push('/')
}

  const Sidebar = ({ mobile = false }: { mobile?: boolean }) => (
    <aside
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        width: '272px',
        flexShrink: 0,
        borderRight: '1px solid var(--card-border)',
        backgroundColor: 'var(--card)',
      }}
    >
      {/* Logo */}
      <div
        style={{
          height: '64px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '0 20px',
          borderBottom: '1px solid var(--card-border)',
          flexShrink: 0,
        }}
      >
        <Leaf size={18} color="#22c55e" style={{ flexShrink: 0 }} />
        <span style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text)' }}>
          EcoPulse <span style={{ color: '#22c55e' }}>AI</span>
        </span>
        {mobile && (
          <button
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
            style={{
              marginLeft: 'auto',
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              padding: '4px',
            }}
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav
        aria-label="Main navigation"
        style={{
          flex: 1,
          padding: '16px 12px',
          display: 'flex',
          flexDirection: 'column',
          gap: '4px',
          overflowY: 'auto',
        }}
      >
        {NAV.map(({ href, icon: Icon, label }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setSidebarOpen(false)}
              aria-current={active ? 'page' : undefined}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '10px 12px',
                borderRadius: '12px',
                fontSize: '13.5px',
                fontWeight: 500,
                textDecoration: 'none',
                transition: 'background-color 0.15s, color 0.15s',
                color: active ? '#22c55e' : 'var(--text-muted)',
                backgroundColor: active ? 'rgba(34,197,94,0.1)' : 'transparent',
                border: active ? '1px solid rgba(34,197,94,0.2)' : '1px solid transparent',
              }}
              onMouseEnter={e => {
                if (!active) {
                  e.currentTarget.style.backgroundColor = 'var(--bg-secondary)'
                  e.currentTarget.style.color = 'var(--text)'
                }
              }}
              onMouseLeave={e => {
                if (!active) {
                  e.currentTarget.style.backgroundColor = 'transparent'
                  e.currentTarget.style.color = 'var(--text-muted)'
                }
              }}
            >
              <Icon size={16} style={{ flexShrink: 0 }} />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* User */}
      <div
        style={{
          padding: '12px',
          borderTop: '1px solid var(--card-border)',
          display: 'flex',
          flexDirection: 'column',
          gap: '2px',
          flexShrink: 0,
        }}
      >
        <button
          onClick={handleSignOut}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '10px 12px',
            borderRadius: '12px',
            fontSize: '13.5px',
            fontWeight: 500,
            color: 'var(--text-muted)',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            textAlign: 'left',
            transition: 'background-color 0.15s, color 0.15s',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.backgroundColor = 'var(--bg-secondary)'
            e.currentTarget.style.color = 'var(--text)'
          }}
          onMouseLeave={e => {
            e.currentTarget.style.backgroundColor = 'transparent'
            e.currentTarget.style.color = 'var(--text-muted)'
          }}
        >
          <LogOut size={16} />
          Sign out
        </button>
        <div
          style={{
            padding: '8px 12px 4px',
            fontSize: '12px',
            color: 'var(--text-muted)',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {user?.email}
        </div>
      </div>
    </aside>
  )

  return (
    <div style={{ display: 'flex', height: '100vh', backgroundColor: 'var(--bg)', overflow: 'hidden' }}>

      {/* Desktop sidebar */}
      <div className="dashboard-desktop-sidebar">
        <Sidebar />
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="dashboard-mobile-overlay"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 50,
            display: 'flex',
          }}
        >
          <Sidebar mobile />
          <div
            style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' }}
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      )}

      {/* Main content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>

        {/* Top bar */}
        <header
          style={{
            height: '64px',
            flexShrink: 0,
            borderBottom: '1px solid var(--card-border)',
            backgroundColor: 'var(--card)',
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            padding: '0 20px',
          }}
        >
          <button
            className="dashboard-menu-button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
            style={{
              display: 'none',
              background: 'none',
              border: 'none',
              padding: '8px',
              borderRadius: '10px',
              color: 'var(--text)',
              cursor: 'pointer',
            }}
          >
            <Menu size={18} />
          </button>

          <div style={{ flex: 1 }} />

          {/* Theme toggle */}
          {mounted && (
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label="Toggle theme"
              style={{
                padding: '8px',
                borderRadius: '10px',
                background: 'none',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                transition: 'background-color 0.15s, color 0.15s',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.backgroundColor = 'var(--bg-secondary)'
                e.currentTarget.style.color = 'var(--text)'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.backgroundColor = 'transparent'
                e.currentTarget.style.color = 'var(--text-muted)'
              }}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          )}

          {/* Avatar */}
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              backgroundColor: 'rgba(34,197,94,0.2)',
              border: '1px solid rgba(34,197,94,0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '12px',
              fontWeight: 600,
              color: '#22c55e',
              flexShrink: 0,
            }}
          >
            {user?.displayName?.[0]?.toUpperCase() ?? 'U'}
          </div>
        </header>

        {/* Page content */}
        <main
          id="main-content"
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '20px',
          }}
        >
          {children}
        </main>
      </div>

      <style jsx global>{`
        @media (max-width: 767px) {
          .dashboard-desktop-sidebar {
            display: none;
          }
          .dashboard-menu-button {
            display: flex !important;
          }
        }
        @media (min-width: 768px) {
          .dashboard-mobile-overlay {
            display: none !important;
          }
        }
      `}</style>
    </div>
  )
}