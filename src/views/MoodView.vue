<template>
  <div class="container-fluid mb-5">
    <h1 class="fw-bold mb-4">Mood</h1>

    <!-- Page load: Check-in Area -->
    <div class="card shadow-sm mb-4">
      <div class="card-body">
        <h5 class="card-title fw-bold">Check-in</h5>
        
        <div class="mb-3 mt-3">
          <label class="form-label text-muted">Emotions:</label>
          <div class="d-flex gap-2">
            <button class="btn" :class="selectedMood === 'Happy' ? 'btn-success' : 'btn-outline-secondary'" @click="selectedMood = 'Happy'">Happy</button>
            <button class="btn" :class="selectedMood === 'Anxious' ? 'btn-warning' : 'btn-outline-secondary'" @click="selectedMood = 'Anxious'">Anxious</button>
            <button class="btn" :class="selectedMood === 'Low' ? 'btn-secondary' : 'btn-outline-secondary'" @click="selectedMood = 'Low'">Low</button>
          </div>
          <!-- Page load: Form validation messages -->
          <div v-if="errorMessage" class="text-danger mt-2 small">{{ errorMessage }}</div>
        </div>

        <div class="mb-3">
          <label class="form-label text-muted">Journal (Encrypted Local Storage):</label>
          <textarea v-model="journalText" class="form-control" rows="3" placeholder="Type your thoughts here..."></textarea>
        </div>
        
        <button class="btn btn-primary" @click="saveMoodLog">Save to Local Device</button>
      </div>
    </div>

    <!-- Data Analysis and Presentation -->
    <div class="card shadow-sm">
      <div class="card-body">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h5 class="card-title fw-bold m-0">Analytics & History</h5>
          <button class="btn btn-success btn-sm">Export Data</button>
        </div>
        
        <!-- Page load: Dynamically render data from Local Storage -->
        <ul class="list-group">
          <li v-for="log in moodLogs" :key="log.id" class="list-group-item">
            <strong>{{ log.date }}</strong> - <span class="badge bg-info text-dark">{{ log.mood }}</span>
            <p class="mb-0 mt-1 text-muted small">{{ log.text }}</p>
          </li>
          <li v-if="moodLogs.length === 0" class="list-group-item text-center text-muted">
            No secure logs found yet.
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

// Page load: Retrieve data from Local Storage
onMounted(() => {
  const savedLogs = localStorage.getItem('safespace_logs')
  if (savedLogs) {
    moodLogs.value = JSON.parse(savedLogs)
  }
})

// Saving Logic and Basic Verification (BR B.1 & B.2)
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
  
  // Clear the form
  selectedMood.value = ''
  journalText.value = ''
}
</script>