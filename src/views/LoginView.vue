<template>
  <div class="container mt-5">
    <div class="row justify-content-center">
      <div class="col-md-6 col-lg-5">
        <div class="card shadow-sm">
          <div class="card-body p-4">
            <h2 class="text-center mb-4">Member Login</h2>
            <!-- login form -->
            <form @submit.prevent="handleLogin">
              <div class="mb-3">
                <label for="username" class="form-label">Username</label>
                <input type="text" class="form-control" id="username" v-model="credentials.username" required>
              </div>
              <div class="mb-3">
                <label for="password" class="form-label">Password</label>
                <input type="password" class="form-control" id="password" v-model="credentials.password" required>
              </div>
              <!-- wrong credentials message -->
              <div v-if="errorMessage" class="alert alert-danger py-2" role="alert">
                {{ errorMessage }}
              </div>
              <button type="submit" class="btn btn-primary w-100 mt-2">Login</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const credentials = ref({ username: '', password: '' })
const errorMessage = ref('')

const handleLogin = () => {
  // Follow the hardcoded verification mechanism required by the assignment: username admin, password 123456
  if (credentials.value.username === 'admin' && credentials.value.password === '123456') {
    // Login successful, save the status to localStorage
    localStorage.setItem('isAuthenticated', 'true') 
    // Redirect back to the protected About page
    router.push('/about') 
  } else {
    // Login failed, display error message
    errorMessage.value = 'Invalid credentials. Try admin / 123456'
  }
}
</script>