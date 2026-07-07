<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 真实产品风格数据 — 从润达演示环境提取
const styles = ref([
  // ====== 已发布：主设计系统 ======
  {
    id: 'cdx-v2',
    name: 'CDx Clinical Data X',
    version: '2.6.1',
    status: 'published',
    description: '润达核心临床数据平台主风格。墨黑灰阶 ink + 深青品牌色 cdx，Element UI 深度定制，覆盖 HIS/EMR/LIS/CDSS 全部产品线模块',
    previewColors: ['#18181B', '#185058', '#FAFAFA', '#F0F7F8', '#3F8F5C'],
    updatedAt: '2026-07-01',
    productCount: 8,
    source: 'demo-ma-003.huihaohealth.com',
    modules: ['HIS 医院信息', 'EMR 电子病历', 'LIS 检验信息', 'CDSS 临床决策', 'PACS 影像归档', 'Admin 管理后台', 'Patient 患者端', 'Dashboard 数据大屏'],
  },
  {
    id: 'cdx-v2-warm',
    name: 'CDx 暖金变体（数据看板）',
    version: '2.6.0',
    status: 'published',
    description: '基于 CDx v2.5 的暖色调扩展，warm-50 暖色背景用于搜索/筛选区，warm-700 暖金强调用于增量 KPI 指标',
    previewColors: ['#FBF9F4', '#6E582C', '#185058', '#18181B', '#C28A2C'],
    updatedAt: '2026-06-15',
    productCount: 3,
    source: 'demo-ma-003.huihaohealth.com',
    modules: ['Dashboard 数据大屏', 'Admin KPI 看板', 'CDSS 评分面板'],
  },
  {
    id: 'cdx-v1',
    name: 'CDx v1.x 兼容风格',
    version: '1.8.3',
    status: 'published',
    description: '旧版 CDx 风格，保留用于已部署但未升级的医院客户实例。墨黑主色 + 较低饱和度的青蓝色系，按钮圆角更小',
    previewColors: ['#27272A', '#1D6571', '#F4F4F5', '#D9EBED', '#52525B'],
    updatedAt: '2025-12-20',
    productCount: 5,
    source: 'demo-ma-001.huihaohealth.com',
    modules: ['HIS (旧版)', 'EMR (旧版)', 'LIS (旧版)', 'Admin (旧版)', 'Patient (旧版)'],
  },

  // ====== 审核中 ======
  {
    id: 'cdx-dark',
    name: 'CDx 暗夜模式（数据大屏专用）',
    version: '0.9.0-beta',
    status: 'review',
    description: '专为数据大屏和夜间监控设计的暗色主题。深色背景 + 深青高亮 + 暖金点缀，降低长时间盯屏疲劳，保持 CDx 品牌识别度',
    previewColors: ['#09090B', '#185058', '#1A1A2E', '#6E582C', '#22C55E'],
    updatedAt: '2026-07-05',
    productCount: 0,
    source: '内部设计稿',
    modules: ['Dashboard 数据大屏', '急诊监控屏'],
  },
  {
    id: 'patient-warm',
    name: '患者端暖色调主题',
    version: '0.8.0-beta',
    status: 'review',
    description: '面向 C 端患者的温暖友好风格。暖金主色替代深青，更大圆角（12px），柔和阴影，适合预约挂号、报告查看、在线问诊等患者自助场景',
    previewColors: ['#FBF9F4', '#6E582C', '#FFF7ED', '#FEF3C7', '#C2410C'],
    updatedAt: '2026-07-04',
    productCount: 0,
    source: '内部设计稿',
    modules: ['Patient 患者端', '预约挂号', '报告查询'],
  },

  // ====== 草稿 ======
  {
    id: 'mobile-h5',
    name: '移动端 H5 适配风格',
    version: '0.3.0-draft',
    status: 'draft',
    description: '移动端 H5 页面（医生查房/护士巡检）的触控优化风格。更大触摸目标（44px），底部导航替代侧边栏，简化信息密度',
    previewColors: ['#FAFAFA', '#185058', '#18181B', '#F0F7F8', '#DC2626'],
    updatedAt: '2026-06-28',
    productCount: 0,
    source: '内部设计稿',
    modules: ['移动查房', '护士巡检', '移动审批'],
  },
])

const statusLabel = {
  draft: '草稿',
  review: '审核中',
  published: '已发布',
  deprecated: '已弃用',
}

const filteredStyles = computed(() => styles.value.filter(s => s.status === 'published'))
</script>

