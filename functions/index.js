import { onRequest } from 'firebase-functions/v2/https'
import { initializeApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import cors from 'cors'

initializeApp()

const allowCors = cors({ origin: true })
const db = getFirestore()

export const countBooks = onRequest({ region: 'us-central1' }, (req, res) => {
  allowCors(req, res, async () => {
    if (req.method !== 'GET') {
      res.status(405).json({ error: 'Method not allowed' })
      return
    }

    try {
      const snapshot = await db.collection('books').get()
      res.status(200).json({
        count: snapshot.size,
      })
    } catch (error) {
      console.error('Error counting books:', error)
      res.status(500).json({
        error: 'Unable to count books',
      })
    }
  })
})
