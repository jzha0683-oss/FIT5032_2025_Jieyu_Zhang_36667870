<template>
  <div class="login-wrapper d-flex align-items-center justify-content-center bg-light">
    <div class="card border-0 shadow-lg rounded-4 p-5" style="max-width: 450px; width: 100%;">
      <div class="text-center mb-5">
        <h1 class="fw-bold text-dark mb-2">SafeSpace</h1>
        <p class="text-secondary">Secure Student Support Portal</p>
      </div>

      <div class="mb-4">
        <label class="form-label fw-medium text-secondary">Username</label>
        <input type="text" v-model="authForm.username" class="form-control bg-light border-0 p-3 rounded-3" placeholder="Enter anonymous ID">
      </div>
      
      <div class="mb-4">
        <label class="form-label fw-medium text-secondary">Password</label>
        <input type="password" v-model="authForm.password" class="form-control bg-light border-0 p-3 rounded-3" placeholder="Enter password">
      </div>

      <div class="mb-4" v-if="isRegistering">
        <label class="form-label fw-medium text-secondary">Select Role</label>
        <select v-model="authForm.role" class="form-select bg-light border-0 p-3 rounded-3">
          <option value="student">Student</option>
          <option value="counselor">Counselor / Admin</option>
        </select>
      </div>

      <div v-if="authError" class="text-danger small mb-4 fw-bold text-center">{{ authError }}</div>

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

const router = useRouter()
const isRegistering = ref(false)
const authError = ref('')
const authForm = ref({ username: '', password: '', role: 'student' })

const register = () => {
  // BR B.1: Validation 1 (Length check)
  if (authForm.value.username.length < 3) {
    authError.value = 'Username must be at least 3 characters.'
    return
  }
  // BR B.1: Validation 2 (Empty check)
  if (!authForm.value.password) {
    authError.value = 'Password cannot be empty.'
    return
  }

  const newUser = { ...authForm.value }
  localStorage.setItem('safespace_db_user', JSON.stringify(newUser)) 
  authError.value = 'Registered successfully! Please login.'
  isRegistering.value = false
}

const login = () => {
  const savedUser = JSON.parse(localStorage.getItem('safespace_db_user'))
  if (!savedUser || savedUser.username !== authForm.value.username || savedUser.password !== authForm.value.password) {
    authError.value = 'Invalid username or password.'
    return
  }
  // Set session and redirect
  localStorage.setItem('safespace_user', JSON.stringify(savedUser))
  router.push('/')
}
</script>

<style scoped>
.login-wrapper {
  height: 100vh;
  width: 100vw;
  position: fixed;
  top: 0;
  left: 0;
  z-index: 9999; 
}
</style>