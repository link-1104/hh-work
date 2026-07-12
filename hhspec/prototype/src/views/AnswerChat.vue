<script setup>
import { ref, nextTick, onMounted } from 'vue'

const messages = ref([
  { role: 'ai', content: '你好！欢迎参与「员工满意度调查」。我将以对话的方式逐题引导你完成，预计需要约 5 分钟。准备好了吗？', type: 'text' },
])

const currentQuestionIndex = ref(0)
const showCompletion = ref(false)
const inputText = ref('')
const selectedOption = ref(null)
const ratingValue = ref(0)
const npsValue = ref(-1)
const loading = ref(false)

const questions = [
  { type: 'single_choice', title: '你的部门是？', options: ['技术部', '产品部', '市场部', '运营部', '其他'] },
  { type: 'rating', title: '你对当前工作环境的满意度？', hint: '1 星 = 非常不满意，5 星 = 非常满意' },
  { type: 'single_choice', title: '你最喜欢公司的哪项福利？', options: ['弹性工作制', '免费午餐', '健身房', '年度旅游', '培训补贴'] },
  { type: 'nps', title: '你有多大可能向朋友推荐我们公司？', hint: '0 = 绝不推荐，10 = 极力推荐' },
  { type: 'text', title: '你有什么想对公司说的？', hint: '任何建议或想法，畅所欲言' },
]

function scrollBottom() {
  nextTick(() => {
    const el = document.querySelector('.chat-scroll')
    if (el) el.scrollTop = el.scrollHeight
  })
}

function submitAnswer() {
  const q = questions[currentQuestionIndex.value]
  let answer = ''

  if (q.type === 'single_choice' || q.type === 'multiple_choice') {
    if (!selectedOption.value) return
    answer = selectedOption.value
    messages.value.push({ role: 'user', content: answer, type: 'choice' })
  } else if (q.type === 'rating') {
    if (ratingValue.value === 0) return
    answer = '⭐'.repeat(ratingValue.value)
    messages.value.push({ role: 'user', content: answer, type: 'rating' })
  } else if (q.type === 'nps') {
    if (npsValue.value < 0) return
    answer = `${npsValue.value} 分`
    messages.value.push({ role: 'user', content: answer, type: 'nps' })
  } else if (q.type === 'text') {
    if (!inputText.value.trim()) return
    answer = inputText.value
    messages.value.push({ role: 'user', content: answer, type: 'text' })
  }

  selectedOption.value = null
  ratingValue.value = 0
  npsValue.value = -1
  inputText.value = ''
  scrollBottom()

  if (currentQuestionIndex.value < questions.length - 1) {
    loading.value = true
    setTimeout(() => {
      currentQuestionIndex.value++
      const nextQ = questions[currentQuestionIndex.value]
      const typeLabel = { single_choice: '请选择一个选项', rating: '请给一个评分（1-5 星）', nps: '0-10 分你打几分？', text: '请畅所欲言' }
      messages.value.push({
        role: 'ai',
        content: nextQ.title,
        type: 'question',
        hint: typeLabel[nextQ.type],
        qIndex: currentQuestionIndex.value
      })
      loading.value = false
      scrollBottom()
    }, 600)
  } else {
    loading.value = true
    setTimeout(() => {
      showCompletion.value = true
      loading.value = false
      scrollBottom()
    }, 800)
  }
}

function skipQuestion() {
  if (currentQuestionIndex.value < questions.length - 1) {
    currentQuestionIndex.value++
    const nextQ = questions[currentQuestionIndex.value]
    messages.value.push({
      role: 'ai',
      content: '好的，我们看下一题～',
      type: 'skip',
    })
    setTimeout(() => {
      messages.value.push({
        role: 'ai',
        content: nextQ.title,
        type: 'question',
        hint: nextQ.hint || '',
        qIndex: currentQuestionIndex.value
      })
      scrollBottom()
    }, 300)
  }
}

const progress = () => {
  return Math.round((currentQuestionIndex.value / questions.length) * 100)
}

onMounted(() => {
  // Push first question after intro
  setTimeout(() => {
    messages.value.push({
      role: 'ai',
      content: questions[0].title,
      type: 'question',
      hint: '',
      qIndex: 0
    })
    scrollBottom()
  }, 1500)
})
</script>

