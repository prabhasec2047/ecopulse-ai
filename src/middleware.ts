/**
 * middleware.ts
 * Next.js edge middleware that enforces authentication on every request.
 *
 * Strategy:
 *  - Protected routes (/dashboard/*) redirect unauthenticated users to /auth/login
 *  - Auth routes (/auth/login, /auth/register) redirect authenticated users to
 *    the dashboard so they don't see the login screen after signing in
 *
 * Auth state is detected via the 'firebase-token' cookie, which is set by the
 * client after a successful Firebase Auth sign-in.
 */

import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// All routes under these prefixes require an authenticated session
const protectedRoutes = ['/dashboard']

// These routes should be inaccessible once the user is signed in
const authRoutes = ['/auth/login', '/auth/register']

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Read the auth cookie set by the client-side Firebase sign-in flow
  const token = request.cookies.get('firebase-token')?.value

  const isProtected = protectedRoutes.some(route => pathname.startsWith(route))
  const isAuth      = authRoutes.some(route => pathname.startsWith(route))

  // Unauthenticated user trying to access a protected page → login
  if (isProtected && !token) {
    return NextResponse.redirect(new URL('/auth/login', request.url))
  }

  // Authenticated user visiting login/register → dashboard
  if (isAuth && token) {
    return NextResponse.redirect(new URL('/dashboard/dashboard', request.url))
  }

  return NextResponse.next()
}

export const config = {
  // Run on all routes except Next.js internals and static assets
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}