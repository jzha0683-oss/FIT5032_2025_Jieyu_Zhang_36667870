<template>
  <div class="container-fluid p-0">
    <div class="d-flex justify-content-between align-items-end mb-4">
      <div>
        <h1 class="fw-bold fs-2 text-dark">Community</h1>
        <p class="text-secondary fs-6 mt-2 m-0">A safe space to share and support each other.</p>
      </div>
    </div>

    <!-- Post Box -->
    <div class="card border-0 shadow-sm rounded-4 mb-4 bg-light">
      <div class="card-body p-4">
        <textarea v-model="newPostText" class="form-control border-0 bg-white p-3 rounded-3 mb-3" rows="3" placeholder="Share your thoughts anonymously with the community..."></textarea>
        <div class="text-end">
          <button class="btn btn-dark px-4 py-2 rounded-pill fw-bold" @click="publishPost">Publish Post</button>
        </div>
      </div>
    </div>

    <!-- Public Feed -->
    <div class="row g-4">
      <div class="col-12" v-for="post in posts" :key="post.id">
        <div class="card border-0 shadow-sm rounded-4 h-100">
          <div class="card-body p-4">
            <div class="d-flex align-items-center mb-3">
              <div class="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center fw-bold me-3" style="width: 45px; height: 45px;">
                {{ post.author.charAt(0).toUpperCase() }}
              </div>
              <div>
                <h6 class="fw-bold mb-0 text-dark">{{ post.author }}</h6>
                <small class="text-muted">{{ post.date }}</small>
              </div>
              <span v-if="post.role === 'counselor'" class="badge bg-danger ms-auto px-3 py-2 rounded-pill">Verified Counselor</span>
            </div>
            <p class="text-secondary lh-lg mb-0">{{ post.text }}</p>
          </div>
        </div>
      </div>
      <div v-if="posts.length === 0" class="text-center text-muted mt-5">
        No community posts yet. Be the first to share!
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { secureSave, secureLoad } from '../utils/security'

const posts = ref([])
const newPostText = ref('')
const currentUser = ref(null)

onMounted(() => {
  currentUser.value = secureLoad('safespace_session')
  const savedPosts = secureLoad('safespace_community_posts')
  if (savedPosts) posts.value = savedPosts
})

const sanitizeHTML = (str) => {
  return str.replace(/[&<>'"]/g, 
    tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
  )
}

const publishPost = () => {
  if (!newPostText.value.trim()) return

  const newPost = {
    id: Date.now(),
    author: currentUser.value.username,
    role: currentUser.value.role,
    text: sanitizeHTML(newPostText.value),
    date: new Date().toLocaleDateString()
  }

  posts.value.unshift(newPost)
  secureSave('safespace_community_posts', posts.value)
  newPostText.value = ''
}
</script>