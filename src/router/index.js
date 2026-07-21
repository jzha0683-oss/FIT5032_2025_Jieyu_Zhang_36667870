// src/router/index.js
import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import MoodView from '../views/MoodView.vue'
import CommunityView from '../views/CommunityView.vue'
import HelpView from '../views/HelpView.vue'
import AccountView from '../views/AccountView.vue'
import LoginView from '../views/LoginView.vue'
import { secureLoad } from '../utils/security'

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

// Route Guard
router.beforeEach((to, from, next) => {
  const session = secureLoad('safespace_session')

  if (to.meta.requiresAuth && !session) {
    next('/login')
  } else if (to.name === 'login' && session) {
    next('/')
  } else {
    next()
  }
})

export default router