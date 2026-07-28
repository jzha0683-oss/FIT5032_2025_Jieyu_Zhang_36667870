<template>
  <div class="container">
    <header class="d-flex justify-content-center py-3">
      <ul class="nav nav-pills">
        <li class="nav-item">
          <router-link to="/" class="nav-link" active-class="active" aria-current="page">Home (Week 5)</router-link>
        </li>
        <li class="nav-item">
          <router-link to="/about" class="nav-link" active-class="active">About</router-link>
        </li>
        <li class="nav-item">
          <router-link to="/addbook" class="nav-link" active-class="active">Add Book</router-link>
        </li>
        
        <!-- Lab 10: New Navigation Links -->
        <li class="nav-item">
          <router-link to="/WeatherCheck" class="nav-link" active-class="active">Get Weather</router-link>
        </li>
        <li class="nav-item">
          <router-link to="/CountBookAPI" class="nav-link" active-class="active">Count Book API</router-link>
        </li>
        
        <li class="nav-item" v-if="!isAuthenticated">
          <router-link to="/login" class="nav-link" active-class="active">Login</router-link>
        </li>
        <li class="nav-item" v-if="isAuthenticated">
          <button @click="logout" class="nav-link btn btn-link" style="text-decoration: none;">Logout</button>
        </li>
        
        <li class="nav-item">
          <router-link to="/FireRegister" class="nav-link" active-class="active">Firebase Register</router-link>
        </li>
        <li class="nav-item">
          <router-link to="/FireLogin" class="nav-link" active-class="active">Firebase Login</router-link>
        </li>
      </ul>
    </header>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getAuth, signOut, onAuthStateChanged } from "firebase/auth"

const router = useRouter()
const isAuthenticated = ref(false)
const auth = getAuth()

// Listen to Firebase auth state changes in real time
onMounted(() => {
  onAuthStateChanged(auth, (user) => {
    if (user) {
      isAuthenticated.value = true
    } else {
      isAuthenticated.value = false
    }
  })
})

const logout = () => {
  signOut(auth).then(() => {
    console.log("Firebase Sign Out Successful!")
    console.log("Current Firebase User (should be null):", auth.currentUser) 
    
    localStorage.removeItem('isAuthenticated')
    isAuthenticated.value = false
    router.push('/login')
  }).catch((error) => {
    console.log("Sign Out Error:", error)
  })
}
</script>

<style scoped>
.b-example-divider {
  height: 3rem;
  background-color: rgba(0, 0, 0, 0.1);
  border: solid rgba(0, 0, 0, 0.15);
  border-width: 1px 0;
  box-shadow: inset 0 0.5em 1.5em rgba(0, 0, 0, 0.1), inset 0 0.125em 0.5em rgba(0, 0, 0, 0.15);
}
.form-control-dark { color: #fff; background-color: var(--bs-dark); border-color: var(--bs-gray); }
.form-control-dark:focus { color: #fff; background-color: var(--bs-dark); border-color: #fff; box-shadow: 0 0 0 0.25rem rgba(255, 255, 255, 0.25); }
.bi { vertical-align: -0.125em; fill: currentColor; }
.text-small { font-size: 85%; }
.dropdown-toggle { outline: 0; }
</style>