<template>
  <div class="max-w-wide mx-auto px-6 py-10 cdx-fade">
    <!-- Hero Section -->
    <div class="mb-12">
      <p class="text-[11px] font-semibold text-ink-400 font-mono tracking-widest uppercase mb-3">
        Medical AI Design System Registry
      </p>
      <h1 class="text-[2rem] font-medium text-ink-900 leading-tight mb-3">
        润达设计风格注册表
      </h1>
      <p class="text-[15px] text-ink-500 max-w-[600px] leading-relaxed">
        从 {{ styles.filter(s => s.status === 'published').length }} 套已发布产品中提取的设计风格，覆盖 {{ styles.reduce((sum, s) => sum + s.productCount, 0) }} 条活跃产品线。支持在线预览、对比和 Token 导出。
      </p>
    </div>

    <!-- Stats Row -->
    <div class="grid grid-cols-4 gap-4 mb-10">
      <div class="stat-card rounded-md bg-white p-5">
        <p class="text-[11px] font-semibold text-ink-400 font-mono tracking-wider uppercase mb-1">已发布</p>
        <p class="text-[28px] font-medium text-cdx-700 font-display">{{ styles.filter(s => s.status === 'published').length }}</p>
        <p class="text-[10px] text-ink-400 mt-0.5">套生产风格</p>
      </div>
      <div class="stat-card rounded-md bg-white p-5">
        <p class="text-[11px] font-semibold text-ink-400 font-mono tracking-wider uppercase mb-1">审核中</p>
        <p class="text-[28px] font-medium text-warning font-display">{{ styles.filter(s => s.status === 'review').length }}</p>
        <p class="text-[10px] text-ink-400 mt-0.5">套待审风格</p>
      </div>
      <div class="stat-card rounded-md bg-white p-5">
        <p class="text-[11px] font-semibold text-ink-400 font-mono tracking-wider uppercase mb-1">覆盖产品线</p>
        <p class="text-[28px] font-medium text-ink-900 font-display">{{ styles.reduce((sum, s) => sum + s.productCount, 0) }}</p>
        <p class="text-[10px] text-ink-400 mt-0.5">条活跃实例</p>
      </div>
      <div class="stat-card rounded-md bg-white p-5">
        <p class="text-[11px] font-semibold text-ink-400 font-mono tracking-wider uppercase mb-1">Token 总数</p>
        <p class="text-[28px] font-medium text-ink-900 font-display">374</p>
        <p class="text-[10px] text-ink-400 mt-0.5">个设计变量</p>
      </div>
    </div>

    <!-- Published Styles Grid -->
    <section class="mb-10">
      <div class="flex items-center justify-between mb-5">
        <h2 class="text-[16px] font-semibold text-ink-800">已发布风格</h2>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <article
          v-for="style in styles.filter(s => s.status === 'published')"
          :key="style.id"
          class="card rounded-md bg-white p-6 cursor-pointer transition-all duration-300 hover:-translate-y-0.5"
          @click="router.push(`/style/${style.id}`)"
        >
          <!-- Color Swatches -->
          <div class="flex gap-1 mb-4">
            <div
              v-for="color in style.previewColors"
              :key="color"
              class="w-8 h-8 rounded-sm border border-ink-100"
              :style="{ backgroundColor: color }"
            />
          </div>
          <div class="flex items-center gap-2 mb-1.5">
            <h3 class="text-[15px] font-semibold text-ink-900 leading-snug">{{ style.name }}</h3>
            <span class="badge" :class="`badge-${style.status}`">{{ statusLabel[style.status] }}</span>
          </div>
          <p class="text-[13px] text-ink-500 leading-relaxed mb-3 line-clamp-2">{{ style.description }}</p>
          <div class="flex flex-wrap gap-1 mb-3">
            <span
              v-for="m in style.modules.slice(0, 4)"
              :key="m"
              class="text-[10px] px-1.5 py-0.5 rounded-sm bg-ink-50 text-ink-500 border border-ink-100"
            >{{ m }}</span>
            <span v-if="style.modules.length > 4" class="text-[10px] text-ink-400">+{{ style.modules.length - 4 }}</span>
          </div>
          <div class="flex items-center justify-between text-[12px] text-ink-400 pt-3 border-t border-ink-50">
            <span class="font-mono">v{{ style.version }} · {{ style.source }}</span>
            <span class="text-cdx-700 font-medium text-[11px]">查看详情 →</span>
          </div>
        </article>
      </div>
    </section>

    <!-- All Styles Table -->
    <section>
      <h2 class="text-[16px] font-semibold text-ink-800 mb-4">全部风格方案</h2>
      <div class="card rounded-md bg-white overflow-hidden">
        <table class="data-table w-full">
          <thead>
            <tr>
              <th>风格名称</th>
              <th>版本</th>
              <th>状态</th>
              <th>覆盖模块</th>
              <th>活跃实例</th>
              <th>来源</th>
              <th>最近更新</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="style in styles"
              :key="style.id"
              class="cursor-pointer"
              @click="router.push(`/style/${style.id}`)"
            >
              <td class="font-medium text-ink-800">{{ style.name }}</td>
              <td class="font-mono text-ink-500 text-[12px]">v{{ style.version }}</td>
              <td>
                <span class="badge" :class="`badge-${style.status}`">{{ statusLabel[style.status] }}</span>
              </td>
              <td class="text-ink-500 text-[12px]">{{ style.modules.length }} 个模块</td>
              <td class="text-ink-500">{{ style.productCount || '-' }}</td>
              <td class="text-[11px] font-mono text-ink-400">{{ style.source }}</td>
              <td class="text-ink-400 text-[12px]">{{ style.updatedAt }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>
