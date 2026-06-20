/**
 * useStore.ts
 * Global Zustand store for EcoPulse AI.
 *
 * Persists to localStorage via the 'persist' middleware so state
 * survives page refreshes. On login, hydrateFromFirestore() overwrites
 * local state with the user's server-side data so the account's real
 * data always wins over whatever was cached in the browser.
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CarbonTwinData, Challenge, DiaryEntry, UserHabits } from '@/types'
import {
  loadUserDoc, loadChallenges, loadDiaryEntries,
  saveHabits, saveCarbonTwin, savePoints, saveAchievements, saveStreak,
  addChallengeDoc, completeChallengeDoc, addDiaryEntryDoc,
} from '@/lib/user-data'

interface AppState {
  // ── Auth ──────────────────────────────────────────────────────────
  user: { uid: string; email: string; displayName: string } | null

  // ── Carbon data ───────────────────────────────────────────────────
  habits:      UserHabits | null
  carbonTwin:  CarbonTwinData | null

  // ── Gamification ──────────────────────────────────────────────────
  challenges:    Challenge[]
  diaryEntries:  DiaryEntry[]
  streak:        { current: number; best: number; lastDate: string }
  achievements:  string[]
  points:        number

  // ── Hydration flag — true once Firestore data has been loaded ─────
  hydrated: boolean

  // ── Actions ───────────────────────────────────────────────────────
  setUser:              (user: AppState['user']) => void
  setHabits:            (habits: UserHabits) => void
  setCarbonTwin:        (data: CarbonTwinData) => void
  addChallenge:         (c: Challenge) => void
  completeChallenge:    (id: string) => void
  addDiaryEntry:        (e: DiaryEntry) => void
  addAchievement:       (badge: string) => void
  updateStreak:         () => void
  hydrateFromFirestore: (uid: string) => Promise<void>
  reset:                () => void
}

const initialState = {
  user: null, habits: null, carbonTwin: null,
  challenges: [], diaryEntries: [], achievements: [],
  streak: { current: 0, best: 0, lastDate: '' },
  points: 0,
  hydrated: false,
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...initialState,

      setUser: (user) => set({ user }),

      // Saves habits locally and syncs to Firestore in the background
      setHabits: (habits) => {
        set({ habits })
        const uid = get().user?.uid
        if (uid) saveHabits(uid, habits).catch(console.error)
      },

      // Saves carbon twin locally and syncs to Firestore in the background
      setCarbonTwin: (carbonTwin) => {
        set({ carbonTwin })
        const uid = get().user?.uid
        if (uid) saveCarbonTwin(uid, carbonTwin).catch(console.error)
      },

      // Appends a new challenge and persists it to Firestore
      addChallenge: (c) => {
        set(s => ({ challenges: [...s.challenges, c] }))
        const uid = get().user?.uid
        if (uid) addChallengeDoc(uid, c).catch(console.error)
      },

      // Marks challenge complete, adds its points, and syncs both to Firestore
      completeChallenge: (id) => {
        set(s => ({
          challenges: s.challenges.map(c => c.id === id ? { ...c, completed: true } : c),
          points: s.points + (s.challenges.find(c => c.id === id)?.points ?? 0),
        }))
        const uid = get().user?.uid
        if (uid) {
          completeChallengeDoc(uid, id).catch(console.error)
          savePoints(uid, get().points).catch(console.error)
        }
      },

      // Prepends entry to diary (newest-first) and syncs to Firestore
      addDiaryEntry: (e) => {
        set(s => ({ diaryEntries: [e, ...s.diaryEntries] }))
        const uid = get().user?.uid
        if (uid) addDiaryEntryDoc(uid, e).catch(console.error)
      },

      // Adds badge only if not already earned (deduplication guard)
      addAchievement: (badge) => {
        set(s => ({
          achievements: s.achievements.includes(badge)
            ? s.achievements
            : [...s.achievements, badge],
        }))
        const uid = get().user?.uid
        if (uid) saveAchievements(uid, get().achievements).catch(console.error)
      },

      /**
       * updateStreak
       * Called after any challenge is completed.
       * - If last action was yesterday → increment streak
       * - If last action was today → no change (idempotent)
       * - Otherwise → reset to 1 (streak broken)
       */
      updateStreak: () => {
        set(s => {
          const today     = new Date().toISOString().split('T')[0]
          const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]

          if (s.streak.lastDate === today) return s // already updated today

          const newCurrent = s.streak.lastDate === yesterday
            ? s.streak.current + 1  // consecutive day
            : 1                      // streak reset

          return {
            streak: {
              current:  newCurrent,
              best:     Math.max(newCurrent, s.streak.best),
              lastDate: today,
            },
          }
        })
        const uid = get().user?.uid
        if (uid) saveStreak(uid, get().streak).catch(console.error)
      },

      /**
       * hydrateFromFirestore
       * Called once right after setUser on login.
       * Fetches the user's full data from Firestore in parallel and
       * overwrites local state so server data always takes precedence
       * over stale localStorage cache.
       */
      hydrateFromFirestore: async (uid: string) => {
        try {
          const [userDoc, challenges, diaryEntries] = await Promise.all([
            loadUserDoc(uid),
            loadChallenges(uid),
            loadDiaryEntries(uid),
          ])
          set({
            habits:       userDoc.habits,
            carbonTwin:   userDoc.carbonTwin,
            streak:       userDoc.streak,
            achievements: userDoc.achievements,
            points:       userDoc.points,
            challenges,
            diaryEntries,
            hydrated:     true,
          })
        } catch (err) {
          console.error('Failed to hydrate from Firestore:', err)
          set({ hydrated: true }) // mark hydrated even on error so UI unblocks
        }
      },

      // Clears all state — called on sign-out
      reset: () => set(initialState),
    }),
    { name: 'ecopulse-store' } // localStorage key
  )
)