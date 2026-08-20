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
              <button type="button" class="btn btn-outline-danger px-5 py-2 rounded-pill fw-bold" @click="logout">Logout & Clear Session</button>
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
              <label for="sos-url" class="form-label text-dark fw-medium">Emergency SOS Link</label>
              <p class="small text-muted mb-2">Update the URL your SOS button redirects to.</p>
              <div class="d-flex gap-2">
                <input id="sos-url" type="url" v-model="sosUrl" class="form-control bg-light border-0 rounded-3" placeholder="e.g. https://www.google.com">
                <button type="button" class="btn btn-dark px-4 fw-bold rounded-3" @click="saveSosUrl">Save</button>
              </div>
              <div v-if="sosMessage" class="text-success small fw-bold mt-2" role="status">{{ sosMessage }}</div>
            </div>
            
            <button type="button" class="btn btn-outline-danger px-5 py-3 rounded-4 fw-bold w-100 mt-2" @click="wipeData">Wipe Local Device Data</button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="currentUser && currentUser.role === 'admin'" class="card border-0 shadow-sm rounded-4 border-danger mb-4">
      <div class="card-body p-4">
        <div class="d-flex flex-column flex-lg-row justify-content-between gap-3 mb-4">
          <div>
            <h5 class="fw-bold text-danger mb-2">Admin Dashboard</h5>
            <p class="text-secondary small mb-0">Firestore overview for SafeSpace operations and community health activity.</p>
          </div>
          <div class="d-flex flex-wrap gap-2">
            <button type="button" class="btn btn-outline-danger rounded-pill px-4 fw-bold" :disabled="isLoadingAdmin" @click="loadAdminDashboard">
              {{ isLoadingAdmin ? 'Refreshing...' : 'Refresh' }}
            </button>
            <button type="button" class="btn btn-danger rounded-pill px-4 fw-bold" :disabled="isSeedingDemo" @click="seedDemo">
              {{ isSeedingDemo ? 'Seeding...' : 'Seed Demo Data' }}
            </button>
          </div>
        </div>
        <div v-if="demoMessage" class="alert alert-success py-2 small fw-bold" role="status">{{ demoMessage }}</div>

        <div class="row g-3 mb-4">
          <div v-for="card in adminCards" :key="card.label" class="col-6 col-xl-3">
            <div class="bg-light rounded-3 p-3 h-100">
              <p class="text-secondary small fw-bold mb-2">{{ card.label }}</p>
              <div class="fs-3 fw-bold text-dark">{{ card.value }}</div>
            </div>
          </div>
        </div>

        <div class="row g-4">
          <div class="col-12 col-xl-4">
            <h6 class="fw-bold mb-3">Role Distribution</h6>
            <div v-for="role in roleRows" :key="role.role" class="d-flex justify-content-between border-bottom py-2">
              <span class="text-secondary">{{ role.role }}</span>
              <span class="fw-bold">{{ role.count }}</span>
            </div>
          </div>
          <div class="col-12 col-xl-8">
            <h6 class="fw-bold mb-3">Registered Users</h6>
            <div class="table-responsive">
              <table class="table align-middle">
                <caption class="visually-hidden">Registered SafeSpace users visible to administrators</caption>
                <thead class="table-light">
                  <tr>
                    <th>Anonymous ID</th>
                    <th>Email</th>
                    <th>Profile</th>
                    <th>Location</th>
                    <th>Role</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="user in allUsers" :key="user.id">
                    <td class="fw-bold">{{ user.username || 'N/A' }}</td>
                    <td>{{ user.email || 'N/A' }}</td>
                    <td>
                      <div class="fw-bold">{{ user.alias || 'N/A' }}</div>
                      <small class="text-secondary">{{ user.school || 'No school recorded' }}</small>
                    </td>
                    <td>{{ [user.city, user.country].filter(Boolean).join(', ') || 'N/A' }}</td>
                    <td><span class="badge bg-dark">{{ user.role || 'student' }}</span></td>
                    <td>{{ user.status || 'active' }}</td>
                  </tr>
                  <tr v-if="allUsers.length === 0">
                    <td colspan="6" class="text-center text-muted py-4">No users found.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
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
              <label for="profile-alias" class="visually-hidden">Profile alias</label>
              <input id="profile-alias" type="text" v-model="profileData.alias" class="form-control bg-light border-0 p-3 rounded-3" placeholder="Alias: e.g. SilentWolf">
            </div>
            <div class="col-md-2">
              <label for="profile-age" class="visually-hidden">Profile age</label>
              <input id="profile-age" type="number" v-model="profileData.age" class="form-control bg-light border-0 p-3 rounded-3" placeholder="Age: 16">
            </div>
            <div class="col-md-6">
              <label for="profile-school" class="visually-hidden">Profile school</label>
              <input id="profile-school" type="text" v-model="profileData.school" class="form-control bg-light border-0 p-3 rounded-3" placeholder="School: (Optional)">
            </div>
          </div>
          <div class="row g-3 mb-4">
            <div class="col-md-3">
              <label for="profile-city" class="visually-hidden">Profile city</label>
              <input id="profile-city" type="text" v-model="profileData.city" class="form-control bg-light border-0 p-3 rounded-3" placeholder="City">
            </div>
            <div class="col-md-3">
              <label for="profile-country" class="visually-hidden">Profile country</label>
              <input id="profile-country" type="text" v-model="profileData.country" class="form-control bg-light border-0 p-3 rounded-3" placeholder="Country">
            </div>
            <div class="col-md-3">
              <label for="profile-language" class="visually-hidden">Preferred language</label>
              <input id="profile-language" type="text" v-model="profileData.preferredLanguage" class="form-control bg-light border-0 p-3 rounded-3" placeholder="Language">
            </div>
            <div class="col-md-3">
              <label for="profile-support-needs" class="visually-hidden">Support needs</label>
              <input id="profile-support-needs" type="text" v-model="profileData.supportNeeds" class="form-control bg-light border-0 p-3 rounded-3" placeholder="Support needs">
            </div>
          </div>
          <div class="mb-4">
            <label for="profile-bio" class="visually-hidden">Profile bio</label>
            <textarea id="profile-bio" v-model="profileData.bio" class="form-control bg-light border-0 p-3 rounded-3" rows="3" placeholder="Public Bio: (No identifying details)..."></textarea>
          </div>
          <button type="submit" class="btn btn-primary px-5 py-3 rounded-pill shadow-sm fw-bold">Save Profile Details</button>
          <span v-if="profileMessage" class="text-success ms-3 fw-bold" role="status">{{ profileMessage }}</span>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { secureSave, secureLoad, secureLoadSession } from '../utils/security'
