import { doc, updateDoc, increment, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase'

export async function updateDeveloperProfile(uid, { bio, experienceYears, categories }) {
  await updateDoc(doc(db, 'users', uid), {
    bio,
    experienceYears: Number(experienceYears),
    categories,
    updatedAt: serverTimestamp(),
  })
}

export async function updateDeveloperEarnings(uid, amount) {
  await updateDoc(doc(db, 'users', uid), {
    earnings: increment(amount),
  })
}
