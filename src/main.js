// import './assets/main.css'
// import '@/assets/style.css'
import 'bootstrap/dist/css/bootstrap.min.css'
import { createApp } from 'vue'
import App from './App.vue'
import PrimeVue from 'primevue/config'
import Aura from '@primevue/themes/aura'
import router from './router' 
import { initializeApp } from "firebase/app"

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCxwawk-FHTIXwVMN9bYOn3AbEiFPCnQ1c",
  authDomain: "jieyu-zhang-lab.firebaseapp.com",
  projectId: "jieyu-zhang-lab",
  storageBucket: "jieyu-zhang-lab.firebasestorage.app",
  messagingSenderId: "250765071261",
  appId: "1:250765071261:web:c3cee435efa5063cb49574"
}

// Initialize Firebase
initializeApp(firebaseConfig)

const app = createApp(App)
app.use(PrimeVue, { theme: { preset: Aura } })
app.use(router) 
app.mount('#app')