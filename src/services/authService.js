import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile
} from 'firebase/auth'
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'
import { auth, db } from './firebase'
import { secureSave, secureSaveSession } from '../utils/security'

const SESSION_KEY = 'safespace_session'

const buildFallbackAlias = (email) => email?.split('@')[0] || 'Student'

const toSessionUser = (firebaseUser, profile = {}) => ({
  uid: firebaseUser.uid,
  username: profile.username || firebaseUser.displayName || buildFallbackAlias(firebaseUser.email),
  email: firebaseUser.email,
  role: profile.role || 'student',
  status: profile.status || 'active'
})

export const persistSession = (sessionUser) => {
  secureSaveSession(SESSION_KEY, sessionUser)
  secureSave(SESSION_KEY, sessionUser)
}

export const clearSession = () => {
  sessionStorage.removeItem(SESSION_KEY)
  localStorage.removeItem(SESSION_KEY)
}

export const getUserProfile = async (uid) => {
  const snapshot = await getDoc(doc(db, 'users', uid))
  return snapshot.exists() ? snapshot.data() : null
}

export const registerWithEmail = async ({ email, password, username }) => {
  const credential = await createUserWithEmailAndPassword(auth, email, password)
  await updateProfile(credential.user, { displayName: username })

  const profile = {
    username,
    email,
    role: 'student',
    status: 'active',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  }

  await setDoc(doc(db, 'users', credential.user.uid), profile)
  const sessionUser = toSessionUser(credential.user, profile)
  persistSession(sessionUser)
  return sessionUser
}

export const loginWithEmail = async ({ email, password }) => {
  const credential = await signInWithEmailAndPassword(auth, email, password)
  const profile = await getUserProfile(credential.user.uid)
  const sessionUser = toSessionUser(credential.user, profile || {})
  persistSession(sessionUser)
  return sessionUser
}

export const logoutUser = async () => {
  await signOut(auth)
  clearSession()
}

export const waitForAuthReady = () =>
  new Promise((resolve) => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      unsubscribe()

      if (!firebaseUser) {
        clearSession()
        resolve(null)
        return
      }

      const profile = await getUserProfile(firebaseUser.uid)
      const sessionUser = toSessionUser(firebaseUser, profile || {})
      persistSession(sessionUser)
      resolve(sessionUser)
    })
  })
