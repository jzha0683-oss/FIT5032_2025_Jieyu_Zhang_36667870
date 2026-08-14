import { onRequest } from 'firebase-functions/v2/https'
import { initializeApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import cors from 'cors'

initializeApp()

const allowCors = cors({ origin: true })
const db = getFirestore()

const sendJson = (handler) => (req, res) => {
  allowCors(req, res, async () => {
    if (req.method !== 'GET') {
      res.status(405).json({ error: 'Method not allowed' })
      return
    }

    try {
      await handler(req, res)
    } catch (error) {
      console.error('SafeSpace API error:', error)
      res.status(500).json({ error: 'Unable to complete request' })
    }
  })
}

const mapDocs = (snapshot) =>
  snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data()
  }))

export const publicClinics = onRequest({ region: 'us-central1' }, sendJson(async (req, res) => {
  const snapshot = await db.collection('clinics').get()
  res.status(200).json({
    count: snapshot.size,
    clinics: mapDocs(snapshot)
  })
}))

export const publicResources = onRequest({ region: 'us-central1' }, sendJson(async (req, res) => {
  const snapshot = await db.collection('resources').get()
  res.status(200).json({
    count: snapshot.size,
    resources: mapDocs(snapshot)
  })
}))

export const supportStats = onRequest({ region: 'us-central1' }, sendJson(async (req, res) => {
  const [users, clinics, resources, posts, moodLogs] = await Promise.all([
    db.collection('users').get(),
    db.collection('clinics').get(),
    db.collection('resources').get(),
    db.collection('communityPosts').get(),
    db.collection('moodLogs').get()
  ])

  res.status(200).json({
    users: users.size,
    clinics: clinics.size,
    resources: resources.size,
    communityPosts: posts.size,
    moodLogs: moodLogs.size
  })
}))
