<template>
  <div class="container mt-5">
    <h1>Book Counter</h1>

    <button type="button" class="btn btn-primary mt-3" :disabled="loading" @click="getBookCount">
      {{ loading ? 'Loading...' : 'Get Book Count' }}
    </button>

    <div v-if="count !== null" class="alert alert-success mt-4">
      Total number of books: {{ count }}
    </div>

    <div v-if="error" class="alert alert-danger mt-4">
      error: {{ error }}
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import axios from 'axios'

const loading = ref(false)
const error = ref(null)
const count = ref(null)

const countBooksUrl = import.meta.env.VITE_COUNT_BOOKS_URL

const getBookCount = async () => {
  loading.value = true
  error.value = null
  count.value = null

  try {
    if (!countBooksUrl) {
      throw new Error('Missing VITE_COUNT_BOOKS_URL in .env')
    }

    const response = await axios.get(countBooksUrl)
    count.value = response.data.count
  } catch (err) {
    error.value = err.response?.data?.error || err.message
  } finally {
    loading.value = false
  }
}
</script>
