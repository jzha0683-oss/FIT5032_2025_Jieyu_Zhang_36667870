<template>
  <div class="container-fluid p-0">
    <div class="mb-5">
      <h1 class="fw-bold fs-2 text-dark">Account</h1>
      <p class="text-secondary fs-6 mt-2">Manage your secure setup, privacy controls, and anonymous profile.</p>
    </div>

    <div class="row g-4 mb-4">
      <!-- Auth Settings -->
      <div class="col-12 col-xl-6">
        <div class="card border-0 shadow-sm rounded-4 h-100">
          <div class="card-body p-4">
            <h5 class="fw-bold mb-4">Auth Settings</h5>
            <div v-if="currentUser">
              <p class="text-success mb-2 fw-bold fs-5">Status: Logged In securely</p>
              <p class="text-secondary mb-2 fs-6">Anonymous ID: {{ currentUser.username }}</p>
              <p class="text-secondary mb-2 fs-6">Email: {{ currentUser.email }}</p>
              <p class="text-secondary mb-2 fs-6">Firebase UID: {{ currentUser.uid }}</p>
              <p class="text-secondary mb-4 fs-6">Role: <span class="badge bg-dark px-3 py-2 ms-2">{{ currentUser.role.toUpperCase() }}</span></p>
              <button class="btn btn-outline-danger px-5 py-2 rounded-pill fw-bold" @click="logout">Logout & Clear Session</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Emergency & Privacy Controls -->
      <div class="col-12 col-xl-6">
        <div class="card border-0 shadow-sm rounded-4 h-100">
          <div class="card-body p-4">
            <h5 class="fw-bold mb-4">Emergency & Privacy</h5>
            
            <!-- SOS URL Configuration -->
            <div class="mb-4">
              <label class="form-label text-dark fw-medium">Emergency SOS Link</label>
              <p class="small text-muted mb-2">Update the URL your SOS button redirects to.</p>
              <div class="d-flex gap-2">
                <input type="url" v-model="sosUrl" class="form-control bg-light border-0 rounded-3" placeholder="e.g. https://www.google.com">
                <button class="btn btn-dark px-4 fw-bold rounded-3" @click="saveSosUrl">Save</button>
              </div>
              <div v-if="sosMessage" class="text-success small fw-bold mt-2">{{ sosMessage }}</div>
            </div>
            
            <button class="btn btn-outline-danger px-5 py-3 rounded-4 fw-bold w-100 mt-2" @click="wipeData">Wipe Local Device Data</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Admin User Management Dashboard -->
    <div v-if="currentUser && currentUser.role === 'admin'" class="card border-0 shadow-sm rounded-4 border-danger mb-4">
      <div class="card-body p-4">
        <h5 class="fw-bold text-danger mb-2">System Database (Admin Only)</h5>
        <p class="text-secondary small mb-4">View and manage all encrypted accounts registered on this device.</p>
        
        <ul class="list-group">
          <li v-for="user in allUsers" :key="user.username" class="list-group-item d-flex justify-content-between align-items-center bg-light mb-2 rounded-3 border-0 p-3">
            <div>
              <span class="fw-bold me-3">{{ user.username }}</span>
              <span class="badge bg-secondary">{{ user.role }}</span>
            </div>
            <button class="btn btn-sm btn-danger fw-bold" @click="deleteUser(user.username)">Terminate Account</button>
          </li>
          <li v-if="allUsers.length === 0" class="list-group-item bg-light border-0 text-muted">No student accounts found.</li>
        </ul>
      </div>
    </div>

    <!-- Public Profile -->
    <div class="card border-0 shadow-sm rounded-4">
      <div class="card-body p-4">
        <h5 class="fw-bold mb-2">Profile (Optional)</h5>
        <p class="text-secondary small mb-4">Public (but anonymous) setup for community interactions.</p>
        
        <form @submit.prevent="saveProfile">
          <div class="row g-3 mb-4">
            <div class="col-md-4">
              <input type="text" v-model="profileData.alias" class="form-control bg-light border-0 p-3 rounded-3" placeholder="Alias: e.g. SilentWolf">
            </div>
            <div class="col-md-2">
              <input type="number" v-model="profileData.age" class="form-control bg-light border-0 p-3 rounded-3" placeholder="Age: 16">
            </div>
            <div class="col-md-6">
              <input type="text" v-model="profileData.school" class="form-control bg-light border-0 p-3 rounded-3" placeholder="School: (Optional)">
            </div>
          </div>
          <div class="mb-4">
            <textarea v-model="profileData.bio" class="form-control bg-light border-0 p-3 rounded-3" rows="3" placeholder="Public Bio: (No identifying details)..."></textarea>
          </div>
          <button type="submit" class="btn btn-primary px-5 py-3 rounded-pill shadow-sm fw-bold">Save Profile Details</button>
          <span v-if="profileMessage" class="text-success ms-3 fw-bold">{{ profileMessage }}</span>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { secureSave, secureLoad, secureLoadSession } from '../utils/security'
