<script setup>
import { ref } from 'vue'

const reviews = ref([
  {
    id: 'rv-001',
    styleName: '临床极简白',
    styleVersion: '1.0.0',
    submittedBy: '设计团队',
    submittedAt: '2026-07-05 14:30',
    status: 'pending',
    summary: '极致留白风格，强化信息层级。新增 12 个颜色 Token，5 级字体层级，6 级间距尺度，15 个组件规范。',
  },
  {
    id: 'rv-002',
    styleName: '润达默认 CDx v2.6',
    styleVersion: '2.6.0-beta',
    submittedBy: '平台团队',
    submittedAt: '2026-07-04 09:15',
    status: 'pending',
    summary: 'v2.5 → v2.6 升级：新增 warm 暖金色板扩展；按钮增加 loading 状态；表格增加固定列变体。',
  },
  {
    id: 'rv-003',
    styleName: '患者端暖色调',
    styleVersion: '0.9.0',
    submittedBy: '前端团队',
    submittedAt: '2026-07-03 16:45',
    status: 'pending',
    summary: '面向患者端应用的温暖友好风格。暖金主色调，圆润卡片。颜色 Token 覆盖不完整（仅品牌色+中性色）。',
  },
])

const showPreview = ref(false)
const previewStyle = ref(null)

function openPreview(review) {
  previewStyle.value = review
  showPreview.value = true
}

function approve(review) {
  review.status = 'approved'
  alert(`「${review.styleName}」审核通过！已发布。`)
}

function reject(review) {
  const reason = prompt('退回原因：')
  if (reason) {
    review.status = 'rejected'
    alert(`「${review.styleName}」已退回修改。原因：${reason}`)
  }
}
</script>

<template>
  <div class="max-w-wide mx-auto px-6 py-8 cdx-fade">
    <!-- Header -->
    <div class="mb-8">
      <p class="text-[11px] font-semibold text-ink-400 font-mono tracking-widest uppercase mb-3">
        PM Review Workspace
      </p>
      <h1 class="text-[1.833rem] font-medium text-ink-900 mb-1">审核工作台</h1>
      <p class="text-[14px] text-ink-500">审核待发布的风格方案，确保设计规范质量</p>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-3 gap-4 mb-8">
      <div class="stat-card rounded-md bg-white p-4">
        <p class="text-[11px] font-semibold text-ink-400 font-mono tracking-wider uppercase mb-1">待审核</p>
        <p class="text-[28px] font-medium text-warning font-display">{{ reviews.filter(r => r.status === 'pending').length }}</p>
      </div>
      <div class="stat-card rounded-md bg-white p-4">
        <p class="text-[11px] font-semibold text-ink-400 font-mono tracking-wider uppercase mb-1">今日通过</p>
        <p class="text-[28px] font-medium text-success font-display">1</p>
      </div>
      <div class="stat-card rounded-md bg-white p-4">
        <p class="text-[11px] font-semibold text-ink-400 font-mono tracking-wider uppercase mb-1">退回修改</p>
        <p class="text-[28px] font-medium text-ink-300 font-display">0</p>
      </div>
    </div>

    <!-- Review List -->
    <section v-if="reviews.filter(r => r.status === 'pending').length > 0">
      <h2 class="text-[14px] font-semibold text-ink-800 mb-4">待审核方案</h2>
      <div class="space-y-3">
        <div
          v-for="review in reviews.filter(r => r.status === 'pending')"
          :key="review.id"
          class="card rounded-md bg-white p-5 hover:shadow-card-hover transition-all duration-300"
        >
          <div class="flex items-start justify-between">
            <div class="flex-1">
              <div class="flex items-center gap-2 mb-2">
                <h3 class="text-[15px] font-semibold text-ink-900">{{ review.styleName }}</h3>
                <span class="text-[11px] font-mono text-ink-400">v{{ review.styleVersion }}</span>
                <span class="badge badge-review">待审核</span>
              </div>
              <p class="text-[13px] text-ink-500 leading-relaxed mb-3">{{ review.summary }}</p>
              <div class="flex items-center gap-4 text-[12px] text-ink-400">
                <span>提交人：{{ review.submittedBy }}</span>
                <span>{{ review.submittedAt }}</span>
              </div>
            </div>
            <div class="flex items-center gap-2 ml-6">
              <button class="btn-secondary btn-sm" @click="openPreview(review)">预览</button>
              <button class="btn-primary btn-sm bg-success !bg-success !border-success hover:!bg-[#2D6B4A]" @click="approve(review)">通过</button>
              <button class="btn-secondary btn-sm !text-danger !border-danger/30 hover:!bg-red-50" @click="reject(review)">退回</button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Empty State (if no pending) -->
    <section v-else class="card rounded-md bg-white p-16 text-center">
      <div class="w-16 h-16 mx-auto mb-4 rounded-full bg-ink-50 flex items-center justify-center">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#A1A1AA" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
          <polyline points="22 4 12 14.01 9 11.01" />
        </svg>
      </div>
      <p class="text-[15px] font-medium text-ink-500 mb-1">暂无待审核方案</p>
      <p class="text-[13px] text-ink-400">所有风格方案均已审核完毕</p>
    </section>

    <!-- Preview Modal -->
    <Teleport to="body">
      <div
        v-if="showPreview"
        class="fixed inset-0 z-50 flex items-center justify-center"
        @click.self="showPreview = false"
      >
        <div class="absolute inset-0 bg-ink-900/40 backdrop-blur-sm" />
        <div class="relative bg-white rounded-modality shadow-drawer max-w-[640px] w-full mx-4 max-h-[80vh] overflow-y-auto">
          <div class="sticky top-0 bg-white border-b border-ink-100 px-6 py-4 flex items-center justify-between rounded-t-modality">
            <div>
              <h3 class="text-[15px] font-semibold text-ink-900">{{ previewStyle?.styleName }}</h3>
              <p class="text-[12px] text-ink-400">v{{ previewStyle?.styleVersion }} · {{ previewStyle?.submittedBy }}</p>
            </div>
            <button class="btn-secondary btn-sm" @click="showPreview = false">关闭</button>
          </div>
          <div class="p-6">
            <p class="text-[14px] text-ink-600 leading-relaxed mb-5">{{ previewStyle?.summary }}</p>
            <div class="bg-ink-50 rounded-sm p-4">
              <p class="text-[12px] font-semibold text-ink-600 mb-3">快速预览</p>
              <div class="flex gap-2 mb-3">
                <div class="w-8 h-8 rounded-sm bg-ink-900" />
                <div class="w-8 h-8 rounded-sm" style="background: #185058" />
                <div class="w-8 h-8 rounded-sm bg-ink-200" />
                <div class="w-8 h-8 rounded-sm bg-ink-50 border border-ink-100" />
                <div class="w-8 h-8 rounded-sm bg-success" />
              </div>
              <button class="btn-primary btn-sm mr-2">主按钮</button>
              <button class="btn-secondary btn-sm">次级按钮</button>
            </div>
          </div>
          <div class="border-t border-ink-100 px-6 py-3 flex items-center justify-end gap-2 rounded-b-modality">
            <button class="btn-secondary btn-sm" @click="reject(previewStyle); showPreview = false">退回修改</button>
            <button class="btn-primary btn-sm bg-success !bg-success !border-success hover:!bg-[#2D6B4A]" @click="approve(previewStyle); showPreview = false">审核通过</button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
