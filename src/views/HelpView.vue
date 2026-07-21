<template>
  <div class="container-fluid p-0">
    <h1 class="fw-bold fs-2 text-dark mb-4">Help & Support</h1>

    <div class="row g-4 mb-4">
      <!-- Rating Feature for BR C.3 -->
      <div class="col-12 col-xl-4">
        <div class="card border-0 shadow-sm rounded-4 h-100">
          <div class="card-body p-4 text-center">
            <h5 class="fw-bold mb-3">Rate Campus Clinic</h5>
            
            <div class="display-4 fw-bold text-dark mb-2">{{ averageRating }}</div>
            <div class="text-warning fs-4 mb-2">★★★★★</div>
            <p class="text-secondary small mb-4">Based on {{ totalRatings }} reviews</p>
            
            <div class="d-flex justify-content-center gap-2 mb-3">
              <button class="btn btn-outline-warning rounded-circle" style="width: 45px; height: 45px;" v-for="star in 5" :key="star" @click="submitRating(star)">
                {{ star }}
              </button>
            </div>
            <p class="small text-muted m-0">Click a number to submit your rating</p>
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

// BR C.3: Aggregated Rating Logic
const ratingsList = ref([5, 4, 5, 4]) // Mock initial ratings

onMounted(() => {
  const savedRatings = localStorage.getItem('safespace_ratings')
  if (savedRatings) {
    ratingsList.value = JSON.parse(savedRatings)
  }
})

const totalRatings = computed(() => ratingsList.value.length)

const averageRating = computed(() => {
  if (ratingsList.value.length === 0) return 0
  const sum = ratingsList.value.reduce((acc, curr) => acc + curr, 0)
  return (sum / ratingsList.value.length).toFixed(1)
})

const submitRating = (score) => {
  ratingsList.value.push(score)
  localStorage.setItem('safespace_ratings', JSON.stringify(ratingsList.value))
  alert(`Thank you! You rated ${score} stars.`)
}
</script>