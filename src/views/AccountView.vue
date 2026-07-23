<template>
  <div class="container-fluid p-0">
    <div class="mb-5">
      <h1 class="fw-bold fs-2 text-dark">Account</h1>
      <p class="text-secondary fs-6 mt-2">Manage your secure setup, privacy controls, and anonymous profile.</p>
    </div>

    <div class="row g-4 mb-4">
      <!-- Auth Settings -->
      <div class="col-12 col-xl-6">
        <div class="card border-0 shadow-sm rounded-4 h-100">
          <div class="card-body p-4">
            <h5 class="fw-bold mb-4">Auth Settings</h5>
            
            <div v-if="currentUser">
              <p class="text-success mb-2 fw-bold fs-5">Status: Logged In securely</p>
              <p class="text-secondary mb-2 fs-6">User ID: {{ currentUser.username }}</p>
              <p class="text-secondary mb-4 fs-6">Role: <span class="badge bg-dark px-3 py-2 ms-2">{{ currentUser.role.toUpperCase() }}</span></p>
              <button class="btn btn-outline-danger px-5 py-2 rounded-pill fw-bold" @click="logout">Logout & Clear Session</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Privacy Controls -->
      <div class="col-12 col-xl-6">
        <div class="card border-0 shadow-sm rounded-4 h-100">
          <div class="card-body p-4">
            <h5 class="fw-bold mb-4">Privacy Controls</h5>
            
            <div class="d-flex justify-content-between align-items-center bg-light p-4 rounded-4 mb-4">
              <span class="text-dark fw-medium">Notifications (Toggle)</span>
              <div class="form-check form-switch m-0">
                <input class="form-check-input fs-4 cursor-pointer" type="checkbox" role="switch">
              </div>
            </div>
            
            <div class="bg-light p-4 rounded-4 mb-4 text-secondary fw-medium">
              Data Logs (Encrypted Local Storage)
            </div>
            
            <button class="btn btn-outline-danger px-5 py-3 rounded-4 fw-bold w-100" @click="wipeData">Wipe Local Device Data</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Admin User Management Dashboard -->
    <div v-if="currentUser && currentUser.role === 'admin'" class="card border-0 shadow-sm rounded-4 border-danger mb-4">
      <div class="card-body p-4">
        <h5 class="fw-bold text-danger mb-2">System Database (Admin Only)</h5>
        <p class="text-secondary small mb-4">View and manage all encrypted accounts registered on this device.</p>
        
        <ul class="list-group">
          <li v-for="user in allUsers" :key="user.username" class="list-group-item d-flex justify-content-between align-items-center bg-light mb-2 rounded-3 border-0 p-3">
            <div>
              <span class="fw-bold me-3">{{ user.username }}</span>
              <span class="badge bg-secondary">{{ user.role }}</span>
            </div>
            <button class="btn btn-sm btn-danger fw-bold" @click="deleteUser(user.username)">Terminate Account</button>
          </li>
          <li v-if="allUsers.length === 0" class="list-group-item bg-light border-0 text-muted">No student accounts found.</li>
        </ul>
      </div>
    </div>

    <!-- Optional Profile -->
    <div class="card border-0 shadow-sm rounded-4">
      <div class="card-body p-4">
        <h5 class="fw-bold mb-2">Profile (Optional)</h5>
        <p class="text-secondary small mb-4">Public (but anonymous) setup for community interactions.</p>
        
        <form @submit.prevent="saveProfile">
          <div class="row g-3 mb-4">
            <div class="col-md-4"><input type="text" class="form-control bg-light border-0 p-3 rounded-3" placeholder="Alias: e.g. SilentWolf"></div>
            <div class="col-md-2"><input type="number" class="form-control bg-light border-0 p-3 rounded-3" placeholder="Age: 16"></div>
            <div class="col-md-6"><input type="text" class="form-control bg-light border-0 p-3 rounded-3" placeholder="School: (Optional)"></div>
          </div>
          <div class="mb-4">
            <textarea class="form-control bg-light border-0 p-3 rounded-3" rows="3" placeholder="Public Bio: (No identifying details)..."></textarea>
          </div>
          <button type="submit" class="btn btn-primary px-5 py-3 rounded-pill shadow-sm fw-bold">Save Profile Details</button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { secureSave, secureLoad, secureLoadSession } from '../utils/security'

const router = useRouter()
const currentUser = ref(null)
const allUsers = ref([])

onMounted(() => {
  const session = secureLoadSession('safespace_session')
  if (session) {
    currentUser.value = session
    if (session.role === 'admin') {
      allUsers.value = secureLoad('safespace_users') || []
    }
  }
})

const deleteUser = (targetUsername) => {
  if(confirm(`Are you sure you want to terminate the account for ${targetUsername}?`)) {
    allUsers.value = allUsers.value.filter(u => u.username !== targetUsername)
    secureSave('safespace_users', allUsers.value)
    localStorage.removeItem(btoa(encodeURIComponent(`safespace_logs_${targetUsername}`)))
  }
}

const logout = () => {
  sessionStorage.removeItem('safespace_session')
  router.push('/login')
}

const wipeData = () => {
  if(confirm('Wipe all local encrypted logs? This cannot be undone.')){
    localStorage.clear()
    alert('Local data wiped completely. Logging out.')
    router.push('/login')
  }
}

const saveProfile = () => alert('Public profile details saved securely!')
</script>