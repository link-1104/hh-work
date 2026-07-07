<script setup>
import { useRoute } from 'vue-router'
import { computed } from 'vue'

const route = useRoute()

const navItems = [
  { name: '风格浏览', path: '/', match: ['StyleList', 'StyleDetail', 'StyleCompare'] },
  { name: '风格编辑', path: '/editor', match: ['StyleEditor'] },
  { name: '审核工作台', path: '/review', match: ['ReviewDashboard'] },
]

function isActive(item) {
  return item.match.includes(route.name)
}
</script>

<template>
  <header class="sticky top-0 z-50 bg-ink-50/80 backdrop-blur-md border-b border-ink-100">
    <nav class="max-w-wide mx-auto px-6 h-14 flex items-center justify-between">
      <router-link to="/" class="flex items-center gap-3 no-underline group">
        <div class="w-8 h-8 rounded-md bg-ink-900 flex items-center justify-center group-hover:bg-cdx-700 transition-colors duration-200">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 6v6l4 2" />
          </svg>
        </div>
        <span class="text-[15px] font-semibold text-ink-900 tracking-tight">Design Token Hub</span>
      </router-link>
      <div class="flex items-center gap-1">
        <router-link
          v-for="item in navItems"
          :key="item.name"
          :to="item.path"
          class="px-3 py-1.5 text-[13px] font-medium rounded-md transition-all duration-150 no-underline"
          :class="isActive(item)
            ? 'bg-ink-100 text-ink-900'
            : 'text-ink-500 hover:text-ink-700 hover:bg-ink-50'"
        >
          {{ item.name }}
        </router-link>
      </div>
      <div class="flex items-center gap-2">
        <span class="text-[11px] text-ink-400 font-mono tracking-wider uppercase">CDx v2.5</span>
      </div>
    </nav>
  </header>
</template>
