import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes = [
  {
    path: '/login',
    name: 'login',
    component: () => import('@/pages/LoginPage.vue'),
    meta: { publica: true, titulo: 'Login' },
  },
  {
    path: '/',
    name: 'home',
    component: () => import('@/pages/HomePage.vue'),
    meta: { titulo: 'Início' },
  },
  {
    path: '/colmeias',
    name: 'colmeias',
    component: () => import('@/pages/ColmeiasPage.vue'),
    meta: { titulo: 'Colmeias' },
  },
  {
    path: '/apiarios',
    name: 'apiarios',
    component: () => import('@/pages/ApiariosPage.vue'),
    meta: { titulo: 'Apiários' },
  },
  { path: '/:pathMatch(.*)*', redirect: { name: 'home' } },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// Proteção de rotas: sem autenticação, toda tela privada redireciona ao login
router.beforeEach((to) => {
  const auth = useAuthStore()
  const logado = auth.sessaoValida()

  if (!to.meta.publica && !logado) {
    return { name: 'login', query: to.fullPath !== '/' ? { redirect: to.fullPath } : {} }
  }

  if (to.name === 'login' && logado) {
    return { name: 'home' }
  }

  return true
})

router.afterEach((to) => {
  document.title = to.meta.titulo ? `${to.meta.titulo} · Gestão de Apiários` : 'Gestão de Apiários'
})

export default router
