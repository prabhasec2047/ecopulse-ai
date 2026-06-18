import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CarbonTwinData, Challenge, DiaryEntry, UserHabits } from '@/types'
import {
  loadUserDoc, loadChallenges, loadDiaryEntries,
  saveHabits, saveCarbonTwin, savePoints, saveAchievements, saveStreak,
  addChallengeDoc, completeChallengeDoc, addDiaryEntryDoc,
} from '@/lib/user-data'

interface AppState {
  user: { uid: string; email: string; displayName: string } | null
  habits: UserHabits | null
  carbonTwin: CarbonTwinData | null
  challenges: Challenge[]
  diaryEntries: DiaryEntry[]
  streak: { current: number; best: number; lastDate: string }
  achievements: string[]
  points: number
  hydrated: boolean

  setUser: (user: AppState['user']) => void
  setHabits: (habits: UserHabits) => void
  setCarbonTwin: (data: CarbonTwinData) => void
  addChallenge: (c: Challenge) => void
  completeChallenge: (id: string) => void
  addDiaryEntry: (e: DiaryEntry) => void
  addAchievement: (badge: string) => void
  updateStreak: () => void
  hydrateFromFirestore: (uid: string) => Promise<void>
  reset: () => void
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

      setHabits: (habits) => {
        set({ habits })
        const uid = get().user?.uid
        if (uid) saveHabits(uid, habits).catch(console.error)
      },

      setCarbonTwin: (carbonTwin) => {
        set({ carbonTwin })
        const uid = get().user?.uid
        if (uid) saveCarbonTwin(uid, carbonTwin).catch(console.error)
      },

      addChallenge: (c) => {
        set(s => ({ challenges: [...s.challenges, c] }))
        const uid = get().user?.uid
        if (uid) addChallengeDoc(uid, c).catch(console.error)
      },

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

      addDiaryEntry: (e) => {
        set(s => ({ diaryEntries: [e, ...s.diaryEntries] }))
        const uid = get().user?.uid
        if (uid) addDiaryEntryDoc(uid, e).catch(console.error)
      },

      addAchievement: (badge) => {
        set(s => ({
          achievements: s.achievements.includes(badge)
            ? s.achievements
            : [...s.achievements, badge]
        }))
        const uid = get().user?.uid
        if (uid) saveAchievements(uid, get().achievements).catch(console.error)
      },

      updateStreak: () => {
        set(s => {
          const today = new Date().toISOString().split('T')[0]
          const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]
          if (s.streak.lastDate === today) return s
          const newCurrent = s.streak.lastDate === yesterday ? s.streak.current + 1 : 1
          return {
            streak: {
              current: newCurrent,
              best: Math.max(newCurrent, s.streak.best),
              lastDate: today,
            }
          }
        })
        const uid = get().user?.uid
        if (uid) saveStreak(uid, get().streak).catch(console.error)
      },

      /**
       * Call this once right after setUser, on login. Pulls everything from
       * Firestore and overwrites local state, so the account's real data
       * (not whatever was last in this browser's localStorage) wins.
       */
      hydrateFromFirestore: async (uid: string) => {
        try {
          const [userDoc, challenges, diaryEntries] = await Promise.all([
            loadUserDoc(uid),
            loadChallenges(uid),
            loadDiaryEntries(uid),
          ])
          set({
            habits: userDoc.habits,
            carbonTwin: userDoc.carbonTwin,
            streak: userDoc.streak,
            achievements: userDoc.achievements,
            points: userDoc.points,
            challenges,
            diaryEntries,
            hydrated: true,
          })
        } catch (err) {
          console.error('Failed to hydrate from Firestore:', err)
          set({ hydrated: true })
        }
      },

      reset: () => set(initialState),
    }),
    { name: 'ecopulse-store' }
  )
)