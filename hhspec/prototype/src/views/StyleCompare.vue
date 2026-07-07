<script setup>
import { ref, computed } from 'vue'

// 真实风格对比数据
const styles = [
  { id: 'cdx-v2', name: 'CDx Clinical Data X v2.6.1', primary: ['#18181B','#27272A','#3F3F46','#52525B','#71717A','#A1A1AA'], brand: ['#185058','#1D6571','#F0F7F8','#D9EBED'], status: ['#3F8F5C','#C28A2C','#DC2626'] },
  { id: 'cdx-v2-warm', name: 'CDx 暖金变体 v2.6.0', primary: ['#18181B','#3F3F46','#71717A','#A1A1AA'], brand: ['#FBF9F4','#6E582C','#185058'], status: ['#3F8F5C','#C28A2C','#DC2626'] },
  { id: 'cdx-v1', name: 'CDx v1.x 兼容 v1.8.3', primary: ['#27272A','#52525B','#71717A','#A1A1AA'], brand: ['#1D6571','#2A7F8B','#D9EBED'], status: ['#15803D','#C28A2C','#A8453B'] },
  { id: 'cdx-dark', name: '暗夜模式 v0.9.0', primary: ['#09090B','#1A1A2E','#16213E','#E4E4E7'], brand: ['#185058','#22C55E','#6E582C'], status: ['#22C55E','#F59E0B','#EF4444'] },
  { id: 'patient-warm', name: '患者端暖色调 v0.8.0', primary: ['#FBF9F4','#6E582C','#18181B'], brand: ['#6E582C','#185058','#FFF7ED'], status: ['#3F8F5C','#C28A2C','#C2410C'] },
  { id: 'mobile-h5', name: '移动端 H5 v0.3.0', primary: ['#FAFAFA','#18181B','#185058'], brand: ['#185058','#F0F7F8'], status: ['#3F8F5C','#DC2626'] },
]

const leftIdx = ref(0)
const rightIdx = ref(1)

const leftStyle = computed(() => styles[leftIdx.value])
const rightStyle = computed(() => styles[rightIdx.value])

function swapStyles() {
  const tmp = leftIdx.value
  leftIdx.value = rightIdx.value
  rightIdx.value = tmp
}
</script>