import { logoutUser } from '../services/authService'
import { fetchAdminDashboardStats, fetchUsers, seedDemoData } from '../services/dataService'

const router = useRouter()
const currentUser = ref(null)
const allUsers = ref([])
const adminStats = ref(null)
const isLoadingAdmin = ref(false)
const isSeedingDemo = ref(false)
const demoMessage = ref('')

// Profile and SOS
const profileData = ref({
  alias: '',
  age: '',
  school: '',
  city: '',
  country: '',
  preferredLanguage: '',
  supportNeeds: '',
  bio: ''
})
const profileMessage = ref('')
const sosUrl = ref('')
const sosMessage = ref('')

const buildDemoProfiles = (session) => ({
  [session.username]: {
    username: session.username,
    alias: 'SafeSpace Admin',
    age: '22',
    school: 'Monash / Suzhou exchange program',
    city: 'Melbourne',
    country: 'Australia',
    supportNeeds: 'moderation demo, evidence collection, Firebase presentation',
    preferredLanguage: 'English / Mandarin',
    timeZone: 'AEST / CST',
    wellbeingGoal: 'Demonstrate privacy, moderation, dashboard, and support-sharing workflows clearly.',
    trustedSupport: 'SafeSpace admin dashboard and assignment evidence checklist',
    bio: 'Demo administrator profile used to present moderation, dashboards, community safety, and support workflows.'
  },
  MayaCare: {
    username: 'MayaCare',
    alias: 'Maya',
    age: '19',
    school: 'Monash University',
    city: 'Melbourne',
    country: 'Australia',
    supportNeeds: 'exam anxiety, sleep routine',
    preferredLanguage: 'English',
    timeZone: 'AEST',
    wellbeingGoal: 'Keep revision sustainable without losing sleep.',
    trustedSupport: 'University counselling and peer study group',
    bio: 'Trying to build steadier study routines and support others during exam periods.'
  },
  LiWei_Study: {
    username: 'LiWei_Study',
    alias: 'Li Wei',
    age: '21',
    school: 'Suzhou / Melbourne exchange',
    city: 'Suzhou',
    country: 'China',
    supportNeeds: 'homesickness, bilingual counselling',
    preferredLanguage: 'Mandarin / English',
    timeZone: 'CST / AEST',
    wellbeingGoal: 'Balance exchange study, family contact, and bilingual help-seeking.',
    trustedSupport: 'Bilingual counsellor and international student advisor',
    bio: 'International student interested in bilingual wellbeing resources.'
  },
  SamPeer: {
    username: 'SamPeer',
    alias: 'Sam',
    age: '20',
    school: 'Clayton campus',
    city: 'Melbourne',
    country: 'Australia',
    supportNeeds: 'peer support, study planning',
    preferredLanguage: 'English',
    timeZone: 'AEST',
    wellbeingGoal: 'Support peers without taking on more than one student can carry.',
    trustedSupport: 'Peer support lead and campus wellbeing mentor',
    bio: 'Peer supporter who likes practical, low-pressure study habits.'
  },
  AminaGlobal: {
    username: 'AminaGlobal',
    alias: 'Amina',
    age: '22',
    school: 'International exchange program',
    city: 'Singapore',
    country: 'Singapore',
    supportNeeds: 'culture shock, social connection',
    preferredLanguage: 'English',
    timeZone: 'SGT',
    wellbeingGoal: 'Build routines that work across campus and home time zones.',
    trustedSupport: 'International student network and online support chat',
    bio: 'Looking for international student support resources across time zones.'
  },
  NoahNotes: {
    username: 'NoahNotes',
    alias: 'Noah',
    age: '18',
    school: 'London study abroad',
    city: 'London',
    country: 'United Kingdom',
    supportNeeds: 'low mood, routine building',
    preferredLanguage: 'English',
    timeZone: 'GMT',
    wellbeingGoal: 'Use mood records to prepare honestly for counselling appointments.',
    trustedSupport: 'Student Minds drop-in and trusted flatmate',
    bio: 'Uses journaling and short walks to notice mood changes.'
  },
  YukiCalm: {
    username: 'YukiCalm',
    alias: 'Yuki',
    age: '23',
    school: 'Tokyo student support network',
    city: 'Tokyo',
    country: 'Japan',
    supportNeeds: 'panic symptoms, multilingual support',
    preferredLanguage: 'Japanese / English',
    timeZone: 'JST',
    wellbeingGoal: 'Practise grounding skills before crowded public transport.',
    trustedSupport: 'Multilingual student care clinic',
    bio: 'Practises grounding strategies before crowded commutes.'
  },
  WellbeingMentor: {
    username: 'WellbeingMentor',
    alias: 'Mentor',
    age: '28',
    school: 'SafeSpace support team',
    city: 'Melbourne',
    country: 'Australia',
    supportNeeds: 'moderation, resource review',
    preferredLanguage: 'English',
    timeZone: 'AEST',
    wellbeingGoal: 'Keep community support safe, respectful, and evidence-ready for demo review.',
    trustedSupport: 'SafeSpace admin dashboard and moderation logs',
    bio: 'Admin demo profile for resource announcements and moderation examples.'
  }
})

