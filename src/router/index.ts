import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { auth } from '@/lib/supabase'

// Import views
import Dashboard from '@/views/Dashboard.vue'
import Generator from '@/views/Generator.vue'
import Chat from '@/views/Chat.vue'
import Tavern from '@/views/Tavern.vue'
import TavernOptimized from '@/views/TavernOptimized.vue'
import AdventureFlow from '@/views/AdventureFlow.vue'
import Campaigns from '@/views/Campaigns.vue'
import Profile from '@/views/Profile.vue'
import Auth from '@/views/Auth.vue'

// Define routes
const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Dashboard',
    component: Dashboard,
    meta: {
      title: 'Dashboard',
      requiresAuth: true,
    },
  },
  {
    path: '/generator',
    name: 'Generator',
    component: Generator,
    meta: {
      title: 'Content Generator',
      requiresAuth: true,
    },
  },
  {
    path: '/chat',
    name: 'Chat',
    component: Chat,
    meta: {
      title: 'NPC Chat',
      requiresAuth: true,
    },
  },
  {
    path: '/tavern',
    name: 'Tavern',
    component: Tavern,
    meta: {
      title: 'Karczma',
      requiresAuth: false,
    },
  },
  {
    path: '/tavern-optimized',
    name: 'TavernOptimized',
    component: TavernOptimized,
    meta: {
      title: 'Karczma (Zoptymalizowana)',
      requiresAuth: true,
    },
  },
  {
    path: '/adventure-flow',
    name: 'AdventureFlow',
    component: AdventureFlow,
    meta: {
      title: 'Planer Przygód',
      requiresAuth: true,
    },
  },
  {
    path: '/campaigns',
    name: 'Campaigns',
    component: Campaigns,
    meta: {
      title: 'Campaigns',
      requiresAuth: true,
    },
  },
  {
    path: '/profile',
    name: 'Profile',
    component: Profile,
    meta: {
      title: 'Profile',
      requiresAuth: true,
    },
  },
  {
    path: '/auth',
    name: 'Auth',
    component: Auth,
    meta: {
      title: 'Authentication',
      requiresAuth: false,
    },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    redirect: '/',
  },
]

// Create router
const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    } else {
      return { top: 0 }
    }
  },
})

// Navigation guards - FIXED VERSION
router.beforeEach(async (to, from, next) => {
  // Set page title
  const title = to.meta.title as string
  document.title = title ? `${title} - Warhammer GM Assistant` : 'Warhammer GM Assistant'

  // Check authentication with error handling
  const requiresAuth = to.meta.requiresAuth as boolean

  if (!requiresAuth) {
    // Skip auth check for public routes
    next()
    return
  }

  try {
    const isAuthenticated = await auth.isAuthenticated()

    if (requiresAuth && !isAuthenticated) {
      // Redirect to auth page if not authenticated
      next({ name: 'Auth', query: { redirect: to.fullPath } })
    } else if (to.name === 'Auth' && isAuthenticated) {
      // Redirect to dashboard if already authenticated
      next({ name: 'Dashboard' })
    } else {
      next()
    }
  } catch (error) {
    console.error('Auth check failed:', error)
    // On auth error, allow navigation but log the error
    next()
  }
})

export default router
