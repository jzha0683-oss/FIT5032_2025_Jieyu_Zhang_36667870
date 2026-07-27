<template>
  <div class="container mt-5">
    <h1>Sign In</h1>
    <div class="mb-3">
      <input type="text" class="form-control" placeholder="Email" v-model="email" />
    </div>
    <div class="mb-3">
      <input type="password" class="form-control" placeholder="Password" v-model="password" />
    </div>
    <button class="btn btn-success" @click="signin">Sign In via Firebase</button>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { getAuth, signInWithEmailAndPassword } from "firebase/auth"
import { useRouter } from 'vue-router'

const email = ref('')
const password = ref('')
const router = useRouter()
const auth = getAuth()

const signin = () => {
  signInWithEmailAndPassword(auth, email.value, password.value)
    .then((userCredential) => {
      console.log("Firebase Sign In Successful!")
      console.log("Current User details:", auth.currentUser)
      
      let role = 'Standard User'
      if (email.value.includes('admin')) {
        role = 'Admin'
      } else if (email.value.includes('student')) {
        role = 'Student'
      }
      
      console.log(`%cCurrent role identified by system: ${role}`, 'color: #4CAF50; font-size: 16px; font-weight: bold;')

      localStorage.setItem('isAuthenticated', 'true') 
      
      // Redirect to home page after sign in
      router.push('/')
    })
    .catch((error) => {
      console.log("Error code:", error.code)
      console.log("Error message:", error.message)
    })
}
</script>