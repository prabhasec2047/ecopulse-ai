import {
  collection, addDoc, query, orderBy, limit,
  getDocs, serverTimestamp, Timestamp,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'

export type CoachRole = 'user' | 'assistant'

export type CoachMessage = {
  id: string
  role: CoachRole
  content: string
  createdAt: Timestamp | null
}

const HISTORY_LIMIT = 100

export async function loadCoachHistory(uid: string): Promise<CoachMessage[]> {
  const ref = collection(db, 'users', uid, 'coachMessages')
  const q = query(ref, orderBy('createdAt', 'asc'), limit(HISTORY_LIMIT))
  const snap = await getDocs(q)

  return snap.docs.map(d => ({
    id: d.id,
    role: d.data().role,
    content: d.data().content,
    createdAt: d.data().createdAt ?? null,
  }))
}

export async function saveCoachMessage(uid: string, role: CoachRole, content: string) {
  const ref = collection(db, 'users', uid, 'coachMessages')
  await addDoc(ref, {
    role,
    content,
    createdAt: serverTimestamp(),
  })
}