const mergeProfileDefaults = (defaults, saved = {}) =>
  Object.entries(defaults).reduce((profile, [key, value]) => {
    const savedValue = saved[key]
    profile[key] = savedValue === '' || savedValue === undefined || savedValue === null ? value : savedValue
    return profile
  }, {})

onMounted(async () => {
  const session = secureLoadSession('safespace_session')
  if (session) {
    currentUser.value = session
    
    if (session.role === 'admin') {
      await loadAdminDashboard()
    }

    // Load Profile
    const profiles = secureLoad('safespace_profiles') || {}
    if (session.role === 'admin') {
      const demoProfiles = buildDemoProfiles(session)
      const completedProfile = mergeProfileDefaults(demoProfiles[session.username], profiles[session.username])
      secureSave('safespace_profiles', {
        ...profiles,
        ...demoProfiles,
        [session.username]: completedProfile
      })
      profileData.value = completedProfile
    } else if (profiles[session.username]) {
      profileData.value = profiles[session.username]
    }

    // Load SOS URL
    const sosLinks = secureLoad('safespace_sos_links') || {}
    sosUrl.value = sosLinks[session.username] || ''
  }
})

const adminCards = computed(() => {
  const stats = adminStats.value || {}
  return [
    { label: 'USERS', value: stats.users || 0 },
    { label: 'MOOD LOGS', value: stats.moodLogs || 0 },
    { label: 'POSTS', value: stats.communityPosts || 0 },
    { label: 'EMAILS', value: stats.emailRequests || 0 },
    { label: 'CLINICS', value: stats.clinics || 0 },
    { label: 'RESOURCES', value: stats.resources || 0 },
    { label: 'RATINGS', value: stats.ratings || 0 }
  ]
})

const roleRows = computed(() =>
  Object.entries(adminStats.value?.roleCounts || {}).map(([role, count]) => ({ role, count }))
)

const loadAdminDashboard = async () => {
  try {
    isLoadingAdmin.value = true
    const [stats, users] = await Promise.all([
      fetchAdminDashboardStats(),
      fetchUsers()
    ])
    adminStats.value = stats
    allUsers.value = users
  } finally {
    isLoadingAdmin.value = false
  }
}

const seedDemo = async () => {
  try {
    isSeedingDemo.value = true
    demoMessage.value = ''
    const result = await seedDemoData(currentUser.value)
    const profiles = secureLoad('safespace_profiles') || {}
    secureSave('safespace_profiles', {
      ...profiles,
      ...buildDemoProfiles(currentUser.value)
    })
    profileData.value = secureLoad('safespace_profiles')[currentUser.value.username]
    await loadAdminDashboard()
    demoMessage.value = `Demo data ready: ${result.users} users, ${result.clinics} clinics, ${result.resources} resources, ${result.communityPosts} posts, ${result.moodLogs} mood logs, ${result.ratings} ratings, ${result.emailRequests} email records.`
  } catch (error) {
    demoMessage.value = `Could not seed demo data: ${error.message}`
  } finally {
    isSeedingDemo.value = false
  }
}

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
