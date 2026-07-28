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

    <!--The <main> tag in HTML is used to specify the main content of a document-->
    <main class="text-center mt-5">
      <!--If there are no data returned, then skip rendering the information-->
      <div v-if="weatherData">
        <!--Display the weather data attribute returned from API-->
        <h2>
          {{ weatherData.name }}, {{ weatherData.sys.country }}
        </h2>
        <div>
          <!--The image source of the weather icon-->
          <img :src="iconUrl" alt="Weather Icon" />
          <p class="fs-4">{{ temperature }} °C</p>
        </div>
        <!-- weather[0] means the current weather-->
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

// Using your provided API Key
const apikey = "f2049c01cb14e82486db05c8fb749270"; 

export default {
  name: "App",
  data() {
    return {
      city: "",
      weatherData: null,
      hourlyForecast: [],
      dailyForecast: [],
      loading: false
    };
  },
  computed: {
    // Convert Kelvin to Celsius
    temperature() {
      return this.weatherData
        ? Math.floor(this.weatherData.main.temp - 273.15)
        : null;
    },
    // Get the current weather icon using the API link
    iconUrl() {
      return this.weatherData
        ? `http://api.openweathermap.org/img/w/${this.weatherData.weather[0].icon}.png`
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
          const url = `http://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${apikey}`;
          await this.fetchWeatherData(url);
        });
      }
    },
    // Implementation for Distinction/HD requirement: Search Weather by City
    async searchByCity() {
      if (this.city.trim() !== '') {
        const url = `http://api.openweathermap.org/data/2.5/weather?q=${this.city}&appid=${apikey}`;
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