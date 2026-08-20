<template>
  <div class="interactive-table">
    <div class="d-flex flex-column flex-lg-row gap-3 justify-content-between mb-3">
      <input
        v-model.trim="globalSearch"
        type="search"
        class="form-control bg-light border-0 rounded-pill px-4"
        :aria-label="`Search ${title}`"
        :placeholder="`Search ${title.toLowerCase()}...`"
      >
      <span class="text-secondary small align-self-lg-center" role="status">{{ filteredRows.length }} results</span>
    </div>

    <div class="row g-2 mb-3">
      <div v-for="column in searchableColumns" :key="column.key" class="col-12 col-md-6 col-xl-3">
        <input
          v-model.trim="columnFilters[column.key]"
          type="search"
          class="form-control form-control-sm bg-light border-0"
          :aria-label="`Search by ${column.label}`"
          :placeholder="`Search ${column.label}`"
        >
      </div>
    </div>

    <div class="table-responsive">
      <table class="table table-hover align-middle mb-0">
        <caption class="visually-hidden">{{ title }} searchable and sortable data table</caption>
        <thead class="table-light">
          <tr>
            <th v-for="column in columns" :key="column.key" scope="col">
              <button type="button" class="btn btn-link p-0 fw-bold text-dark text-decoration-none" :aria-label="`Sort ${title} by ${column.label}`" @click="toggleSort(column.key)">
                {{ column.label }}
                <span v-if="sortKey === column.key" aria-hidden="true">{{ sortDirection === 'asc' ? '↑' : '↓' }}</span>
              </button>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in pagedRows" :key="row.id">
            <td v-for="column in columns" :key="column.key">
              <span v-if="column.boolean">{{ row[column.key] ? 'Yes' : 'No' }}</span>
              <a
                v-else-if="column.url && row[column.key]"
                :href="normaliseUrl(row[column.key])"
                target="_blank"
                rel="noopener noreferrer"
                class="link-primary text-break fw-medium"
              >
                Open link
              </a>
              <span v-else>{{ row[column.key] ?? 'N/A' }}</span>
            </td>
          </tr>
          <tr v-if="pagedRows.length === 0">
            <td :colspan="columns.length" class="text-center text-muted py-4">No matching records found.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="d-flex justify-content-between align-items-center mt-3">
      <span class="text-secondary small">Page {{ currentPage }} of {{ totalPages }}</span>
      <div class="btn-group" role="group" :aria-label="`${title} pagination`">
        <button type="button" class="btn btn-outline-secondary btn-sm" :disabled="currentPage === 1" @click="currentPage--">Previous</button>
        <button type="button" class="btn btn-outline-secondary btn-sm" :disabled="currentPage === totalPages" @click="currentPage++">Next</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'

const props = defineProps({
  title: {
    type: String,
    required: true
  },
  columns: {
    type: Array,
    required: true
  },
  rows: {
    type: Array,
    required: true
  }
})

const pageSize = 10
const globalSearch = ref('')
const sortKey = ref(props.columns[0]?.key || '')
const sortDirection = ref('asc')
const currentPage = ref(1)
const columnFilters = reactive({})

const searchableColumns = computed(() => props.columns.filter((column) => column.searchable !== false))

const normalise = (value) => String(value ?? '').toLowerCase()

const normaliseUrl = (value) => {
  const url = String(value || '').trim()
  if (/^https?:\/\//i.test(url)) return url
  return `https://${url}`
}

const filteredRows = computed(() => {
  const globalNeedle = normalise(globalSearch.value)

  return props.rows.filter((row) => {
    const matchesGlobal =
      !globalNeedle ||
      props.columns.some((column) => normalise(row[column.key]).includes(globalNeedle))

    const matchesColumns = searchableColumns.value.every((column) => {
      const needle = normalise(columnFilters[column.key])
      return !needle || normalise(row[column.key]).includes(needle)
    })

    return matchesGlobal && matchesColumns
  })
})

const sortedRows = computed(() => {
  const direction = sortDirection.value === 'asc' ? 1 : -1
  return [...filteredRows.value].sort((a, b) =>
    normalise(a[sortKey.value]).localeCompare(normalise(b[sortKey.value]), undefined, { numeric: true }) * direction
  )
})

const totalPages = computed(() => Math.max(1, Math.ceil(sortedRows.value.length / pageSize)))

const pagedRows = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return sortedRows.value.slice(start, start + pageSize)
})

const toggleSort = (key) => {
  if (sortKey.value === key) {
    sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc'
    return
  }

  sortKey.value = key
  sortDirection.value = 'asc'
}

watch([globalSearch, columnFilters, filteredRows], () => {
  currentPage.value = 1
})
</script>
