<template>
  <div class="container-fluid p-0">
    <!-- Header -->
    <div class="mb-5">
      <h1 class="fw-bold fs-2 text-dark">Home Dashboard</h1>
      <p class="text-secondary fs-5">Welcome back, Student_#402. Secure and confidential access.</p>
    </div>

    <!-- Charts and Tools -->
    <div class="row g-4 mb-4">
      <div class="col-12 col-xl-8">
        <div class="card border-0 shadow-sm rounded-4 h-100">
          <div class="card-body p-4">
            <h5 class="fw-bold mb-4">Mood Trends</h5>
            <div class="bg-light rounded-3 d-flex align-items-center justify-content-center" style="height: 280px; border: 1px dashed #cbd5e1;">
              <span class="text-muted fs-5">[ Interactive Chart Area ]</span>
            </div>
          </div>
        </div>
      </div>
      
      <div class="col-12 col-xl-4">
        <div class="card border-0 shadow-sm rounded-4 h-100">
          <div class="card-body p-4">
            <h5 class="fw-bold mb-4">Relief Tools</h5>
            <div class="d-grid gap-3">
              <button class="btn btn-light border py-3 text-start fs-6 shadow-sm rounded-3">🎧 Calming Audio</button>
              <button class="btn btn-light border py-3 text-start fs-6 shadow-sm rounded-3">🧘 Breathing Tool</button>
              <button class="btn btn-light border py-3 text-start fs-6 shadow-sm rounded-3">📝 Local Journal</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Support Clinics -->
    <div class="card border-0 shadow-sm rounded-4">
      <div class="card-body p-4">
        <h5 class="fw-bold mb-4">Support</h5>
        <div class="table-responsive">
          <table class="table table-borderless align-middle m-0">
            <thead class="text-muted border-bottom">
              <tr>
                <th class="py-3 fw-semibold">CLINIC</th>
                <th class="py-3 fw-semibold">DISTANCE</th>
                <th class="py-3 fw-semibold">RATING</th>
                <th class="py-3 fw-semibold">ACTION</th>
              </tr>
            </thead>
            <tbody>
              <tr class="border-bottom">
                <td class="py-4 fw-medium text-dark">University Wellness Center</td>
                <td class="py-4 text-secondary">0.5 km</td>
                <td class="py-4 text-warning fw-bold">⭐ 4.8</td>
                <td class="py-4">
                  <button class="btn btn-primary btn-sm px-4 py-2 rounded-pill me-3 fw-bold">Book</button>
                  <a href="#" class="text-decoration-none text-primary fw-medium">View Map</a>
                </td>
              </tr>
              <tr>
                <td class="py-4 fw-medium text-dark">City Youth Counseling HQ</td>
                <td class="py-4 text-secondary">2.1 km</td>
                <td class="py-4 text-warning fw-bold">⭐ 4.5</td>
                <td class="py-4">
                  <button class="btn btn-primary btn-sm px-4 py-2 rounded-pill me-3 fw-bold">Book</button>
                  <a href="#" class="text-decoration-none text-primary fw-medium">View Map</a>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>