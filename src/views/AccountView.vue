<template>
  <div class="container-fluid p-0">
    <div class="mb-5">
      <h1 class="fw-bold fs-2 text-dark">Account</h1>
      <p class="text-secondary fs-6 mt-2">Manage your secure setup, privacy controls, and anonymous profile.</p>
    </div>

    <div class="row g-4 mb-4">
      <!-- Auth Card -->
      <div class="col-12 col-xl-6">
        <div class="card border-0 shadow-sm rounded-4 h-100">
          <div class="card-body p-4">
            <h5 class="fw-bold mb-4">Auth Settings</h5>
            
            <div v-if="currentUser">
              <p class="text-success mb-2 fw-bold fs-5">Status: Logged In</p>
              <p class="text-secondary mb-2 fs-6">User: {{ currentUser.username }}</p>
              <p class="text-secondary mb-4 fs-6">Role: <span class="badge bg-dark px-3 py-2 ms-2">{{ currentUser.role }}</span></p>
              <button class="btn btn-outline-danger px-5 py-2 rounded-pill fw-bold" @click="logout">Logout</button>
            </div>

            <div v-else>
              <p class="text-secondary mb-4 fw-medium">Status: Anonymous (Incognito)</p>
              <div class="mb-3">
                <input type="text" v-model="authForm.username" class="form-control bg-light border-0 p-3 rounded-3" placeholder="Username (Anonymous)">
              </div>
              <div class="mb-3">
                <input type="password" v-model="authForm.password" class="form-control bg-light border-0 p-3 rounded-3" placeholder="Password">
              </div>
              <div class="mb-4">
                <select v-model="authForm.role" class="form-select bg-light border-0 p-3 rounded-3 text-secondary">
                  <option value="student">Student (Default)</option>
                  <option value="counselor">Counselor / Admin</option>
                </select>
              </div>
              
              <div v-if="authError" class="text-danger small mb-3 fw-bold">{{ authError }}</div>
              
              <div class="d-flex gap-3 mb-4">
                <button class="btn btn-dark w-50 py-3 rounded-3 fw-bold shadow-sm" @click="register">Register</button>
                <button class="btn btn-primary w-50 py-3 rounded-3 fw-bold shadow-sm" @click="login">Login</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Privacy Card -->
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
              Data Logs (Innov.)
            </div>
            
            <button class="btn btn-outline-danger px-5 py-3 rounded-4 fw-bold w-100" @click="wipeData">Wipe Local Data</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Optional Profile -->
    <div class="card border-0 shadow-sm rounded-4">
      <div class="card-body p-4">
        <h5 class="fw-bold mb-2">Profile (Optional)</h5>
        <p class="text-secondary small mb-4">Public (but anonymous) setup.</p>
        
        <form @submit.prevent="saveProfile">
          <div class="row g-3 mb-4">
            <div class="col-md-4">
              <input type="text" class="form-control bg-light border-0 p-3 rounded-3" placeholder="Alias: e.g. SilentWolf">
            </div>
            <div class="col-md-2">
              <input type="number" class="form-control bg-light border-0 p-3 rounded-3" placeholder="Age: 16">
            </div>
            <div class="col-md-6">
              <input type="text" class="form-control bg-light border-0 p-3 rounded-3" placeholder="School: (Optional)">
            </div>
          </div>
          <div class="mb-4">
            <textarea class="form-control bg-light border-0 p-3 rounded-3" rows="3" placeholder="Public Bio: (No identifying details)..."></textarea>
          </div>
          <button type="submit" class="btn btn-primary px-5 py-3 rounded-pill shadow-sm fw-bold">Save Profile</button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const currentUser = ref(null)
const authError = ref('')
const authForm = ref({ username: '', password: '', role: 'student' })

// Verify session on mount
onMounted(() => {
  const user = localStorage.getItem('safespace_user')
  if (user) currentUser.value = JSON.parse(user)
})

// Handle registration
const register = () => {
  if (authForm.value.username.length < 3) {
    authError.value = 'Username must be at least 3 characters.'
    return
  }
  const newUser = { ...authForm.value }
  localStorage.setItem('safespace_db_user', JSON.stringify(newUser)) 
  authError.value = 'Registered successfully! Please login.'
}

// Handle login
const login = () => {
  const savedUser = JSON.parse(localStorage.getItem('safespace_db_user'))
  if (!savedUser || savedUser.username !== authForm.value.username || savedUser.password !== authForm.value.password) {
    authError.value = 'Invalid username or password.'
    return
  }
  localStorage.setItem('safespace_user', JSON.stringify(savedUser))
  currentUser.value = savedUser
  authError.value = ''
}

// Handle logout
const logout = () => {
  localStorage.removeItem('safespace_user')
  currentUser.value = null
}

// Destructive action
const wipeData = () => {
  if(confirm('Wipe all local logs? This cannot be undone.')){
    localStorage.removeItem('safespace_logs')
    alert('Local data wiped completely.')
  }
}

// Save mock profile
const saveProfile = () => {
  alert('Profile updated securely!')
}
</script>