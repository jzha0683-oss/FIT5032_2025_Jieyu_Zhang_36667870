<template>
  <div class="container mt-5">
    <h1>Create an Account</h1>
    <div class="mb-3">
      <input type="text" class="form-control" placeholder="Email" v-model="email" />
    </div>
    <div class="mb-3">
      <input type="password" class="form-control" placeholder="Password" v-model="password" />
    </div>
    <button class="btn btn-primary" @click="register">Save to Firebase</button>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { getAuth, createUserWithEmailAndPassword } from "firebase/auth"
import { useRouter } from 'vue-router'

const email = ref('')
const password = ref('')
const router = useRouter()
const auth = getAuth()

const register = () => {
  createUserWithEmailAndPassword(auth, email.value, password.value)
    .then((userCredential) => {
      console.log("Firebase Register Successful!")
      router.push('/FireLogin')
    })
    .catch((error) => {
      console.log("Error code:", error.code)
      console.log("Error message:", error.message)
    })
}
</script>