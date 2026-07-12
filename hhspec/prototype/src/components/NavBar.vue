<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()
const mobileOpen = ref(false)

const navItems = [
  { label: '我的问卷', path: '/surveys', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2' },
  { label: 'AI 创建', path: '/create', icon: 'M13 10V3L4 14h7v7l9-11h-7z' },
]

function isActive(path) {
  return route.path.startsWith(path)
}
</script>

<template>
  <nav class="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-ink-100">
    <div class="max-w-6xl mx-auto px-6">
      <div class="flex items-center justify-between h-16">
        <!-- Logo -->
        <router-link to="/surveys" class="flex items-center gap-2.5 text-ink-900 hover:text-cdx-700 transition-colors">
          <svg class="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2"/>
            <path d="M9 12h6M9 16h6"/>
          </svg>
          <span class="font-display text-display-sm">Survey Builder</span>
        </router-link>

        <!-- Desktop Nav -->
        <div class="hidden sm:flex items-center gap-1">
          <router-link
            v-for="item in navItems" :key="item.path" :to="item.path"
            :class="[
              'flex items-center gap-1.5 px-4 py-2 rounded-md text-body-sm font-medium transition-colors',
              isActive(item.path) ? 'bg-ink-100 text-ink-900' : 'text-ink-500 hover:text-ink-700 hover:bg-ink-50'
            ]">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path :d="item.icon"/>
            </svg>
            {{ item.label }}
          </router-link>
        </div>

        <!-- User -->
        <div class="flex items-center gap-3">
          <span class="text-body-sm text-ink-500 hidden sm:inline">创建者</span>
          <div class="w-8 h-8 rounded-full bg-cdx-100 text-cdx-700 flex items-center justify-center text-body-sm font-medium">
            U
          </div>

          <!-- Mobile toggle -->
          <button class="sm:hidden p-2 text-ink-600" @click="mobileOpen = !mobileOpen">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path v-if="!mobileOpen" d="M4 6h16M4 12h16M4 18h16"/>
              <path v-else d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>
      </div>

      <!-- Mobile Nav -->
      <div v-if="mobileOpen" class="sm:hidden pb-4 border-t border-ink-100 mt-2 pt-3">
        <router-link
          v-for="item in navItems" :key="item.path" :to="item.path"
          @click="mobileOpen = false"
          :class="[
            'flex items-center gap-2 px-4 py-2.5 rounded-md text-body-md font-medium transition-colors',
            isActive(item.path) ? 'bg-ink-100 text-ink-900' : 'text-ink-500'
          ]">
          {{ item.label }}
        </router-link>
      </div>
    </div>
  </nav>
</template>
