<template>
  <!-- Floating emergency actions (Restored original UI) -->
  <div class="emergency-actions">
    <button class="btn-sos" type="button" aria-label="Open your emergency SOS exit link" @click="triggerCustomSOS">SOS</button>
    <a href="https://www.google.com" class="btn-quick-exit" aria-label="Quick exit to Google">Quick Exit</a>
  </div>

  <!-- Desktop Sidebar (Restored original UI) -->
  <nav class="sidebar bg-white border-end shadow-sm d-none d-lg-flex flex-column p-4" aria-label="Primary navigation">
    <router-link class="navbar-brand fw-bold fs-3 mb-5 text-dark text-decoration-none" to="/">
      SafeSpace
    </router-link>
    
    <ul class="nav flex-column w-100 gap-2">
      <li class="nav-item">
        <router-link class="nav-link custom-link" active-class="active-link" to="/">Home</router-link>
      </li>
      <li class="nav-item">
        <router-link class="nav-link custom-link" active-class="active-link" to="/mood">Mood</router-link>
      </li>
      <li class="nav-item">
        <router-link class="nav-link custom-link" active-class="active-link" to="/community">Community</router-link>
      </li>
      <li class="nav-item">
        <router-link class="nav-link custom-link" active-class="active-link" to="/help">Help</router-link>
      </li>
      <li class="nav-item mt-4">
        <router-link class="nav-link custom-link" active-class="active-link" to="/account">Account</router-link>
      </li>
    </ul>
  </nav>

  <!-- Mobile Topbar (Restored original UI) -->
  <nav class="navbar navbar-light bg-white border-bottom fixed-top d-lg-none px-3 shadow-sm" aria-label="Mobile navigation">
    <router-link class="navbar-brand fw-bold" to="/">SafeSpace</router-link>
    <button
      class="navbar-toggler"
      type="button"
      data-bs-toggle="collapse"
      data-bs-target="#mobileMenu"
      aria-controls="mobileMenu"
      aria-expanded="false"
      aria-label="Toggle navigation menu"
    >
      <span class="navbar-toggler-icon" aria-hidden="true"></span>
    </button>
    <div class="collapse navbar-collapse mt-3 pb-3" id="mobileMenu">
      <ul class="navbar-nav">
        <li class="nav-item"><router-link class="nav-link" to="/">Home</router-link></li>
        <li class="nav-item"><router-link class="nav-link" to="/mood">Mood</router-link></li>
        <li class="nav-item"><router-link class="nav-link" to="/community">Community</router-link></li>
        <li class="nav-item"><router-link class="nav-link" to="/help">Help</router-link></li>
        <li class="nav-item"><router-link class="nav-link" to="/account">Account</router-link></li>
      </ul>
    </div>
  </nav>
</template>

<script setup>
import { secureSave, secureLoad, secureLoadSession } from '../utils/security' // Import security utils

// SOS Logic: Checks for saved URL, otherwise prompts and saves it
const triggerCustomSOS = () => {
  // 1. Get the current logged-in user
  const session = secureLoadSession('safespace_session')
  if (!session) return 

  // 2. Load the dictionary of SOS links
  const sosLinks = secureLoad('safespace_sos_links') || {}
  let targetUrl = sosLinks[session.username]

  // 3. Check if the user already has a saved SOS link
  if (targetUrl) {
    // Redirect immediately if already configured
    window.location.replace(targetUrl)
  } else {
    // 4. Prompt for URL on first use
    let customUrl = prompt("EMERGENCY EXIT:\nEnter the website URL you want to escape to (e.g., google.com):", "https://www.google.com")
    
    if (customUrl && customUrl.trim() !== '') {
      customUrl = customUrl.trim()
      
      // Ensure URL has http/https format
      if (!customUrl.startsWith('http://') && !customUrl.startsWith('https://')) {
        customUrl = 'https://' + customUrl
      }
      
      // Save the new URL so the prompt doesn't appear next time
      sosLinks[session.username] = customUrl
      secureSave('safespace_sos_links', sosLinks)
      
      // Overwrite history and escape
      window.location.replace(customUrl)
    }
  }
}
</script>

<style scoped>
/* Expanded sidebar */
.sidebar {
  width: 280px;
  height: 100vh;
  position: fixed;
  top: 0;
  left: 0;
  z-index: 1000;
}

/* Link styling */
.custom-link {
  color: #4a5568;
  font-size: 1.15rem;
  padding: 14px 24px;
  border-radius: 10px;
  transition: all 0.2s ease;
}
.custom-link:hover {
  background-color: #f1f5f9;
  color: #1e293b;
}
.active-link {
  background-color: #e2e8f0 !important;
  color: #0f172a !important;
  font-weight: 700;
}

/* Floating button container */
.emergency-actions {
  position: fixed;
  top: 30px;
  right: 50px;
  z-index: 1050;
  display: flex;
  align-items: center;
  gap: 16px;
}

/* SOS Button - Large, rounded, red */
.btn-sos {
  background-color: #ef4444;
  color: white;
  border: none;
  border-radius: 50px; 
  padding: 12px 32px;
  font-size: 1.25rem;
  font-weight: 800;
  letter-spacing: 1px;
  box-shadow: 0 4px 15px rgba(239, 68, 68, 0.4);
  transition: transform 0.2s, background-color 0.2s;
}
.btn-sos:hover {
  background-color: #dc2626;
  transform: scale(1.05);
}

/* Quick Exit Button - Slightly smaller, dark gray */
.btn-quick-exit {
  background-color: #475569;
  color: white;
  text-decoration: none;
  border-radius: 8px;
  padding: 10px 22px;
  font-size: 1rem;
  font-weight: 600;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  transition: background-color 0.2s;
}
.btn-quick-exit:hover {
  background-color: #334155;
  color: white;
}
</style>
