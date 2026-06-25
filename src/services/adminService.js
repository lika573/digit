import { collection, query, where, getDocs, doc, updateDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase'
import { DEVELOPER_STATUS, ROLES } from '../utils/roles'

export async function fetchPendingDevelopers() {
  const q = query(
    collection(db, 'users'),
    where('role', '==', ROLES.DEVELOPER),
    where('developerRequestStatus', '==', DEVELOPER_STATUS.PENDING),
  )
  const snap = await getDocs(q)
  return snap.docs.map(d => ({ id: d.id, ...d.data() }))
}

export async function approveDeveloper(uid) {
  await updateDoc(doc(db, 'users', uid), {
    developerRequestStatus: DEVELOPER_STATUS.APPROVED,
    approvedAt: serverTimestamp(),
  })
}

export async function rejectDeveloper(uid) {
  await updateDoc(doc(db, 'users', uid), {
    developerRequestStatus: DEVELOPER_STATUS.REJECTED,
    rejectedAt: serverTimestamp(),
  })
}

export async function fetchApprovedDevelopers(categoryId) {
  let q = query(
    collection(db, 'users'),
    where('role', '==', ROLES.DEVELOPER),
    where('developerRequestStatus', '==', DEVELOPER_STATUS.APPROVED),
  )
  const snap = await getDocs(q)
  let devs = snap.docs.map(d => ({ id: d.id, ...d.data() }))
  if (categoryId) {
    devs = devs.filter(d => Array.isArray(d.categories) && d.categories.includes(categoryId))
  }
  return devs
}
