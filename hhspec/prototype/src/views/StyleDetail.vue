<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

// 从演示环境提取的真实设计 Token 数据
const stylesData = {
  'cdx-v2': {
    id: 'cdx-v2',
    name: 'CDx Clinical Data X',
    version: '2.6.1',
    status: 'published',
    source: 'demo-ma-003.huihaohealth.com',
    description: '润达核心临床数据平台主风格。基于 Element UI 深度定制，墨黑灰阶 ink + 深青品牌色 cdx。覆盖 HIS/EMR/LIS/CDSS/PACS 全部产品线。CDx Design System v2.5 的线上生产版本。',
    modules: ['HIS 医院信息', 'EMR 电子病历', 'LIS 检验信息', 'CDSS 临床决策', 'PACS 影像归档', 'Admin 管理后台', 'Patient 患者端', 'Dashboard 数据大屏'],
    colors: {
      ink: [
        { name: 'ink-50', hex: '#FAFAFA', cssVar: '--color-ink-50', usage: '页面背景 / 表头背景' },
        { name: 'ink-100', hex: '#F4F4F5', cssVar: '--color-ink-100', usage: '卡片描边 / 分割线 / 禁用背景' },
        { name: 'ink-200', hex: '#E4E4E7', cssVar: '--color-ink-200', usage: '输入框边框 / 强分隔线' },
        { name: 'ink-300', hex: '#D4D4D8', cssVar: '--color-ink-300', usage: '弱分割线 / 滚动条滑块' },
        { name: 'ink-400', hex: '#A1A1AA', cssVar: '--color-ink-400', usage: 'placeholder / 辅助文字 / 禁用文字' },
        { name: 'ink-500', hex: '#71717A', cssVar: '--color-ink-500', usage: '次要正文 / 用户菜单副标题' },
        { name: 'ink-600', hex: '#52525B', cssVar: '--color-ink-600', usage: '标签文字 / 信息描述' },
        { name: 'ink-700', hex: '#3F3F46', cssVar: '--color-ink-700', usage: '正文强调 / 导航品牌色' },
        { name: 'ink-900', hex: '#18181B', cssVar: '--color-ink-900', usage: '标题 / 主按钮背景 / 核心文字' },
      ],
      cdx: [
        { name: 'cdx-50', hex: '#F0F7F8', cssVar: '--color-cdx-50', usage: 'hover背景 / 选中行背景 / Plain按钮背景' },
        { name: 'cdx-100', hex: '#D9EBED', cssVar: '--color-cdx-100', usage: 'Badge背景 / 选中文字背景' },
        { name: 'cdx-200', hex: '#B0D6DB', cssVar: '--color-cdx-200', usage: '图表辅助 / Plain按钮边框' },
        { name: 'cdx-600', hex: '#1D6571', cssVar: '--color-cdx-600', usage: '链接hover / 按钮hover背景' },
        { name: 'cdx-700', hex: '#185058', cssVar: '--color-cdx-700', usage: '★ 核心强调色：链接/按钮/选中态/Tab/分页' },
        { name: 'cdx-800', hex: '#143F47', cssVar: '--color-cdx-800', usage: '按钮active / 链接active深色' },
      ],
      status: [
        { name: 'success', hex: '#3F8F5C', cssVar: '--color-success', usage: '成功标签/已就诊' },
        { name: 'warning', hex: '#C28A2C', cssVar: '--color-warning', usage: '警告标签/待诊' },
        { name: 'danger', hex: '#DC2626', cssVar: '--color-danger', usage: '错误/危急标签/表单校验失败' },
        { name: 'warm-50', hex: '#FBF9F4', cssVar: '--color-warm-50', usage: '暖色背景 / 搜索框背景' },
        { name: 'warm-700', hex: '#6E582C', cssVar: '--color-warm-700', usage: '暖金强调 / 增量KPI' },
      ],
    },
    typography: [
      { level: 'Cover H1', size: '2.8rem', weight: '500', lineHeight: '1.15', letterSpacing: '-0.025em', usage: '首页超大标题' },
      { level: 'Page H1', size: '1.833rem', weight: '600', lineHeight: '1.2', usage: '页面主标题' },
      { level: 'H2', size: '1.5rem', weight: '600', lineHeight: '1.3', usage: '区块标题' },
      { level: 'H3', size: '1.25rem', weight: '600', lineHeight: '1.4', usage: '卡片标题' },
      { level: 'Body', size: '14px', weight: '400', lineHeight: '1.6', usage: '正文 / 默认字号' },
      { level: 'Button', size: '14px', weight: '500', lineHeight: '1', usage: '按钮文字' },
      { level: 'Eyebrow', size: '0.8125rem', weight: '600', lineHeight: '1', letterSpacing: '0.16em', usage: '标签分类（全大写）' },
      { level: 'Table Header', size: '13px', weight: '600', lineHeight: '1.2', letterSpacing: '0.02em', usage: '表头 / 数据表格标题' },
      { level: 'Badge', size: '11px', weight: '600', lineHeight: '1', usage: '徽章 / 标签（JetBrains Mono）' },
      { level: 'Mono', size: '12px', weight: '500', lineHeight: '1.5', usage: '代码 / 数字（JetBrains Mono, tabular-nums）' },
    ],
    spacing: [
      { scale: 'xs', px: 4, rem: '0.25rem' },
      { scale: 'sm', px: 8, rem: '0.5rem' },
      { scale: 'md', px: 12, rem: '0.75rem' },
      { scale: 'DEFAULT', px: 16, rem: '1rem' },
      { scale: 'lg', px: 20, rem: '1.25rem' },
      { scale: 'xl', px: 24, rem: '1.5rem' },
      { scale: '2xl', px: 32, rem: '2rem' },
      { scale: '3xl', px: 40, rem: '2.5rem' },
    ],
    borderRadius: [
      { token: 'btn/input/card', value: '6px (Tailwind DEFAULT)', usage: '按钮/输入框/卡片默认圆角' },
      { token: 'card-md', value: '8px', usage: '卡片/弹窗/下拉菜单' },
      { token: 'tag/badge', value: '4px', usage: '标签/徽章' },
      { token: 'pagination', value: '4px', usage: '分页按钮' },
      { token: 'modal', value: '8px (css: 8px)', usage: '模态框/抽屉弹层' },
    ],
    components_override: [
      { component: 'el-button--primary', rule: 'bg: #185058 | hover: #1D6571 | active: #143F47 | plain-bg: #F0F7F8' },
      { component: 'el-button--default', rule: 'color: #3F3F46 | border: #E4E4E7 | hover-color: #185058 | hover-bg: #F0F7F8' },
      { component: 'el-table', rule: 'th-bg: #FAFAFA | th-color: #3F3F46 | th-size: 13px/600 | hover-row-bg: #FAFAFA' },
      { component: 'el-tabs', rule: 'active-color: #185058 | active-bar: #185058 | font-weight: 600' },
      { component: 'el-input', rule: 'focus-border: #185058 | hover-border: #7FBAC2 | error-border: #DC2626' },
      { component: 'el-tag', rule: 'success: rgba(63,143,92,.08) | warning: rgba(194,138,44,.08) | danger: rgba(168,69,59,.08)' },
      { component: 'el-pagination', rule: 'active-bg: #185058 | active-color: #fff | size: 13px | height: 28px' },
      { component: 'el-radio/checkbox', rule: 'checked: #185058 | hover-border: #185058' },
      { component: 'el-switch', rule: 'checked-bg: #185058 | checked-border: #185058' },
      { component: 'el-drawer', rule: 'bg: #fff | header-padding: 16px 24px | header-border: #F4F4F5 | body-padding: 24px' },
    ],
    effects: [
      { name: '噪点纹理', value: 'radial-gradient(rgba(0,0,0,.018) 1px, transparent 0) 3px 3px', cssClass: 'body::before (fixed)' },
      { name: '入场动画', value: '0.8s cubic-bezier(.16,1,.3,1) fadeUp 8px', cssClass: '.cdx-fade' },
      { name: '选中文字色', value: 'bg: #D9EBED | color: #0F2F35', cssClass: '::selection' },
      { name: '脉冲指示点', value: '1.4s ease-in-out scale(1→1.1) + box-shadow扩散', cssClass: '.pulse-dot' },
      { name: '流光扫过', value: '3.2s linear left→right gradient sweep', cssClass: '.flow-sweep' },
      { name: '底部信息栏', value: 'opacity: .55→.95 hover | 半透明毛玻璃', cssClass: '.cdx-bottombar' },
    ],
  },
  'cdx-v2-warm': {
    id: 'cdx-v2-warm', name: 'CDx 暖金变体（数据看板）', version: '2.6.0', status: 'published',
    source: 'demo-ma-003.huihaohealth.com',
    description: '基于 CDx v2.5 的暖色调扩展。warm-50 暖色背景用于搜索/筛选区，warm-700 暖金强调用于增量 KPI 指标。',
    modules: ['Dashboard 数据大屏', 'Admin KPI 看板', 'CDSS 评分面板'],
    colors: {
      ink: [
        { name: 'ink-50', hex: '#FAFAFA', cssVar: '--color-ink-50', usage: '页面背景' },
        { name: 'ink-900', hex: '#18181B', cssVar: '--color-ink-900', usage: '标题/主按钮' },
      ],
      cdx: [
        { name: 'cdx-700', hex: '#185058', cssVar: '--color-cdx-700', usage: '品牌强调色（保留）' },
      ],
      status: [
        { name: 'warm-50', hex: '#FBF9F4', cssVar: '--color-warm-50', usage: '★ 暖色背景（搜索/筛选区主色）' },
        { name: 'warm-700', hex: '#6E582C', cssVar: '--color-warm-700', usage: '★ 暖金强调（增量KPI/数字高亮）' },
        { name: 'warning', hex: '#C28A2C', cssVar: '--color-warning', usage: '警告/中等优先级' },
      ],
    },
    typography: [], spacing: [], borderRadius: [], components_override: [], effects: [],
  },
  'cdx-v1': {
    id: 'cdx-v1', name: 'CDx v1.x 兼容风格', version: '1.8.3', status: 'published',
    source: 'demo-ma-001.huihaohealth.com',
    description: '旧版 CDx 风格，保留用于已部署未升级的医院客户。墨黑主色 + 较低饱和青蓝色系，按钮圆角更小。',
    modules: ['HIS (旧版)', 'EMR (旧版)', 'LIS (旧版)', 'Admin (旧版)', 'Patient (旧版)'],
    colors: {
      ink: [
        { name: 'ink-800', hex: '#27272A', cssVar: '--color-ink-800', usage: '主文字色（旧版较浅）' },
        { name: 'ink-600', hex: '#52525B', cssVar: '--color-ink-600', usage: '次要文字' },
      ],
      cdx: [
        { name: 'cdx-600', hex: '#1D6571', cssVar: '--color-cdx-600', usage: '品牌色（旧版较亮）' },
        { name: 'cdx-100', hex: '#D9EBED', cssVar: '--color-cdx-100', usage: '浅色背景' },
      ],
      status: [
        { name: 'ink-100', hex: '#F4F4F5', cssVar: '--color-ink-100', usage: '卡片描边/分割线' },
      ],
    },
    typography: [], spacing: [], borderRadius: [], components_override: [], effects: [],
  },
  'cdx-dark': {
    id: 'cdx-dark', name: 'CDx 暗夜模式（数据大屏专用）', version: '0.9.0-beta', status: 'review',
    source: '内部设计稿',
    description: '专为数据大屏和夜间监控设计。深色背景 + 深青高亮 + 暖金点缀，保持CDx品牌识别度。',
    modules: ['Dashboard 数据大屏', '急诊监控屏'],
    colors: {
      ink: [
        { name: 'bg-950', hex: '#09090B', cssVar: '--color-bg', usage: '主背景色（深黑）' },
        { name: 'bg-900', hex: '#1A1A2E', cssVar: '--color-bg-card', usage: '卡片/面板背景' },
      ],
      cdx: [
        { name: 'cdx-700', hex: '#185058', cssVar: '--color-cdx-700', usage: '品牌强调色（深青高亮）' },
      ],
      status: [
        { name: 'warm-700', hex: '#6E582C', cssVar: '--color-warm-700', usage: '暖金点缀/KPI数字' },
        { name: 'success', hex: '#22C55E', cssVar: '--color-success', usage: '成功/正常指标（暗色适配）' },
      ],
    },
    typography: [], spacing: [], borderRadius: [], components_override: [], effects: [],
  },
  'patient-warm': {
    id: 'patient-warm', name: '患者端暖色调主题', version: '0.8.0-beta', status: 'review',
    source: '内部设计稿',
    description: 'C端患者温暖友好风格。暖金主色替代深青，更大圆角(12px)，柔和阴影，适合预约挂号/报告查看/在线问诊。',
    modules: ['Patient 患者端', '预约挂号', '报告查询'],
    colors: {
      ink: [
        { name: 'warm-50', hex: '#FBF9F4', cssVar: '--color-bg', usage: '★ 主背景色（暖米白）' },
        { name: 'ink-900', hex: '#18181B', cssVar: '--color-text', usage: '主文字色' },
      ],
      cdx: [
        { name: 'warm-700', hex: '#6E582C', cssVar: '--color-brand', usage: '★ 品牌主色（暖金替代深青）' },
        { name: 'cdx-700', hex: '#185058', cssVar: '--color-accent', usage: '辅助强调色（保留深青点缀）' },
      ],
      status: [
        { name: 'warm-bg', hex: '#FFF7ED', cssVar: '--color-warm-bg', usage: '暖色卡片背景' },
        { name: 'hl-bg', hex: '#FEF3C7', cssVar: '--color-hl-bg', usage: '命中高亮背景' },
        { name: 'danger', hex: '#C2410C', cssVar: '--color-danger', usage: '错误/警告（暖色调适配）' },
      ],
    },
    typography: [], spacing: [], borderRadius: [], components_override: [], effects: [],
  },
  'mobile-h5': {
    id: 'mobile-h5', name: '移动端 H5 适配风格', version: '0.3.0-draft', status: 'draft',
    source: '内部设计稿',
    description: '移动端H5触控优化风格。44px触摸目标，底部导航替代侧边栏，简化信息密度。',
    modules: ['移动查房', '护士巡检', '移动审批'],
    colors: {
      ink: [
        { name: 'ink-50', hex: '#FAFAFA', cssVar: '--color-bg', usage: '页面背景' },
        { name: 'ink-900', hex: '#18181B', cssVar: '--color-text', usage: '主文字色' },
      ],
      cdx: [
        { name: 'cdx-700', hex: '#185058', cssVar: '--color-brand', usage: '品牌色（触控高亮）' },
      ],
      status: [
        { name: 'cdx-50', hex: '#F0F7F8', cssVar: '--color-accent-bg', usage: '选中态/高亮背景' },
        { name: 'danger', hex: '#DC2626', cssVar: '--color-danger', usage: '危急/错误' },
      ],
    },
    typography: [], spacing: [], borderRadius: [], components_override: [], effects: [],
  },
}

