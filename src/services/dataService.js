import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where
} from 'firebase/firestore'
import { db } from './firebase'

const toMillis = (value) => {
  if (!value) return 0
  if (typeof value === 'number') return value
  if (typeof value.toMillis === 'function') return value.toMillis()
  return 0
}

const mapSnapshot = (snapshot) =>
  snapshot.docs.map((document) => ({
    id: document.id,
    ...document.data()
  }))

export const createMoodLog = async ({ user, mood, text }) => {
  const createdAtMillis = Date.now()
  const payload = {
    userId: user.uid,
    username: user.username,
    mood,
    text,
    date: new Date(createdAtMillis).toLocaleString(),
    createdAtMillis,
    createdAt: serverTimestamp()
  }

  const reference = await addDoc(collection(db, 'moodLogs'), payload)
  return { id: reference.id, ...payload }
}

export const fetchMoodLogs = async (uid) => {
  const snapshot = await getDocs(query(collection(db, 'moodLogs'), where('userId', '==', uid)))
  return mapSnapshot(snapshot).sort((a, b) => toMillis(b.createdAtMillis) - toMillis(a.createdAtMillis))
}

export const createCommunityPost = async ({ user, text }) => {
  const createdAtMillis = Date.now()
  const payload = {
    userId: user.uid,
    author: user.username,
    role: user.role,
    text,
    date: new Date(createdAtMillis).toLocaleString(),
    createdAtMillis,
    createdAt: serverTimestamp(),
    likes: [],
    replies: []
  }

  const reference = await addDoc(collection(db, 'communityPosts'), payload)
  return { id: reference.id, ...payload }
}

export const fetchCommunityPosts = async () => {
  const snapshot = await getDocs(collection(db, 'communityPosts'))
  return mapSnapshot(snapshot)
    .sort((a, b) => toMillis(b.createdAtMillis) - toMillis(a.createdAtMillis))
    .map((post) => ({
      ...post,
      likes: post.likes || [],
      replies: post.replies || []
    }))
}

export const updateCommunityPost = (postId, updates) =>
  updateDoc(doc(db, 'communityPosts', postId), {
    ...updates,
    updatedAt: serverTimestamp()
  })

export const deleteCommunityPost = (postId) => deleteDoc(doc(db, 'communityPosts', postId))

export const fetchClinics = async () => {
  const snapshot = await getDocs(collection(db, 'clinics'))
  return mapSnapshot(snapshot).sort((a, b) => (a.name || '').localeCompare(b.name || ''))
}

export const fetchResources = async () => {
  const snapshot = await getDocs(collection(db, 'resources'))
  return mapSnapshot(snapshot).sort((a, b) => (a.title || '').localeCompare(b.title || ''))
}

export const fetchRatings = async (clinicId) => {
  const snapshot = await getDocs(query(collection(db, 'ratings'), where('clinicId', '==', clinicId)))
  return mapSnapshot(snapshot)
}

export const fetchUserRating = async ({ clinicId, uid }) => {
  const snapshot = await getDoc(doc(db, 'ratings', `${clinicId}_${uid}`))
  return snapshot.exists() ? snapshot.data() : null
}

export const saveClinicRating = async ({ clinicId, user, score }) => {
  const payload = {
    clinicId,
    userId: user.uid,
    username: user.username,
    score,
    updatedAt: serverTimestamp()
  }

  await setDoc(doc(db, 'ratings', `${clinicId}_${user.uid}`), payload, { merge: true })
  return payload
}

export const fetchUsers = async () => {
  const snapshot = await getDocs(collection(db, 'users'))
  return mapSnapshot(snapshot).sort((a, b) => (a.username || '').localeCompare(b.username || ''))
}

export const fetchAdminDashboardStats = async () => {
  const [users, posts, moodLogs, clinics, resources, ratings, emailRequests] = await Promise.all([
    getDocs(collection(db, 'users')),
    getDocs(collection(db, 'communityPosts')),
    getDocs(collection(db, 'moodLogs')),
    getDocs(collection(db, 'clinics')),
    getDocs(collection(db, 'resources')),
    getDocs(collection(db, 'ratings')),
    getDocs(collection(db, 'emailRequests'))
  ])

  const userRows = mapSnapshot(users)
  const roleCounts = userRows.reduce((summary, user) => {
    const role = user.role || 'unknown'
    summary[role] = (summary[role] || 0) + 1
    return summary
  }, {})

  return {
    users: users.size,
    communityPosts: posts.size,
    moodLogs: moodLogs.size,
    clinics: clinics.size,
    resources: resources.size,
    ratings: ratings.size,
    emailRequests: emailRequests.size,
    roleCounts
  }
}
