<template>
  <div class="container-fluid p-0">
    <h1 class="fw-bold fs-2 text-dark mb-4">Help & Support</h1>

    <div class="row g-4 mb-4">
      <div class="col-12 col-xl-4">
        <div class="card border-0 shadow-sm rounded-4 h-100">
          <div class="card-body p-4 text-center">
            <h5 class="fw-bold mb-3">Rate Support Clinic</h5>
            <label for="rating-clinic" class="visually-hidden">Clinic to rate</label>
            <select id="rating-clinic" v-model="selectedClinicId" class="form-select bg-light border-0 rounded-3 mb-3" @change="loadRatings">
              <option v-for="clinic in clinics" :key="clinic.id" :value="clinic.id">
                {{ clinic.name }}
              </option>
            </select>

            <div class="display-4 fw-bold text-dark mb-2">{{ averageRating }}</div>
            <div class="text-warning fs-4 mb-2" aria-label="Clinic rating stars">5-star rating</div>
            <p class="text-secondary small mb-4">Based on {{ totalRatings }} user reviews</p>

            <div class="bg-light p-3 rounded-3 mb-3">
              <p class="small text-muted mb-2" v-if="userCurrentScore">You rated this: {{ userCurrentScore }} stars. Update your rating below:</p>
              <p class="small text-muted mb-2" v-else>Submit your rating:</p>

              <div class="d-flex justify-content-center gap-2">
                <button
                  type="button"
                  class="btn rounded-circle fw-bold"
                  :class="userCurrentScore === star ? 'btn-warning text-white' : 'btn-outline-warning'"
                  style="width: 45px; height: 45px;"
                  v-for="star in 5"
                  :key="star"
                  :aria-label="`Rate selected clinic ${star} star${star === 1 ? '' : 's'}`"
                  :aria-pressed="userCurrentScore === star"
                  @click="submitRating(star)"
                >
                  {{ star }}
                </button>
              </div>
            </div>

          </div>
        </div>
      </div>

      <div class="col-12 col-xl-8">
        <div class="card border-0 shadow-sm rounded-4 h-100">
          <div class="card-body p-4">
            <h5 class="fw-bold mb-4">Find Clinics</h5>
            <div class="mb-4">
              <label for="clinic-keyword-search" class="visually-hidden">Search clinics and keywords</label>
              <input id="clinic-keyword-search" v-model.trim="clinicSearch" type="search" class="form-control bg-light border-0 rounded-pill px-4 py-3" placeholder="Search clinics, keywords...">
            </div>
            <p class="text-secondary small mb-3">
              Use the search box to narrow clinics by city, country, service type, or address. The same filtered clinics are shown on the map and in the directory.
            </p>
            <ClinicMap :clinics="filteredClinics" />
          </div>
        </div>
      </div>
    </div>

    <div class="card border-0 shadow-sm rounded-4 mb-4">
      <div class="card-body p-4">
        <div class="d-flex justify-content-between align-items-start gap-3 mb-3">
          <div>
            <h5 class="fw-bold mb-1">Clinic Directory</h5>
            <p class="text-secondary small mb-0">Search, sort, and filter youth-friendly support services. Rows include local and international clinic examples for demonstration.</p>
          </div>
          <button type="button" class="btn btn-outline-primary btn-sm rounded-pill px-4 fw-bold" :disabled="clinics.length === 0" @click="exportClinics">
            Export CSV
          </button>
        </div>
        <InteractiveDataTable title="Clinics" :columns="clinicColumns" :rows="filteredClinics" />
      </div>
    </div>

    <div class="card border-0 shadow-sm rounded-4">
      <div class="card-body p-4">
        <div class="d-flex justify-content-between align-items-start gap-3 mb-3">
          <div>
            <h5 class="fw-bold mb-1">Support Resources</h5>
            <p class="text-secondary small mb-0">Browse mental health resources and emergency support information. These are guidance links and crisis contacts, separate from clinic locations.</p>
          </div>
          <button type="button" class="btn btn-outline-primary btn-sm rounded-pill px-4 fw-bold" :disabled="resources.length === 0" @click="exportResources">
            Export CSV
          </button>
        </div>
        <InteractiveDataTable title="Resources" :columns="resourceColumns" :rows="resources" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import ClinicMap from '../components/ClinicMap.vue'
import InteractiveDataTable from '../components/InteractiveDataTable.vue'
import { secureLoadSession } from '../utils/security'
import {
  fetchClinics,
  fetchRatings,
  fetchResources,
  fetchUserRating,
  saveClinicRating
} from '../services/dataService'
import { downloadCsv } from '../utils/exportCsv'

const clinics = ref([])
const resources = ref([])
const ratings = ref([])
const currentUser = ref(null)
const selectedClinicId = ref('')
const userCurrentScore = ref(null)
const clinicSearch = ref('')

const clinicColumns = [
  { key: 'name', label: 'Clinic' },
  { key: 'type', label: 'Type' },
  { key: 'suburb', label: 'Suburb' },
  { key: 'address', label: 'Address' },
  { key: 'isFree', label: 'Free', boolean: true },
  { key: 'confidential', label: 'Confidential', boolean: true }
]

const resourceColumns = [
  { key: 'title', label: 'Title' },
  { key: 'category', label: 'Category' },
  { key: 'audience', label: 'Audience' },
  { key: 'summary', label: 'Summary' },
  { key: 'url', label: 'URL', url: true },
  { key: 'isEmergency', label: 'Emergency', boolean: true }
]

const normalise = (value) => String(value ?? '').toLowerCase()

const filteredClinics = computed(() => {
  const needle = normalise(clinicSearch.value)
  if (!needle) return clinics.value

  return clinics.value.filter((clinic) =>
    [clinic.name, clinic.type, clinic.suburb, clinic.address, clinic.isFree ? 'free' : 'paid', clinic.confidential ? 'confidential' : '']
      .some((value) => normalise(value).includes(needle))
  )
})

onMounted(async () => {
  currentUser.value = secureLoadSession('safespace_session')
  clinics.value = await fetchClinics()
  resources.value = await fetchResources()

  if (clinics.value.length > 0) {
    selectedClinicId.value = clinics.value[0].id
    await loadRatings()
  }
})

const totalRatings = computed(() => ratings.value.length)

const averageRating = computed(() => {
  const scores = ratings.value.map((rating) => Number(rating.score))
  if (scores.length === 0) return '0.0'
  const sum = scores.reduce((acc, curr) => acc + curr, 0)
  return (sum / scores.length).toFixed(1)
})

const loadRatings = async () => {
  if (!selectedClinicId.value) return

  ratings.value = await fetchRatings(selectedClinicId.value)
  if (currentUser.value?.uid) {
    const userRating = await fetchUserRating({
      clinicId: selectedClinicId.value,
      uid: currentUser.value.uid
    })
    userCurrentScore.value = userRating?.score || null
  }
}

const submitRating = async (score) => {
  if (!selectedClinicId.value || !currentUser.value?.uid) return

  await saveClinicRating({
    clinicId: selectedClinicId.value,
    user: currentUser.value,
    score
  })
  userCurrentScore.value = score
  await loadRatings()
}

const exportClinics = () => {
  downloadCsv({
    filename: 'safespace-clinics.csv',
    columns: clinicColumns,
    rows: clinics.value
  })
}

const exportResources = () => {
  downloadCsv({
    filename: 'safespace-resources.csv',
    columns: resourceColumns,
    rows: resources.value
  })
}
</script>
