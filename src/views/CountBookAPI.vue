<template>
  <div class="container mt-5">
    <h1>Count Book API Response</h1>
    <div v-if="apiResponse" class="api-response mt-4">
      <pre class="bg-light p-4 border rounded">{{ JSON.stringify(apiResponse, null, 2) }}</pre>
    </div>
    <div v-if="error" class="text-danger mt-4">{{ error }}</div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const authors = ref([])
const loading = ref(false)
const error = ref(null)
const apiResponse = ref(null)
const authorsCount = ref(0)
const totalBooks = ref(0)

const calculateStats = () => {
  authorsCount.value = authors.value.length
  totalBooks.value = authors.value.reduce((total, author) => {
    // Added safety check in case famousWorks is undefined
    return total + (author.famousWorks ? author.famousWorks.length : 0)
  }, 0)
}

const getApiData = async () => {
  loading.value = true
  error.value = null
  try {
    const response = await fetch('/src/assets/json/authors.json')
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    const data = await response.json()
    authors.value = data
    calculateStats()
  } catch (err) {
    error.value = `Error loading authors data: ${err.message}`
    console.error('Error loading authors data:', err)
  } finally {
    loading.value = false
  };

  apiResponse.value = {
    success: true,
    data: {
      authorsCount: authorsCount.value,
      totalBooks: totalBooks.value,
      authors: authors.value.map(author => ({
        name: author.name,
        bookCount: author.famousWorks ? author.famousWorks.length : 0,
      }))
    },
    timestamp: new Date().toISOString()
  }
}

onMounted(() => {
  getApiData();
})

defineExpose({
  getApiData
})
</script>