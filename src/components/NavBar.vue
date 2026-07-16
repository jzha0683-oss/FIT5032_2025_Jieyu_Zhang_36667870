<template>
  <!-- Emergency Button Area with Absolute Floating Layout -->
  <div class="emergency-actions">
    <button class="btn btn-danger me-2 fw-bold">SOS</button>
    <!-- Quick Exit -->
    <a href="https://www.google.com" class="btn btn-secondary fw-bold">Quick Exit</a>
  </div>

  <!-- Responsive Navigation Bar -->
  <nav class="navbar navbar-expand-lg navbar-light bg-light sidebar-nav shadow-sm">
    <div class="container-fluid flex-lg-column align-items-lg-start px-4 pt-lg-4">
      <router-link class="navbar-brand fw-bold fs-3 mb-lg-4" to="/">SafeSpace</router-link>
      
      <!-- Hamburger Menu Button for Mobile -->
      <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
        <span class="navbar-toggler-icon"></span>
      </button>

      <div class="collapse navbar-collapse w-100" id="navbarNav">
        <ul class="navbar-nav flex-column w-100 fs-5 mt-3 mt-lg-0">
          <li class="nav-item mb-lg-2">
            <router-link class="nav-link" active-class="active fw-bold text-primary" to="/">Home</router-link>
          </li>
          <li class="nav-item mb-lg-2">
            <router-link class="nav-link" active-class="active fw-bold text-primary" to="/mood">Mood</router-link>
          </li>
          <li class="nav-item mb-lg-2">
            <router-link class="nav-link" active-class="active fw-bold text-primary" to="/community">Community</router-link>
          </li>
          <li class="nav-item mb-lg-2">
            <router-link class="nav-link" active-class="active fw-bold text-primary" to="/help">Help</router-link>
          </li>
          <li class="nav-item mt-lg-5">
            <router-link class="nav-link text-secondary" active-class="active fw-bold text-dark" to="/account">Account</router-link>
          </li>
        </ul>
      </div>
    </div>
  </nav>
</template>

<style scoped>

.emergency-actions {
  position: fixed;
  top: 15px;
  right: 15px;
  z-index: 1050; 
}


@media (min-width: 992px) {
  .sidebar-nav {
    width: 250px;
    height: 100vh;
    position: fixed;
    top: 0;
    left: 0;
    align-items: flex-start;
  }
}
</style>