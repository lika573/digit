/**
 * Seed script: creates a manager user in the Firebase Auth + Firestore emulators.
 * Usage: node scripts/seed-admin.mjs
 * Requires emulators to be running (firebase emulators:start)
 */
import { initializeApp } from 'firebase/app'
import { getAuth, createUserWithEmailAndPassword, connectAuthEmulator } from 'firebase/auth'
import { getFirestore, doc, setDoc, connectFirestoreEmulator, serverTimestamp } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: 'demo-key',
  authDomain: 'demo-digit.firebaseapp.com',
  projectId: 'demo-digit',
  storageBucket: 'demo-digit.appspot.com',
  messagingSenderId: '000000000000',
  appId: '1:000000000000:web:0000000000000000',
}

const app = initializeApp(firebaseConfig, 'seed-admin')
const auth = getAuth(app)
const db   = getFirestore(app)

connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
connectFirestoreEmulator(db, '127.0.0.1', 8080)

const MANAGER_EMAIL    = 'manager@digit.ge'
const MANAGER_PASSWORD = 'Manager123!'
const MANAGER_NAME     = 'მენეჯერი DIGIT'

try {
  const { user } = await createUserWithEmailAndPassword(auth, MANAGER_EMAIL, MANAGER_PASSWORD)
  await setDoc(doc(db, 'users', user.uid), {
    uid: user.uid,
    email: MANAGER_EMAIL,
    displayName: MANAGER_NAME,
    role: 'manager',
    createdAt: new Date().toISOString(),
  })
  console.log(`✅ Manager created: ${MANAGER_EMAIL} / ${MANAGER_PASSWORD}`)
} catch (err) {
  if (err.code === 'auth/email-already-in-use') {
    console.log('ℹ️  Manager already exists.')
  } else {
    console.error('❌ Error:', err.message)
    process.exit(1)
  }
}
process.exit(0)
