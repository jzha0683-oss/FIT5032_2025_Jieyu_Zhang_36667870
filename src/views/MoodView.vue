<template>
  <div class="container-fluid p-0">
    <h1 class="fw-bold fs-2 text-dark mb-4">Mood (Private Log)</h1>

    <div class="card border-0 shadow-sm rounded-4 mb-4">
      <div class="card-body p-4">
        <h5 class="fw-bold mb-4">Check-in</h5>
        
        <div class="mb-4" role="group" aria-labelledby="emotion-label">
          <p id="emotion-label" class="form-label text-secondary mb-3 fw-medium">Emotions:</p>
          <div class="d-flex gap-3 flex-wrap">
            <button type="button" class="btn rounded-pill px-4 py-2 fw-medium" :class="selectedMood === 'Happy' ? 'btn-primary shadow-sm' : 'btn-outline-secondary'" :aria-pressed="selectedMood === 'Happy'" @click="selectedMood = 'Happy'">Happy</button>
            <button type="button" class="btn rounded-pill px-4 py-2 fw-medium" :class="selectedMood === 'Anxious' ? 'btn-primary shadow-sm' : 'btn-outline-secondary'" :aria-pressed="selectedMood === 'Anxious'" @click="selectedMood = 'Anxious'">Anxious</button>
            <button type="button" class="btn rounded-pill px-4 py-2 fw-medium" :class="selectedMood === 'Low' ? 'btn-primary shadow-sm' : 'btn-outline-secondary'" :aria-pressed="selectedMood === 'Low'" @click="selectedMood = 'Low'">Low</button>
          </div>
          <div v-if="errorMessage" class="text-danger mt-3 small fw-medium" role="alert">{{ errorMessage }}</div>
        </div>

        <div class="mb-4">
          <label for="mood-journal" class="form-label text-secondary fw-medium">Journal (Cloud Protected Storage):</label>
          <textarea id="mood-journal" v-model="journalText" class="form-control bg-light border-0 p-3 rounded-3" rows="4" placeholder="Type your thoughts here..."></textarea>
        </div>
        
        <button type="button" class="btn btn-primary px-5 py-2 rounded-pill shadow-sm fw-bold" :disabled="isSaving" @click="saveMoodLog">
          {{ isSaving ? 'Saving...' : isOnline ? 'Secure Save' : 'Save Offline' }}
        </button>
      </div>
    </div>

    <div v-if="offlineDrafts.length > 0" class="card border-0 shadow-sm rounded-4 mb-4">
      <div class="card-body p-4">
        <div class="d-flex flex-column flex-lg-row justify-content-between gap-3 align-items-lg-center">
          <div>
            <h5 class="fw-bold mb-2">Offline Draft Queue</h5>
            <p class="text-secondary small mb-0">{{ offlineDrafts.length }} private mood check-in{{ offlineDrafts.length === 1 ? '' : 's' }} saved locally while offline.</p>
          </div>
          <button type="button" class="btn btn-success rounded-pill px-4 fw-bold" :disabled="!isOnline || isSyncing" @click="syncOfflineDrafts">
            {{ isSyncing ? 'Syncing...' : 'Sync to Cloud' }}
          </button>
        </div>
      </div>
    </div>

    <div class="card border-0 shadow-sm rounded-4 mb-4">
      <div class="card-body p-4">
        <h5 class="fw-bold mb-2">Email Support Summary</h5>
        <p class="text-secondary small mb-4">Send your mood history as a CSV attachment to a counsellor or support contact.</p>
        <div class="row g-3 align-items-end">
          <div class="col-12 col-lg-8">
            <label for="support-email" class="form-label text-secondary fw-medium">Counsellor Email</label>
            <input id="support-email" v-model.trim="supportEmail" type="email" class="form-control bg-light border-0 p-3 rounded-3" placeholder="counsellor@example.org" autocomplete="email">
          </div>
          <div class="col-12 col-lg-4">
            <button type="button" class="btn btn-dark w-100 py-3 rounded-3 fw-bold" :disabled="isEmailing || moodLogs.length === 0" @click="sendSupportSummary">
              {{ isEmailing ? 'Sending...' : 'Send CSV Attachment' }}
            </button>
          </div>
        </div>
        <div v-if="emailMessage" class="text-success small fw-bold mt-3" role="status">{{ emailMessage }}</div>
      </div>
    </div>

    <div class="card border-0 shadow-sm rounded-4">
      <div class="card-body p-4">
        <div class="d-flex justify-content-between align-items-center mb-4">
          <h5 class="fw-bold m-0">Personal History</h5>
          <button type="button" class="btn btn-outline-primary btn-sm rounded-pill px-4 fw-bold" :disabled="moodLogs.length === 0" @click="exportMoodLogs">
            Export CSV
          </button>
        </div>
        
        <ul class="list-group list-group-flush">
          <li v-for="log in moodLogs" :key="log.id" class="list-group-item bg-transparent px-0 py-4 border-bottom">
            <div class="d-flex w-100 justify-content-between align-items-center">
              <h6 class="mb-0 fw-bold text-dark">{{ log.date }}</h6>
              <span class="badge bg-primary rounded-pill px-3 py-2">{{ log.mood }}</span>
            </div>
            <p class="mb-0 mt-3 text-secondary lh-lg">{{ log.text }}</p>
          </li>
          <li v-if="isLoading" class="list-group-item bg-transparent text-center text-muted py-5 border-0">
            Loading your private cloud logs...
          </li>
          <li v-else-if="moodLogs.length === 0" class="list-group-item bg-transparent text-center text-muted py-5 border-0">
            No secure logs found yet. Start tracking your mood above.
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { secureLoadSession } from '../utils/security'
import { createMoodLog, fetchMoodLogs } from '../services/dataService'
import { buildCsv, csvToBase64, downloadCsv } from '../utils/exportCsv'

