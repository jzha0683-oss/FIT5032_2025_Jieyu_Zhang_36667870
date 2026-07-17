<template>
  <div class="container-fluid mb-5">
    <div class="mb-4">
      <h1 class="fw-bold">Account</h1>
      <p class="text-muted">Manage your secure setup, privacy controls, and anonymous profile.</p>
    </div>

    <div class="row g-4 mb-4">
      <!-- Authentication Settings -->
      <div class="col-12 col-md-6">
        <div class="card shadow-sm h-100">
          <div class="card-body">
            <h5 class="card-title fw-bold">Auth Settings</h5>
            <p class="small text-muted mb-1">Status: Anonymous (Incognito)</p>
            <p class="small text-muted mb-4">User: Student_#104</p>
            
            <div class="d-flex gap-3 mb-3">
              <button class="btn btn-light border w-50 fw-bold">Register</button>
              <button class="btn btn-light border w-50 fw-bold">Login</button>
            </div>
            <button class="btn btn-outline-secondary w-100">[ Firebase Login ]</button>
          </div>
        </div>
      </div>

      <!-- Privacy Control-->
      <div class="col-12 col-md-6">
        <div class="card shadow-sm h-100">
          <div class="card-body">
            <h5 class="card-title fw-bold">Privacy Controls</h5>
            
            <div class="form-check form-switch mb-3 mt-3 bg-light p-2 rounded">
              <input class="form-check-input ms-0 me-2" type="checkbox" id="notificationToggle">
              <label class="form-check-label" for="notificationToggle">Notifications</label>
            </div>
            
            <div class="bg-light p-2 rounded mb-3 text-muted">
              Data Logs (Innov.)
            </div>
            
            <!-- Data Wipe Button -->
            <button class="btn btn-outline-danger w-100 fw-bold" @click="wipeData">Wipe Data</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Profile (Optional) -->
    <div class="card shadow-sm">
      <div class="card-body">
        <h5 class="card-title fw-bold">Profile (Optional)</h5>
        <p class="text-muted small">Public (but anonymous) setup.</p>
        
        <form @submit.prevent="saveProfile">
          <div class="row g-3 mb-3">
            <div class="col-sm-6">
              <input type="text" v-model="profile.alias" class="form-control" placeholder="Alias: e.g. SilentWolf">
              <div v-if="aliasError" class="text-danger small mt-1">{{ aliasError }}</div>
            </div>
            <div class="col-sm-2">
              <input type="number" v-model="profile.age" class="form-control" placeholder="Age: 16">
            </div>
            <div class="col-sm-4">
              <input type="text" v-model="profile.school" class="form-control" placeholder="School: (Optional)">
            </div>
          </div>
          <div class="mb-3">
            <textarea v-model="profile.bio" class="form-control" rows="2" placeholder="Public Bio: (No identifying details)..."></textarea>
          </div>
          <button type="submit" class="btn btn-primary px-4">Save</button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const profile = ref({
  alias: '',
  age: '',
  school: '',
  bio: ''
})

const aliasError = ref('')

// BR B.1: Alias Validation Logic
const saveProfile = () => {
  if (profile.value.alias.length > 0 && profile.value.alias.length < 3) {
    aliasError.value = 'Alias must be at least 3 characters long.'
    return
  }
  aliasError.value = ''
  alert('Profile saved securely!')
}

// Data Wipe Logic
const wipeData = () => {
  if(confirm('Are you sure you want to permanently wipe all local logs? This cannot be undone.')){
    localStorage.removeItem('safespace_logs')
    alert('All local data has been wiped.')
  }
}
</script>