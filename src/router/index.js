import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import MoodView from '../views/MoodView.vue'
import CommunityView from '../views/CommunityView.vue'
import HelpView from '../views/HelpView.vue'
import AccountView from '../views/AccountView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView
    },
    {
      path: '/mood',
      name: 'mood',
      component: MoodView
    },
    {
      path: '/community',
      name: 'community',
      component: CommunityView
    },
    {
      path: '/help',
      name: 'help',
      component: HelpView
    },
    {
      path: '/account',
      name: 'account',
      component: AccountView
    }
  ]
})

export default router