<template>
  <div class="max-w-wide mx-auto px-6 py-8 cdx-fade">
    <!-- Header -->
    <div class="mb-8">
      <router-link to="/" class="text-[12px] text-ink-400 hover:text-ink-600 transition-colors mb-3 inline-block">
        ← 返回风格列表
      </router-link>
      <h1 class="text-[1.833rem] font-medium text-ink-900 mb-1">风格对比</h1>
      <p class="text-[14px] text-ink-500">并排对比两套设计风格的差异</p>
    </div>

    <!-- Style Selectors -->
    <div class="flex items-center justify-between mb-8">
      <div class="flex items-center gap-3">
        <select v-model="leftIdx" class="input-field text-[13px] min-w-[200px]">
          <option v-for="(s, i) in styles" :key="s.id" :value="i">{{ s.name }}</option>
        </select>
      </div>

      <button class="btn-secondary p-2 !px-2" @click="swapStyles" title="交换对比">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M17 1l4 4-4 4" />
          <path d="M3 11V9a4 4 0 014-4h14" />
          <path d="M7 23l-4-4 4-4" />
          <path d="M21 13v2a4 4 0 01-4 4H3" />
        </svg>
      </button>

      <div class="flex items-center gap-3">
        <select v-model="rightIdx" class="input-field text-[13px] min-w-[200px]">
          <option v-for="(s, i) in styles" :key="s.id" :value="i">{{ s.name }}</option>
        </select>
      </div>
    </div>

    <!-- Side by Side Comparison -->
    <div class="grid grid-cols-2 gap-6">
      <!-- Left Style -->
      <div class="card rounded-md bg-white p-6">
        <h2 class="text-[15px] font-semibold text-ink-800 mb-5">{{ leftStyle.name }}</h2>

        <div class="space-y-5">
          <!-- Primary Colors -->
          <div>
            <p class="text-[11px] font-semibold text-ink-400 font-mono tracking-wider uppercase mb-2">主色·灰阶</p>
            <div class="flex gap-1.5">
              <div v-for="c in leftStyle.primary" :key="c" class="flex-1 h-10 rounded-sm border border-ink-100 relative group" :style="{ backgroundColor: c }">
                <span class="absolute -bottom-5 left-1/2 -translate-x-1/2 text-[9px] font-mono text-ink-400 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">{{ c }}</span>
              </div>
            </div>
          </div>
          <div>
            <p class="text-[11px] font-semibold text-ink-400 font-mono tracking-wider uppercase mb-2">品牌色</p>
            <div class="flex gap-1.5">
              <div v-for="c in leftStyle.brand" :key="c" class="flex-1 h-10 rounded-sm border border-ink-100" :style="{ backgroundColor: c }" />
            </div>
          </div>
          <div>
            <p class="text-[11px] font-semibold text-ink-400 font-mono tracking-wider uppercase mb-2">状态色</p>
            <div class="flex gap-1.5">
              <div v-for="c in leftStyle.status" :key="c" class="flex-1 h-10 rounded-sm border border-ink-100" :style="{ backgroundColor: c }" />
            </div>
          </div>

          <!-- Button Preview -->
          <div>
            <p class="text-[11px] font-semibold text-ink-400 font-mono tracking-wider uppercase mb-2">按钮效果</p>
            <div class="flex gap-2">
              <button class="btn-primary btn-sm">主按钮</button>
              <button class="btn-secondary btn-sm">次级</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Right Style -->
      <div class="card rounded-md bg-white p-6">
        <h2 class="text-[15px] font-semibold text-ink-800 mb-5">{{ rightStyle.name }}</h2>

        <div class="space-y-5">
          <div>
            <p class="text-[11px] font-semibold text-ink-400 font-mono tracking-wider uppercase mb-2">主色·灰阶</p>
            <div class="flex gap-1.5">
              <div v-for="c in rightStyle.primary" :key="c" class="flex-1 h-10 rounded-sm border border-ink-100" :style="{ backgroundColor: c }" />
            </div>
          </div>
          <div>
            <p class="text-[11px] font-semibold text-ink-400 font-mono tracking-wider uppercase mb-2">品牌色</p>
            <div class="flex gap-1.5">
              <div v-for="c in rightStyle.brand" :key="c" class="flex-1 h-10 rounded-sm border border-ink-100" :style="{ backgroundColor: c }" />
            </div>
          </div>
          <div>
            <p class="text-[11px] font-semibold text-ink-400 font-mono tracking-wider uppercase mb-2">状态色</p>
            <div class="flex gap-1.5">
              <div v-for="c in rightStyle.status" :key="c" class="flex-1 h-10 rounded-sm border border-ink-100" :style="{ backgroundColor: c }" />
            </div>
          </div>
          <div>
            <p class="text-[11px] font-semibold text-ink-400 font-mono tracking-wider uppercase mb-2">按钮效果</p>
            <div class="flex gap-2">
              <button class="btn-primary btn-sm">主按钮</button>
              <button class="btn-secondary btn-sm">次级</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Difference Summary -->
    <div class="card rounded-md bg-white p-5 mt-6">
      <h3 class="text-[13px] font-semibold text-ink-800 mb-3">差异摘要</h3>
      <div class="grid grid-cols-3 gap-4">
        <div class="p-3 bg-ink-50 rounded-sm">
          <p class="text-[11px] text-ink-400 font-mono mb-1">品牌色</p>
          <div class="flex items-center gap-2">
            <div class="w-4 h-4 rounded-sm" :style="{ background: leftStyle.brand[0] }" />
            <span class="text-[12px] text-ink-600 font-mono">{{ leftStyle.brand[0] }}</span>
            <span class="text-[11px] text-ink-300">→</span>
            <div class="w-4 h-4 rounded-sm" :style="{ background: rightStyle.brand[0] }" />
            <span class="text-[12px] text-ink-600 font-mono">{{ rightStyle.brand[0] }}</span>
          </div>
        </div>
        <div class="p-3 bg-ink-50 rounded-sm">
          <p class="text-[11px] text-ink-400 font-mono mb-1">主背景色</p>
          <div class="flex items-center gap-2">
            <div class="w-4 h-4 rounded-sm" :style="{ background: leftStyle.primary[0] }" />
            <span class="text-[12px] text-ink-600 font-mono">{{ leftStyle.primary[0] }}</span>
            <span class="text-[11px] text-ink-300">→</span>
            <div class="w-4 h-4 rounded-sm" :style="{ background: rightStyle.primary[0] }" />
            <span class="text-[12px] text-ink-600 font-mono">{{ rightStyle.primary[0] }}</span>
          </div>
        </div>
        <div class="p-3 bg-ink-50 rounded-sm">
          <p class="text-[11px] text-ink-400 font-mono mb-1">主文字色</p>
          <div class="flex items-center gap-2">
            <div class="w-4 h-4 rounded-sm" :style="{ background: leftStyle.primary[leftStyle.primary.length-1] }" />
            <span class="text-[12px] text-ink-600 font-mono">{{ leftStyle.primary[leftStyle.primary.length-1] }}</span>
            <span class="text-[11px] text-ink-300">→</span>
            <div class="w-4 h-4 rounded-sm" :style="{ background: rightStyle.primary[rightStyle.primary.length-1] }" />
            <span class="text-[12px] text-ink-600 font-mono">{{ rightStyle.primary[rightStyle.primary.length-1] }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
