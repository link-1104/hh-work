<script setup>
import { ref, nextTick, watch } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const input = ref('')
const loading = ref(false)
const messages = ref([
  { role: 'ai', content: '你好！我是你的 AI 问卷助手。请告诉我你想创建什么类型的问卷？比如：「我想调查员工对公司福利的满意度」或「我需要收集用户对新功能的反馈」。' }
])

function scrollBottom() {
  nextTick(() => {
    const el = document.querySelector('.chat-scroll')
    if (el) el.scrollTop = el.scrollHeight
  })
}

async function sendMessage() {
  const text = input.value.trim()
  if (!text || loading.value) return
  messages.value.push({ role: 'user', content: text })
  input.value = ''
  scrollBottom()

  // Simulate AI response
  loading.value = true
  if (messages.value.length === 2) {
    await delay(1200)
    messages.value.push({
      role: 'ai',
      content: '明白了！在生成问卷之前，我想确认几个细节：\n\n1. **目标受众**是谁？（全体员工 / 客户 / 学生 / 其他）\n2. 你希望问卷包含大约**多少道题**？\n3. 你偏好哪种**风格**？（正式专业 / 轻松友好 / 简洁直接）'
    })
  } else if (messages.value.length === 4) {
    await delay(1000)
    messages.value.push({
      role: 'ai',
      content: '好的，我已经理解了你的需求。正在为你生成完整问卷...'
    })
    await delay(2000)
    messages.value.push({
      role: 'ai',
      content: '✅ 问卷已生成！包含以下内容：\n\n**员工满意度调查**（15 道题）\n• 3 道单选题（部门、职级、工作年限）\n• 8 道评分题（工作环境、薪酬、晋升、管理等 1-5 星）\n• 2 道多选题（福利偏好、改进方向）\n• 1 道 NPS 题（推荐意愿 0-10）\n• 1 道填空题（开放建议）\n\n你可以进入编辑器查看和微调，或直接发布。',
      action: { label: '进入编辑器', route: '/survey/1/edit' }
    })
  }
  loading.value = false
  scrollBottom()
}

function delay(ms) {
  return new Promise(r => setTimeout(r, ms))
}

function navigateTo(route) {
  router.push(route)
}
</script>

<template>
  <div class="max-w-3xl mx-auto px-6 py-8">
    <!-- Header -->
    <div class="mb-6">
      <h1 class="text-display-md text-ink-900">AI 创建问卷</h1>
      <p class="text-body-md text-ink-500 mt-1">描述你的需求，AI 将与你对话澄清并生成完整问卷</p>
    </div>

    <!-- Chat Area -->
    <div class="card p-0 overflow-hidden">
      <div class="chat-scroll h-[500px] overflow-y-auto px-6 py-5 space-y-5">
        <div v-for="(msg, i) in messages" :key="i" :class="['flex gap-3', msg.role === 'user' ? 'flex-row-reverse' : '']">
          <!-- Avatar -->
          <div :class="[
            'w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-body-sm font-medium',
            msg.role === 'ai' ? 'bg-cdx-100 text-cdx-700' : 'bg-ink-200 text-ink-600'
          ]">
            {{ msg.role === 'ai' ? 'AI' : 'U' }}
          </div>

          <!-- Bubble -->
          <div :class="[
            'max-w-[80%] rounded-lg px-4 py-3',
            msg.role === 'ai' ? 'bg-ink-50 text-ink-800' : 'bg-ink-900 text-white'
          ]">
            <div class="text-body-md whitespace-pre-wrap" v-html="msg.content.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')"></div>

            <!-- Action Button -->
            <button
              v-if="msg.action"
              class="mt-3 btn-primary text-body-sm"
              @click="navigateTo(msg.action.route)">
              {{ msg.action.label }}
            </button>
          </div>
        </div>

        <!-- Loading indicator -->
        <div v-if="loading" class="flex gap-3">
          <div class="w-8 h-8 rounded-full bg-cdx-100 text-cdx-700 flex items-center justify-center text-body-sm font-medium">AI</div>
          <div class="bg-ink-50 rounded-lg px-4 py-3">
            <div class="flex gap-1.5">
              <span class="w-2 h-2 bg-ink-300 rounded-full animate-bounce" style="animation-delay:0ms"/>
              <span class="w-2 h-2 bg-ink-300 rounded-full animate-bounce" style="animation-delay:150ms"/>
              <span class="w-2 h-2 bg-ink-300 rounded-full animate-bounce" style="animation-delay:300ms"/>
            </div>
          </div>
        </div>
      </div>

      <!-- Input -->
      <div class="border-t border-ink-100 px-6 py-4">
        <div class="flex gap-3">
          <input
            v-model="input"
            class="input-field flex-1"
            placeholder="描述你想创建的问卷..."
            :disabled="loading"
            @keyup.enter="sendMessage" />
          <button class="btn-primary shrink-0" :disabled="!input.trim() || loading" @click="sendMessage">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/>
            </svg>
          </button>
        </div>
        <p class="text-body-sm text-ink-400 mt-2">
          试试：「帮我创建一份产品体验反馈问卷，10道题左右，面向C端用户」
        </p>
      </div>
    </div>
  </div>
</template>