const selectedMood = ref('')
const journalText = ref('')
const errorMessage = ref('')
const moodLogs = ref([])
const currentUser = ref(null)
const isLoading = ref(true)
const isSaving = ref(false)
const isEmailing = ref(false)
const isOnline = ref(navigator.onLine)
const isSyncing = ref(false)
const offlineDrafts = ref([])
const supportEmail = ref('')
const emailMessage = ref('')

const sanitizeHTML = (str) => {
  return str.replace(/[&<>'"]/g, 
    tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
  )
}

const offlineStorageKey = () => `safespace_offline_mood_${currentUser.value?.uid || 'anonymous'}`

const loadOfflineDrafts = () => {
  const rawDrafts = localStorage.getItem(offlineStorageKey())
  offlineDrafts.value = rawDrafts ? JSON.parse(rawDrafts) : []
}

const saveOfflineDrafts = () => {
  localStorage.setItem(offlineStorageKey(), JSON.stringify(offlineDrafts.value))
}

const updateOnlineStatus = () => {
  isOnline.value = navigator.onLine
}

onMounted(async () => {
  window.addEventListener('online', updateOnlineStatus)
  window.addEventListener('offline', updateOnlineStatus)
  currentUser.value = secureLoadSession('safespace_session')
  if (!currentUser.value?.uid) {
    errorMessage.value = 'Please log in again before saving mood logs.'
    isLoading.value = false
    return
  }

  loadOfflineDrafts()

  try {
    moodLogs.value = await fetchMoodLogs(currentUser.value.uid)
  } catch (error) {
    errorMessage.value = `Could not load mood logs: ${error.message}`
  } finally {
    isLoading.value = false
  }
})

onUnmounted(() => {
  window.removeEventListener('online', updateOnlineStatus)
  window.removeEventListener('offline', updateOnlineStatus)
})

const saveMoodLog = async () => {
  if (!selectedMood.value) {
    errorMessage.value = 'Please select an emotion before saving.'
    return
  }
  errorMessage.value = ''
  
  const sanitizedText = sanitizeHTML(journalText.value)

  if (!isOnline.value) {
    const offlineLog = {
      id: `offline-${Date.now()}`,
      mood: selectedMood.value,
      text: sanitizedText,
      date: new Date().toLocaleString(),
      offline: true
    }
    offlineDrafts.value.unshift(offlineLog)
    saveOfflineDrafts()
    moodLogs.value.unshift(offlineLog)
    selectedMood.value = ''
    journalText.value = ''
    return
  }
  
  try {
    isSaving.value = true
    const newLog = await createMoodLog({
      user: currentUser.value,
      mood: selectedMood.value,
      text: sanitizedText
    })
    moodLogs.value.unshift(newLog)
    selectedMood.value = ''
    journalText.value = ''
  } catch (error) {
    errorMessage.value = `Could not save mood log: ${error.message}`
  } finally {
    isSaving.value = false
  }
}

const syncOfflineDrafts = async () => {
  if (!isOnline.value || offlineDrafts.value.length === 0) return

  try {
    isSyncing.value = true
    const draftsToSync = [...offlineDrafts.value].reverse()
    for (const draft of draftsToSync) {
      await createMoodLog({
        user: currentUser.value,
        mood: draft.mood,
        text: draft.text
      })
    }
    offlineDrafts.value = []
    saveOfflineDrafts()
    moodLogs.value = await fetchMoodLogs(currentUser.value.uid)
  } catch (error) {
    errorMessage.value = `Could not sync offline drafts: ${error.message}`
  } finally {
    isSyncing.value = false
  }
}

const exportMoodLogs = () => {
  downloadCsv({
    filename: `safespace-mood-logs-${currentUser.value.username}.csv`,
    columns: [
      { key: 'date', label: 'Date' },
      { key: 'mood', label: 'Mood' },
      { key: 'text', label: 'Journal' }
    ],
    rows: moodLogs.value
  })
}

const moodExportColumns = [
  { key: 'date', label: 'Date' },
  { key: 'mood', label: 'Mood' },
  { key: 'text', label: 'Journal' }
]

const sendSupportSummary = async () => {
  errorMessage.value = ''
  emailMessage.value = ''

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(supportEmail.value)) {
    errorMessage.value = 'Please enter a valid counsellor email address.'
    return
  }

  const sendEmailUrl = import.meta.env.VITE_SEND_SUPPORT_EMAIL_URL
  if (!sendEmailUrl) {
    errorMessage.value = 'Missing VITE_SEND_SUPPORT_EMAIL_URL. Deploy the email function and add its URL to .env.local.'
    return
  }

  const filename = `safespace-mood-logs-${currentUser.value.username}.csv`
  const csv = buildCsv({ columns: moodExportColumns, rows: moodLogs.value })

  try {
    isEmailing.value = true
    const response = await fetch(sendEmailUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        to: supportEmail.value,
        subject: `SafeSpace mood summary for ${currentUser.value.username}`,
        text: 'A SafeSpace user has shared their mood log summary as a CSV attachment.',
        attachmentName: filename,
        attachmentContent: csvToBase64(csv)
      })
    })

    const result = await response.json()
    if (!response.ok) {
      throw new Error(result.error || 'Email request failed')
    }

    emailMessage.value = result.messageId
      ? `Email accepted by SendGrid. Message ID: ${result.messageId}. Check Inbox, Spam, Promotions, and SendGrid Activity.`
      : 'Email accepted by SendGrid. Check Inbox, Spam, Promotions, and SendGrid Activity.'
  } catch (error) {
    errorMessage.value = `Could not send support email: ${error.message}`
  } finally {
    isEmailing.value = false
  }
}
</script>
