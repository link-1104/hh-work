<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const searchQuery = ref('')
const statusFilter = ref('all')

const surveys = ref([
  { id: 1, title: '2026 年度员工满意度调查', status: 'published', responses: 342, createdAt: '2026-07-08', questionCount: 15 },
  { id: 2, title: '产品体验反馈收集', status: 'draft', responses: 0, createdAt: '2026-07-09', questionCount: 8 },
  { id: 3, title: '客户服务 NPS 评分', status: 'published', responses: 89, createdAt: '2026-07-05', questionCount: 3 },
  { id: 4, title: '培训需求调研', status: 'closed', responses: 56, createdAt: '2026-06-28', questionCount: 12 },
  { id: 5, title: '新功能偏好投票', status: 'draft', responses: 0, createdAt: '2026-07-10', questionCount: 5 },
])

const filteredSurveys = computed(() => {
  return surveys.value.filter(s => {
    const matchSearch = !searchQuery.value || s.title.includes(searchQuery.value)
    const matchStatus = statusFilter.value === 'all' || s.status === statusFilter.value
    return matchSearch && matchStatus
  })
})

const statusLabel = { draft: '草稿', published: '已发布', closed: '已关闭' }
const statusBadge = { draft: 'badge-draft', published: 'badge-published', closed: 'badge-closed' }
</script>

<template>
  <div class="max-w-6xl mx-auto px-6 py-8">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
      <div>
        <h1 class="text-display-md text-ink-900">我的问卷</h1>
        <p class="text-body-md text-ink-500 mt-1">管理和追踪你创建的所有问卷</p>
      </div>
      <router-link to="/create" class="btn-primary inline-flex items-center gap-2 self-start">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path d="M13 10V3L4 14h7v7l9-11h-7z"/>
        </svg>
        AI 创建问卷
      </router-link>
    </div>

    <!-- Filters -->
    <div class="flex flex-col sm:flex-row gap-3 mb-6">
      <div class="relative flex-1 max-w-sm">
        <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
        </svg>
        <input v-model="searchQuery" class="input-field pl-10" placeholder="搜索问卷标题..." />
      </div>
      <div class="flex gap-2">
        <button
          v-for="s in [{k:'all',l:'全部'},{k:'draft',l:'草稿'},{k:'published',l:'已发布'},{k:'closed',l:'已关闭'}]"
          :key="s.k" @click="statusFilter = s.k"
          :class="[
            'px-4 py-2 rounded-md text-body-sm font-medium transition-colors',
            statusFilter === s.k ? 'bg-ink-900 text-white' : 'bg-white text-ink-600 border border-ink-200 hover:bg-ink-50'
          ]">
          {{ s.l }}
        </button>
      </div>
    </div>

    <!-- Survey List -->
    <div v-if="filteredSurveys.length" class="space-y-3">
      <div
        v-for="s in filteredSurveys" :key="s.id"
        class="card flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer hover:shadow-card-hover transition-shadow group"
        @click="router.push(s.status === 'draft' ? `/survey/${s.id}/edit` : `/survey/${s.id}/dashboard`)">
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-3 mb-1.5">
            <h3 class="text-body-lg font-medium text-ink-900 truncate group-hover:text-cdx-700 transition-colors">{{ s.title }}</h3>
            <span :class="statusBadge[s.status]">{{ statusLabel[s.status] }}</span>
          </div>
          <div class="flex items-center gap-4 text-body-sm text-ink-400">
            <span>{{ s.questionCount }} 题</span>
            <span v-if="s.status !== 'draft'">{{ s.responses }} 份回收</span>
            <span>创建于 {{ s.createdAt }}</span>
          </div>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <button v-if="s.status === 'draft'" class="btn-secondary text-body-sm" @click.stop="router.push(`/survey/${s.id}/edit`)">
            继续编辑
          </button>
          <button v-if="s.status === 'published'" class="btn-secondary text-body-sm" @click.stop="router.push(`/survey/${s.id}/dashboard`)">
            查看看板
          </button>
          <svg class="w-5 h-5 text-ink-300 group-hover:text-ink-500 transition-colors" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path d="M9 5l7 7-7 7"/>
          </svg>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else class="card text-center py-16">
      <svg class="w-16 h-16 mx-auto mb-4 text-ink-200" fill="none" stroke="currentColor" stroke-width="1" viewBox="0 0 24 24">
        <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2"/>
      </svg>
      <h3 class="text-display-sm text-ink-700 mb-2">还没有问卷</h3>
      <p class="text-body-md text-ink-400 mb-6">用 AI 创建你的第一份问卷，只需描述需求即可</p>
      <router-link to="/create" class="btn-primary inline-flex items-center gap-2">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path d="M13 10V3L4 14h7v7l9-11h-7z"/>
        </svg>
        AI 创建问卷
      </router-link>
    </div>
  </div>
</template>
