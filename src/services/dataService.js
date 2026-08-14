import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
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
