<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const styleName = ref('新风格方案')
const styleDesc = ref('')
const activeTab = ref('colors')

// ═══════════════════════════════════════════
// 颜色编辑
// ═══════════════════════════════════════════
const colorGroups = ref({
  ink: [
    { name: 'ink-50', hex: '#FAFAFA', usage: '页面背景' },
    { name: 'ink-100', hex: '#F4F4F5', usage: '卡片描边' },
    { name: 'ink-200', hex: '#E4E4E7', usage: '输入框边框' },
    { name: 'ink-300', hex: '#D4D4D8', usage: '弱分割线' },
    { name: 'ink-400', hex: '#A1A1AA', usage: 'placeholder' },
    { name: 'ink-500', hex: '#71717A', usage: '次要正文' },
    { name: 'ink-600', hex: '#52525B', usage: '标签文字' },
    { name: 'ink-700', hex: '#3F3F46', usage: '正文强调' },
    { name: 'ink-900', hex: '#18181B', usage: '标题/主按钮' },
  ],
  brand: [
    { name: 'brand-50', hex: '#F0F7F8', usage: 'hover背景' },
    { name: 'brand-100', hex: '#D9EBED', usage: 'Badge背景' },
    { name: 'brand-500', hex: '#185058', usage: '★ 核心强调色' },
    { name: 'brand-700', hex: '#143F47', usage: '深色变体' },
  ],
  status: [
    { name: 'success', hex: '#3F8F5C', usage: '成功/正常' },
    { name: 'warning', hex: '#C28A2C', usage: '警告/待处理' },
    { name: 'danger', hex: '#DC2626', usage: '错误/危急' },
  ],
})
const colorErrors = ref({})

function validateHex(value, name) {
  if (!/^#[0-9a-fA-F]{6}$/.test(value)) {
    colorErrors.value[name] = '请输入有效的 HEX（如 #3B82F6）'
  } else {
    delete colorErrors.value[name]
  }
}

const allColors = computed(() => [
  ...colorGroups.value.ink,
  ...colorGroups.value.brand,
  ...colorGroups.value.status,
])

// ═══════════════════════════════════════════
// 字体编辑
// ═══════════════════════════════════════════
const typography = ref([
  { level: 'Cover H1', size: '2.8rem', weight: 500, lineHeight: 1.15, letterSpacing: '-0.025em', usage: '首页超大标题' },
  { level: 'Page H1', size: '1.833rem', weight: 600, lineHeight: 1.2, letterSpacing: 'normal', usage: '页面主标题' },
  { level: 'H2', size: '1.5rem', weight: 600, lineHeight: 1.3, letterSpacing: 'normal', usage: '区块标题' },
  { level: 'H3', size: '1.25rem', weight: 600, lineHeight: 1.4, letterSpacing: 'normal', usage: '卡片标题' },
  { level: 'Body', size: '14px', weight: 400, lineHeight: 1.6, letterSpacing: 'normal', usage: '正文' },
  { level: 'Eyebrow', size: '0.8125rem', weight: 600, lineHeight: 1, letterSpacing: '0.16em', usage: '标签分类(大写)' },
  { level: 'Table Header', size: '13px', weight: 600, lineHeight: 1.2, letterSpacing: '0.02em', usage: '表头' },
  { level: 'Badge', size: '11px', weight: 600, lineHeight: 1, letterSpacing: 'normal', usage: '徽章(mono)' },
])

// ═══════════════════════════════════════════
// 间距/圆角编辑
// ═══════════════════════════════════════════
const spacing = ref([
  { scale: 'xs', px: 4, rem: '0.25rem' },
  { scale: 'sm', px: 8, rem: '0.5rem' },
  { scale: 'md', px: 12, rem: '0.75rem' },
  { scale: 'DEFAULT', px: 16, rem: '1rem' },
  { scale: 'lg', px: 24, rem: '1.5rem' },
  { scale: 'xl', px: 32, rem: '2rem' },
])
const borderRadius = ref([
  { token: 'btn / input / card', value: '6px', usage: '默认圆角' },
  { token: 'card-lg', value: '8px', usage: '弹窗/下拉菜单' },
  { token: 'tag / badge', value: '4px', usage: '标签/徽章' },
  { token: 'pill', value: '999px', usage: '胶囊/头像' },
])

// ═══════════════════════════════════════════
// 组件设计
// ═══════════════════════════════════════════
const componentCategories = [
  { key: 'basic', label: '基础', icon: '□' },
  { key: 'form', label: '表单', icon: '☰' },
  { key: 'data', label: '数据展示', icon: '▦' },
  { key: 'feedback', label: '反馈', icon: '◉' },
  { key: 'navigation', label: '导航', icon: '≡' },
]

