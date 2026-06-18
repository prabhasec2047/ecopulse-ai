'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { createUserWithEmailAndPassword, updateProfile, GoogleAuthProvider, signInWithPopup } from 'firebase/auth'
import { doc, setDoc, serverTimestamp } from 'firebase/firestore'
import { auth, db } from '@/lib/firebase'
import { syncSessionCookie } from '@/lib/session'
import { Leaf, Eye, EyeOff, Loader2, Sun, Moon } from 'lucide-react'
import { useTheme } from 'next-themes'

const schema = z.object({
  name:            z.string().min(2, 'Name must be at least 2 characters'),
  email:           z.string().email('Enter a valid email'),
  password:        z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine(d => d.password === d.confirmPassword, {
  message: 'Passwords do not match', path: ['confirmPassword'],
})
type FormData = z.infer<typeof schema>

export default function RegisterPage() {
  const router = useRouter()
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const [googleLoading, setGoogleLoading] = useState(false)

  useEffect(() => setMounted(true), [])

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  async function createUserDoc(uid: string, email: string, displayName: string) {
    await setDoc(doc(db, 'users', uid), {
      email, displayName, createdAt: serverTimestamp(),
      points: 0, streak: 0, achievements: [],
    })
  }

  async function onSubmit(data: FormData) {
    setError('')
    try {
      const cred = await createUserWithEmailAndPassword(auth, data.email, data.password)
      await updateProfile(cred.user, { displayName: data.name })
      await createUserDoc(cred.user.uid, data.email, data.name)
      await syncSessionCookie(cred.user)
      router.push('/dashboard/dashboard')
    } catch (err: any) {
      const msg: Record<string, string> = {
        'auth/email-already-in-use': 'An account with this email already exists.',
        'auth/weak-password': 'Password is too weak.',
      }
      setError(msg[err.code] ?? 'Registration failed. Please try again.')
    }
  }

  async function handleGoogle() {
    setGoogleLoading(true)
    setError('')
    try {
      const cred = await signInWithPopup(auth, new GoogleAuthProvider())
      await createUserDoc(cred.user.uid, cred.user.email!, cred.user.displayName ?? 'User')
      await syncSessionCookie(cred.user)
      router.push('/dashboard/dashboard')
    } catch {
      setError('Google sign-up failed. Please try again.')
    } finally {
      setGoogleLoading(false)
    }
  }

  const inp = (err: boolean): React.CSSProperties => ({
    width: '100%',
    border: `1px solid ${err ? 'var(--error)' : 'var(--input-border)'}`,
    borderRadius: '12px', padding: '12px 16px',
    fontSize: '14px', backgroundColor: 'var(--input-bg)',
    color: 'var(--input-text)', outline: 'none', boxSizing: 'border-box',
  })

  const label: React.CSSProperties = {
    display: 'block', fontSize: '14px', fontWeight: 500,
    color: 'var(--text-muted)', marginBottom: '6px',
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
      <div style={{ width: '100%', maxWidth: '420px' }}>

        {/* Theme toggle */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '8px' }}>
          {mounted && (
            <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              style={{ background: 'none', border: '1px solid var(--card-border)', borderRadius: '8px', padding: '6px 10px', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}>
              {theme === 'dark' ? <Sun style={{ width: '14px', height: '14px' }} /> : <Moon style={{ width: '14px', height: '14px' }} />}
              {theme === 'dark' ? 'Light' : 'Dark'}
            </button>
          )}
        </div>

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
            <Leaf style={{ color: '#22c55e', width: '26px', height: '26px' }} />
            <span style={{ fontWeight: 700, fontSize: '20px', color: 'var(--text)' }}>
              EcoPulse <span style={{ color: '#22c55e' }}>AI</span>
            </span>
          </Link>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text)', margin: '14px 0 4px' }}>Create your Carbon Twin</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Free forever · Takes 3 minutes</p>
        </div>

        {/* Card */}
        <div style={{ backgroundColor: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: '16px', padding: '32px', boxShadow: 'var(--shadow)' }}>

          {/* Google */}
          <button onClick={handleGoogle} disabled={googleLoading}
            style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', border: '1px solid var(--card-border)', borderRadius: '12px', padding: '12px', fontSize: '14px', fontWeight: 500, color: 'var(--text)', backgroundColor: 'transparent', cursor: 'pointer', marginBottom: '20px' }}
            onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'var(--green-subtle)')}
            onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            {googleLoading
              ? <Loader2 style={{ width: '16px', height: '16px', animation: 'spin 1s linear infinite' }} />
              : <svg width="16" height="16" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
            }
            Continue with Google
          </button>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
            <div style={{ height: '1px', flex: 1, backgroundColor: 'var(--divider)' }} />
            <span style={{ fontSize: '12px', color: 'var(--text-subtle)' }}>or with email</span>
            <div style={{ height: '1px', flex: 1, backgroundColor: 'var(--divider)' }} />
          </div>

          <form onSubmit={handleSubmit(onSubmit)} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

            {/* Name */}
            <div>
              <label htmlFor="name" style={label}>Full name</label>
              <input id="name" type="text" autoComplete="name" placeholder="Your name"
                {...register('name')} style={inp(!!errors.name)} />
              {errors.name && <p role="alert" style={{ color: 'var(--error)', fontSize: '12px', marginTop: '4px' }}>{errors.name.message}</p>}
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" style={label}>Email</label>
              <input id="email" type="email" autoComplete="email" placeholder="you@example.com"
                {...register('email')} style={inp(!!errors.email)} />
              {errors.email && <p role="alert" style={{ color: 'var(--error)', fontSize: '12px', marginTop: '4px' }}>{errors.email.message}</p>}
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" style={label}>Password</label>
              <div style={{ position: 'relative' }}>
                <input id="password" type={showPw ? 'text' : 'password'} placeholder="••••••••"
                  {...register('password')} style={{ ...inp(!!errors.password), paddingRight: '40px' }} />
                <button type="button" onClick={() => setShowPw(v => !v)}
                  style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-subtle)', padding: 0 }}>
                  {showPw ? <EyeOff style={{ width: '16px', height: '16px' }} /> : <Eye style={{ width: '16px', height: '16px' }} />}
                </button>
              </div>
              {errors.password && <p role="alert" style={{ color: 'var(--error)', fontSize: '12px', marginTop: '4px' }}>{errors.password.message}</p>}
            </div>

            {/* Confirm */}
            <div>
              <label htmlFor="confirmPassword" style={label}>Confirm password</label>
              <input id="confirmPassword" type={showPw ? 'text' : 'password'} placeholder="••••••••"
                {...register('confirmPassword')} style={inp(!!errors.confirmPassword)} />
              {errors.confirmPassword && <p role="alert" style={{ color: 'var(--error)', fontSize: '12px', marginTop: '4px' }}>{errors.confirmPassword.message}</p>}
            </div>

            {error && (
              <div role="alert" style={{ color: 'var(--error)', fontSize: '14px', backgroundColor: 'var(--error-bg)', border: '1px solid var(--error)', borderRadius: '10px', padding: '12px 16px' }}>
                {error}
              </div>
            )}

            <button type="submit" disabled={isSubmitting}
              style={{ width: '100%', backgroundColor: 'var(--green)', color: '#fff', border: 'none', borderRadius: '12px', padding: '14px', fontSize: '14px', fontWeight: 600, cursor: isSubmitting ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', opacity: isSubmitting ? 0.7 : 1 }}
              onMouseEnter={e => { if (!isSubmitting) e.currentTarget.style.backgroundColor = 'var(--green-hover)' }}
              onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'var(--green)' }}
            >
              {isSubmitting
                ? <><Loader2 style={{ width: '16px', height: '16px', animation: 'spin 1s linear infinite' }} /> Creating account…</>
                : 'Create account'}
            </button>
          </form>
        </div>

        <p style={{ textAlign: 'center', fontSize: '14px', color: 'var(--text-subtle)', marginTop: '24px' }}>
          Already have an account?{' '}
          <Link href="/auth/login" style={{ color: 'var(--green-text)', fontWeight: 500, textDecoration: 'none' }}>Sign in</Link>
        </p>
      </div>
    </div>
  )
}