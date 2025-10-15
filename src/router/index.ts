import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home
  },
  {
    path: '/casos',
    name: 'PanelCasos',
    component: () => import('../views/PanelCasos.vue')
  },
  {
    path: '/casos/nuevo',
    name: 'NuevoCaso',
    component: () => import('../views/DetalleCaso.vue'),
    props: { id: 'nuevo' }
  },
  {
    path: '/casos/simple',
    name: 'CasoSimple',
    component: () => import('../views/FormularioSimple.vue')
  },
  {
    path: '/casos/:id',
    name: 'DetalleCaso',
    component: () => import('../views/DetalleCaso.vue'),
    props: true
  },
  {
    path: '/vencimientos',
    name: 'PanelVencimientos',
    component: () => import('../views/PanelVencimientos.vue')
  },
  {
    path: '/auditoria',
    name: 'BusquedaAuditoria',
    component: () => import('../views/BusquedaAuditoria.vue')
  },
  {
    path: '/about',
    name: 'About',
    // Lazy loading
    component: () => import('../views/About.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router