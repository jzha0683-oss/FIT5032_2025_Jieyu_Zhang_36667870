<template>
  <div>
    <div class="d-flex flex-column flex-lg-row gap-2 mb-3">
      <label for="clinic-map-selector" class="visually-hidden">Select clinic on map</label>
      <select id="clinic-map-selector" v-model="selectedClinicId" class="form-select bg-light border-0 rounded-pill px-4" @change="focusSelectedClinic">
        <option value="">Select a clinic...</option>
        <option v-for="clinic in clinicsWithCoordinates" :key="clinic.id" :value="clinic.id">
          {{ clinic.name }}
        </option>
      </select>
      <button type="button" class="btn btn-outline-primary rounded-pill px-4 fw-bold" @click="detectLocation">
        Use My Location
      </button>
    </div>

    <div ref="mapElement" class="clinic-map rounded-4" role="application" aria-label="Interactive clinic map showing nearby support services"></div>
    <p class="text-secondary small mt-2 mb-0">
      Red numbered markers show clinics from the directory. Select a clinic above or click a marker to view details and directions.
    </p>

    <div v-if="selectedClinic" class="bg-light rounded-4 p-3 mt-3">
      <h6 class="fw-bold mb-2">{{ selectedClinic.name }}</h6>
      <p class="text-secondary small mb-2">{{ selectedClinic.address || 'Address not available' }}</p>
      <p v-if="distanceText" class="text-secondary small mb-2">Approximate distance: {{ distanceText }}</p>
      <a class="btn btn-primary btn-sm rounded-pill px-4 fw-bold" :href="directionsUrl" target="_blank" rel="noopener" :aria-label="`Open directions to ${selectedClinic.name} in a new tab`">
        Open Directions
      </a>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const props = defineProps({
  clinics: {
    type: Array,
    required: true
  }
})

const mapElement = ref(null)
const selectedClinicId = ref('')
const userLocation = ref(null)
let map = null
let markers = []

const clinicsWithCoordinates = computed(() =>
  props.clinics.filter((clinic) => Number.isFinite(Number(clinic.lat)) && Number.isFinite(Number(clinic.lng)))
)

const selectedClinic = computed(() =>
  clinicsWithCoordinates.value.find((clinic) => clinic.id === selectedClinicId.value) || null
)

const distanceText = computed(() => {
  if (!selectedClinic.value || !userLocation.value) return ''
  const kilometres = haversineDistance(
    userLocation.value.lat,
    userLocation.value.lng,
    Number(selectedClinic.value.lat),
    Number(selectedClinic.value.lng)
  )
  return `${kilometres.toFixed(1)} km`
})

const directionsUrl = computed(() => {
  if (!selectedClinic.value) return '#'
  const destination = `${selectedClinic.value.lat},${selectedClinic.value.lng}`
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`
})

const haversineDistance = (lat1, lon1, lat2, lon2) => {
  const radiusKm = 6371
  const toRadians = (degrees) => degrees * Math.PI / 180
  const dLat = toRadians(lat2 - lat1)
  const dLon = toRadians(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLon / 2) ** 2
  return radiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

const renderMarkers = () => {
  if (!map) return

  markers.forEach((marker) => marker.remove())
  markers = clinicsWithCoordinates.value.map((clinic, index) => {
    const marker = L.marker([Number(clinic.lat), Number(clinic.lng)], {
      icon: L.divIcon({
        className: 'clinic-marker',
        html: `<span>${index + 1}</span>`,
        iconSize: [34, 34],
        iconAnchor: [17, 34],
        popupAnchor: [0, -30]
      })
    })
      .addTo(map)
      .bindPopup(`<strong>${clinic.name}</strong><br>${clinic.type || 'Support service'}<br>${clinic.address || clinic.suburb || ''}`)
      .on('click', () => {
        selectedClinicId.value = clinic.id
      })
    return marker
  })

  if (markers.length > 0) {
    const bounds = L.latLngBounds(markers.map((marker) => marker.getLatLng()))
    map.fitBounds(bounds, { padding: [30, 30] })
  }
}

const initialiseMap = async () => {
  await nextTick()
  if (!mapElement.value || map) return

  map = L.map(mapElement.value).setView([-37.9105, 145.1362], 12)
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(map)

  renderMarkers()
}

const focusSelectedClinic = () => {
  if (!map || !selectedClinic.value) return
  map.setView([Number(selectedClinic.value.lat), Number(selectedClinic.value.lng)], 14)
}

const detectLocation = () => {
  if (!navigator.geolocation) {
    alert('Geolocation is not supported by this browser.')
    return
  }

  navigator.geolocation.getCurrentPosition((position) => {
    userLocation.value = {
      lat: position.coords.latitude,
      lng: position.coords.longitude
    }
    L.circleMarker([userLocation.value.lat, userLocation.value.lng], {
      radius: 8,
      color: '#2563eb',
      fillColor: '#2563eb',
      fillOpacity: 0.8
    }).addTo(map).bindPopup('Your approximate location')
    map.setView([userLocation.value.lat, userLocation.value.lng], 13)
  }, () => {
    alert('Could not access your location.')
  })
}

onMounted(initialiseMap)

watch(() => props.clinics, async () => {
  await initialiseMap()
  renderMarkers()
}, { deep: true })
</script>

<style scoped>
.clinic-map {
  min-height: 320px;
  width: 100%;
  border: 1px solid #cbd5e1;
}

:deep(.clinic-marker) {
  width: 34px;
  height: 34px;
  border-radius: 50% 50% 50% 0;
  background: #ef4444;
  border: 3px solid #fff;
  color: #fff;
  box-shadow: 0 8px 18px rgba(239, 68, 68, 0.35);
  transform: rotate(-45deg);
}

:deep(.clinic-marker span) {
  display: grid;
  width: 100%;
  height: 100%;
  place-items: center;
  font-size: 0.8rem;
  font-weight: 800;
  transform: rotate(45deg);
}
</style>
