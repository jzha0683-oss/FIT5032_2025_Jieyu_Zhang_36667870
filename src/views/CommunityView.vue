<template>
  <div class="container-fluid p-0 position-relative">
    
    <!-- Profile Modal Overlay -->
    <div v-if="showProfile" class="profile-modal-overlay d-flex align-items-center justify-content-center" role="dialog" aria-modal="true" aria-labelledby="profile-modal-title" @click.self="showProfile = false">
      <div class="card border-0 shadow-lg rounded-4 p-4" style="width: 350px; z-index: 1050;">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h5 id="profile-modal-title" class="fw-bold m-0 text-dark">User Profile</h5>
          <button type="button" class="btn-close" aria-label="Close profile dialog" @click="showProfile = false"></button>
        </div>
        <div v-if="activeProfile" class="text-start">
          <p class="mb-2"><strong>Alias:</strong> {{ activeProfile.alias || 'Anonymous' }}</p>
          <p class="mb-2"><strong>Age:</strong> {{ activeProfile.age || 'Not specified' }}</p>
          <p class="mb-2"><strong>School:</strong> {{ activeProfile.school || 'Not specified' }}</p>
          <p class="mb-2"><strong>Location:</strong> {{ [activeProfile.city, activeProfile.country].filter(Boolean).join(', ') || 'Not specified' }}</p>
          <p class="mb-2"><strong>Support needs:</strong> {{ formatSupportNeeds(activeProfile.supportNeeds) }}</p>
          <p class="mb-2"><strong>Language:</strong> {{ activeProfile.preferredLanguage || 'Not specified' }}</p>
          <p class="mb-2"><strong>Time zone:</strong> {{ activeProfile.timeZone || 'Not specified' }}</p>
          <p class="mb-2"><strong>Wellbeing goal:</strong> {{ activeProfile.wellbeingGoal || 'Not specified' }}</p>
          <p class="mb-2"><strong>Trusted support:</strong> {{ activeProfile.trustedSupport || 'Not specified' }}</p>
          <hr>
          <p class="text-secondary small mb-0"><strong>Bio:</strong> <br> {{ activeProfile.bio || 'This user has not written a bio yet.' }}</p>
        </div>
        <div v-else class="text-center text-muted py-3">
          Profile data not found.
        </div>
      </div>
    </div>

    <!-- Header -->
    <div class="d-flex justify-content-between align-items-end mb-4">
      <div>
        <h1 class="fw-bold fs-2 text-dark">Community</h1>
        <p class="text-secondary fs-6 mt-2 m-0">A safe space to share and support each other.</p>
      </div>
    </div>

    <!-- Post Box -->
    <div class="card border-0 shadow-sm rounded-4 mb-4 bg-light">
      <div class="card-body p-4">
        <label for="community-post" class="visually-hidden">New anonymous community post</label>
        <textarea id="community-post" v-model="newPostText" class="form-control border-0 bg-white p-3 rounded-3 mb-3" rows="3" placeholder="Share your thoughts anonymously..."></textarea>
        <div class="text-end">
          <button type="button" class="btn btn-dark px-4 py-2 rounded-pill fw-bold" :disabled="isSaving" @click="publishPost">
            {{ isSaving ? 'Publishing...' : 'Publish Post' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Public Feed -->
    <div class="row g-4">
      <div class="col-12" v-for="post in posts" :key="post.id">
        <div class="card border-0 shadow-sm rounded-4 h-100" :class="{'opacity-75': post.author === 'Cancelled Account'}">
          <div class="card-body p-4">
            
            <div class="d-flex align-items-center mb-3">
              <!-- Avatar (Clickable unless cancelled) -->
              <button type="button"
                   class="avatar-button bg-primary text-white rounded-circle d-flex align-items-center justify-content-center fw-bold me-3 border-0"
                   :class="{'cursor-pointer shadow-sm': post.author !== 'Cancelled Account', 'bg-secondary': post.author === 'Cancelled Account'}"
                   :disabled="post.author === 'Cancelled Account'"
                   :aria-label="`Open profile for ${post.author}`"
                   @click="openProfile(post.author)">
                {{ post.author === 'Cancelled Account' ? 'X' : post.author.charAt(0).toUpperCase() }}
              </button>
              
              <div>
                <h6 class="fw-bold mb-0 text-dark">
                  {{ post.author }} 
                  <button v-if="post.author !== 'Cancelled Account'" type="button" class="badge bg-light text-dark ms-2 border view-profile-button" @click="openProfile(post.author)">View Profile</button>
                </h6>
                <small class="text-muted">{{ post.date }}</small>
              </div>
              <span v-if="post.role === 'admin'" class="badge bg-danger ms-auto px-3 py-2 rounded-pill">System Admin</span>
            </div>
            
            <p class="text-secondary lh-lg mb-4">{{ post.text }}</p>

            <!-- Interaction Bar -->
            <div class="d-flex align-items-center gap-3 border-top pt-3">
              <button type="button" class="btn btn-sm rounded-pill fw-medium px-3" :class="post.likes.includes(currentUser?.uid) ? 'btn-danger' : 'btn-outline-danger'" :aria-pressed="post.likes.includes(currentUser?.uid)" @click="toggleLike(post)">
                <span v-if="post.likes.includes(currentUser?.uid)">❤️ Liked ({{ post.likes.length }})</span>
                <span v-else>🤍 Like ({{ post.likes.length }})</span>
              </button>
              
              <button type="button" class="btn btn-sm btn-outline-secondary rounded-pill fw-medium px-3" :aria-expanded="post.showReply" @click="post.showReply = !post.showReply">
                💬 Reply ({{ post.replies.length }})
              </button>

              <button v-if="currentUser.role === 'admin'" type="button" class="btn btn-sm btn-dark rounded-pill fw-medium px-3 ms-auto" @click="deletePost(post.id)">
                🗑️ Admin Delete
              </button>
            </div>

            <!-- Replies -->
            <div v-if="post.showReply" class="mt-4 bg-light p-3 rounded-3">
              <div v-for="(reply, replyIndex) in post.replies" :key="reply.id || reply.date" class="mb-3 border-bottom pb-2">
                <div class="d-flex gap-2 align-items-start">
                  <div class="flex-grow-1">
                    <span class="fw-bold text-dark small me-2 cursor-pointer" @click="openProfile(reply.author)">
                      {{ reply.author }}:
                    </span>
                    <span class="text-secondary small" :class="{'text-decoration-line-through': reply.author === 'Cancelled Account'}">{{ reply.text }}</span>
                  </div>
                  <button
                    v-if="currentUser?.role === 'admin'"
                    type="button"
                    class="btn btn-sm btn-outline-danger rounded-pill px-3"
                    @click="deleteReply(post, replyIndex)"
                  >
                    Delete
                  </button>
                </div>
              </div>
              
              <div class="d-flex gap-2 mt-2">
                <label :for="`reply-${post.id}`" class="visually-hidden">Reply to {{ post.author }}</label>
                <input :id="`reply-${post.id}`" type="text" v-model="post.tempReply" class="form-control form-control-sm border-0 rounded-pill px-3" placeholder="Write a reply...">
                <button type="button" class="btn btn-sm btn-primary rounded-pill px-3 fw-bold" @click="submitReply(post)">Send</button>
              </div>
            </div>

          </div>
        </div>
      </div>
      <div v-if="isLoading" class="text-center text-muted mt-5">
        Loading community posts...
      </div>
      <div v-else-if="posts.length === 0" class="text-center text-muted mt-5">
        No community posts yet. Be the first to share!
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { secureLoad, secureLoadSession } from '../utils/security'
import {
  createCommunityPost,
  deleteCommunityPost,
  fetchCommunityPosts,
  updateCommunityPost
} from '../services/dataService'

const posts = ref([])
const newPostText = ref('')
const currentUser = ref(null)
const isLoading = ref(true)
const isSaving = ref(false)

// Profile Modal State
const showProfile = ref(false)
const activeProfile = ref(null)

onMounted(async () => {
  currentUser.value = secureLoadSession('safespace_session')
  try {
    const cloudPosts = await fetchCommunityPosts()
    posts.value = cloudPosts.map(p => ({
      ...p,
      showReply: false,
      tempReply: ''
    }))
  } catch (error) {
    console.error('Could not load community posts', error)
  } finally {
    isLoading.value = false
  }
})

const openProfile = (authorName) => {
  if (authorName === 'Cancelled Account') return // Do nothing if cancelled
  
  const profiles = secureLoad('safespace_profiles') || {}
  activeProfile.value = profiles[authorName] || { alias: authorName }
  showProfile.value = true
}

const sanitizeHTML = (str) => {
  return str.replace(/[&<>'"]/g, tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag))
}

const formatSupportNeeds = (needs) => {
  if (Array.isArray(needs) && needs.length > 0) return needs.join(', ')
  if (typeof needs === 'string' && needs.trim()) return needs
  return 'Not specified'
}

const publishPost = async () => {
  if (!newPostText.value.trim()) return

  try {
    isSaving.value = true
    const newPost = await createCommunityPost({
      user: currentUser.value,
      text: sanitizeHTML(newPostText.value)
    })
    posts.value.unshift({ ...newPost, showReply: false, tempReply: '' })
    newPostText.value = ''
  } catch (error) {
    alert(`Could not publish post: ${error.message}`)
  } finally {
    isSaving.value = false
  }
}

const toggleLike = async (post) => {
  const userIndex = post.likes.indexOf(currentUser.value.uid)
  if (userIndex === -1) {
    post.likes.push(currentUser.value.uid)
  } else {
    post.likes.splice(userIndex, 1)
  }
  await updateCommunityPost(post.id, { likes: post.likes })
}

const submitReply = async (post) => {
  if (!post.tempReply.trim()) return
  post.replies.push({
    id: `reply-${Date.now()}`,
    userId: currentUser.value.uid,
    author: currentUser.value.username,
    text: sanitizeHTML(post.tempReply),
    date: Date.now()
  })
  post.tempReply = ''
  await updateCommunityPost(post.id, { replies: post.replies })
}

const deletePost = async (id) => {
  if(confirm("Admin Override: Delete this post?")) {
    posts.value = posts.value.filter(p => p.id !== id)
    await deleteCommunityPost(id)
  }
}

const deleteReply = async (post, replyIndex) => {
  if (!confirm('Admin Override: Delete this reply?')) return
  post.replies = post.replies.filter((_, index) => index !== replyIndex)
  await updateCommunityPost(post.id, { replies: post.replies })
}
</script>

<style scoped>
.profile-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 1040;
}

.avatar-button {
  width: 45px;
  height: 45px;
}

.view-profile-button {
  font-size: 0.6rem;
  cursor: pointer;
}
</style>
