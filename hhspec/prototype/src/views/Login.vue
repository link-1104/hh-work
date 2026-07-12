<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const email = ref('')
const password = ref('')
const loading = ref(false)

function login() {
  if (!email.value || !password.value) return
  loading.value = true
  setTimeout(() => {
    loading.value = false
    router.push('/surveys')
  }, 800)
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-ink-50 px-4">
    <div class="w-full max-w-md">
      <!-- Header -->
      <div class="text-center mb-10">
        <svg class="w-12 h-12 mx-auto mb-4 text-ink-800" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2"/>
          <path d="M9 12h6M9 16h6"/>
        </svg>
        <h1 class="text-display-md text-ink-900 mb-2">登录 Survey Builder</h1>
        <p class="text-body-md text-ink-500">AI 原生问卷平台，极简创建，智能分析</p>
      </div>

      <!-- Form -->
      <div class="card space-y-5">
        <div>
          <label class="label-text">邮箱</label>
          <input v-model="email" type="email" class="input-field" placeholder="you@example.com" @keyup.enter="login" />
        </div>
        <div>
          <label class="label-text">密码</label>
          <input v-model="password" type="password" class="input-field" placeholder="••••••••" @keyup.enter="login" />
        </div>
        <button
          class="btn-primary w-full flex items-center justify-center gap-2"
          :disabled="!email || !password || loading"
          @click="login">
          <svg v-if="loading" class="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
          </svg>
          {{ loading ? '登录中...' : '登录' }}
        </button>
      </div>

      <p class="text-center mt-6 text-body-sm text-ink-400">
        首次使用？输入邮箱密码即可自动注册
      </p>
    </div>
  </div>
</template>
