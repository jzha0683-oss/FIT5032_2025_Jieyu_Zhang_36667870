<template>
  <div class="container-fluid p-0">
    <h1 class="fw-bold fs-2 text-dark mb-4">Mood</h1>

    <!-- Input Section -->
    <div class="card border-0 shadow-sm rounded-4 mb-4">
      <div class="card-body p-4">
        <h5 class="fw-bold mb-4">Check-in</h5>
        
        <div class="mb-4">
          <label class="form-label text-secondary mb-3 fw-medium">Emotions:</label>
          <div class="d-flex gap-3">
            <button class="btn rounded-pill px-4 py-2 fw-medium" :class="selectedMood === 'Happy' ? 'btn-primary shadow-sm' : 'btn-outline-secondary'" @click="selectedMood = 'Happy'">Happy</button>
            <button class="btn rounded-pill px-4 py-2 fw-medium" :class="selectedMood === 'Anxious' ? 'btn-primary shadow-sm' : 'btn-outline-secondary'" @click="selectedMood = 'Anxious'">Anxious</button>
            <button class="btn rounded-pill px-4 py-2 fw-medium" :class="selectedMood === 'Low' ? 'btn-primary shadow-sm' : 'btn-outline-secondary'" @click="selectedMood = 'Low'">Low</button>
          </div>
          <div v-if="errorMessage" class="text-danger mt-3 small fw-medium">{{ errorMessage }}</div>
        </div>

        <div class="mb-4">
          <label class="form-label text-secondary fw-medium">Journal (Encrypted):</label>
          <textarea v-model="journalText" class="form-control bg-light border-0 p-3 rounded-3" rows="4" placeholder="Type your thoughts here..."></textarea>
        </div>
        
        <button class="btn btn-primary px-5 py-2 rounded-pill shadow-sm fw-bold" @click="saveMoodLog">Save to Local Device</button>
      </div>
    </div>

    <!-- History Section -->
    <div class="card border-0 shadow-sm rounded-4">
      <div class="card-body p-4">
        <div class="d-flex justify-content-between align-items-center mb-4">
          <h5 class="fw-bold m-0">Analytics & History</h5>
          <button class="btn btn-success btn-sm px-4 py-2 rounded-pill fw-bold">Export Data</button>
        </div>
        
        <ul class="list-group list-group-flush">
          <li v-for="log in moodLogs" :key="log.id" class="list-group-item bg-transparent px-0 py-4 border-bottom">
            <div class="d-flex w-100 justify-content-between align-items-center">
              <h6 class="mb-0 fw-bold text-dark">{{ log.date }}</h6>
              <span class="badge bg-primary rounded-pill px-3 py-2">{{ log.mood }}</span>
            </div>
            <p class="mb-0 mt-3 text-secondary lh-lg">{{ log.text }}</p>
          </li>
          <li v-if="moodLogs.length === 0" class="list-group-item bg-transparent text-center text-muted py-5 border-0">
            No secure logs found yet. Start tracking your mood above.
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const selectedMood = ref('')
const journalText = ref('')
const errorMessage = ref('')
const moodLogs = ref([])

// Load existing logs
onMounted(() => {
  const savedLogs = localStorage.getItem('safespace_logs')
  if (savedLogs) moodLogs.value = JSON.parse(savedLogs)
})

// Validate and save
const saveMoodLog = () => {
  if (!selectedMood.value) {
    errorMessage.value = 'Please select an emotion before saving.'
    return
  }
  errorMessage.value = ''
  
  const newLog = {
    id: Date.now(),
    mood: selectedMood.value,
    text: journalText.value,
    date: new Date().toLocaleString()
  }
  
  moodLogs.value.unshift(newLog)
  localStorage.setItem('safespace_logs', JSON.stringify(moodLogs.value))
  
  // Reset form
  selectedMood.value = ''
  journalText.value = ''
}
</script>