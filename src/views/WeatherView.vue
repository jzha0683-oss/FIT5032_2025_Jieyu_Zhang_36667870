<template>
  <div class="container mt-5">
    <div class="header text-center">
      <h1 class="mb-4">WEATHER APP</h1>
      <div class="search-bar d-flex justify-content-center gap-2">
        <input 
          type="text" 
          v-model="city" 
          placeholder="Enter city name (e.g. Clayton, AU)" 
          class="form-control w-50 search-input" 
        />
        <button @click="searchByCity" class="btn btn-primary search-button">
          Search
        </button>
      </div>
    </div>

    <main class="text-center mt-5">
      <div v-if="weatherData">
        <h2>
          {{ weatherData.name }}, {{ weatherData.sys.country }}
        </h2>
        <div>
          <img :src="iconUrl" alt="Weather Icon" />
          <p class="fs-4">{{ temperature }} °C</p>
        </div>
        <span class="text-capitalize fs-5">{{ weatherData.weather[0].description }}</span>
      </div>
      <div v-else-if="loading" class="mt-4 text-secondary">
        Loading weather data...
      </div>
    </main>
  </div>
</template>

<script>
import axios from "axios";

// 已经直接填入你的 API Key
const apikey = "f2049c01cb14e82486db05c8fb749270"; 

export default {
  name: "WeatherView",
  data() {
    return {
      city: "",
      weatherData: null,
      loading: false
    };
  },
  computed: {
    temperature() {
      return this.weatherData
        ? Math.floor(this.weatherData.main.temp - 273.15)
        : null;
    },
    // 已经修复为 https://
    iconUrl() {
      return this.weatherData
        ? `https://api.openweathermap.org/img/w/${this.weatherData.weather[0].icon}.png`
        : null;
    },
  },
  mounted() {
    this.fetchCurrentLocationWeather();
  },
  methods: {
    async fetchCurrentLocationWeather() {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(async (position) => {
          const { latitude, longitude } = position.coords;
          // 已经修复为 https://
          const url = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${apikey}`;
          await this.fetchWeatherData(url);
        });
      }
    },
    async searchByCity() {
      if (this.city.trim() !== '') {
        // 已经修复为 https://
        const url = `https://api.openweathermap.org/data/2.5/weather?q=${this.city}&appid=${apikey}`;
        await this.fetchWeatherData(url);
      }
    },
    async fetchWeatherData(url) {
      this.loading = true;
      try {
        const response = await axios.get(url);
        this.weatherData = response.data;
      } catch (error) {
        console.error("Error fetching weather data:", error);
        alert("City not found or API error. Please try again.");
      } finally {
        this.loading = false;
      }
    }
  }
};
</script>