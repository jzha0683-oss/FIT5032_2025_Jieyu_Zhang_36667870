<template>
  <div class="container-fluid mb-5">
    <div class="mb-4">
      <h1 class="fw-bold">Home Dashboard</h1>
      <p class="text-muted">Welcome back, Student_#402. Secure and confidential access.</p>
    </div>

    <!-- Upper Half: Charts and Tools -->
    <div class="row g-4 mb-4">
      <div class="col-12 col-md-8">
        <div class="card shadow-sm h-100">
          <div class="card-body">
            <h5 class="card-title fw-bold">Mood Trends</h5>
            <div class="bg-light d-flex align-items-center justify-content-center" style="height: 200px; border: 1px dashed #ccc;">
              <span class="text-muted">[ Interactive Chart Area ]</span>
            </div>
          </div>
        </div>
      </div>
      
      <div class="col-12 col-md-4">
        <div class="card shadow-sm h-100">
          <div class="card-body">
            <h5 class="card-title fw-bold">Relief Tools</h5>
            <div class="d-grid gap-2 mt-3">
              <button class="btn btn-outline-secondary text-start">🎧 Calming Audio</button>
              <button class="btn btn-outline-secondary text-start">🧘 Breathing Tool</button>
              <button class="btn btn-outline-secondary text-start">📝 Local Journal</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Lower Half: Support List -->
    <div class="card shadow-sm">
      <div class="card-body">
        <h5 class="card-title fw-bold mb-3">Support</h5>
        <div class="table-responsive">
          <table class="table align-middle">
            <thead>
              <tr>
                <th>CLINIC</th>
                <th>DISTANCE</th>
                <th>RATING</th>
                <th>ACTION</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>University Wellness Center</td>
                <td>0.5 km</td>
                <td>⭐ 4.8</td>
                <td>
                  <button class="btn btn-primary btn-sm me-2">Book</button>
                  <a href="#" class="text-decoration-none">View Map</a>
                </td>
              </tr>
              <tr>
                <td>City Youth Counseling HQ</td>
                <td>2.1 km</td>
                <td>⭐ 4.5</td>
                <td>
                  <button class="btn btn-primary btn-sm me-2">Book</button>
                  <a href="#" class="text-decoration-none">View Map</a>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
</script>