<template>
  <div class="min-h-screen bg-ink-50 flex flex-col">
    <!-- Progress Bar -->
    <div class="fixed top-0 left-0 right-0 z-40 bg-white/80 backdrop-blur-md border-b border-ink-100">
      <div class="max-w-2xl mx-auto px-6 py-3 flex items-center gap-3">
        <div class="flex-1 h-1.5 bg-ink-100 rounded-full overflow-hidden">
          <div class="h-full bg-cdx-700 rounded-full transition-all duration-500" :style="{ width: progress() + '%' }"></div>
        </div>
        <span class="text-body-sm text-ink-400 shrink-0">{{ currentQuestionIndex + 1 }}/{{ questions.length }}</span>
      </div>
    </div>

    <!-- Chat Area -->
    <div class="flex-1 max-w-2xl mx-auto px-6 pt-20 pb-40 w-full">
      <div class="space-y-5">
        <div v-for="(msg, i) in messages" :key="i">
          <!-- AI Message -->
          <div v-if="msg.role === 'ai'" class="flex gap-3">
            <div class="w-8 h-8 rounded-full bg-cdx-100 text-cdx-700 flex items-center justify-center shrink-0 text-body-sm font-medium mt-0.5">AI</div>
            <div class="max-w-[85%] space-y-3">
              <div v-if="msg.type === 'text'" class="bg-white border border-ink-100 rounded-2xl rounded-tl-sm px-4 py-3 text-body-md text-ink-800 shadow-sm">
                {{ msg.content }}
              </div>
              <div v-else-if="msg.type === 'question'" class="bg-white border border-ink-100 rounded-2xl rounded-tl-sm px-5 py-4 text-body-md text-ink-800 shadow-sm">
                <p class="font-medium text-ink-900 mb-1">{{ msg.content }}</p>
                <p v-if="msg.hint" class="text-body-sm text-ink-400">{{ msg.hint }}</p>
              </div>
              <div v-else-if="msg.type === 'skip'" class="text-body-sm text-ink-400 italic px-1">
                {{ msg.content }}
              </div>
            </div>
          </div>

          <!-- User Message -->
          <div v-else-if="msg.role === 'user'" class="flex justify-end">
            <div :class="[
              'max-w-[80%] rounded-2xl rounded-tr-sm px-4 py-3 text-body-md shadow-sm',
              msg.type === 'rating' ? 'bg-warm-50 text-warm-700 border border-warm-700/10' :
              msg.type === 'nps' ? 'bg-cdx-50 text-cdx-700 border border-cdx-700/10' :
              'bg-ink-900 text-white'
            ]">
              {{ msg.content }}
            </div>
          </div>
        </div>

        <!-- Loading -->
        <div v-if="loading" class="flex gap-3">
          <div class="w-8 h-8 rounded-full bg-cdx-100 text-cdx-700 flex items-center justify-center text-body-sm font-medium">AI</div>
          <div class="bg-white border border-ink-100 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
            <div class="flex gap-1.5">
              <span class="w-2 h-2 bg-ink-300 rounded-full animate-bounce" style="animation-delay:0ms"/>
              <span class="w-2 h-2 bg-ink-300 rounded-full animate-bounce" style="animation-delay:150ms"/>
              <span class="w-2 h-2 bg-ink-300 rounded-full animate-bounce" style="animation-delay:300ms"/>
            </div>
          </div>
        </div>

        <!-- Completion -->
        <div v-if="showCompletion && !loading" class="text-center py-12">
          <div class="w-16 h-16 rounded-full bg-success/10 text-success flex items-center justify-center mx-auto mb-4">
            <svg class="w-8 h-8" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M5 13l4 4L19 7"/></svg>
          </div>
          <h2 class="text-display-md text-ink-900 mb-2">感谢你的参与！</h2>
          <p class="text-body-md text-ink-500">你的回答已成功提交，这对我们非常重要。</p>
        </div>
      </div>
    </div>

    <!-- Input Area -->
    <div v-if="!showCompletion" class="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-md border-t border-ink-100 py-4">
      <div class="max-w-2xl mx-auto px-6">
        <!-- Current question interaction -->
        <div class="space-y-3">
          <!-- Choice type -->
          <div v-if="questions[currentQuestionIndex]?.type === 'single_choice'" class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              v-for="opt in questions[currentQuestionIndex].options" :key="opt"
              @click="selectedOption = opt"
              :class="[
                'px-4 py-3 rounded-lg border text-left text-body-md transition-all',
                selectedOption === opt
                  ? 'border-cdx-700 bg-cdx-50 text-cdx-700'
                  : 'border-ink-200 bg-white text-ink-700 hover:border-ink-300'
              ]">
              {{ opt }}
            </button>
          </div>

          <!-- Rating type -->
          <div v-if="questions[currentQuestionIndex]?.type === 'rating'" class="flex justify-center gap-2">
            <button
              v-for="s in 5" :key="s"
              @click="ratingValue = s"
              :class="['p-2 rounded-lg transition-all', ratingValue >= s ? 'text-warm-700 scale-110' : 'text-ink-200 hover:text-ink-400']">
              <svg class="w-8 h-8" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
            </button>
          </div>

          <!-- NPS type -->
          <div v-if="questions[currentQuestionIndex]?.type === 'nps'" class="flex justify-center gap-1">
            <button
              v-for="n in 11" :key="n"
              @click="npsValue = n - 1"
              :class="[
                'w-9 h-10 rounded-md text-body-sm font-medium transition-all',
                npsValue === n - 1
                  ? 'bg-ink-900 text-white scale-110'
                  : (n - 1) <= 6 ? 'bg-danger/5 text-danger hover:bg-danger/10' :
                    (n - 1) <= 8 ? 'bg-warning/5 text-warning hover:bg-warning/10' :
                    'bg-success/5 text-success hover:bg-success/10'
              ]">
              {{ n - 1 }}
            </button>
          </div>

          <!-- Text type -->
          <div v-if="questions[currentQuestionIndex]?.type === 'text'" class="flex gap-3">
            <input v-model="inputText" class="input-field flex-1" placeholder="输入你的回答..." @keyup.enter="submitAnswer" />
          </div>

          <!-- Actions -->
          <div class="flex items-center justify-between">
            <button class="btn-ghost text-ink-400" @click="skipQuestion">跳过此题</button>
            <button
              class="btn-primary"
              :disabled="(questions[currentQuestionIndex]?.type === 'single_choice' && !selectedOption)
                || (questions[currentQuestionIndex]?.type === 'rating' && ratingValue === 0)
                || (questions[currentQuestionIndex]?.type === 'nps' && npsValue < 0)
                || (questions[currentQuestionIndex]?.type === 'text' && !inputText.trim())"
              @click="submitAnswer">
              {{ currentQuestionIndex < questions.length - 1 ? '下一题' : '提交' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
