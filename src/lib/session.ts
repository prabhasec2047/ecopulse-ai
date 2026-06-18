import { User } from 'firebase/auth'

/**
 * Call this right after a successful Firebase sign-in (popup, email/password,
 * redirect result, etc). Sends the ID token to our API route so it can be
 * stored as an httpOnly cookie that middleware can read on the server.
 */
export async function syncSessionCookie(user: User) {
  const token = await user.getIdToken()

  await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token }),
  })
}

/**
 * Call this right before (or after) calling Firebase's client-side signOut().
 * Clears the httpOnly cookie so middleware stops treating the user as logged in.
 */
export async function clearSessionCookie() {
  await fetch('/api/auth/logout', { method: 'POST' })
}