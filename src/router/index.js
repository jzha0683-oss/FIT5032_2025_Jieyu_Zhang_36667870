import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import MoodView from '../views/MoodView.vue'
import CommunityView from '../views/CommunityView.vue'
import HelpView from '../views/HelpView.vue'
import AccountView from '../views/AccountView.vue'
import LoginView from '../views/LoginView.vue' // Import Login

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/login', name: 'login', component: LoginView },
    { path: '/', name: 'home', component: HomeView, meta: { requiresAuth: true } },
    { path: '/mood', name: 'mood', component: MoodView, meta: { requiresAuth: true } },
    { path: '/community', name: 'community', component: CommunityView, meta: { requiresAuth: true } },
    { path: '/help', name: 'help', component: HelpView, meta: { requiresAuth: true } },
    { path: '/account', name: 'account', component: AccountView, meta: { requiresAuth: true } }
  ]
})

// BR C.1 & C.2: Route Guard for Authentication
router.beforeEach((to, from, next) => {
  const isAuthenticated = localStorage.getItem('safespace_user')

  if (to.meta.requiresAuth && !isAuthenticated) {
    next('/login') // Force redirect to login if not authenticated
  } else if (to.name === 'login' && isAuthenticated) {
    next('/') // Prevent going back to login if already logged in
  } else {
    next()
  }
})

export default router