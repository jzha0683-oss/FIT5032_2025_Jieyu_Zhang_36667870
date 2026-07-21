<template>
  <div class="container-fluid p-0">
    <div class="mb-5">
      <h1 class="fw-bold fs-2 text-dark">Account</h1>
      <p class="text-secondary fs-6 mt-2">Manage your secure setup and privacy controls.</p>
    </div>

    <div class="row g-4 mb-4">
      <div class="col-12 col-xl-6">
        <div class="card border-0 shadow-sm rounded-4 h-100">
          <div class="card-body p-4">
            <h5 class="fw-bold mb-4">Profile Status</h5>
            
            <div v-if="currentUser">
              <p class="text-success mb-2 fw-bold fs-5">Status: Logged In</p>
              <p class="text-secondary mb-2 fs-6">User: {{ currentUser.username }}</p>
              <p class="text-secondary mb-4 fs-6">
                Role: <span class="badge bg-dark px-3 py-2 ms-2">{{ currentUser.role.toUpperCase() }}</span>
              </p>
              <button class="btn btn-outline-danger px-5 py-2 rounded-pill fw-bold" @click="logout">Logout</button>
            </div>
          </div>
        </div>
      </div>

      <div class="col-12 col-xl-6">
        <div class="card border-0 shadow-sm rounded-4 h-100">
          <div class="card-body p-4">
            <h5 class="fw-bold mb-4">Privacy Controls</h5>
            <button class="btn btn-outline-danger px-5 py-3 rounded-4 fw-bold w-100" @click="wipeData">Wipe Local Data</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const currentUser = ref(null)

onMounted(() => {
  const user = localStorage.getItem('safespace_user')
  if (user) currentUser.value = JSON.parse(user)
})

const logout = () => {
  localStorage.removeItem('safespace_user')
  router.push('/login')
}

const wipeData = () => {
  if(confirm('Wipe all local logs? This cannot be undone.')){
    localStorage.removeItem('safespace_logs')
    localStorage.removeItem('safespace_ratings')
    alert('Local data wiped completely.')
  }
}
</script>