const components = ref([
  // 基础
  { id: 'button', name: '按钮 Button', category: 'basic', variants: [
    { id: 'primary', label: '主要', bg: 'ink-900', text: '#fff', border: 'ink-900' },
    { id: 'secondary', label: '次级', bg: '#fff', text: 'ink-700', border: 'ink-200' },
    { id: 'ghost', label: '幽灵', bg: 'transparent', text: 'ink-600', border: 'transparent' },
    { id: 'danger', label: '危险', bg: '#fff', text: 'danger', border: 'danger' },
  ], sizes: [
    { id: 'sm', label: '小', padding: '4px 10px', fontSize: '12px' },
    { id: 'md', label: '中', padding: '6px 14px', fontSize: '13px' },
    { id: 'lg', label: '大', padding: '8px 20px', fontSize: '14px' },
  ], states: ['default', 'hover', 'active', 'disabled'], selectedVariant: 'primary', selectedSize: 'md', selectedState: 'default' },
  // 表单
  { id: 'input', name: '输入框 Input', category: 'form', variants: [
    { id: 'default', label: '默认', border: 'ink-200', bg: '#fff' },
    { id: 'filled', label: '填充', border: 'transparent', bg: 'ink-50' },
  ], sizes: [
    { id: 'sm', label: '小', height: '28px', fontSize: '12px' },
    { id: 'md', label: '中', height: '34px', fontSize: '14px' },
  ], states: ['default', 'focus', 'error', 'disabled'], selectedVariant: 'default', selectedSize: 'md', selectedState: 'default' },
  { id: 'select', name: '下拉选择 Select', category: 'form', variants: [], sizes: [], states: [], selectedVariant: '', selectedSize: '', selectedState: '' },
  { id: 'checkbox', name: '复选框 Checkbox', category: 'form', variants: [], sizes: [], states: [], selectedVariant: '', selectedSize: '', selectedState: '' },
  { id: 'radio', name: '单选 Radio', category: 'form', variants: [], sizes: [], states: [], selectedVariant: '', selectedSize: '', selectedState: '' },
  { id: 'switch', name: '开关 Switch', category: 'form', variants: [], sizes: [], states: [], selectedVariant: '', selectedSize: '', selectedState: '' },
  // 数据展示
  { id: 'table', name: '数据表格 Table', category: 'data', variants: [
    { id: 'default', label: '默认', headerBg: 'ink-50', borderColor: 'ink-100' },
    { id: 'striped', label: '斑马纹', headerBg: 'ink-50', borderColor: 'ink-100' },
  ], sizes: [
    { id: 'compact', label: '紧凑', cellPadding: '6px 10px', fontSize: '12px' },
    { id: 'default', label: '默认', cellPadding: '8px 12px', fontSize: '13px' },
  ], states: ['default', 'hover', 'selected'], selectedVariant: 'default', selectedSize: 'default', selectedState: 'default' },
  { id: 'card', name: '卡片 Card', category: 'data', variants: [
    { id: 'outlined', label: '描边', border: 'ink-100', shadow: 'none' },
    { id: 'elevated', label: '浮起', border: 'transparent', shadow: 'soft' },
  ], sizes: [], states: ['default', 'hover'], selectedVariant: 'outlined', selectedSize: '', selectedState: 'default' },
  { id: 'tag', name: '标签 Tag', category: 'data', variants: [
    { id: 'success', label: '成功', bg: 'rgba(63,143,92,.08)', text: '#3F8F5C' },
    { id: 'warning', label: '警告', bg: 'rgba(194,138,44,.08)', text: '#C28A2C' },
    { id: 'danger', label: '危险', bg: 'rgba(220,38,38,.08)', text: '#DC2626' },
    { id: 'info', label: '信息', bg: 'rgba(24,80,88,.08)', text: '#185058' },
  ], sizes: [], states: [], selectedVariant: 'info', selectedSize: '', selectedState: '' },
  // 反馈
  { id: 'modal', name: '弹窗 Modal', category: 'feedback', variants: [
    { id: 'default', label: '默认', width: '480px' },
    { id: 'wide', label: '宽屏', width: '640px' },
  ], sizes: [], states: [], selectedVariant: 'default', selectedSize: '', selectedState: '' },
  { id: 'toast', name: '通知 Toast', category: 'feedback', variants: [
    { id: 'success', label: '成功' }, { id: 'warning', label: '警告' }, { id: 'error', label: '错误' }, { id: 'info', label: '信息' },
  ], sizes: [], states: [], selectedVariant: 'success', selectedSize: '', selectedState: '' },
  // 导航
  { id: 'tabs', name: '标签页 Tabs', category: 'navigation', variants: [
    { id: 'underline', label: '下划线', indicator: 'bottom-border' },
    { id: 'pill', label: '胶囊', indicator: 'bg-fill' },
  ], sizes: [], states: [], selectedVariant: 'underline', selectedSize: '', selectedState: '' },
  { id: 'pagination', name: '分页 Pagination', category: 'navigation', variants: [
    { id: 'default', label: '默认' }, { id: 'simple', label: '简洁' },
  ], sizes: [], states: [], selectedVariant: 'default', selectedSize: '', selectedState: '' },
])

// 当前选中的组件
const selectedComp = ref(components.value[0])
const filteredComponents = computed(() => {
  const cats = [...new Set(components.value.map(c => c.category))]
  return cats.map(cat => ({
    category: cat,
    label: componentCategories.find(cc => cc.key === cat)?.label || cat,
    items: components.value.filter(c => c.category === cat),
  }))
})

function selectComponent(comp) {
  selectedComp.value = comp
}

// ═══════════════════════════════════════════
// 页面模板设计
// ═══════════════════════════════════════════
const templates = ref([
  {
    id: 'patient-list',
    name: '患者列表页',
    type: 'list',
    zones: [
      { id: 'header', label: '页面标题区', height: 'auto', component: 'PageHeader' },
      { id: 'toolbar', label: '搜索筛选栏', height: '48px', component: 'SearchBar' },
      { id: 'stats', label: '统计卡片行', height: '80px', component: 'StatCards' },
      { id: 'table', label: '数据表格区', height: 'flex-1', component: 'DataTable' },
      { id: 'pagination', label: '分页区', height: '44px', component: 'Pagination' },
    ],
    layout: 'header | toolbar | stats | table | pagination',
  },
  {
    id: 'record-detail',
    name: '病历详情页',
    type: 'detail',
    zones: [
      { id: 'breadcrumb', label: '面包屑', height: '32px', component: 'Breadcrumb' },
      { id: 'patient-info', label: '患者信息卡', height: '100px', component: 'PatientCard' },
      { id: 'tabs', label: '内容标签页', height: '44px', component: 'Tabs' },
      { id: 'content', label: '内容区', height: 'flex-1', component: 'ContentArea' },
      { id: 'actions', label: '操作按钮栏', height: '48px', component: 'ActionBar' },
    ],
    layout: 'breadcrumb | patient-info | tabs | content | actions',
  },
  {
    id: 'lab-form',
    name: '检验报告表单',
    type: 'form',
    zones: [
      { id: 'form-header', label: '表单标题', height: 'auto', component: 'FormHeader' },
      { id: 'patient-bar', label: '患者信息条', height: '44px', component: 'PatientBar' },
      { id: 'form-body', label: '表单字段区', height: 'flex-1', component: 'FormFields' },
      { id: 'result-table', label: '结果表格', height: 'flex-1', component: 'ResultTable' },
      { id: 'form-footer', label: '签名/操作区', height: '56px', component: 'FormFooter' },
    ],
    layout: 'form-header | patient-bar | form-body | result-table | form-footer',
  },
  {
    id: 'dashboard',
    name: '临床数据看板',
    type: 'dashboard',
    zones: [
      { id: 'kpi-row', label: 'KPI 指标行', height: '100px', component: 'KpiRow' },
      { id: 'charts', label: '图表区', height: '400px', component: 'Charts' },
      { id: 'dept-table', label: '科室明细表', height: 'flex-1', component: 'DeptTable' },
    ],
    layout: 'kpi-row | charts(left 2/3) + dept-table(right 1/3)',
  },
])

const selectedTemplate = ref(templates.value[0])
const templatePreview = ref('wireframe') // wireframe | filled

// ═══════════════════════════════════════════
// 实时预览用颜色
// ═══════════════════════════════════════════
function getColor(name) {
  return allColors.value.find(c => c.name === name)?.hex || '#000'
}

// ═══════════════════════════════════════════
// 提交
// ═══════════════════════════════════════════
function submitForReview() {
  alert(`「${styleName.value}」已提交审核！包含 ${allColors.value.length} 色板 + ${typography.value.length} 字体级 + ${spacing.value.length} 间距级 + ${components.value.length} 组件 + ${templates.value.length} 页面模板`)
  router.push('/review')
}

// 编辑模式
const editMode = ref('new')
</script>

