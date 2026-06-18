import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const protectedRoutes = ['/dashboard']

const authRoutes = [
  '/auth/login',
  '/auth/register',
]

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  const token = request.cookies.get('firebase-token')?.value

  const isProtected = protectedRoutes.some(route =>
    pathname.startsWith(route)
  )

  const isAuth = authRoutes.some(route =>
    pathname.startsWith(route)
  )

  if (isProtected && !token) {
    return NextResponse.redirect(
      new URL('/auth/login', request.url)
    )
  }

  if (isAuth && token) {
    return NextResponse.redirect(
      new URL('/dashboard/dashboard', request.url)
    )
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico).*)', 
  ],
}