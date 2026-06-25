/**
 * Seed script: creates a sample approved developer in the emulators.
 * Usage: node scripts/seed-developer.mjs
 */
import { initializeApp } from 'firebase/app'
import { getAuth, createUserWithEmailAndPassword, connectAuthEmulator } from 'firebase/auth'
import { getFirestore, doc, setDoc, connectFirestoreEmulator } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: 'demo-key',
  authDomain: 'demo-digit.firebaseapp.com',
  projectId: 'demo-digit',
  storageBucket: 'demo-digit.appspot.com',
  messagingSenderId: '000000000000',
  appId: '1:000000000000:web:0000000000000000',
}

const app = initializeApp(firebaseConfig, 'seed-developer')
const auth = getAuth(app)
const db   = getFirestore(app)

connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
connectFirestoreEmulator(db, '127.0.0.1', 8080)

const DEV_EMAIL    = 'developer@digit.ge'
const DEV_PASSWORD = 'Dev123456!'
const DEV_NAME     = 'გიორგი ბერიძე'

try {
  const { user } = await createUserWithEmailAndPassword(auth, DEV_EMAIL, DEV_PASSWORD)
  await setDoc(doc(db, 'users', user.uid), {
    uid: user.uid,
    email: DEV_EMAIL,
    displayName: DEV_NAME,
    role: 'developer',
    bio: 'Full-stack developer 5+ წლის გამოცდილებით. ვმუშაობ React, Node.js და Firebase-ზე.',
    experienceYears: 5,
    categories: ['website', 'mobile-app'],
    developerRequestStatus: 'approved',
    ratingAvg: 4.7,
    ratingCount: 12,
    earnings: 1200,
    createdAt: new Date().toISOString(),
  })
  console.log(`✅ Developer created: ${DEV_EMAIL} / ${DEV_PASSWORD}`)
} catch (err) {
  if (err.code === 'auth/email-already-in-use') {
    console.log('ℹ️  Developer already exists.')
  } else {
    console.error('❌ Error:', err.message)
    process.exit(1)
  }
}
process.exit(0)
