import {
  collection, addDoc, doc, updateDoc, serverTimestamp, runTransaction,
} from 'firebase/firestore'
import { db } from '../firebase'

export async function submitRating({ orderId, developerId, rating, review }) {
  await runTransaction(db, async (tx) => {
    const devRef   = doc(db, 'users', developerId)
    const orderRef = doc(db, 'orders', orderId)

    const devSnap = await tx.get(devRef)
    if (!devSnap.exists()) throw new Error('Developer not found')

    const { ratingAvg = 0, ratingCount = 0 } = devSnap.data()
    const newCount = ratingCount + 1
    const newAvg   = ((ratingAvg * ratingCount) + rating) / newCount

    tx.update(devRef, {
      ratingAvg:   newAvg,
      ratingCount: newCount,
    })

    tx.update(orderRef, {
      rating,
      review,
      ratedAt: serverTimestamp(),
    })
  })

  await addDoc(collection(db, 'ratings'), {
    orderId,
    developerId,
    rating,
    review,
    createdAt: serverTimestamp(),
  })
}
