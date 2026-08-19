import { onRequest } from 'firebase-functions/v2/https'
import { defineSecret } from 'firebase-functions/params'
import { initializeApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import cors from 'cors'

initializeApp()

const allowCors = cors({ origin: true })
const db = getFirestore()
const SENDGRID_API_KEY = defineSecret('SENDGRID_API_KEY')
const SAFESPACE_EMAIL_FROM = defineSecret('SAFESPACE_EMAIL_FROM')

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

export const sendSupportEmail = onRequest({
  region: 'us-central1',
  secrets: [SENDGRID_API_KEY, SAFESPACE_EMAIL_FROM]
}, (req, res) => {
  allowCors(req, res, async () => {
    if (req.method !== 'POST') {
      res.status(405).json({ error: 'Method not allowed' })
      return
    }

    const apiKey = SENDGRID_API_KEY.value()
    const fromEmail = SAFESPACE_EMAIL_FROM.value()

    if (!apiKey || !fromEmail) {
      res.status(500).json({ error: 'Email service is not configured' })
      return
    }

    const { to, subject, text, attachmentName, attachmentContent } = req.body || {}
    if (!to || !subject || !text || !attachmentName || !attachmentContent) {
      res.status(400).json({ error: 'Missing required email fields' })
      return
    }

    try {
      const { default: sendgrid } = await import('@sendgrid/mail')
      sendgrid.setApiKey(apiKey)
      await sendgrid.send({
        to,
        from: fromEmail,
        subject,
        text,
        attachments: [
          {
            content: attachmentContent,
            filename: attachmentName,
            type: 'text/csv',
            disposition: 'attachment'
          }
        ]
      })

      await db.collection('emailRequests').add({
        to,
        subject,
        attachmentName,
        status: 'sent',
        createdAt: new Date()
      })

      res.status(200).json({ status: 'sent' })
    } catch (error) {
      console.error('Error sending support email:', error)
      res.status(500).json({ error: 'Unable to send email' })
    }
  })
})
