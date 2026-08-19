<template>
  <div class="login-wrapper d-flex align-items-center justify-content-center bg-light">
    <div class="card border-0 shadow-lg rounded-4 p-5" style="max-width: 450px; width: 100%;">
      <div class="text-center mb-5">
        <h1 class="fw-bold text-dark mb-2">SafeSpace</h1>
        <p class="text-secondary">Secure Student Support Portal</p>
      </div>

      <div class="mb-4">
        <label for="login-email" class="form-label fw-medium text-secondary">Email</label>
        <input id="login-email" type="email" v-model.trim="authForm.email" class="form-control bg-light border-0 p-3 rounded-3" placeholder="student@example.com" autocomplete="email">
      </div>
      
      <!-- Register Fields -->
      <div v-if="isRegistering">
        <div class="mb-4">
          <label for="register-username" class="form-label fw-medium text-secondary">Anonymous ID (Alphanumeric only)</label>
          <input id="register-username" type="text" v-model.trim="authForm.username" class="form-control bg-light border-0 p-3 rounded-3" placeholder="Enter anonymous ID" autocomplete="username">
        </div>
      </div>

      <div class="mb-4">
        <label for="login-password" class="form-label fw-medium text-secondary">Password</label>
        <input id="login-password" type="password" v-model="authForm.password" class="form-control bg-light border-0 p-3 rounded-3" placeholder="Enter password" :autocomplete="isRegistering ? 'new-password' : 'current-password'">
      </div>

      <div v-if="isRegistering">
        <div class="mb-4">
          <label for="register-confirm-password" class="form-label fw-medium text-secondary">Confirm Password</label>
          <input id="register-confirm-password" type="password" v-model="authForm.confirmPassword" class="form-control bg-light border-0 p-3 rounded-3" placeholder="Re-enter password" autocomplete="new-password">
        </div>

        <!-- Gatekeeper Question -->
        <div class="mb-4">
          <label for="community-verification" class="form-label fw-medium text-secondary">Community Verification</label>
          <p id="community-verification-help" class="small text-muted mb-2">To keep this space safe, please answer: What does "TW" stand for in mental health communities?</p>
          <select id="community-verification" v-model="gatekeeperAnswer" class="form-select bg-light border-0 p-3 rounded-3" aria-describedby="community-verification-help">
            <option value="">Select answer...</option>
            <option value="time_waste">Time Waste</option>
            <option value="trigger_warning">Trigger Warning</option>
            <option value="total_weight">Total Weight</option>
          </select>
        </div>
      </div>

      <div v-if="authError" class="text-danger small mb-4 fw-bold text-center" role="alert">{{ authError }}</div>
      <div v-if="authSuccess" class="text-success small mb-4 fw-bold text-center" role="status">{{ authSuccess }}</div>

      <div v-if="!isRegistering">
        <button type="button" class="btn btn-primary w-100 py-3 rounded-3 fw-bold shadow-sm mb-3" :disabled="isSubmitting" @click="login">
          {{ isSubmitting ? 'Signing in...' : 'Secure Login' }}
        </button>
        <p class="text-center text-secondary small">
          New user? <a href="#" class="text-primary text-decoration-none fw-bold" @click.prevent="isRegistering = true">Create Account</a>
        </p>
      </div>
      
      <div v-else>
        <button type="button" class="btn btn-dark w-100 py-3 rounded-3 fw-bold shadow-sm mb-3" :disabled="isSubmitting" @click="register">
          {{ isSubmitting ? 'Creating account...' : 'Register' }}
        </button>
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
import { loginWithEmail, registerWithEmail } from '../services/authService'

const router = useRouter()
const isRegistering = ref(false)
const isSubmitting = ref(false)
const authError = ref('')
const authSuccess = ref('')
const authForm = ref({ email: '', username: '', password: '', confirmPassword: '' })
const gatekeeperAnswer = ref('')

const isValidUsername = (str) => /^[a-zA-Z0-9_]+$/.test(str)
const isValidEmail = (str) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str)

const getFriendlyAuthError = (error) => {
  const messageMap = {
    'auth/email-already-in-use': 'This email is already registered.',
    'auth/invalid-email': 'Please enter a valid email address.',
    'auth/invalid-credential': 'Invalid email or password.',
    'auth/weak-password': 'Password must be at least 6 characters.',
    'auth/network-request-failed': 'Network error. Please check your connection and try again.'
  }

  return messageMap[error.code] || error.message || 'Authentication failed. Please try again.'
}

const register = async () => {
  authError.value = ''
  authSuccess.value = ''
  if (!isValidEmail(authForm.value.email)) {
    authError.value = 'Please enter a valid email address.'
    return
  }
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

  try {
    isSubmitting.value = true
    await registerWithEmail({
      email: authForm.value.email,
      password: authForm.value.password,
      username: authForm.value.username
    })
    router.push('/')
  } catch (error) {
    authError.value = getFriendlyAuthError(error)
  } finally {
    isSubmitting.value = false
  }
}

const login = async () => {
  authError.value = ''
  authSuccess.value = ''
  if (!isValidEmail(authForm.value.email)) {
    authError.value = 'Please enter a valid email address.'
    return
  }

  try {
    isSubmitting.value = true
    await loginWithEmail({
      email: authForm.value.email,
      password: authForm.value.password
    })
    router.push('/')
  } catch (error) {
    authError.value = getFriendlyAuthError(error)
  } finally {
    isSubmitting.value = false
  }
}
</script>

<style scoped>
.login-wrapper { height: 100vh; width: 100vw; position: fixed; top: 0; left: 0; z-index: 9999; }
</style>
