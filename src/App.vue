<template>
  <div class="app-wrapper">
    <NavBar />
    
    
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

body {
  background-color: #f8f9fa;
  margin: 0;
  padding: 0;
}

.main-content {
  padding-top: 70px; 
  min-height: 100vh;
}


@media (min-width: 992px) {
  .main-content {
    margin-left: 250px;
    padding-top: 20px; 
    padding-right: 20px;
  }
}
</style>
