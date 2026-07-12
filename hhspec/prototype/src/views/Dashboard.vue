<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const surveyTitle = ref('员工满意度调查')
const totalResponses = ref(342)
const completionRate = ref(87)
const avgDuration = ref('4:32')
const totalVisitors = ref(503)

const stats = [
  { label: '总回收数', value: totalResponses, change: '+12%', up: true },
  { label: '完成率', value: `${completionRate}%`, change: '+3%', up: true },
  { label: '平均耗时', value: avgDuration, change: '-15s', up: true },
  { label: '总访客数', value: totalVisitors, change: '+28%', up: true },
]

const questions = ref([
  {
    title: '你的部门是？', type: 'single_choice',
    data: [
      { label: '技术部', value: 145, pct: 42 },
      { label: '产品部', value: 68, pct: 20 },
      { label: '市场部', value: 55, pct: 16 },
      { label: '运营部', value: 42, pct: 12 },
      { label: '其他', value: 32, pct: 10 },
    ]
  },
  {
    title: '你对当前工作环境的满意度？', type: 'rating',
    rating: { avg: 3.8, distribution: [12, 28, 85, 142, 75] }
  },
  {
    title: '你有多大可能向朋友推荐我们公司？', type: 'nps',
    nps: { score: 32, promoters: 145, passives: 118, detractors: 79 }
  },
])

const aiInsights = ref([
  '📊 技术部员工参与度最高（42%），建议重点分析该群体的满意度分布',
  '⚠️ NPS 得分 32（良好区间），但 Detractor 占比 23% 需关注——主要集中在评分题 2-3 分群体',
  '💡 工作环境满意度 3.8/5 处于中上水平，建议针对评分 ≤ 2 分的 12 人做定向访谈',
  '📈 完成率 87% 较高，说明问卷长度（15 题）和对话式作答体验对完成率有正面影响',
])

function maxVal() {
  return Math.max(...questions.value[0].data.map(d => d.value))
}
</script>

<template>
  <div class="max-w-6xl mx-auto px-6 py-8">
    <!-- Header -->
    <div class="flex items-center gap-3 mb-8">
      <button class="btn-ghost" @click="router.push('/surveys')">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M15 19l-7-7 7-7"/></svg>
      </button>
      <div>
        <h1 class="text-display-md text-ink-900">{{ surveyTitle }}</h1>
        <div class="flex items-center gap-3 mt-1">
          <span class="badge-published">已发布</span>
          <span class="text-body-sm text-ink-400">分享链接：survey.app/s/abc123xyz</span>
        </div>
      </div>
    </div>

    <!-- KPI Cards -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      <div v-for="s in stats" :key="s.label" class="card">
        <p class="text-body-sm text-ink-500 mb-1">{{ s.label }}</p>
        <div class="flex items-baseline gap-2">
          <span class="text-display-md text-ink-900">{{ s.value }}</span>
          <span :class="['text-body-sm font-medium', s.up ? 'text-success' : 'text-danger']">{{ s.change }}</span>
        </div>
      </div>
    </div>

    <!-- Question Analysis -->
    <h2 class="text-display-sm text-ink-900 mb-4">逐题分析</h2>
    <div class="space-y-4 mb-8">
      <div v-for="q in questions" :key="q.title" class="card">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-body-lg font-medium text-ink-800">{{ q.title }}</h3>
          <span class="badge-draft">{{ q.type === 'single_choice' ? '单选题' : q.type === 'rating' ? '评分题' : 'NPS' }}</span>
        </div>

        <!-- Choice Chart -->
        <div v-if="q.type === 'single_choice'" class="space-y-3">
          <div v-for="d in q.data" :key="d.label" class="flex items-center gap-3">
            <span class="text-body-sm text-ink-600 w-16 text-right shrink-0">{{ d.label }}</span>
            <div class="flex-1 h-6 bg-ink-50 rounded-full overflow-hidden">
              <div class="h-full bg-cdx-700 rounded-full transition-all" :style="{ width: d.pct + '%' }"></div>
            </div>
            <span class="text-body-sm text-ink-400 w-16 shrink-0">{{ d.value }} ({{ d.pct }}%)</span>
          </div>
        </div>

        <!-- Rating Distribution -->
        <div v-if="q.type === 'rating'" class="space-y-4">
          <div class="flex items-baseline gap-2">
            <span class="text-display-lg text-ink-900">{{ q.rating.avg }}</span>
            <span class="text-body-sm text-ink-400">/ 5 平均分</span>
          </div>
          <div class="flex items-end gap-3 h-24">
            <div v-for="(count, i) in q.rating.distribution" :key="i" class="flex-1 flex flex-col items-center gap-1">
              <span class="text-body-sm text-ink-500">{{ count }}</span>
              <div class="w-full bg-cdx-700 rounded-t-sm transition-all" :style="{ height: (count / Math.max(...q.rating.distribution) * 80) + 'px', opacity: 0.3 + i * 0.15 }"></div>
              <span class="text-body-sm text-ink-400">{{ i + 1 }}★</span>
            </div>
          </div>
        </div>

        <!-- NPS -->
        <div v-if="q.type === 'nps'">
          <div class="flex items-baseline gap-2 mb-4">
            <span class="text-display-lg" :class="q.nps.score >= 50 ? 'text-success' : q.nps.score >= 0 ? 'text-warm-700' : 'text-danger'">{{ q.nps.score }}</span>
            <span class="text-body-sm text-ink-400">NPS 得分</span>
          </div>
          <div class="flex h-8 rounded-full overflow-hidden">
            <div class="bg-danger/20 flex items-center justify-center text-body-sm text-danger font-medium" :style="{ width: (q.nps.detractors / totalResponses * 100) + '%' }">
              😟 {{ q.nps.detractors }}
            </div>
            <div class="bg-warm-50 flex items-center justify-center text-body-sm text-warm-700 font-medium" :style="{ width: (q.nps.passives / totalResponses * 100) + '%' }">
              😐 {{ q.nps.passives }}
            </div>
            <div class="bg-success/20 flex items-center justify-center text-body-sm text-success font-medium" :style="{ width: (q.nps.promoters / totalResponses * 100) + '%' }">
              😊 {{ q.nps.promoters }}
            </div>
          </div>
          <div class="flex justify-between mt-2 text-body-sm text-ink-400">
            <span>Detractor (0-6)</span>
            <span>Passive (7-8)</span>
            <span>Promoter (9-10)</span>
          </div>
        </div>
      </div>
    </div>

    <!-- AI Insights -->
    <h2 class="text-display-sm text-ink-900 mb-4">AI 分析洞察</h2>
    <div class="card bg-cdx-50/50 border-cdx-100">
      <div class="flex items-center gap-2 mb-4">
        <div class="w-6 h-6 rounded-full bg-cdx-100 text-cdx-700 flex items-center justify-center text-body-sm font-medium">AI</div>
        <span class="text-body-sm font-medium text-cdx-700">AI 生成分析</span>
      </div>
      <div class="space-y-3">
        <p v-for="(insight, i) in aiInsights" :key="i" class="text-body-md text-ink-700">{{ insight }}</p>
      </div>
    </div>
  </div>
</template>
