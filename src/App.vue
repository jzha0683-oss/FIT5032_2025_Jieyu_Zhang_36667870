<template>
  <div v-if="!isLoginPage" class="app-layout">
    <NavBar />
    <ConnectionStatus />
    
    <!-- Main content container pushes to the right of the sidebar -->
    <main class="main-content">
      <router-view></router-view>
    </main>
  </div>
  
  <!-- Render ONLY the login component if on the login route -->
  <router-view v-else />
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, RouterView } from 'vue-router'
import ConnectionStatus from './components/ConnectionStatus.vue'
import NavBar from './components/NavBar.vue'

const route = useRoute()
const isLoginPage = computed(() => route.name === 'login')
</script>

<style>
/* Global reset and background */
body {
  background-color: #f8fafc;
  margin: 0;
  padding: 0;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
}

.app-layout {
  display: flex;
  min-height: 100vh;
}

/* Push content to the right of the expanded sidebar */
.main-content {
  flex-grow: 1;
  padding: 40px 50px;
  margin-left: 280px; 
}

/* Mobile responsive adjustments */
@media (max-width: 991px) {
  .main-content {
    margin-left: 0;
    padding: 90px 20px 30px 20px; 
  }
}
</style>
