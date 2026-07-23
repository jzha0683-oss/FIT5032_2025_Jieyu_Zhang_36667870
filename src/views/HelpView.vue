<template>
  <div class="container-fluid p-0">
    <h1 class="fw-bold fs-2 text-dark mb-4">Help & Support</h1>

    <div class="row g-4 mb-4">
      <!-- Rating Feature -->
      <div class="col-12 col-xl-4">
        <div class="card border-0 shadow-sm rounded-4 h-100">
          <div class="card-body p-4 text-center">
            <h5 class="fw-bold mb-3">Rate Campus Clinic</h5>
            
            <div class="display-4 fw-bold text-dark mb-2">{{ averageRating }}</div>
            <div class="text-warning fs-4 mb-2">★★★★★</div>
            <p class="text-secondary small mb-4">Based on {{ totalRatings }} user reviews</p>
            
            <div class="bg-light p-3 rounded-3 mb-3">
              <p class="small text-muted mb-2" v-if="userCurrentScore">You rated this: {{ userCurrentScore }} stars. Update your rating below:</p>
              <p class="small text-muted mb-2" v-else>Submit your rating:</p>
              
              <div class="d-flex justify-content-center gap-2">
                <button class="btn rounded-circle fw-bold" 
                        :class="userCurrentScore === star ? 'btn-warning text-white' : 'btn-outline-warning'" 
                        style="width: 45px; height: 45px;" 
                        v-for="star in 5" :key="star" 
                        @click="submitRating(star)">
                  {{ star }}
                </button>
              </div>
            </div>
            
          </div>
        </div>
      </div>

      <!-- Map Area -->
      <div class="col-12 col-xl-8">
        <div class="card border-0 shadow-sm rounded-4 h-100">
          <div class="card-body p-4">
            <h5 class="fw-bold mb-4">Find Clinics</h5>
            <div class="mb-4">
              <input type="text" class="form-control bg-light border-0 rounded-pill px-4 py-3" placeholder="Search clinics, keywords...">
            </div>
            <div class="bg-light rounded-4 d-flex align-items-center justify-content-center w-100" style="height: 300px; border: 1px dashed #cbd5e1;">
              <span class="text-muted fs-4 fw-medium">Map API Integration Pending</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { secureSave, secureLoad, secureLoadSession } from '../utils/security'

const ratingsDict = ref({})
const currentUser = ref(null)

onMounted(() => {
  currentUser.value = secureLoadSession('safespace_session')
  const savedRatings = secureLoad('safespace_ratings_dict')
  if (savedRatings) {
    ratingsDict.value = savedRatings
  }
})

const totalRatings = computed(() => Object.keys(ratingsDict.value).length)

const averageRating = computed(() => {
  const scores = Object.values(ratingsDict.value)
  if (scores.length === 0) return "0.0"
  const sum = scores.reduce((acc, curr) => acc + curr, 0)
  return (sum / scores.length).toFixed(1)
})

const userCurrentScore = computed(() => {
  if(currentUser.value && ratingsDict.value[currentUser.value.username]) {
    return ratingsDict.value[currentUser.value.username]
  }
  return null
})

const submitRating = (score) => {
  ratingsDict.value[currentUser.value.username] = score
  secureSave('safespace_ratings_dict', ratingsDict.value)
}
</script>