import { logoutUser } from '../services/authService'

const router = useRouter()
const currentUser = ref(null)
const allUsers = ref([])

// Profile and SOS
const profileData = ref({ alias: '', age: '', school: '', bio: '' })
const profileMessage = ref('')
const sosUrl = ref('')
const sosMessage = ref('')

onMounted(() => {
  const session = secureLoadSession('safespace_session')
  if (session) {
    currentUser.value = session
    
    // Load admin panel users
    if (session.role === 'admin') {
      allUsers.value = secureLoad('safespace_users') || []
    }

    // Load Profile
    const profiles = secureLoad('safespace_profiles') || {}
    if (profiles[session.username]) {
      profileData.value = profiles[session.username]
    }

    // Load SOS URL
    const sosLinks = secureLoad('safespace_sos_links') || {}
    sosUrl.value = sosLinks[session.username] || ''
  }
})

const saveSosUrl = () => {
  const sosLinks = secureLoad('safespace_sos_links') || {}
  sosLinks[currentUser.value.username] = sosUrl.value
  secureSave('safespace_sos_links', sosLinks)
  sosMessage.value = 'SOS URL saved successfully!'
  setTimeout(() => sosMessage.value = '', 3000)
}

const saveProfile = () => {
  const profiles = secureLoad('safespace_profiles') || {}
  profiles[currentUser.value.username] = { ...profileData.value, username: currentUser.value.username }
  secureSave('safespace_profiles', profiles)
  profileMessage.value = 'Profile updated!'
  setTimeout(() => profileMessage.value = '', 3000)
}

const deleteUser = (targetUsername) => {
  if(confirm(`Are you sure you want to terminate ${targetUsername}? Their posts will be anonymized.`)) {
    // 1. Delete user from auth db
    allUsers.value = allUsers.value.filter(u => u.username !== targetUsername)
    secureSave('safespace_users', allUsers.value)

    // 2. Anonymize community posts and replies
    let posts = secureLoad('safespace_community_posts') || []
    posts = posts.map(p => {
      if (p.author === targetUsername) {
        p.author = 'Cancelled Account'
        p.role = 'cancelled'
      }
      p.replies = p.replies.map(r => {
        if (r.author === targetUsername) r.author = 'Cancelled Account'
        return r
      })
      return p
    })
    secureSave('safespace_community_posts', posts)

    // 3. Clear private logs & profiles
    localStorage.removeItem(btoa(encodeURIComponent(`safespace_logs_${targetUsername}`)))
    const profiles = secureLoad('safespace_profiles') || {}
    delete profiles[targetUsername]
    secureSave('safespace_profiles', profiles)
  }
}

const logout = async () => {
  await logoutUser()
  router.push('/login')
}

const wipeData = () => {
  if(confirm('Wipe all local encrypted logs? This cannot be undone.')){
    localStorage.clear()
    alert('Local data wiped completely. Logging out.')
    router.push('/login')
  }
}
</script>
