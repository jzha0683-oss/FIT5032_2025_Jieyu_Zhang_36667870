<template>
  <div class="connection-status" :class="isOnline ? 'online' : 'offline'" role="status" aria-live="polite">
    <span class="status-dot" aria-hidden="true"></span>
    <span>{{ isOnline ? 'Online' : 'Offline privacy mode' }}</span>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue'

const isOnline = ref(navigator.onLine)

const updateStatus = () => {
  isOnline.value = navigator.onLine
}

onMounted(() => {
  window.addEventListener('online', updateStatus)
  window.addEventListener('offline', updateStatus)
})

onUnmounted(() => {
  window.removeEventListener('online', updateStatus)
  window.removeEventListener('offline', updateStatus)
})
</script>

<style scoped>
.connection-status {
  position: fixed;
  right: 50px;
  bottom: 28px;
  z-index: 1060;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border-radius: 999px;
  font-size: 0.9rem;
  font-weight: 700;
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.18);
}

.connection-status.online {
  background: #ecfdf5;
  color: #047857;
  border: 1px solid #a7f3d0;
}

.connection-status.offline {
  background: #fff7ed;
  color: #c2410c;
  border: 1px solid #fed7aa;
}

.status-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: currentColor;
}

@media (max-width: 991px) {
  .connection-status {
    right: 20px;
    bottom: 20px;
  }
}
</style>