const styleId = computed(() => route.params.id || 'cdx-v2')
const style = computed(() => stylesData[styleId.value] || stylesData['cdx-v2'])
const activeTemplate = ref('list')

// Component preview controls
const btnVariant = ref('primary')
const btnSize = ref('md')
const btnState = ref('default')
const inputState = ref('default')

const btnVariants = ['primary', 'secondary', 'ghost']
const btnSizes = ['sm', 'md', 'lg']
const inputStates = ['default', 'focus', 'error', 'disabled']

function copyToClipboard(text) {
  navigator.clipboard.writeText(text)
}
</script>

<template>
  <div class="max-w-wide mx-auto px-6 py-8 cdx-fade">
    <!-- Breadcrumb -->
    <div class="flex items-center gap-2 text-[12px] text-ink-400 mb-6">
      <router-link to="/" class="hover:text-ink-600 transition-colors">风格浏览</router-link>
      <span>/</span>
      <span class="text-ink-700 font-medium">{{ style.name }}</span>
      <span class="badge" :class="`badge-${style.status}`">{{ style.status === 'published' ? '已发布' : style.status === 'review' ? '审核中' : '草稿' }}</span>
    </div>

    <!-- Header -->
    <div class="mb-8">
      <h1 class="text-[1.833rem] font-medium text-ink-900 mb-2">{{ style.name }}</h1>
      <p class="text-[15px] text-ink-500 max-w-[640px] leading-relaxed mb-2">{{ style.description }}</p>
      <div class="flex items-center gap-3 mb-3">
        <span class="text-[12px] text-ink-400 font-mono">v{{ style.version }}</span>
        <span class="text-[11px] text-ink-300 font-mono">{{ style.source }}</span>
      </div>
      <div class="flex flex-wrap gap-1.5 mb-3 max-w-[600px]">
        <span
          v-for="m in style.modules"
          :key="m"
          class="text-[11px] px-2 py-0.5 rounded-sm bg-cdx-50 text-cdx-700 border border-cdx-100"
        >{{ m }}</span>
      </div>
      <div class="flex items-center gap-2">
        <button class="btn-secondary btn-sm" @click="router.push(`/editor/${style.id}`)">编辑风格</button>
        <button class="btn-secondary btn-sm" @click="router.push(`/compare`)">对比风格</button>
        <button class="btn-primary btn-sm">导出 Token</button>
      </div>
    </div>

    <!-- Tab Navigation -->
    <div class="flex gap-1 border-b border-ink-200 mb-8 overflow-x-auto">
      <button
        v-for="tab in [
          { key: 'colors', label: '颜色规范', count: (style.colors.ink?.length||0) + (style.colors.cdx?.length||0) + (style.colors.status?.length||0) },
          { key: 'typography', label: '字体规范', count: style.typography?.length || 0 },
          { key: 'spacing', label: '间距规范', count: (style.spacing?.length||0) + (style.borderRadius?.length||0) },
          { key: 'components-override', label: '组件覆写', count: style.components_override?.length || 0 },
          { key: 'effects', label: '特效规范', count: style.effects?.length || 0 },
          { key: 'components', label: '组件预览' },
          { key: 'templates', label: '页面模板' },
        ]"
        :key="tab.key"
        class="px-4 py-2.5 text-[13px] font-medium border-b-2 transition-all duration-150"
        :class="activeTab === tab.key
          ? 'border-ink-900 text-ink-900'
          : 'border-transparent text-ink-400 hover:text-ink-600'"
        @click="activeTab = tab.key"
      >
        {{ tab.label }}
        <span v-if="tab.count" class="ml-1.5 text-[11px] text-ink-400 font-mono">{{ tab.count }}</span>
      </button>
    </div>

    <!-- Colors Tab -->
    <section v-if="activeTab === 'colors'">
      <!-- Ink Palette -->
      <div class="mb-10">
        <h2 class="text-[14px] font-semibold text-ink-800 mb-4">主色 · ink 墨黑（90% 用量）</h2>
        <div class="grid grid-cols-11 gap-1.5">
          <div
            v-for="c in style.colors.ink"
            :key="c.name"
            class="group relative rounded-md overflow-hidden cursor-pointer"
            @click="copyToClipboard(c.hex)"
          >
            <div
              class="h-20 flex items-end p-2 transition-transform duration-150 group-hover:scale-[1.02]"
              :style="{ backgroundColor: c.hex }"
            >
              <span
                class="text-[10px] font-mono font-medium truncate"
                :class="c.name.includes('800') || c.name.includes('900') || c.name.includes('950') ? 'text-white/80' : 'text-ink-700/70'"
              >
                {{ c.hex }}
              </span>
            </div>
            <div class="px-1.5 py-1 bg-white border-x border-b border-ink-100 rounded-b-md">
              <p class="text-[10px] font-semibold text-ink-700 font-mono">{{ c.name }}</p>
              <p class="text-[9px] text-ink-400 truncate">{{ c.usage }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- CDX Palette -->
      <div class="mb-10">
        <h2 class="text-[14px] font-semibold text-ink-800 mb-4">品牌强调色 · cdx 深青（10% 用量）</h2>
        <div class="grid grid-cols-5 gap-1.5">
          <div
            v-for="c in style.colors.cdx"
            :key="c.name"
            class="group relative rounded-md overflow-hidden cursor-pointer"
            @click="copyToClipboard(c.hex)"
          >
            <div
              class="h-20 flex items-end p-2 transition-transform duration-150 group-hover:scale-[1.02]"
              :style="{ backgroundColor: c.hex }"
            >
              <span class="text-[10px] font-mono font-medium" :class="c.name.includes('700') || c.name.includes('800') ? 'text-white/80' : 'text-ink-700/70'">
                {{ c.hex }}
              </span>
            </div>
            <div class="px-1.5 py-1 bg-white border-x border-b border-ink-100 rounded-b-md">
              <p class="text-[10px] font-semibold text-ink-700 font-mono">{{ c.name }}</p>
              <p class="text-[9px] text-ink-400 truncate">{{ c.usage }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Status Colors -->
      <div v-if="style.colors.status?.length" class="mb-10">
        <h2 class="text-[14px] font-semibold text-ink-800 mb-4">状态色 / 辅助色</h2>
        <div class="grid grid-cols-5 gap-1.5">
          <div
            v-for="c in style.colors.status"
            :key="c.name"
            class="group relative rounded-md overflow-hidden cursor-pointer"
            @click="copyToClipboard(c.hex)"
          >
            <div
              class="h-20 flex items-end p-2 transition-transform duration-150 group-hover:scale-[1.02]"
              :style="{ backgroundColor: c.hex }"
            >
              <span class="text-[10px] font-mono font-medium" :class="c.hex < '#888888' ? 'text-white/70' : 'text-ink-700/70'">
                {{ c.hex }}
              </span>
            </div>
            <div class="px-1.5 py-1 bg-white border-x border-b border-ink-100 rounded-b-md">
              <p class="text-[10px] font-semibold text-ink-700 font-mono">{{ c.name }}</p>
              <p class="text-[9px] text-ink-400 truncate">{{ c.usage }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- CSS Variables -->
      <div class="card rounded-md bg-white p-5">
        <div class="flex items-center justify-between mb-3">
          <h3 class="text-[13px] font-semibold text-ink-800">CSS Variables</h3>
          <button class="btn-secondary btn-sm" @click="copyToClipboard('all')">复制全部</button>
        </div>
        <pre class="bg-ink-50 rounded-sm p-4 text-[12px] font-mono text-ink-700 overflow-x-auto leading-relaxed"><code>:root {
  /* ink 墨黑 */
  --color-ink-50:  #FAFAFA;
  --color-ink-100: #F4F4F5;
  --color-ink-200: #E4E4E7;
  --color-ink-300: #D4D4D8;
  --color-ink-400: #A1A1AA;
  --color-ink-500: #71717A;
  --color-ink-600: #52525B;
  --color-ink-700: #3F3F46;
  --color-ink-800: #27272A;
  --color-ink-900: #18181B;
  --color-ink-950: #09090B;

  /* cdx 深青 */
  --color-cdx-50:  #F0F7F8;
  --color-cdx-100: #D9EBED;
  --color-cdx-200: #B0D6DB;
  --color-cdx-700: #185058;
  --color-cdx-800: #143F47;

  /* 状态色 */
  --color-success: #3F8F5C;
  --color-warning: #C28A2C;
  --color-danger:  #A8453B;
  --color-error:   #DC2626;
}</code></pre>
      </div>
    </section>

    <!-- Typography Tab -->
    <section v-if="activeTab === 'typography'">
      <div class="card rounded-md bg-white overflow-hidden">
        <table class="data-table w-full">
          <thead>
            <tr>
              <th>层级</th>
              <th>预览</th>
              <th>字号</th>
              <th>字重</th>
              <th>行高</th>
              <th>字间距</th>
              <th>用途</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="t in style.typography" :key="t.level">
              <td class="font-mono text-[12px] text-ink-600">{{ t.level }}</td>
              <td>
                <span :style="{ fontSize: t.size, fontWeight: t.weight, lineHeight: t.lineHeight, letterSpacing: t.letterSpacing || 'normal' }">
                  Aa 字体预览
                </span>
              </td>
              <td class="font-mono text-[12px] text-ink-500">{{ t.size }}</td>
              <td class="font-mono text-[12px] text-ink-500">{{ t.weight }}</td>
              <td class="font-mono text-[12px] text-ink-500">{{ t.lineHeight }}</td>
              <td class="font-mono text-[12px] text-ink-500">{{ t.letterSpacing || '—' }}</td>
              <td class="text-[13px] text-ink-500">{{ t.usage }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Spacing Tab -->
    <section v-if="activeTab === 'spacing'">
      <div class="card rounded-md bg-white overflow-hidden">
        <table class="data-table w-full">
          <thead>
            <tr>
              <th>级别</th>
              <th>预览</th>
              <th>px</th>
              <th>rem</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="s in style.spacing" :key="s.scale">
              <td class="font-mono text-[12px] font-semibold text-ink-600">{{ s.scale }}</td>
              <td>
                <div class="flex items-center gap-1">
                  <div class="h-4 bg-ink-900 rounded-sm" :style="{ width: s.px + 'px' }" />
                  <span class="text-[11px] text-ink-400 font-mono">{{ s.px }}px</span>
                </div>
              </td>
              <td class="font-mono text-[12px] text-ink-500">{{ s.px }}px</td>
              <td class="font-mono text-[12px] text-ink-500">{{ s.rem }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Component Overrides Tab -->
    <section v-if="activeTab === 'components-override' && style.components_override?.length">
      <h2 class="text-[14px] font-semibold text-ink-800 mb-4">Element UI 组件覆写规则</h2>
      <p class="text-[13px] text-ink-400 mb-5">以下为从 CDx CSS 中提取的全局组件样式覆写。品牌色 #185058 统一注入所有 Element UI 组件。</p>
      <div class="card rounded-md bg-white overflow-hidden">
        <table class="data-table w-full">
          <thead>
            <tr>
              <th>组件</th>
              <th>覆写规则</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="c in style.components_override" :key="c.component">
              <td class="font-mono text-[12px] text-ink-700 font-medium">{{ c.component }}</td>
              <td class="text-[12px] text-ink-600 font-mono leading-relaxed">{{ c.rule }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Effects Tab -->
    <section v-if="activeTab === 'effects' && style.effects?.length">
      <h2 class="text-[14px] font-semibold text-ink-800 mb-4">特殊效果规范</h2>
      <div class="space-y-4">
        <div v-for="e in style.effects" :key="e.name" class="card rounded-md bg-white p-5">
          <div class="flex items-start gap-4">
            <div class="w-24 flex-shrink-0">
              <span class="text-[11px] font-semibold text-cdx-700 font-mono uppercase">{{ e.cssClass }}</span>
            </div>
            <div>
              <h3 class="text-[14px] font-semibold text-ink-800 mb-1">{{ e.name }}</h3>
              <p class="text-[12px] font-mono text-ink-500 bg-ink-50 rounded-sm px-2 py-1 leading-relaxed">{{ e.value }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Component Preview Tab — 润达真实医疗产品组件 -->
    <section v-if="activeTab === 'components'" class="space-y-10">
      <!-- 按钮组：医疗场景 -->
      <div>
        <h2 class="text-[14px] font-semibold text-ink-800 mb-4">按钮 Button · 医疗操作</h2>
        <div class="card rounded-md bg-white p-6">
          <div class="flex items-center gap-3 mb-5 flex-wrap">
            <label class="text-[12px] text-ink-500">变体：</label>
            <button
              v-for="v in btnVariants" :key="v"
              class="btn-secondary btn-sm"
              :class="{ '!bg-ink-900 !text-white !border-ink-900': btnVariant === v }"
              @click="btnVariant = v"
            >{{ v === 'primary' ? '主要' : v === 'secondary' ? '次级' : '幽灵' }}</button>
            <span class="text-ink-200 mx-1">|</span>
            <label class="text-[12px] text-ink-500">尺寸：</label>
            <button
              v-for="s in btnSizes" :key="s"
              class="btn-secondary btn-sm"
              :class="{ '!bg-ink-900 !text-white !border-ink-900': btnSize === s }"
              @click="btnSize = s"
            >{{ s === 'sm' ? '小' : s === 'md' ? '中' : '大' }}</button>
          </div>
          <div class="flex items-center gap-2 flex-wrap">
            <button class="btn-primary" :class="{ 'btn-sm': btnSize === 'sm', 'btn-lg': btnSize === 'lg' }">
              <span class="flex items-center gap-1.5">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
                查询
              </span>
            </button>
            <button class="btn-primary" :class="{ 'btn-sm': btnSize === 'sm', 'btn-lg': btnSize === 'lg' }">
              <span class="flex items-center gap-1.5">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
                新增患者
              </span>
            </button>
            <button class="btn-secondary" :class="{ 'btn-sm': btnSize === 'sm', 'btn-lg': btnSize === 'lg' }">
              <span class="flex items-center gap-1.5">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                导出报告
              </span>
            </button>
            <button class="btn-secondary" :class="{ 'btn-sm': btnSize === 'sm', 'btn-lg': btnSize === 'lg' }">
              <span class="flex items-center gap-1.5">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-2"/><rect x="6" y="16" width="12" height="8"/></svg>
                打印
              </span>
            </button>
            <button class="btn-primary bg-success !bg-success !border-success hover:!bg-[#2D6B4A]" :class="{ 'btn-sm': btnSize === 'sm', 'btn-lg': btnSize === 'lg' }">
              <span class="flex items-center gap-1.5">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>
                保存
              </span>
            </button>
            <button class="btn-secondary !text-danger !border-danger/30 hover:!bg-red-50" :class="{ 'btn-sm': btnSize === 'sm', 'btn-lg': btnSize === 'lg' }">取消</button>
          </div>
        </div>
      </div>

      <!-- 患者信息卡片 -->
      <div>
        <h2 class="text-[14px] font-semibold text-ink-800 mb-4">信息卡片 Card · 患者摘要</h2>
        <div class="card rounded-md bg-white p-5">
          <div class="flex items-start justify-between">
            <div class="flex items-start gap-4">
              <div class="w-11 h-11 rounded-full bg-cdx-50 flex items-center justify-center flex-shrink-0">
                <span class="text-[15px] font-semibold text-cdx-700">张</span>
              </div>
              <div>
                <div class="flex items-center gap-2 mb-1">
                  <h4 class="text-[15px] font-semibold text-ink-900">张建国</h4>
                  <span class="badge badge-published">住院中</span>
                </div>
                <div class="grid grid-cols-4 gap-x-6 gap-y-1 text-[13px]">
                  <span class="text-ink-400">性别 <span class="text-ink-700 ml-1">男</span></span>
                  <span class="text-ink-400">年龄 <span class="text-ink-700 ml-1">58 岁</span></span>
                  <span class="text-ink-400">住院号 <span class="text-ink-700 font-mono ml-1">ZY20260701035</span></span>
                  <span class="text-ink-400">科室 <span class="text-ink-700 ml-1">心内科</span></span>
                  <span class="text-ink-400">主治医生 <span class="text-ink-700 ml-1">李敏 主任医师</span></span>
                  <span class="text-ink-400">入院日期 <span class="text-ink-700 ml-1">2026-07-01</span></span>
                  <span class="text-ink-400">床号 <span class="text-ink-700 ml-1">12A</span></span>
                  <span class="text-ink-400">诊断 <span class="text-cdx-700 ml-1 font-medium">冠心病 · 不稳定型心绞痛</span></span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 状态徽章 -->
      <div>
        <h2 class="text-[14px] font-semibold text-ink-800 mb-4">状态徽章 Badge · 就诊状态</h2>
        <div class="card rounded-md bg-white p-5">
          <div class="flex items-center gap-3 flex-wrap">
            <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-green-50 text-success border border-success/20">
              <span class="w-1.5 h-1.5 rounded-full bg-success"></span>已就诊
            </span>
            <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-50 text-warning border border-warning/20">
              <span class="w-1.5 h-1.5 rounded-full bg-warning"></span>待诊
            </span>
            <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-cdx-50 text-cdx-700 border border-cdx-700/15">
              <span class="w-1.5 h-1.5 rounded-full bg-cdx-700"></span>住院中
            </span>
            <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-ink-50 text-ink-500 border border-ink-200">
              <span class="w-1.5 h-1.5 rounded-full bg-ink-400"></span>已出院
            </span>
            <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-red-50 text-danger border border-danger/20">
              <span class="w-1.5 h-1.5 rounded-full bg-danger animate-pulse"></span>危急
            </span>
            <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-blue-50 text-[#2563EB] border border-[#2563EB]/15">
              <span class="w-1.5 h-1.5 rounded-full bg-[#2563EB]"></span>手术中
            </span>
            <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-purple-50 text-[#7C3AED] border border-[#7C3AED]/15">
              <span class="w-1.5 h-1.5 rounded-full bg-[#7C3AED]"></span>转科
            </span>
          </div>
        </div>
      </div>

      <!-- 患者列表表格 -->
      <div>
        <h2 class="text-[14px] font-semibold text-ink-800 mb-4">数据表格 Table · 患者列表</h2>
        <div class="card rounded-md bg-white overflow-hidden">
          <table class="data-table w-full">
            <thead>
              <tr>
                <th class="w-10"><input type="checkbox" class="w-3.5 h-3.5 rounded-sm border-ink-300" /></th>
                <th>住院号</th>
                <th>姓名</th>
                <th>性别</th>
                <th>年龄</th>
                <th>科室</th>
                <th>主治医生</th>
                <th>入院日期</th>
                <th>状态</th>
                <th class="w-20">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><input type="checkbox" class="w-3.5 h-3.5 rounded-sm border-ink-300" /></td>
                <td class="font-mono text-[12px]">ZY20260701035</td>
                <td class="font-medium">张建国</td>
                <td>男</td>
                <td>58</td>
                <td>心内科</td>
                <td>李敏</td>
                <td class="text-[12px]">2026-07-01</td>
                <td><span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-cdx-50 text-cdx-700">住院中</span></td>
                <td><a href="#" class="text-[12px] text-cdx-700 hover:text-cdx-800 font-medium">查看</a></td>
              </tr>
              <tr>
                <td><input type="checkbox" class="w-3.5 h-3.5 rounded-sm border-ink-300" /></td>
                <td class="font-mono text-[12px]">ZY20260702018</td>
                <td class="font-medium">王芳</td>
                <td>女</td>
                <td>45</td>
                <td>内分泌科</td>
                <td>陈志远</td>
                <td class="text-[12px]">2026-07-02</td>
                <td><span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-green-50 text-success">已出院</span></td>
                <td><a href="#" class="text-[12px] text-cdx-700 hover:text-cdx-800 font-medium">查看</a></td>
              </tr>
              <tr>
                <td><input type="checkbox" class="w-3.5 h-3.5 rounded-sm border-ink-300" /></td>
                <td class="font-mono text-[12px]">ZY20260703042</td>
                <td class="font-medium">刘伟</td>
                <td>男</td>
                <td>67</td>
                <td>神经内科</td>
                <td>赵雪梅</td>
                <td class="text-[12px]">2026-07-03</td>
                <td><span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-red-50 text-danger">危急</span></td>
                <td><a href="#" class="text-[12px] text-cdx-700 hover:text-cdx-800 font-medium">查看</a></td>
              </tr>
              <tr>
                <td><input type="checkbox" class="w-3.5 h-3.5 rounded-sm border-ink-300" /></td>
                <td class="font-mono text-[12px]">ZY20260703056</td>
                <td class="font-medium">陈小明</td>
                <td>男</td>
                <td>12</td>
                <td>儿科</td>
                <td>黄丽华</td>
                <td class="text-[12px]">2026-07-03</td>
                <td><span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-warning">待诊</span></td>
                <td><a href="#" class="text-[12px] text-cdx-700 hover:text-cdx-800 font-medium">查看</a></td>
              </tr>
              <tr>
                <td><input type="checkbox" class="w-3.5 h-3.5 rounded-sm border-ink-300" /></td>
                <td class="font-mono text-[12px]">ZY20260704009</td>
                <td class="font-medium">周丽萍</td>
                <td>女</td>
                <td>52</td>
                <td>骨科</td>
                <td>吴建国</td>
                <td class="text-[12px]">2026-07-04</td>
                <td><span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-cdx-50 text-cdx-700">住院中</span></td>
                <td><a href="#" class="text-[12px] text-cdx-700 hover:text-cdx-800 font-medium">查看</a></td>
              </tr>
            </tbody>
          </table>
          <!-- Pagination -->
          <div class="flex items-center justify-between px-4 py-3 border-t border-ink-100 bg-ink-50/50">
            <span class="text-[12px] text-ink-400">共 128 条，第 1/26 页</span>
            <div class="flex items-center gap-1">
              <button class="w-7 h-7 flex items-center justify-center rounded-sm border border-ink-200 bg-white text-[12px] text-ink-400 hover:border-ink-300 transition-colors">&laquo;</button>
              <button class="w-7 h-7 flex items-center justify-center rounded-sm bg-ink-900 text-white text-[12px] font-medium">1</button>
              <button class="w-7 h-7 flex items-center justify-center rounded-sm border border-ink-200 bg-white text-[12px] text-ink-500 hover:border-ink-300 transition-colors">2</button>
              <button class="w-7 h-7 flex items-center justify-center rounded-sm border border-ink-200 bg-white text-[12px] text-ink-500 hover:border-ink-300 transition-colors">3</button>
              <span class="text-[12px] text-ink-300 px-0.5">…</span>
              <button class="w-7 h-7 flex items-center justify-center rounded-sm border border-ink-200 bg-white text-[12px] text-ink-500 hover:border-ink-300 transition-colors">26</button>
              <button class="w-7 h-7 flex items-center justify-center rounded-sm border border-ink-200 bg-white text-[12px] text-ink-400 hover:border-ink-300 transition-colors">&raquo;</button>
            </div>
          </div>
        </div>
      </div>

      <!-- 表单：检验申请单 -->
      <div>
        <h2 class="text-[14px] font-semibold text-ink-800 mb-4">表单 Form · 检验申请单</h2>
        <div class="card rounded-md bg-white p-6">
          <div class="grid grid-cols-2 gap-x-8 gap-y-4 max-w-[640px]">
            <div>
              <label class="block text-[12px] font-medium text-ink-600 mb-1.5">患者姓名 <span class="text-error">*</span></label>
              <input type="text" class="input-field w-full" value="张建国" />
            </div>
            <div>
              <label class="block text-[12px] font-medium text-ink-600 mb-1.5">住院号</label>
              <input type="text" class="input-field w-full font-mono text-[13px]" value="ZY20260701035" disabled />
            </div>
            <div>
              <label class="block text-[12px] font-medium text-ink-600 mb-1.5">检验项目 <span class="text-error">*</span></label>
              <select class="input-field w-full text-[13px]">
                <option>血常规（五分类）</option>
                <option>尿常规</option>
                <option>生化全项</option>
                <option>凝血功能</option>
                <option>心肌酶谱</option>
              </select>
            </div>
            <div>
              <label class="block text-[12px] font-medium text-ink-600 mb-1.5">标本类型 <span class="text-error">*</span></label>
              <select class="input-field w-full text-[13px]">
                <option>静脉血</option>
                <option>尿液</option>
                <option>末梢血</option>
              </select>
            </div>
            <div>
              <label class="block text-[12px] font-medium text-ink-600 mb-1.5">优先级</label>
              <div class="flex gap-2">
                <label class="flex items-center gap-1.5 text-[13px] text-ink-700 cursor-pointer">
                  <input type="radio" name="priority" checked class="w-3.5 h-3.5 accent-cdx-700" /> 常规
                </label>
                <label class="flex items-center gap-1.5 text-[13px] text-ink-700 cursor-pointer">
                  <input type="radio" name="priority" class="w-3.5 h-3.5 accent-cdx-700" /> 急诊
                </label>
                <label class="flex items-center gap-1.5 text-[13px] text-danger cursor-pointer">
                  <input type="radio" name="priority" class="w-3.5 h-3.5 accent-danger" /> 危急
                </label>
              </div>
            </div>
            <div>
              <label class="block text-[12px] font-medium text-ink-600 mb-1.5">申请医生 <span class="text-error">*</span></label>
              <input type="text" class="input-field w-full" value="李敏" />
            </div>
            <div class="col-span-2">
              <label class="block text-[12px] font-medium text-ink-600 mb-1.5">临床诊断</label>
              <textarea class="input-field w-full h-20 resize-none text-[13px]" placeholder="请输入临床诊断信息...">冠心病 · 不稳定型心绞痛，高血压病 2 级</textarea>
            </div>
          </div>
          <div class="flex items-center gap-2 mt-5 pt-5 border-t border-ink-100">
            <button class="btn-primary">提交申请</button>
            <button class="btn-secondary">暂存草稿</button>
            <button class="btn-secondary !text-danger !border-danger/30">取消</button>
          </div>
        </div>
      </div>
    </section>

    <!-- Page Templates Tab — 润达真实医疗页面模板 -->
    <section v-if="activeTab === 'templates'">
      <div class="flex gap-1 mb-5">
        <button
          v-for="t in [
            { key: 'patient-list', label: '患者列表' },
            { key: 'record-detail', label: '病历详情' },
            { key: 'lab-form', label: '检验报告' },
            { key: 'dashboard', label: '临床看板' },
          ]"
          :key="t.key"
          class="btn-secondary btn-sm"
          :class="{ '!bg-ink-900 !text-white !border-ink-900': activeTemplate === t.key }"
          @click="activeTemplate = t.key"
        >{{ t.label }}</button>
      </div>

      <!-- Template Frame -->
      <div class="card rounded-md bg-white border border-ink-100 overflow-hidden">
        <!-- Mock Browser Bar -->
        <div class="bg-ink-50 px-4 py-2 border-b border-ink-100 flex items-center gap-2">
          <div class="flex gap-1.5">
            <div class="w-3 h-3 rounded-full bg-ink-300" />
            <div class="w-3 h-3 rounded-full bg-ink-300" />
            <div class="w-3 h-3 rounded-full bg-ink-300" />
          </div>
          <span class="text-[10px] text-ink-400 font-mono ml-2 bg-white rounded-sm px-2 py-0.5 border border-ink-100">
            {{ activeTemplate === 'patient-list' ? 'HIS · 患者列表' : activeTemplate === 'record-detail' ? 'EMR · 病历详情' : activeTemplate === 'lab-form' ? 'LIS · 检验报告' : 'CDSS · 临床数据看板' }}
          </span>
        </div>

        <!-- ═══════════ 患者列表页 ═══════════ -->
        <div v-if="activeTemplate === 'patient-list'" class="p-0">
          <!-- Toolbar -->
          <div class="px-5 py-3 border-b border-ink-100 flex items-center justify-between bg-white">
            <div class="flex items-center gap-3">
              <div class="relative">
                <svg class="absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-400" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
                <input type="text" class="input-field !pl-8 !pr-3 !py-1.5 !text-[13px] w-56" placeholder="姓名 / 住院号搜索..." />
              </div>
              <select class="input-field !py-1.5 !text-[13px]">
                <option>全部科室</option><option>心内科</option><option>内分泌科</option><option>神经内科</option><option>骨科</option><option>儿科</option>
              </select>
              <select class="input-field !py-1.5 !text-[13px]">
                <option>全部状态</option><option>住院中</option><option>待诊</option><option>已出院</option><option>危急</option>
              </select>
            </div>
            <div class="flex items-center gap-2">
              <button class="btn-secondary btn-sm">导出</button>
              <button class="btn-primary btn-sm">
                <span class="flex items-center gap-1"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>新增患者</span>
              </button>
            </div>
          </div>
          <!-- Stats Row -->
          <div class="grid grid-cols-4 divide-x divide-ink-100 border-b border-ink-100">
            <div class="px-5 py-3"><p class="text-[10px] font-semibold text-ink-400 tracking-wider uppercase mb-0.5">在院患者</p><p class="text-[22px] font-semibold text-cdx-700 font-display">86</p></div>
            <div class="px-5 py-3"><p class="text-[10px] font-semibold text-ink-400 tracking-wider uppercase mb-0.5">今日入院</p><p class="text-[22px] font-semibold text-ink-900 font-display">12</p></div>
            <div class="px-5 py-3"><p class="text-[10px] font-semibold text-ink-400 tracking-wider uppercase mb-0.5">今日出院</p><p class="text-[22px] font-semibold text-success font-display">8</p></div>
            <div class="px-5 py-3"><p class="text-[10px] font-semibold text-ink-400 tracking-wider uppercase mb-0.5">危急患者</p><p class="text-[22px] font-semibold text-danger font-display">3</p></div>
          </div>
          <!-- Table -->
          <table class="data-table w-full">
            <thead>
              <tr>
                <th class="w-8"><input type="checkbox" class="w-3.5 h-3.5" /></th>
                <th>住院号</th><th>姓名</th><th>性别</th><th>年龄</th><th>科室</th><th>主治医生</th><th>入院日期</th><th>状态</th><th class="w-16">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><input type="checkbox" class="w-3.5 h-3.5" /></td>
                <td class="font-mono text-[11px]">ZY20260701035</td><td class="font-medium">张建国</td><td>男</td><td>58</td><td>心内科</td><td>李敏</td><td class="text-[12px]">07-01</td>
                <td><span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-cdx-50 text-cdx-700">住院中</span></td>
                <td><a href="#" class="text-[11px] text-cdx-700 font-medium hover:text-cdx-800">详情</a></td>
              </tr>
              <tr>
                <td><input type="checkbox" class="w-3.5 h-3.5" /></td>
                <td class="font-mono text-[11px]">ZY20260702018</td><td class="font-medium">王芳</td><td>女</td><td>45</td><td>内分泌科</td><td>陈志远</td><td class="text-[12px]">07-02</td>
                <td><span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-green-50 text-success">已出院</span></td>
                <td><a href="#" class="text-[11px] text-cdx-700 font-medium hover:text-cdx-800">详情</a></td>
              </tr>
              <tr>
                <td><input type="checkbox" class="w-3.5 h-3.5" /></td>
                <td class="font-mono text-[11px]">ZY20260703042</td><td class="font-medium">刘伟</td><td>男</td><td>67</td><td>神经内科</td><td>赵雪梅</td><td class="text-[12px]">07-03</td>
                <td><span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-red-50 text-danger">危急</span></td>
                <td><a href="#" class="text-[11px] text-cdx-700 font-medium hover:text-cdx-800">详情</a></td>
              </tr>
              <tr>
                <td><input type="checkbox" class="w-3.5 h-3.5" /></td>
                <td class="font-mono text-[11px]">ZY20260703056</td><td class="font-medium">陈小明</td><td>男</td><td>12</td><td>儿科</td><td>黄丽华</td><td class="text-[12px]">07-03</td>
                <td><span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-warning">待诊</span></td>
                <td><a href="#" class="text-[11px] text-cdx-700 font-medium hover:text-cdx-800">详情</a></td>
              </tr>
              <tr>
                <td><input type="checkbox" class="w-3.5 h-3.5" /></td>
                <td class="font-mono text-[11px]">ZY20260704009</td><td class="font-medium">周丽萍</td><td>女</td><td>52</td><td>骨科</td><td>吴建国</td><td class="text-[12px]">07-04</td>
                <td><span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-cdx-50 text-cdx-700">住院中</span></td>
                <td><a href="#" class="text-[11px] text-cdx-700 font-medium hover:text-cdx-800">详情</a></td>
              </tr>
            </tbody>
          </table>
          <div class="flex items-center justify-between px-4 py-2.5 border-t border-ink-100 bg-ink-50/50 text-[12px] text-ink-400">
            <span>共 <b class="text-ink-600">128</b> 条记录</span>
            <div class="flex gap-0.5">
              <button class="w-6 h-6 rounded-sm border border-ink-200 bg-white text-ink-400">&laquo;</button>
              <button class="w-6 h-6 rounded-sm bg-ink-900 text-white text-[11px] font-medium">1</button>
              <button class="w-6 h-6 rounded-sm border border-ink-200 bg-white text-ink-500">2</button>
              <button class="w-6 h-6 rounded-sm border border-ink-200 bg-white text-ink-500">3</button>
              <button class="w-6 h-6 rounded-sm border border-ink-200 bg-white text-ink-400">&raquo;</button>
            </div>
          </div>
        </div>

        <!-- ═══════════ 病历详情页 ═══════════ -->
        <div v-if="activeTemplate === 'record-detail'" class="p-0">
          <!-- Patient Header -->
          <div class="px-5 py-4 border-b border-ink-100 bg-white">
            <div class="flex items-start justify-between">
              <div class="flex items-start gap-4">
                <div class="w-12 h-12 rounded-full bg-cdx-50 flex items-center justify-center flex-shrink-0">
                  <span class="text-[17px] font-semibold text-cdx-700">张</span>
                </div>
                <div>
                  <div class="flex items-center gap-2 mb-1">
                    <h3 class="text-[16px] font-semibold text-ink-900">张建国</h3>
                    <span class="badge bg-cdx-50 text-cdx-700">住院中</span>
                    <span class="badge bg-red-50 text-danger">一级护理</span>
                  </div>
                  <div class="grid grid-cols-3 gap-x-8 gap-y-0.5 text-[13px]">
                    <span class="text-ink-400">性别 <span class="text-ink-700 ml-1.5">男</span></span>
                    <span class="text-ink-400">年龄 <span class="text-ink-700 ml-1.5">58 岁</span></span>
                    <span class="text-ink-400">住院号 <span class="text-ink-700 font-mono ml-1.5">ZY20260701035</span></span>
                    <span class="text-ink-400">科室 <span class="text-ink-700 ml-1.5">心内科</span></span>
                    <span class="text-ink-400">床号 <span class="text-ink-700 ml-1.5">12A</span></span>
                    <span class="text-ink-400">入院日期 <span class="text-ink-700 ml-1.5">2026-07-01</span></span>
                  </div>
                </div>
              </div>
              <div class="flex items-center gap-2">
                <button class="btn-secondary btn-sm">编辑病历</button>
                <button class="btn-primary btn-sm">新增医嘱</button>
              </div>
            </div>
          </div>
          <!-- Record Tabs -->
          <div class="flex border-b border-ink-100 bg-ink-50/50">
            <button class="px-4 py-2.5 text-[13px] font-medium border-b-2 border-ink-900 text-ink-900 bg-white -mb-px">入院记录</button>
            <button class="px-4 py-2.5 text-[13px] text-ink-400 hover:text-ink-600 border-b-2 border-transparent">病程记录</button>
            <button class="px-4 py-2.5 text-[13px] text-ink-400 hover:text-ink-600 border-b-2 border-transparent">检查报告</button>
            <button class="px-4 py-2.5 text-[13px] text-ink-400 hover:text-ink-600 border-b-2 border-transparent">医嘱单</button>
            <button class="px-4 py-2.5 text-[13px] text-ink-400 hover:text-ink-600 border-b-2 border-transparent">护理记录</button>
          </div>
          <!-- Record Content -->
          <div class="p-5 space-y-5">
            <div>
              <h4 class="text-[13px] font-semibold text-ink-800 mb-3">主诉</h4>
              <p class="text-[14px] text-ink-700 leading-relaxed">反复胸闷、心悸 3 月余，加重伴胸痛 1 周。</p>
            </div>
            <div>
              <h4 class="text-[13px] font-semibold text-ink-800 mb-3">现病史</h4>
              <p class="text-[14px] text-ink-700 leading-relaxed">患者于 3 月前无明显诱因出现胸闷、心悸，活动后加重，休息后可缓解。近 1 周来症状加重，伴胸骨后压榨样疼痛，每次持续 3-5 分钟，含服硝酸甘油后可缓解。无发热、咳嗽、呼吸困难。饮食睡眠可，二便正常。</p>
            </div>
            <div>
              <h4 class="text-[13px] font-semibold text-ink-800 mb-3">既往史</h4>
              <p class="text-[14px] text-ink-700 leading-relaxed">高血压病史 10 年，规律服用氨氯地平 5mg qd，血压控制可。否认糖尿病史。吸烟史 30 年（20 支/天），已戒 2 年。</p>
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div class="bg-ink-50 rounded-sm p-4">
                <h4 class="text-[13px] font-semibold text-ink-800 mb-3">入院诊断</h4>
                <ol class="list-decimal list-inside text-[14px] text-ink-700 space-y-1">
                  <li>冠状动脉粥样硬化性心脏病 · 不稳定型心绞痛</li>
                  <li>高血压病 2 级（高危）</li>
                </ol>
              </div>
              <div class="bg-ink-50 rounded-sm p-4">
                <h4 class="text-[13px] font-semibold text-ink-800 mb-3">治疗方案</h4>
                <ul class="text-[14px] text-ink-700 space-y-1 list-disc list-inside">
                  <li>阿司匹林 100mg qd po</li>
                  <li>阿托伐他汀 20mg qn po</li>
                  <li>美托洛尔 25mg bid po</li>
                  <li>硝酸异山梨酯 10mg tid po</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <!-- ═══════════ 检验报告表单 ═══════════ -->
        <div v-if="activeTemplate === 'lab-form'" class="p-0">
          <!-- Form Header -->
          <div class="px-5 py-3 border-b border-ink-100 bg-white flex items-center justify-between">
            <div>
              <h3 class="text-[15px] font-semibold text-ink-900">检验报告单</h3>
              <p class="text-[12px] text-ink-400">报告编号：LIS202607050028</p>
            </div>
            <span class="badge bg-green-50 text-success">已审核</span>
          </div>
          <!-- Patient Info Bar -->
          <div class="px-5 py-2.5 border-b border-ink-100 bg-ink-50/50 grid grid-cols-6 gap-4 text-[12px]">
            <div><span class="text-ink-400">姓名</span><span class="text-ink-800 ml-2 font-medium">张建国</span></div>
            <div><span class="text-ink-400">性别</span><span class="text-ink-800 ml-2">男</span></div>
            <div><span class="text-ink-400">年龄</span><span class="text-ink-800 ml-2">58 岁</span></div>
            <div><span class="text-ink-400">科室</span><span class="text-ink-800 ml-2">心内科</span></div>
            <div><span class="text-ink-400">标本</span><span class="text-ink-800 ml-2">静脉血</span></div>
            <div><span class="text-ink-400">送检医生</span><span class="text-ink-800 ml-2">李敏</span></div>
          </div>
          <!-- Lab Results Table -->
          <table class="data-table w-full">
            <thead>
              <tr>
                <th>序号</th><th>检验项目</th><th>结果</th><th>单位</th><th>参考范围</th><th>标志</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="font-mono text-[11px] text-ink-400">1</td><td class="font-medium">白细胞计数 (WBC)</td>
                <td class="font-mono font-medium">7.8</td><td>×10⁹/L</td><td class="text-[12px] text-ink-400">3.5-9.5</td>
                <td><span class="text-[11px] text-ink-300">—</span></td>
              </tr>
              <tr>
                <td class="font-mono text-[11px] text-ink-400">2</td><td class="font-medium">红细胞计数 (RBC)</td>
                <td class="font-mono font-medium">4.2</td><td>×10¹²/L</td><td class="text-[12px] text-ink-400">4.3-5.8</td>
                <td><span class="inline-flex items-center text-[11px] font-semibold text-warning">↓</span></td>
              </tr>
              <tr>
                <td class="font-mono text-[11px] text-ink-400">3</td><td class="font-medium">血红蛋白 (Hb)</td>
                <td class="font-mono font-medium">128</td><td>g/L</td><td class="text-[12px] text-ink-400">130-175</td>
                <td><span class="inline-flex items-center text-[11px] font-semibold text-warning">↓</span></td>
              </tr>
              <tr>
                <td class="font-mono text-[11px] text-ink-400">4</td><td class="font-medium">血小板计数 (PLT)</td>
                <td class="font-mono font-medium text-cdx-700 font-semibold">215</td><td>×10⁹/L</td><td class="text-[12px] text-ink-400">125-350</td>
                <td><span class="text-[11px] text-ink-300">—</span></td>
              </tr>
              <tr>
                <td class="font-mono text-[11px] text-ink-400">5</td><td class="font-medium">谷丙转氨酶 (ALT)</td>
                <td class="font-mono font-medium text-danger font-semibold">86</td><td>U/L</td><td class="text-[12px] text-ink-400">9-50</td>
                <td><span class="inline-flex items-center text-[11px] font-semibold text-danger">↑ 偏高</span></td>
              </tr>
              <tr>
                <td class="font-mono text-[11px] text-ink-400">6</td><td class="font-medium">肌酸激酶 (CK)</td>
                <td class="font-mono font-medium">142</td><td>U/L</td><td class="text-[12px] text-ink-400">38-174</td>
                <td><span class="text-[11px] text-ink-300">—</span></td>
              </tr>
              <tr>
                <td class="font-mono text-[11px] text-ink-400">7</td><td class="font-medium">肌钙蛋白 I (cTnI)</td>
                <td class="font-mono font-medium">0.12</td><td>ng/mL</td><td class="text-[12px] text-ink-400">&lt;0.04</td>
                <td><span class="inline-flex items-center text-[11px] font-semibold text-danger">↑ 危急</span></td>
              </tr>
            </tbody>
          </table>
          <!-- Footer -->
          <div class="px-5 py-3 border-t border-ink-100 flex items-center justify-between text-[12px] text-ink-400">
            <span>检验医师：<span class="text-ink-600 font-medium">王国庆</span></span>
            <span>审核医师：<span class="text-ink-600 font-medium">陈志远</span></span>
            <span>报告时间：<span class="text-ink-600">2026-07-05 10:32</span></span>
            <button class="btn-secondary btn-sm">打印报告</button>
          </div>
        </div>

        <!-- ═══════════ 临床数据看板 ═══════════ -->
        <div v-if="activeTemplate === 'dashboard'" class="p-0">
          <!-- KPI Row -->
          <div class="grid grid-cols-5 divide-x divide-ink-100 border-b border-ink-100">
            <div class="px-4 py-4"><p class="text-[10px] font-semibold text-ink-400 tracking-wider uppercase mb-1">在院患者</p><p class="text-[26px] font-semibold text-cdx-700 font-display">86</p><p class="text-[10px] text-success mt-0.5">↑ 12% vs 上月</p></div>
            <div class="px-4 py-4"><p class="text-[10px] font-semibold text-ink-400 tracking-wider uppercase mb-1">今日门诊</p><p class="text-[26px] font-semibold text-ink-900 font-display">342</p><p class="text-[10px] text-ink-400 mt-0.5">昨日 318</p></div>
            <div class="px-4 py-4"><p class="text-[10px] font-semibold text-ink-400 tracking-wider uppercase mb-1">手术中</p><p class="text-[26px] font-semibold text-[#2563EB] font-display">7</p><p class="text-[10px] text-ink-400 mt-0.5">今日排期 12 台</p></div>
            <div class="px-4 py-4"><p class="text-[10px] font-semibold text-ink-400 tracking-wider uppercase mb-1">病危/病重</p><p class="text-[26px] font-semibold text-danger font-display">3</p><p class="text-[10px] text-danger mt-0.5">需关注</p></div>
            <div class="px-4 py-4"><p class="text-[10px] font-semibold text-ink-400 tracking-wider uppercase mb-1">床位使用率</p><p class="text-[26px] font-semibold text-ink-900 font-display">92<span class="text-[16px] text-ink-400">%</span></p><p class="text-[10px] text-warning mt-0.5">剩余 12 床</p></div>
          </div>
          <!-- Charts Area -->
          <div class="grid grid-cols-3 gap-0 divide-x divide-ink-100">
            <div class="col-span-2 p-5">
              <h4 class="text-[12px] font-semibold text-ink-600 mb-4">近 7 日入院 / 出院趋势</h4>
              <div class="h-44 flex items-end gap-3 px-2">
                <div v-for="(d, i) in [
                  { day: '06-29', in: 10, out: 7 },
                  { day: '06-30', in: 14, out: 9 },
                  { day: '07-01', in: 8, out: 11 },
                  { day: '07-02', in: 15, out: 6 },
                  { day: '07-03', in: 12, out: 8 },
                  { day: '07-04', in: 11, out: 10 },
                  { day: '07-05', in: 12, out: 8 },
                ]" :key="i" class="flex-1 flex flex-col items-center gap-1.5">
                  <div class="w-full flex flex-col items-center gap-0.5">
                    <div class="w-full max-w-[28px] rounded-t-sm bg-ink-900" :style="{ height: (d.in * 4) + 'px' }"></div>
                    <div class="w-full max-w-[28px] rounded-t-sm bg-cdx-200" :style="{ height: (d.out * 4) + 'px' }"></div>
                  </div>
                  <span class="text-[10px] text-ink-400 font-mono">{{ d.day }}</span>
                </div>
              </div>
              <div class="flex items-center gap-5 justify-center mt-2">
                <span class="flex items-center gap-1.5 text-[11px] text-ink-500"><span class="w-2.5 h-2.5 rounded-sm bg-ink-900"></span>入院</span>
                <span class="flex items-center gap-1.5 text-[11px] text-ink-500"><span class="w-2.5 h-2.5 rounded-sm bg-cdx-200"></span>出院</span>
              </div>
            </div>
            <div class="p-5">
              <h4 class="text-[12px] font-semibold text-ink-600 mb-4">科室分布</h4>
              <div class="space-y-3">
                <div v-for="dept in [
                  { name: '心内科', count: 24, color: 'bg-ink-900', w: '100%' },
                  { name: '神经内科', count: 18, color: 'bg-cdx-700', w: '75%' },
                  { name: '内分泌科', count: 15, color: 'bg-cdx-200', w: '62%' },
                  { name: '骨科', count: 12, color: 'bg-ink-500', w: '50%' },
                  { name: '儿科', count: 9, color: 'bg-ink-300', w: '38%' },
                  { name: '其他', count: 8, color: 'bg-ink-200', w: '33%' },
                ]" :key="dept.name" class="flex items-center gap-2">
                  <span class="text-[11px] text-ink-600 w-16 flex-shrink-0">{{ dept.name }}</span>
                  <div class="flex-1 h-4 bg-ink-50 rounded-sm overflow-hidden">
                    <div :class="[dept.color, 'h-full rounded-sm transition-all']" :style="{ width: dept.w }"></div>
                  </div>
                  <span class="text-[11px] font-mono font-medium text-ink-500 w-5 text-right">{{ dept.count }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
