<script setup>
import { useRoute } from 'vue-router'
import NavBar from '@/components/NavBar.vue'

const route = useRoute()
const isAnswerPage = route.path.startsWith('/s/')
</script>

<template>
  <div class="min-h-screen bg-ink-50">
    <NavBar v-if="!isAnswerPage" />
    <main :class="isAnswerPage ? '' : 'pt-16'">
      <router-view />
    </main>
  </div>
</template>
