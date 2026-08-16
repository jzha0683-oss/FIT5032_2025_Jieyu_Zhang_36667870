<template>
  <div class="container-fluid p-0">
    <div class="mb-5">
      <h1 class="fw-bold fs-2 text-dark">Home Dashboard</h1>
      <p class="text-secondary fs-5">Welcome back, {{ currentUser?.username || 'Student' }}. Secure and confidential access.</p>
    </div>

    <div class="row g-4 mb-4">
      <div class="col-12 col-md-4">
        <div class="card border-0 shadow-sm rounded-4 h-100">
          <div class="card-body p-4">
            <p class="text-secondary small fw-bold mb-2">PRIVATE LOGS</p>
            <div class="display-6 fw-bold">{{ moodLogs.length }}</div>
          </div>
        </div>
      </div>
      <div class="col-12 col-md-4">
        <div class="card border-0 shadow-sm rounded-4 h-100">
          <div class="card-body p-4">
            <p class="text-secondary small fw-bold mb-2">COMMUNITY POSTS</p>
            <div class="display-6 fw-bold">{{ communityPosts.length }}</div>
          </div>
        </div>
      </div>
      <div class="col-12 col-md-4">
        <div class="card border-0 shadow-sm rounded-4 h-100">
          <div class="card-body p-4">
            <p class="text-secondary small fw-bold mb-2">SUPPORT CLINICS</p>
            <div class="display-6 fw-bold">{{ clinics.length }}</div>
          </div>
        </div>
      </div>
    </div>

    <div class="row g-4 mb-4">
      <div class="col-12 col-xl-8">
        <div class="card border-0 shadow-sm rounded-4 h-100">
          <div class="card-body p-4">
            <div class="d-flex justify-content-between align-items-start gap-3 mb-4">
              <div>
                <h5 class="fw-bold mb-1">Mood Trends</h5>
                <p class="text-secondary small mb-0">Interactive Firestore chart from your private check-ins.</p>
              </div>
              <button type="button" class="btn btn-outline-secondary btn-sm rounded-pill px-3" :aria-pressed="selectedMood === ''" @click="selectedMood = ''">All</button>
            </div>

            <div v-if="moodLogs.length === 0" class="bg-light rounded-3 d-flex align-items-center justify-content-center chart-empty">
              <span class="text-muted fs-6">No mood data yet. Add a check-in to build your chart.</span>
            </div>
            <div v-else class="chart-panel">
              <button
                v-for="item in moodChart"
                :key="item.mood"
                type="button"
                class="chart-row"
                :class="{ active: selectedMood === item.mood }"
                :aria-label="`Filter mood chart by ${item.mood}, ${item.count} check-ins`"
                :aria-pressed="selectedMood === item.mood"
                @click="selectedMood = selectedMood === item.mood ? '' : item.mood"
              >
                <span class="chart-label">{{ item.mood }}</span>
                <span class="chart-track">
                  <span class="chart-bar" :style="{ width: `${item.percent}%` }"></span>
                </span>
                <span class="chart-count">{{ item.count }}</span>
              </button>
            </div>

            <div v-if="filteredLogs.length > 0" class="mt-4">
              <h6 class="fw-bold mb-3">Recent Check-ins</h6>
              <div v-for="log in filteredLogs.slice(0, 3)" :key="log.id" class="border-top py-3">
                <div class="d-flex justify-content-between gap-3">
                  <span class="fw-bold">{{ log.mood }}</span>
                  <span class="text-secondary small">{{ log.date }}</span>
                </div>
                <p class="text-secondary small mb-0 mt-2">{{ log.text }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="col-12 col-xl-4">
        <div class="card border-0 shadow-sm rounded-4 h-100">
          <div class="card-body p-4">
            <h5 class="fw-bold mb-4">Relief Tools</h5>
            <div class="d-grid gap-3">
              <router-link class="btn btn-light border py-3 text-start fs-6 shadow-sm rounded-3" to="/mood">Mood Check-in</router-link>
              <router-link class="btn btn-light border py-3 text-start fs-6 shadow-sm rounded-3" to="/community">Peer Support</router-link>
              <router-link class="btn btn-light border py-3 text-start fs-6 shadow-sm rounded-3" to="/help">Find Help Nearby</router-link>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="card border-0 shadow-sm rounded-4">
      <div class="card-body p-4">
        <h5 class="fw-bold mb-4">Support Clinics</h5>
        <div class="table-responsive">
          <table class="table table-borderless align-middle m-0">
            <caption class="visually-hidden">Support clinics preview</caption>
            <thead class="text-muted border-bottom">
              <tr>
                <th class="py-3 fw-semibold">CLINIC</th>
                <th class="py-3 fw-semibold">TYPE</th>
                <th class="py-3 fw-semibold">SUBURB</th>
                <th class="py-3 fw-semibold">ACTION</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="clinic in clinics.slice(0, 5)" :key="clinic.id" class="border-bottom">
                <td class="py-4 fw-medium text-dark">{{ clinic.name }}</td>
                <td class="py-4 text-secondary">{{ clinic.type || 'Support' }}</td>
                <td class="py-4 text-secondary">{{ clinic.suburb || 'N/A' }}</td>
                <td class="py-4">
                  <router-link class="text-decoration-none text-primary fw-medium" to="/help">View Map</router-link>
                </td>
              </tr>
              <tr v-if="clinics.length === 0">
                <td colspan="4" class="text-center text-muted py-5">No clinics available yet.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { fetchClinics, fetchCommunityPosts, fetchMoodLogs } from '../services/dataService'
import { secureLoadSession } from '../utils/security'

const currentUser = ref(null)
const moodLogs = ref([])
const communityPosts = ref([])
const clinics = ref([])
const selectedMood = ref('')

onMounted(async () => {
  currentUser.value = secureLoadSession('safespace_session')
  if (!currentUser.value?.uid) return

  const [logs, posts, clinicRows] = await Promise.all([
    fetchMoodLogs(currentUser.value.uid),
    fetchCommunityPosts(),
    fetchClinics()
  ])

  moodLogs.value = logs
  communityPosts.value = posts
  clinics.value = clinicRows
})

const moodChart = computed(() => {
  const counts = moodLogs.value.reduce((summary, log) => {
    summary[log.mood] = (summary[log.mood] || 0) + 1
    return summary
  }, {})
  const max = Math.max(1, ...Object.values(counts))

  return ['Happy', 'Anxious', 'Low'].map((mood) => ({
    mood,
    count: counts[mood] || 0,
    percent: ((counts[mood] || 0) / max) * 100
  }))
})

const filteredLogs = computed(() =>
  selectedMood.value ? moodLogs.value.filter((log) => log.mood === selectedMood.value) : moodLogs.value
)
</script>

<style scoped>
.chart-empty {
  min-height: 260px;
  border: 1px dashed #cbd5e1;
}

.chart-panel {
  display: grid;
  gap: 16px;
}

.chart-row {
  display: grid;
  grid-template-columns: 80px 1fr 40px;
  align-items: center;
  gap: 12px;
  width: 100%;
  border: 0;
  background: #f8fafc;
  border-radius: 8px;
  padding: 14px 16px;
  text-align: left;
}

.chart-row.active {
  outline: 2px solid #2563eb;
}

.chart-label,
.chart-count {
  font-weight: 700;
  color: #0f172a;
}

.chart-track {
  height: 16px;
  background: #e2e8f0;
  border-radius: 999px;
  overflow: hidden;
}

.chart-bar {
  display: block;
  height: 100%;
  min-width: 4px;
  background: #2563eb;
  border-radius: 999px;
}
</style>
