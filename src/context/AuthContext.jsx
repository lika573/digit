import { createContext, useContext, useEffect, useState } from 'react'
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth'
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore'
import { auth, db } from '../firebase'
import { ROLES, DEVELOPER_STATUS, isBootstrapManager } from '../utils/roles'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]         = useState(null)
  const [profile, setProfile]   = useState(null)
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser)
        setLoading(false)
        try {
          const snap = await getDoc(doc(db, 'users', firebaseUser.uid))
          setProfile(snap.exists() ? snap.data() : null)
        } catch (err) {
          console.error('Failed to load user profile:', err)
          setProfile(null)
        }
      } else {
        setUser(null)
        setProfile(null)
        setLoading(false)
      }
    })
    return unsub
  }, [])

  async function login(email, password) {
    return signInWithEmailAndPassword(auth, email, password)
  }

  async function logout() {
    await signOut(auth)
  }

  async function registerCustomer({ email, password, displayName }) {
    const { user: newUser } = await createUserWithEmailAndPassword(auth, email, password)
    await updateProfile(newUser, { displayName })

    const role = isBootstrapManager(email) ? ROLES.MANAGER : ROLES.CUSTOMER
    const profileData = {
      uid: newUser.uid,
      email,
      displayName,
      role,
      createdAt: serverTimestamp(),
    }
    await setDoc(doc(db, 'users', newUser.uid), profileData)
    setProfile(profileData)
    return newUser
  }

  async function registerDeveloper({ email, password, displayName, bio, experienceYears, categories }) {
    const { user: newUser } = await createUserWithEmailAndPassword(auth, email, password)
    await updateProfile(newUser, { displayName })

    const role = isBootstrapManager(email) ? ROLES.MANAGER : ROLES.DEVELOPER
    const profileData = {
      uid: newUser.uid,
      email,
      displayName,
      role,
      bio,
      experienceYears: Number(experienceYears),
      categories,
      developerRequestStatus: DEVELOPER_STATUS.PENDING,
      ratingAvg: 0,
      ratingCount: 0,
      earnings: 0,
      createdAt: serverTimestamp(),
    }
    await setDoc(doc(db, 'users', newUser.uid), profileData)
    setProfile(profileData)
    return newUser
  }

  async function refreshProfile() {
    if (!user) return
    const snap = await getDoc(doc(db, 'users', user.uid))
    setProfile(snap.exists() ? snap.data() : null)
  }

  return (
    <AuthContext.Provider value={{ user, profile, loading, login, logout, registerCustomer, registerDeveloper, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
