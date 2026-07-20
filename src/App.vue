<template>
  <div class="app-layout">
    <NavBar />
    
    <!-- Main content container -->
    <main class="main-content">
      <router-view></router-view>
    </main>
  </div>
</template>

<script setup>
import { RouterView } from 'vue-router'
import NavBar from './components/NavBar.vue'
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