<template>
  <div class="max-w-wide mx-auto px-6 py-8 cdx-fade">
    <!-- ═══ Header ═══ -->
    <div class="mb-8">
      <router-link to="/" class="text-[12px] text-ink-400 hover:text-ink-600 transition-colors mb-3 inline-block">
        ← 返回风格列表
      </router-link>
      <div class="flex items-start justify-between">
        <div>
          <div class="flex items-center gap-3 mb-2">
            <input v-model="styleName"
              class="text-[1.833rem] font-medium text-ink-900 bg-transparent border-none outline-none border-b-2 border-transparent focus:border-ink-200 transition-colors max-w-[400px]" />
            <span class="badge badge-draft">草稿</span>
            <span v-if="editMode === 'fork'" class="text-[11px] text-ink-400">从 CDx v2.6.1 Fork</span>
          </div>
          <input v-model="styleDesc" placeholder="添加风格方案描述..."
            class="text-[14px] text-ink-500 bg-transparent border-none outline-none w-full max-w-[500px] placeholder:text-ink-300" />
        </div>
        <div class="flex items-center gap-2">
          <button class="btn-secondary">保存草稿</button>
          <button class="btn-primary" @click="submitForReview">提交审核</button>
        </div>
      </div>
    </div>

    <!-- ═══ Tab Navigation ═══ -->
    <div class="flex gap-1 border-b border-ink-200 mb-8 overflow-x-auto">
      <button v-for="tab in [
        { key: 'colors', label: '颜色', count: allColors.length },
        { key: 'typography', label: '字体', count: typography.length },
        { key: 'spacing', label: '间距/圆角', count: spacing.length + borderRadius.length },
        { key: 'components', label: '组件设计', count: components.length },
        { key: 'templates', label: '页面模板', count: templates.length },
      ]" :key="tab.key"
        class="px-4 py-2.5 text-[13px] font-medium border-b-2 transition-all duration-150 flex items-center gap-1.5 whitespace-nowrap"
        :class="activeTab === tab.key ? 'border-ink-900 text-ink-900' : 'border-transparent text-ink-400 hover:text-ink-600'"
        @click="activeTab = tab.key">
        {{ tab.label }}
        <span class="text-[10px] font-mono text-ink-400 bg-ink-50 px-1.5 py-0.5 rounded-sm">{{ tab.count }}</span>
      </button>
    </div>

    <!-- ═══════════════════════════════════════════ -->
    <!-- TAB: 颜色编辑 -->
    <!-- ═══════════════════════════════════════════ -->
    <div v-if="activeTab === 'colors'" class="grid grid-cols-[1fr_340px] gap-8">
      <div class="space-y-6">
        <!-- 墨黑灰阶 -->
        <div class="card rounded-md bg-white p-5">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-[14px] font-semibold text-ink-800">墨黑灰阶 · ink（90% 用量）</h2>
            <button class="btn-secondary btn-sm !text-[11px]" @click="colorGroups.ink.push({ name: 'ink-' + (colorGroups.ink.length*100), hex: '#888888', usage: '自定义' })">+ 添加色阶</button>
          </div>
          <div class="grid grid-cols-3 gap-2">
            <div v-for="(c, idx) in colorGroups.ink" :key="c.name"
              class="flex items-center gap-2.5 p-2 rounded-sm border border-ink-100 hover:border-ink-200 transition-colors group">
              <div class="w-8 h-8 rounded-sm border border-ink-100 flex-shrink-0" :style="{ backgroundColor: c.hex }" />
              <div class="flex-1 min-w-0">
                <p class="text-[10px] font-semibold text-ink-600 font-mono">{{ c.name }}</p>
                <div class="flex items-center gap-1">
                  <input :value="c.hex"
                    class="text-[11px] font-mono text-ink-700 bg-ink-50 border rounded-sm px-1 py-0.5 w-20 outline-none focus:border-ink-300 transition-colors"
                    :class="{ '!border-error !bg-red-50': colorErrors[c.name] }"
                    @input="c.hex = $event.target.value; validateHex($event.target.value, c.name)" />
                  <span class="text-[9px] text-ink-300 truncate flex-1">{{ c.usage }}</span>
                </div>
                <p v-if="colorErrors[c.name]" class="text-[9px] text-error mt-0.5">{{ colorErrors[c.name] }}</p>
              </div>
            </div>
          </div>
        </div>
        <!-- 品牌色 -->
        <div class="card rounded-md bg-white p-5">
          <h2 class="text-[14px] font-semibold text-ink-800 mb-4">品牌强调色 · brand（10% 用量）</h2>
          <div class="grid grid-cols-2 gap-2">
            <div v-for="(c, idx) in colorGroups.brand" :key="c.name"
              class="flex items-center gap-2.5 p-2 rounded-sm border border-ink-100 hover:border-ink-200 transition-colors">
              <div class="w-8 h-8 rounded-sm border border-ink-100 flex-shrink-0" :style="{ backgroundColor: c.hex }" />
              <div class="flex-1 min-w-0">
                <p class="text-[10px] font-semibold text-ink-600 font-mono">{{ c.name }}</p>
                <input :value="c.hex"
                  class="text-[11px] font-mono text-ink-700 bg-ink-50 border rounded-sm px-1 py-0.5 w-20 outline-none focus:border-ink-300 transition-colors"
                  @input="c.hex = $event.target.value; validateHex($event.target.value, c.name)" />
              </div>
            </div>
          </div>
        </div>
        <!-- 状态色 -->
        <div class="card rounded-md bg-white p-5">
          <h2 class="text-[14px] font-semibold text-ink-800 mb-4">状态色 · status</h2>
          <div class="grid grid-cols-3 gap-2">
            <div v-for="(c, idx) in colorGroups.status" :key="c.name"
              class="flex items-center gap-2.5 p-2 rounded-sm border border-ink-100 hover:border-ink-200 transition-colors">
              <div class="w-8 h-8 rounded-sm border border-ink-100 flex-shrink-0" :style="{ backgroundColor: c.hex }" />
              <div class="flex-1 min-w-0">
                <p class="text-[10px] font-semibold text-ink-600 font-mono">{{ c.name }}</p>
                <input :value="c.hex"
                  class="text-[11px] font-mono text-ink-700 bg-ink-50 border rounded-sm px-1 py-0.5 w-20 outline-none focus:border-ink-300 transition-colors"
                  @input="c.hex = $event.target.value; validateHex($event.target.value, c.name)" />
              </div>
            </div>
          </div>
        </div>
      </div>
      <!-- Live Preview -->
      <div class="sticky top-20 space-y-4">
        <h2 class="text-[14px] font-semibold text-ink-800">实时预览</h2>
        <div class="card rounded-md bg-white p-5 space-y-4">
          <div>
            <p class="text-[10px] font-semibold text-ink-400 font-mono tracking-wider uppercase mb-2">按钮</p>
            <div class="space-y-1.5">
              <button class="w-full py-1.5 rounded-sm text-[13px] font-medium text-white border transition-all"
                :style="{ backgroundColor: getColor('ink-900'), borderColor: getColor('ink-900') }">主按钮 {{ getColor('ink-900') }}</button>
              <button class="w-full py-1.5 rounded-sm text-[13px] font-medium bg-white border transition-all"
                :style="{ borderColor: getColor('ink-200'), color: getColor('ink-700') }">次级按钮</button>
            </div>
          </div>
          <div>
            <p class="text-[10px] font-semibold text-ink-400 font-mono tracking-wider uppercase mb-2">文字</p>
            <p class="text-[16px] font-semibold" :style="{ color: getColor('ink-900') }">标题文字 Heading</p>
            <p class="text-[13px] mt-1" :style="{ color: getColor('ink-500') }">正文段落用于预览文字实际效果</p>
            <p class="text-[13px] font-medium mt-1" :style="{ color: getColor('brand-500') }">链接文字 → 品牌强调色</p>
          </div>
          <div>
            <p class="text-[10px] font-semibold text-ink-400 font-mono tracking-wider uppercase mb-2">状态标签</p>
            <div class="flex gap-1.5 flex-wrap">
              <span class="text-[10px] px-2 py-0.5 rounded-full font-semibold" :style="{ background: getColor('success')+'20', color: getColor('success') }">正常</span>
              <span class="text-[10px] px-2 py-0.5 rounded-full font-semibold" :style="{ background: getColor('warning')+'20', color: getColor('warning') }">待处理</span>
              <span class="text-[10px] px-2 py-0.5 rounded-full font-semibold" :style="{ background: getColor('danger')+'20', color: getColor('danger') }">危急</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ═══════════════════════════════════════════ -->
    <!-- TAB: 字体编辑 -->
    <!-- ═══════════════════════════════════════════ -->
    <div v-if="activeTab === 'typography'" class="grid grid-cols-[1fr_400px] gap-8">
      <div class="card rounded-md bg-white p-5">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-[14px] font-semibold text-ink-800">字体层级定义</h2>
          <button class="btn-secondary btn-sm !text-[11px]" @click="typography.push({ level: 'New', size: '14px', weight: 400, lineHeight: 1.5, letterSpacing: 'normal', usage: '自定义' })">+ 添加层级</button>
        </div>
        <table class="data-table w-full">
          <thead><tr><th>层级名</th><th>字号</th><th>字重</th><th>行高</th><th>字间距</th><th>用途</th><th></th></tr></thead>
          <tbody>
            <tr v-for="(t, idx) in typography" :key="idx">
              <td><input v-model="t.level" class="text-[12px] font-mono font-semibold text-ink-700 bg-ink-50 border rounded-sm px-1.5 py-0.5 w-24 outline-none focus:border-ink-300" /></td>
              <td><input v-model="t.size" class="text-[12px] font-mono text-ink-600 bg-ink-50 border rounded-sm px-1.5 py-0.5 w-20 outline-none focus:border-ink-300" /></td>
              <td><input v-model.number="t.weight" type="number" class="text-[12px] font-mono text-ink-600 bg-ink-50 border rounded-sm px-1.5 py-0.5 w-12 outline-none focus:border-ink-300" /></td>
              <td><input v-model.number="t.lineHeight" type="number" step="0.05" class="text-[12px] font-mono text-ink-600 bg-ink-50 border rounded-sm px-1.5 py-0.5 w-12 outline-none focus:border-ink-300" /></td>
              <td><input v-model="t.letterSpacing" class="text-[12px] font-mono text-ink-600 bg-ink-50 border rounded-sm px-1.5 py-0.5 w-16 outline-none focus:border-ink-300" /></td>
              <td><input v-model="t.usage" class="text-[12px] text-ink-500 bg-ink-50 border rounded-sm px-1.5 py-0.5 w-28 outline-none focus:border-ink-300" /></td>
              <td><button class="text-[10px] text-ink-300 hover:text-danger transition-colors" @click="typography.splice(idx, 1)">✕</button></td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="sticky top-20">
        <h2 class="text-[14px] font-semibold text-ink-800 mb-4">字体预览</h2>
        <div class="card rounded-md bg-white p-6 space-y-5">
          <div v-for="t in typography" :key="t.level" class="border-b border-ink-50 pb-3 last:border-0 last:pb-0">
            <p class="text-[10px] text-ink-400 font-mono mb-1">{{ t.level }} — {{ t.size }} / {{ t.weight }} / {{ t.lineHeight }}</p>
            <p :style="{ fontSize: t.size, fontWeight: t.weight, lineHeight: t.lineHeight, letterSpacing: t.letterSpacing, color: getColor('ink-900') }">
              Aa 字体预览 Font Preview
            </p>
            <p class="text-[11px] text-ink-400 mt-0.5">{{ t.usage }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- ═══════════════════════════════════════════ -->
    <!-- TAB: 间距/圆角编辑 -->
    <!-- ═══════════════════════════════════════════ -->
    <div v-if="activeTab === 'spacing'" class="grid grid-cols-2 gap-8">
      <!-- 间距 -->
      <div class="card rounded-md bg-white p-5">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-[14px] font-semibold text-ink-800">间距尺度</h2>
          <button class="btn-secondary btn-sm !text-[11px]" @click="spacing.push({ scale: 'new', px: 0, rem: '0' })">+ 添加</button>
        </div>
        <table class="data-table w-full">
          <thead><tr><th>级别</th><th>px</th><th>rem</th><th>可视化</th><th></th></tr></thead>
          <tbody>
            <tr v-for="(s, idx) in spacing" :key="idx">
              <td><input v-model="s.scale" class="text-[12px] font-mono font-semibold text-ink-600 bg-ink-50 border rounded-sm px-1.5 py-0.5 w-16 outline-none focus:border-ink-300" /></td>
              <td><input v-model.number="s.px" type="number" class="text-[12px] font-mono text-ink-600 bg-ink-50 border rounded-sm px-1.5 py-0.5 w-12 outline-none focus:border-ink-300" /></td>
              <td><input v-model="s.rem" class="text-[12px] font-mono text-ink-600 bg-ink-50 border rounded-sm px-1.5 py-0.5 w-16 outline-none focus:border-ink-300" /></td>
              <td>
                <div class="flex items-center gap-2">
                  <div class="h-5 rounded-sm" :style="{ width: Math.min(s.px * 3, 120) + 'px', backgroundColor: getColor('ink-900') }" />
                </div>
              </td>
              <td><button class="text-[10px] text-ink-300 hover:text-danger" @click="spacing.splice(idx, 1)">✕</button></td>
            </tr>
          </tbody>
        </table>
      </div>
      <!-- 圆角 -->
      <div class="card rounded-md bg-white p-5">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-[14px] font-semibold text-ink-800">圆角规范</h2>
          <button class="btn-secondary btn-sm !text-[11px]" @click="borderRadius.push({ token: 'new', value: '4px', usage: '自定义' })">+ 添加</button>
        </div>
        <table class="data-table w-full">
          <thead><tr><th>Token</th><th>值</th><th>预览</th><th>用途</th><th></th></tr></thead>
          <tbody>
            <tr v-for="(b, idx) in borderRadius" :key="idx">
              <td><input v-model="b.token" class="text-[12px] font-mono text-ink-600 bg-ink-50 border rounded-sm px-1.5 py-0.5 w-28 outline-none focus:border-ink-300" /></td>
              <td><input v-model="b.value" class="text-[12px] font-mono text-ink-600 bg-ink-50 border rounded-sm px-1.5 py-0.5 w-14 outline-none focus:border-ink-300" /></td>
              <td><div class="w-10 h-6 border-2 bg-ink-50" :style="{ borderRadius: b.value, borderColor: getColor('ink-900') }" /></td>
              <td><input v-model="b.usage" class="text-[11px] text-ink-500 bg-ink-50 border rounded-sm px-1.5 py-0.5 w-24 outline-none focus:border-ink-300" /></td>
              <td><button class="text-[10px] text-ink-300 hover:text-danger" @click="borderRadius.splice(idx, 1)">✕</button></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- ═══════════════════════════════════════════ -->
    <!-- TAB: 组件设计 -->
    <!-- ═══════════════════════════════════════════ -->
    <div v-if="activeTab === 'components'" class="grid grid-cols-[220px_1fr_360px] gap-6">
      <!-- 组件列表 -->
      <div class="card rounded-md bg-white p-4 h-fit sticky top-20">
        <h2 class="text-[13px] font-semibold text-ink-800 mb-3">组件库</h2>
        <div v-for="group in filteredComponents" :key="group.category" class="mb-3">
          <p class="text-[10px] font-semibold text-ink-400 font-mono tracking-wider uppercase mb-1.5">{{ group.label }}</p>
          <button
            v-for="comp in group.items" :key="comp.id"
            class="w-full text-left px-2.5 py-1.5 rounded-sm text-[12px] transition-all duration-150 mb-0.5"
            :class="selectedComp?.id === comp.id
              ? 'bg-cdx-50 text-cdx-700 font-medium border border-cdx-100'
              : 'text-ink-600 hover:bg-ink-50 border border-transparent'"
            @click="selectComponent(comp)"
          >
            {{ comp.name }}
          </button>
        </div>
        <button class="w-full mt-2 btn-secondary btn-sm !text-[11px]">+ 添加组件</button>
      </div>

      <!-- 组件配置面板 -->
      <div class="card rounded-md bg-white p-5">
        <div class="mb-5">
          <h2 class="text-[15px] font-semibold text-ink-900 mb-1">{{ selectedComp?.name }}</h2>
          <p class="text-[12px] text-ink-400">分类：{{ componentCategories.find(c => c.key === selectedComp?.category)?.label }}</p>
        </div>

        <!-- 变体定义 -->
        <div v-if="selectedComp?.variants?.length" class="mb-6">
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-[13px] font-semibold text-ink-700">变体 Variants</h3>
            <button class="btn-secondary btn-sm !text-[10px] !py-0.5">+ 添加变体</button>
          </div>
          <div class="grid grid-cols-2 gap-2">
            <div v-for="v in selectedComp.variants" :key="v.id"
              class="flex items-center gap-2 p-2 rounded-sm border border-ink-100 hover:border-ink-200 transition-colors cursor-pointer"
              :class="{ 'border-cdx-200 bg-cdx-50': selectedComp.selectedVariant === v.id }"
              @click="selectedComp.selectedVariant = v.id">
              <span class="text-[11px] font-medium text-ink-700">{{ v.label }}</span>
            </div>
          </div>
        </div>

        <!-- 尺寸定义 -->
        <div v-if="selectedComp?.sizes?.length" class="mb-6">
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-[13px] font-semibold text-ink-700">尺寸 Sizes</h3>
          </div>
          <div class="flex gap-2">
            <button v-for="s in selectedComp.sizes" :key="s.id"
              class="px-3 py-1.5 rounded-sm text-[12px] font-medium border transition-all"
              :class="selectedComp.selectedSize === s.id
                ? 'bg-ink-900 text-white border-ink-900'
                : 'bg-white text-ink-600 border-ink-200 hover:border-ink-300'"
              @click="selectedComp.selectedSize = s.id">
              {{ s.label }} <span class="text-[10px] opacity-60 ml-1">{{ s.fontSize || s.height || '' }}</span>
            </button>
          </div>
        </div>

        <!-- 状态定义 -->
        <div v-if="selectedComp?.states?.length" class="mb-6">
          <h3 class="text-[13px] font-semibold text-ink-700 mb-3">交互状态 States</h3>
          <div class="flex gap-2 flex-wrap">
            <button v-for="st in selectedComp.states" :key="st"
              class="px-2.5 py-1 rounded-sm text-[11px] font-medium border transition-all"
              :class="selectedComp.selectedState === st
                ? 'bg-ink-900 text-white border-ink-900'
                : 'bg-white text-ink-500 border-ink-200 hover:border-ink-300'"
              @click="selectedComp.selectedState = st">
              {{ st }}
            </button>
          </div>
        </div>

        <!-- 样式参数 -->
        <div class="border-t border-ink-100 pt-4">
          <h3 class="text-[13px] font-semibold text-ink-700 mb-3">样式参数</h3>
          <div class="grid grid-cols-2 gap-3">
            <div v-for="(val, key) in selectedComp?.variants?.find(v => v.id === selectedComp.selectedVariant) || {}" :key="key"
              v-show="!['id', 'label'].includes(key)">
              <label class="text-[10px] font-semibold text-ink-400 font-mono uppercase mb-1 block">{{ key }}</label>
              <input :value="val"
                class="input-field w-full !text-[12px] !py-1 font-mono"
                @input="selectedComp.variants.find(v => v.id === selectedComp.selectedVariant)[key] = $event.target.value" />
            </div>
          </div>
        </div>
      </div>

      <!-- 组件预览 -->
      <div class="sticky top-20 space-y-4">
        <h2 class="text-[14px] font-semibold text-ink-800">组件预览</h2>
        <div class="card rounded-md bg-white p-6 space-y-6">
          <!-- 按钮预览 -->
          <div v-if="selectedComp?.id === 'button'">
            <p class="text-[10px] font-semibold text-ink-400 font-mono tracking-wider uppercase mb-3">按钮 · 全部变体</p>
            <div class="space-y-2">
              <div v-for="v in selectedComp.variants" :key="v.id" class="flex items-center gap-2">
                <span class="text-[10px] text-ink-400 w-10">{{ v.label }}</span>
                <button
                  class="rounded-sm font-medium transition-all duration-150 border"
                  :style="{
                    backgroundColor: v.bg === 'transparent' ? 'transparent' : v.bg === '#fff' ? '#fff' : getColor('ink-900'),
                    color: v.text === '#fff' ? '#fff' : v.text === 'ink-700' ? getColor('ink-700') : v.text === 'ink-600' ? getColor('ink-600') : getColor('danger'),
                    borderColor: v.border === 'transparent' ? 'transparent' : v.border === 'ink-900' ? getColor('ink-900') : v.border === 'ink-200' ? getColor('ink-200') : v.border === 'danger' ? getColor('danger') : getColor('ink-200'),
                    padding: selectedComp.sizes.find(s => s.id === selectedComp.selectedSize)?.padding || '6px 14px',
                    fontSize: selectedComp.sizes.find(s => s.id === selectedComp.selectedSize)?.fontSize || '13px',
                    opacity: selectedComp.selectedState === 'disabled' ? '0.5' : '1',
                    cursor: selectedComp.selectedState === 'disabled' ? 'not-allowed' : 'pointer',
                  }"
                  :disabled="selectedComp.selectedState === 'disabled'"
                >提交申请</button>
              </div>
            </div>
          </div>
          <!-- 输入框预览 -->
          <div v-if="selectedComp?.id === 'input'">
            <p class="text-[10px] font-semibold text-ink-400 font-mono tracking-wider uppercase mb-3">输入框</p>
            <div class="space-y-2">
              <input type="text"
                class="w-full rounded-sm text-[14px] outline-none transition-all px-3"
                :style="{
                  height: selectedComp.sizes.find(s => s.id === selectedComp.selectedSize)?.height || '34px',
                  fontSize: selectedComp.sizes.find(s => s.id === selectedComp.selectedSize)?.fontSize || '14px',
                  backgroundColor: selectedComp.variants.find(v => v.id === selectedComp.selectedVariant)?.bg || '#fff',
                  border: '1px solid ' + (selectedComp.selectedState === 'error' ? getColor('danger') : selectedComp.selectedState === 'focus' ? getColor('brand-500') : getColor('ink-200')),
                  boxShadow: selectedComp.selectedState === 'focus' ? '0 0 0 2px ' + getColor('brand-50') : 'none',
                  opacity: selectedComp.selectedState === 'disabled' ? '0.5' : '1',
                }"
                :placeholder="selectedComp.selectedState === 'default' ? '请输入患者姓名...' : ''"
                :value="selectedComp.selectedState === 'focus' ? '张建国' : selectedComp.selectedState === 'error' ? '格式错误' : ''"
                :disabled="selectedComp.selectedState === 'disabled'" />
              <p v-if="selectedComp.selectedState === 'error'" class="text-[10px]" :style="{ color: getColor('danger') }">请输入有效内容</p>
            </div>
          </div>
          <!-- 表格预览 -->
          <div v-if="selectedComp?.id === 'table'">
            <p class="text-[10px] font-semibold text-ink-400 font-mono tracking-wider uppercase mb-3">数据表格</p>
            <table class="w-full text-left" :style="{ fontSize: selectedComp.sizes.find(s => s.id === selectedComp.selectedSize)?.fontSize || '13px' }">
              <thead>
                <tr :style="{ backgroundColor: selectedComp.variants.find(v => v.id === selectedComp.selectedVariant)?.headerBg || getColor('ink-50') }">
                  <th :style="{ padding: selectedComp.sizes.find(s => s.id === selectedComp.selectedSize)?.cellPadding || '8px 12px', borderBottom: '1px solid ' + getColor('ink-200'), fontWeight: 600, color: getColor('ink-600'), fontSize: '12px' }">姓名</th>
                  <th :style="{ padding: selectedComp.sizes.find(s => s.id === selectedComp.selectedSize)?.cellPadding || '8px 12px', borderBottom: '1px solid ' + getColor('ink-200'), fontWeight: 600, color: getColor('ink-600'), fontSize: '12px' }">科室</th>
                  <th :style="{ padding: selectedComp.sizes.find(s => s.id === selectedComp.selectedSize)?.cellPadding || '8px 12px', borderBottom: '1px solid ' + getColor('ink-200'), fontWeight: 600, color: getColor('ink-600'), fontSize: '12px' }">状态</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(row, ri) in [{ name: '张建国', dept: '心内科', status: '住院中' }, { name: '王芳', dept: '内分泌科', status: '已出院' }, { name: '刘伟', dept: '神经内科', status: '危急' }]" :key="ri"
                  :style="{ backgroundColor: selectedComp.selectedState === 'hover' && ri === 0 ? getColor('brand-50') : selectedComp.selectedState === 'selected' && ri === 1 ? getColor('brand-50') : 'transparent' }">
                  <td :style="{ padding: selectedComp.sizes.find(s => s.id === selectedComp.selectedSize)?.cellPadding || '8px 12px', borderBottom: '1px solid ' + getColor('ink-100') }">{{ row.name }}</td>
                  <td :style="{ padding: selectedComp.sizes.find(s => s.id === selectedComp.selectedSize)?.cellPadding || '8px 12px', borderBottom: '1px solid ' + getColor('ink-100') }">{{ row.dept }}</td>
                  <td :style="{ padding: selectedComp.sizes.find(s => s.id === selectedComp.selectedSize)?.cellPadding || '8px 12px', borderBottom: '1px solid ' + getColor('ink-100') }"><span class="text-[11px] px-2 py-0.5 rounded-full font-semibold" :style="{ background: row.status === '危急' ? getColor('danger')+'20' : row.status === '已出院' ? getColor('success')+'20' : getColor('brand-500')+'20', color: row.status === '危急' ? getColor('danger') : row.status === '已出院' ? getColor('success') : getColor('brand-500') }">{{ row.status }}</span></td>
                </tr>
              </tbody>
            </table>
            <p class="text-[10px] text-ink-400 mt-2">状态 {{ selectedComp.selectedState }} · 鼠标悬停或点击行查看效果</p>
          </div>
          <!-- 标签预览 -->
          <div v-if="selectedComp?.id === 'tag'">
            <p class="text-[10px] font-semibold text-ink-400 font-mono tracking-wider uppercase mb-3">标签 · 全部变体</p>
            <div class="flex gap-2 flex-wrap">
              <span v-for="v in selectedComp.variants" :key="v.id"
                class="text-[12px] px-2.5 py-1 rounded-full font-semibold"
                :style="{ backgroundColor: v.bg, color: v.text }">{{ v.label }}</span>
            </div>
          </div>
          <!-- 弹窗预览 -->
          <div v-if="selectedComp?.id === 'modal'">
            <p class="text-[10px] font-semibold text-ink-400 font-mono tracking-wider uppercase mb-3">弹窗</p>
            <div class="border rounded-md overflow-hidden shadow-drawer" :style="{ borderColor: getColor('ink-100'), maxWidth: selectedComp.variants.find(v => v.id === selectedComp.selectedVariant)?.width || '480px' }">
              <div class="px-4 py-3 flex items-center justify-between" :style="{ borderBottom: '1px solid ' + getColor('ink-100') }">
                <span class="text-[13px] font-semibold" :style="{ color: getColor('ink-900') }">确认操作</span>
                <span class="text-[11px] cursor-pointer" :style="{ color: getColor('ink-400') }">✕</span>
              </div>
              <div class="p-4 text-[13px]" :style="{ color: getColor('ink-600') }">确定要执行此操作吗？此操作不可撤销。</div>
              <div class="px-4 py-3 flex justify-end gap-2" :style="{ borderTop: '1px solid ' + getColor('ink-100') }">
                <button class="btn-secondary btn-sm">取消</button>
                <button class="btn-primary btn-sm">确认</button>
              </div>
            </div>
          </div>
          <!-- Toast 预览 -->
          <div v-if="selectedComp?.id === 'toast'">
            <p class="text-[10px] font-semibold text-ink-400 font-mono tracking-wider uppercase mb-3">通知提示</p>
            <div v-for="v in selectedComp.variants" :key="v.id" class="flex items-center gap-2 p-2.5 rounded-sm mb-1.5 text-[13px]"
              :style="{ backgroundColor: v.id === 'success' ? getColor('success')+'15' : v.id === 'warning' ? getColor('warning')+'15' : v.id === 'error' ? getColor('danger')+'15' : getColor('brand-500')+'15',
                        color: v.id === 'success' ? getColor('success') : v.id === 'warning' ? getColor('warning') : v.id === 'error' ? getColor('danger') : getColor('brand-500'),
                        border: '1px solid ' + (v.id === 'success' ? getColor('success')+'30' : v.id === 'warning' ? getColor('warning')+'30' : v.id === 'error' ? getColor('danger')+'30' : getColor('brand-500')+'30') }">
              <span class="text-[11px]">{{ v.id === 'success' ? '✓' : v.id === 'warning' ? '⚠' : v.id === 'error' ? '✕' : 'ℹ' }}</span>
              {{ v.label }} — 操作{{ v.id === 'success' ? '成功' : v.id === 'warning' ? '需要关注' : v.id === 'error' ? '失败' : '提示' }}
            </div>
          </div>
          <!-- 标签页预览 -->
          <div v-if="selectedComp?.id === 'tabs'">
            <p class="text-[10px] font-semibold text-ink-400 font-mono tracking-wider uppercase mb-3">标签页</p>
            <div class="flex gap-0 border-b" :style="{ borderColor: getColor('ink-200') }">
              <button v-for="(tab, ti) in ['入院记录', '病程记录', '检查报告']" :key="ti"
                class="px-3 py-2 text-[13px] font-medium transition-all"
                :class="ti === 0 ? 'border-b-2 -mb-px' : ''"
                :style="ti === 0
                  ? { color: getColor('brand-500'), borderColor: getColor('brand-500'), backgroundColor: selectedComp.selectedVariant === 'pill' ? getColor('brand-50') : 'transparent', borderRadius: selectedComp.selectedVariant === 'pill' ? '999px' : '0' }
                  : { color: getColor('ink-400'), borderColor: 'transparent' }"
              >{{ tab }}</button>
            </div>
          </div>
          <!-- 分页预览 -->
          <div v-if="selectedComp?.id === 'pagination'">
            <p class="text-[10px] font-semibold text-ink-400 font-mono tracking-wider uppercase mb-3">分页</p>
            <div class="flex items-center gap-1">
              <button class="w-7 h-7 flex items-center justify-center rounded-sm border text-[12px]" :style="{ borderColor: getColor('ink-200'), color: getColor('ink-400') }">&laquo;</button>
              <button class="w-7 h-7 flex items-center justify-center rounded-sm text-[12px] font-medium text-white" :style="{ backgroundColor: getColor('brand-500') }">1</button>
              <button class="w-7 h-7 flex items-center justify-center rounded-sm border text-[12px]" :style="{ borderColor: getColor('ink-200'), color: getColor('ink-500') }">2</button>
              <button class="w-7 h-7 flex items-center justify-center rounded-sm border text-[12px]" :style="{ borderColor: getColor('ink-200'), color: getColor('ink-500') }">3</button>
              <span class="text-[12px] px-1" :style="{ color: getColor('ink-300') }">…</span>
              <button class="w-7 h-7 flex items-center justify-center rounded-sm border text-[12px]" :style="{ borderColor: getColor('ink-200'), color: getColor('ink-400') }">&raquo;</button>
            </div>
          </div>
          <!-- 通用预览（无特殊预览的组件） -->
          <div v-if="!['button','input','table','tag','modal','toast','tabs','pagination'].includes(selectedComp?.id)" class="text-center py-8">
            <p class="text-ink-400 text-[13px]">选择左侧组件配置参数</p>
            <p class="text-ink-300 text-[11px] mt-1">参数调整后在下方预览</p>
          </div>
        </div>
      </div>
    </div>

    <!-- ═══════════════════════════════════════════ -->
    <!-- TAB: 页面模板 -->
    <!-- ═══════════════════════════════════════════ -->
    <div v-if="activeTab === 'templates'" class="grid grid-cols-[240px_1fr] gap-6">
      <!-- 模板列表 -->
      <div class="card rounded-md bg-white p-4 h-fit sticky top-20">
        <h2 class="text-[13px] font-semibold text-ink-800 mb-3">页面模板库</h2>
        <button
          v-for="t in templates" :key="t.id"
          class="w-full text-left px-3 py-2.5 rounded-sm mb-1 transition-all duration-150"
          :class="selectedTemplate?.id === t.id
            ? 'bg-cdx-50 text-cdx-700 font-medium border border-cdx-100'
            : 'text-ink-600 hover:bg-ink-50 border border-transparent'"
          @click="selectedTemplate = t">
          <p class="text-[13px] font-medium">{{ t.name }}</p>
          <p class="text-[10px] text-ink-400 font-mono mt-0.5">{{ t.type === 'list' ? '列表页' : t.type === 'detail' ? '详情页' : t.type === 'form' ? '表单页' : '仪表盘' }}</p>
        </button>
        <button class="w-full mt-2 btn-secondary btn-sm !text-[11px]">+ 新建模板</button>
      </div>

      <!-- 模板设计区 -->
      <div>
        <!-- 模板预览模式切换 -->
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-[15px] font-semibold text-ink-900">{{ selectedTemplate?.name }}</h2>
          <div class="flex items-center gap-2">
            <span class="text-[11px] text-ink-400">预览：</span>
            <button class="btn-secondary btn-sm !text-[11px]"
              :class="{ '!bg-ink-900 !text-white': templatePreview === 'wireframe' }"
              @click="templatePreview = 'wireframe'">布局线框</button>
            <button class="btn-secondary btn-sm !text-[11px]"
              :class="{ '!bg-ink-900 !text-white': templatePreview === 'filled' }"
              @click="templatePreview = 'filled'">填充内容</button>
          </div>
        </div>

        <!-- 布局描述 -->
        <div class="card rounded-md bg-white p-4 mb-4">
          <div class="flex items-center gap-2 text-[11px] font-mono text-ink-500">
            <span class="text-ink-400">Layout：</span>
            <span>{{ selectedTemplate?.layout }}</span>
          </div>
        </div>

        <!-- 区域编辑器 -->
        <div class="card rounded-md bg-white border overflow-hidden">
          <!-- 模板预览头部 -->
          <div class="bg-ink-50 px-4 py-2 border-b flex items-center gap-2" :style="{ borderColor: getColor('ink-100') }">
            <div class="flex gap-1.5">
              <div class="w-2.5 h-2.5 rounded-full" :style="{ backgroundColor: getColor('ink-300') }" />
              <div class="w-2.5 h-2.5 rounded-full" :style="{ backgroundColor: getColor('ink-300') }" />
              <div class="w-2.5 h-2.5 rounded-full" :style="{ backgroundColor: getColor('ink-300') }" />
            </div>
            <span class="text-[10px] font-mono ml-2 bg-white rounded-sm px-2 py-0.5 border" :style="{ color: getColor('ink-400'), borderColor: getColor('ink-100') }">
              {{ selectedTemplate?.type === 'list' ? 'HIS · 患者列表' : selectedTemplate?.type === 'detail' ? 'EMR · 病历详情' : selectedTemplate?.type === 'form' ? 'LIS · 检验报告' : 'CDSS · 临床看板' }}
            </span>
          </div>

          <!-- 模板预览内容 -->
          <div class="p-4 space-y-3" :style="{ backgroundColor: getColor('ink-50') }">
            <div v-for="zone in selectedTemplate?.zones" :key="zone.id"
              class="rounded-sm border-2 transition-all cursor-pointer group"
              :class="templatePreview === 'wireframe' ? 'border-dashed' : 'border-transparent'"
              :style="{
                borderColor: templatePreview === 'wireframe' ? getColor('ink-300') : 'transparent',
                height: zone.height === 'flex-1' ? '120px' : zone.height,
                backgroundColor: templatePreview === 'filled' ? '#fff' : 'transparent',
              }">
              <!-- 线框模式 -->
              <div v-if="templatePreview === 'wireframe'" class="h-full flex items-center justify-center">
                <div class="text-center">
                  <span class="text-[11px] font-mono font-medium" :style="{ color: getColor('ink-400') }">{{ zone.label }}</span>
                  <p class="text-[9px] mt-0.5" :style="{ color: getColor('ink-300') }">{{ zone.component }}</p>
                </div>
              </div>
              <!-- 填充模式 -->
              <div v-else class="h-full p-3">
                <!-- 页面标题区 -->
                <div v-if="zone.component === 'PageHeader'" class="flex items-center justify-between">
                  <div>
                    <p class="text-[15px] font-semibold" :style="{ color: getColor('ink-900') }">患者列表</p>
                    <p class="text-[11px]" :style="{ color: getColor('ink-400') }">共 128 条记录</p>
                  </div>
                </div>
                <!-- 搜索栏 -->
                <div v-if="zone.component === 'SearchBar'" class="flex items-center gap-2">
                  <div class="w-40 h-7 rounded-sm border" :style="{ borderColor: getColor('ink-200'), backgroundColor: '#fff' }"></div>
                  <div class="w-16 h-7 rounded-sm" :style="{ backgroundColor: getColor('ink-900') }"></div>
                </div>
                <!-- 统计卡片 -->
                <div v-if="zone.component === 'StatCards'" class="grid grid-cols-4 gap-3">
                  <div v-for="i in 4" :key="i" class="rounded-sm p-2 border" :style="{ borderColor: getColor('ink-100'), backgroundColor: '#fff' }">
                    <div class="h-1.5 w-10 rounded-sm mb-1.5" :style="{ backgroundColor: getColor('ink-200') }"></div>
                    <div class="h-4 w-12 rounded-sm" :style="{ backgroundColor: getColor('brand-500') }"></div>
                  </div>
                </div>
                <!-- 表格 -->
                <div v-if="zone.component === 'DataTable'" class="space-y-1">
                  <div class="h-6 rounded-sm" :style="{ backgroundColor: getColor('ink-50') }"></div>
                  <div v-for="i in 4" :key="i" class="h-5 rounded-sm" :style="{ backgroundColor: getColor('ink-50'), opacity: 0.6 }"></div>
                </div>
                <!-- 分页 -->
                <div v-if="zone.component === 'Pagination'" class="flex justify-end gap-1">
                  <div v-for="i in 5" :key="i" class="w-6 h-6 rounded-sm border" :style="{ borderColor: getColor('ink-200'), backgroundColor: i === 1 ? getColor('brand-500') : '#fff' }"></div>
                </div>
                <!-- 面包屑 -->
                <div v-if="zone.component === 'Breadcrumb'" class="flex items-center gap-1.5">
                  <div class="h-2.5 w-12 rounded-sm" :style="{ backgroundColor: getColor('ink-200') }"></div>
                  <span class="text-[10px]" :style="{ color: getColor('ink-300') }">/</span>
                  <div class="h-2.5 w-20 rounded-sm" :style="{ backgroundColor: getColor('ink-300') }"></div>
                </div>
                <!-- 患者信息卡 -->
                <div v-if="zone.component === 'PatientCard'" class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-full" :style="{ backgroundColor: getColor('brand-50') }"></div>
                  <div class="space-y-1">
                    <div class="h-3 w-20 rounded-sm" :style="{ backgroundColor: getColor('ink-300') }"></div>
                    <div class="flex gap-3">
                      <div v-for="i in 4" :key="i" class="h-2 w-16 rounded-sm" :style="{ backgroundColor: getColor('ink-100') }"></div>
                    </div>
                  </div>
                </div>
                <!-- 标签页 -->
                <div v-if="zone.component === 'Tabs'" class="flex gap-0 border-b" :style="{ borderColor: getColor('ink-200') }">
                  <div v-for="i in 4" :key="i" class="px-3 py-1.5 text-[12px]" :class="i === 0 ? 'border-b-2 -mb-px font-semibold' : ''"
                    :style="{ color: i === 0 ? getColor('brand-500') : getColor('ink-400'), borderColor: i === 0 ? getColor('brand-500') : 'transparent' }">
                    标签 {{ i }}
                  </div>
                </div>
                <!-- 表单字段 -->
                <div v-if="zone.component === 'FormFields'" class="space-y-2">
                  <div v-for="i in 4" :key="i">
                    <div class="h-2 w-14 rounded-sm mb-1" :style="{ backgroundColor: getColor('ink-200') }"></div>
                    <div class="h-8 rounded-sm border" :style="{ borderColor: getColor('ink-200'), backgroundColor: '#fff' }"></div>
                  </div>
                </div>
                <!-- KPI 指标行 -->
                <div v-if="zone.component === 'KpiRow'" class="grid grid-cols-5 gap-3">
                  <div v-for="i in 5" :key="i" class="rounded-sm p-2 border" :style="{ borderColor: getColor('ink-100'), backgroundColor: '#fff' }">
                    <div class="h-1.5 w-12 rounded-sm mb-1.5" :style="{ backgroundColor: getColor('ink-200') }"></div>
                    <div class="h-5 w-14 rounded-sm" :style="{ backgroundColor: i === 1 ? getColor('brand-500') : getColor('ink-900') }"></div>
                  </div>
                </div>
                <!-- 图表区 -->
                <div v-if="zone.component === 'Charts'" class="grid grid-cols-3 gap-3 h-full">
                  <div class="col-span-2 rounded-sm border" :style="{ borderColor: getColor('ink-100'), backgroundColor: '#fff' }"></div>
                  <div class="rounded-sm border" :style="{ borderColor: getColor('ink-100'), backgroundColor: '#fff' }"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
