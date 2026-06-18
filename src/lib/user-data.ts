import {
  doc, getDoc, setDoc, updateDoc,
  collection, getDocs, addDoc, query, orderBy,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import type { CarbonTwinData, Challenge, DiaryEntry, UserHabits } from '@/types'

export type UserDocData = {
  habits: UserHabits | null
  carbonTwin: CarbonTwinData | null
  streak: { current: number; best: number; lastDate: string }
  achievements: string[]
  points: number
}

const DEFAULT_USER_DOC: UserDocData = {
  habits: null,
  carbonTwin: null,
  streak: { current: 0, best: 0, lastDate: '' },
  achievements: [],
  points: 0,
}

/**
 * Loads the main user document. If it doesn't exist yet (first-ever login),
 * creates it with sensible defaults so subsequent updateDoc calls don't fail.
 */
export async function loadUserDoc(uid: string): Promise<UserDocData> {
  const ref = doc(db, 'users', uid)
  const snap = await getDoc(ref)

  if (!snap.exists()) {
    await setDoc(ref, DEFAULT_USER_DOC, { merge: true })
    return DEFAULT_USER_DOC
  }

  const data = snap.data()
  return {
    habits: data.habits ?? null,
    carbonTwin: data.carbonTwin ?? null,
    streak: data.streak ?? DEFAULT_USER_DOC.streak,
    achievements: data.achievements ?? [],
    points: data.points ?? 0,
  }
}

export async function saveHabits(uid: string, habits: UserHabits) {
  await setDoc(doc(db, 'users', uid), { habits }, { merge: true })
}

export async function saveCarbonTwin(uid: string, carbonTwin: CarbonTwinData) {
  await setDoc(doc(db, 'users', uid), { carbonTwin }, { merge: true })
}

export async function savePoints(uid: string, points: number) {
  await updateDoc(doc(db, 'users', uid), { points })
}

export async function saveAchievements(uid: string, achievements: string[]) {
  await updateDoc(doc(db, 'users', uid), { achievements })
}

export async function saveStreak(uid: string, streak: UserDocData['streak']) {
  await updateDoc(doc(db, 'users', uid), { streak })
}

// ---------- Challenges subcollection ----------

export async function loadChallenges(uid: string): Promise<Challenge[]> {
  const ref = collection(db, 'users', uid, 'challenges')
  const snap = await getDocs(ref)
  return snap.docs.map(d => ({ ...(d.data() as Challenge), id: d.id }))
}

export async function addChallengeDoc(uid: string, challenge: Challenge) {
  // Use the challenge's own id as the Firestore doc id so completeChallengeDoc
  // can target it directly without a query.
  await setDoc(doc(db, 'users', uid, 'challenges', challenge.id), challenge)
}

export async function completeChallengeDoc(uid: string, challengeId: string) {
  await updateDoc(doc(db, 'users', uid, 'challenges', challengeId), { completed: true })
}

// ---------- Diary subcollection ----------

export async function loadDiaryEntries(uid: string): Promise<DiaryEntry[]> {
  const ref = collection(db, 'users', uid, 'diaryEntries')
  const q = query(ref, orderBy('date', 'desc'))
  const snap = await getDocs(q)
  return snap.docs.map(d => ({ ...(d.data() as DiaryEntry), id: d.id }))
}

export async function addDiaryEntryDoc(uid: string, entry: DiaryEntry) {
  const ref = collection(db, 'users', uid, 'diaryEntries')
  await addDoc(ref, entry)
}