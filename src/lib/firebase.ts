/**
 * firebase.ts
 * Initialises the Firebase app and exports the Auth and Firestore
 * singletons used across the entire application.
 *
 * getApps() guard prevents re-initialisation during Next.js hot-reload
 * in development, where this module may be evaluated more than once.
 *
 * All config values are read from environment variables so secrets are
 * never hard-coded or committed to version control.
 */

import { initializeApp, getApps } from 'firebase/app'
import { getAuth }      from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey:            process.env.NEXT_PUBLIC_FIREBASE_API_KEY!,
  authDomain:        process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN!,
  projectId:         process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!,
  storageBucket:     process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET!,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID!,
  appId:             process.env.NEXT_PUBLIC_FIREBASE_APP_ID!,
}

// Initialise once; reuse the existing app on subsequent module evaluations
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0]

export const auth = getAuth(app)      // Firebase Authentication instance
export const db   = getFirestore(app) // Firestore database instance
export default app