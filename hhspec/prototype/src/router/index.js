import { createRouter, createWebHashHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    redirect: '/surveys'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { title: '登录' }
  },
  {
    path: '/surveys',
    name: 'SurveyList',
    component: () => import('@/views/SurveyList.vue'),
    meta: { title: '我的问卷' }
  },
  {
    path: '/create',
    name: 'AICreate',
    component: () => import('@/views/AICreate.vue'),
    meta: { title: 'AI 创建问卷' }
  },
  {
    path: '/survey/:id/edit',
    name: 'SurveyEditor',
    component: () => import('@/views/SurveyEditor.vue'),
    meta: { title: '问卷编辑器' }
  },
  {
    path: '/survey/:id/dashboard',
    name: 'Dashboard',
    component: () => import('@/views/Dashboard.vue'),
    meta: { title: '数据回收看板' }
  },
  {
    path: '/s/:shareToken',
    name: 'AnswerChat',
    component: () => import('@/views/AnswerChat.vue'),
    meta: { title: '问卷作答' }
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

router.beforeEach((to) => {
  document.title = `${to.meta.title || 'Survey Builder'} — Survey Builder`
})

export default router
