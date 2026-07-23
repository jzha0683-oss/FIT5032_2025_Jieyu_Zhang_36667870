<template>
  <div class="login-wrapper d-flex align-items-center justify-content-center bg-light">
    <div class="card border-0 shadow-lg rounded-4 p-5" style="max-width: 450px; width: 100%;">
      <div class="text-center mb-5">
        <h1 class="fw-bold text-dark mb-2">SafeSpace</h1>
        <p class="text-secondary">Secure Student Support Portal</p>
      </div>

      <div class="mb-4">
        <label class="form-label fw-medium text-secondary">Username (Alphanumeric only)</label>
        <input type="text" v-model="authForm.username" class="form-control bg-light border-0 p-3 rounded-3" placeholder="Enter anonymous ID">
      </div>
      
      <div class="mb-4">
        <label class="form-label fw-medium text-secondary">Password</label>
        <input type="password" v-model="authForm.password" class="form-control bg-light border-0 p-3 rounded-3" placeholder="Enter password">
      </div>

      <!-- Register Fields -->
      <div v-if="isRegistering">
        <div class="mb-4">
          <label class="form-label fw-medium text-secondary">Confirm Password</label>
          <input type="password" v-model="authForm.confirmPassword" class="form-control bg-light border-0 p-3 rounded-3" placeholder="Re-enter password">
        </div>

        <!-- Gatekeeper Question -->
        <div class="mb-4">
          <label class="form-label fw-medium text-secondary">Community Verification</label>
          <p class="small text-muted mb-2">To keep this space safe, please answer: What does "TW" stand for in mental health communities?</p>
          <select v-model="gatekeeperAnswer" class="form-select bg-light border-0 p-3 rounded-3">
            <option value="">Select answer...</option>
            <option value="time_waste">Time Waste</option>
            <option value="trigger_warning">Trigger Warning</option>
            <option value="total_weight">Total Weight</option>
          </select>
        </div>
      </div>

      <div v-if="authError" class="text-danger small mb-4 fw-bold text-center">{{ authError }}</div>
      <div v-if="authSuccess" class="text-success small mb-4 fw-bold text-center">{{ authSuccess }}</div>

      <div v-if="!isRegistering">
        <button class="btn btn-primary w-100 py-3 rounded-3 fw-bold shadow-sm mb-3" @click="login">Secure Login</button>
        <p class="text-center text-secondary small">
          New user? <a href="#" class="text-primary text-decoration-none fw-bold" @click.prevent="isRegistering = true">Create Account</a>
        </p>
      </div>
      
      <div v-else>
        <button class="btn btn-dark w-100 py-3 rounded-3 fw-bold shadow-sm mb-3" @click="register">Register</button>
        <p class="text-center text-secondary small">
          Already have an account? <a href="#" class="text-primary text-decoration-none fw-bold" @click.prevent="isRegistering = false">Back to Login</a>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { secureSave, secureLoad, secureSaveSession } from '../utils/security'

const router = useRouter()
const isRegistering = ref(false)
const authError = ref('')
const authSuccess = ref('')
const authForm = ref({ username: '', password: '', confirmPassword: '' })
const gatekeeperAnswer = ref('')

const isValidUsername = (str) => /^[a-zA-Z0-9_]+$/.test(str)

const register = () => {
  authError.value = ''
  authSuccess.value = ''
  
  if (authForm.value.username.length < 3) {
    authError.value = 'Username must be at least 3 characters.'
    return
  }
  if (!isValidUsername(authForm.value.username)) {
    authError.value = 'Username can only contain letters, numbers, and underscores.'
    return
  }
  if (authForm.value.password.length < 5) {
    authError.value = 'Password must be at least 5 characters long.'
    return
  }
  if (authForm.value.password !== authForm.value.confirmPassword) {
    authError.value = 'Passwords do not match.'
    return
  }
  if (gatekeeperAnswer.value !== 'trigger_warning') {
    authError.value = 'Verification failed. This community is for people seeking genuine mental health support.'
    return
  }

  const users = secureLoad('safespace_users') || []
  if (users.some(u => u.username === authForm.value.username)) {
    authError.value = 'Username already exists.'
    return
  }

  users.push({ username: authForm.value.username, password: authForm.value.password, role: 'student' })
  secureSave('safespace_users', users) 
  
  authSuccess.value = 'Registered successfully! Please login.'
  isRegistering.value = false
  authForm.value.password = ''
  authForm.value.confirmPassword = ''
}

const login = () => {
  authError.value = ''
  authSuccess.value = ''

  // Admin backdoor
  if (authForm.value.username === 'admin' && authForm.value.password === 'admin123') {
    secureSaveSession('safespace_session', { username: 'Admin', role: 'admin' })
    router.push('/')
    return
  }

  const users = secureLoad('safespace_users') || []
  const validUser = users.find(u => u.username === authForm.value.username && u.password === authForm.value.password)

  if (!validUser) {
    authError.value = 'Invalid username or password.'
    return
  }
  
  secureSaveSession('safespace_session', { username: validUser.username, role: validUser.role })
  router.push('/')
}
</script>

<style scoped>
.login-wrapper { height: 100vh; width: 100vw; position: fixed; top: 0; left: 0; z-index: 9999; }
</style>