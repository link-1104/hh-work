import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'StyleList',
    component: () => import('../views/StyleList.vue'),
  },
  {
    path: '/style/:id',
    name: 'StyleDetail',
    component: () => import('../views/StyleDetail.vue'),
  },
  {
    path: '/compare',
    name: 'StyleCompare',
    component: () => import('../views/StyleCompare.vue'),
  },
  {
    path: '/editor/:id?',
    name: 'StyleEditor',
    component: () => import('../views/StyleEditor.vue'),
  },
  {
    path: '/review',
    name: 'ReviewDashboard',
    component: () => import('../views/ReviewDashboard.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
