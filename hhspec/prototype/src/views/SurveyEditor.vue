<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const surveyId = route.params.id

const surveyTitle = ref('员工满意度调查')
const surveyStatus = ref('draft')
const showPublishConfirm = ref(false)

const questionTypes = [
  { value: 'single_choice', label: '单选题' },
  { value: 'multiple_choice', label: '多选题' },
  { value: 'text', label: '填空题' },
  { value: 'rating', label: '评分题' },
  { value: 'nps', label: 'NPS' },
  { value: 'matrix', label: '矩阵题' },
]

const questions = ref([
  { id: 1, type: 'single_choice', title: '您的部门是？', required: true, options: ['技术部', '产品部', '市场部', '运营部', '其他'] },
  { id: 2, type: 'single_choice', title: '您的职级是？', required: true, options: ['初级', '中级', '高级', '管理'] },
  { id: 3, type: 'rating', title: '你对当前工作环境的满意度？', required: true },
  { id: 4, type: 'rating', title: '你对薪酬福利的满意度？', required: true },
  { id: 5, type: 'nps', title: '你有多大可能向朋友推荐我们公司？', required: true },
  { id: 6, type: 'text', title: '你有什么改进建议？', required: false },
])

const editingQuestion = ref(null)
const newOption = ref('')

function addQuestion() {
  questions.value.push({
    id: Date.now(),
    type: 'single_choice',
    title: '',
    required: false,
    options: ['选项 1', '选项 2']
  })
  editingQuestion.value = questions.value.length - 1
}

function removeQuestion(index) {
  questions.value.splice(index, 1)
  if (editingQuestion.value === index) editingQuestion.value = null
}

function addOption(qIndex) {
  const q = questions.value[qIndex]
  if (!q.options) q.options = ['选项 1']
  q.options.push(`选项 ${q.options.length + 1}`)
}

function removeOption(qIndex, oIndex) {
  questions.value[qIndex].options.splice(oIndex, 1)
}

function moveQuestion(from, to) {
  const q = questions.value.splice(from, 1)[0]
  questions.value.splice(to, 0, q)
}

const validQuestions = computed(() => questions.value.filter(q => q.title.trim()))

function publish() {
  surveyStatus.value = 'published'
  showPublishConfirm.value = false
}

function deleteSurvey() {
  if (confirm('确定要删除这份问卷吗？此操作不可撤销。')) {
    router.push('/surveys')
  }
}
</script>

<template>
  <div class="max-w-4xl mx-auto px-6 py-8">
    <!-- Toolbar -->
    <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
      <div class="flex items-center gap-3">
        <button class="btn-ghost" @click="router.push('/surveys')">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M15 19l-7-7 7-7"/></svg>
        </button>
        <div>
          <input v-model="surveyTitle" class="text-display-md text-ink-900 bg-transparent border-none outline-none w-full" placeholder="问卷标题" />
          <div class="flex items-center gap-2 mt-1">
            <span :class="surveyStatus === 'published' ? 'badge-published' : 'badge-draft'">
              {{ surveyStatus === 'published' ? '已发布' : '草稿' }}
            </span>
            <span class="text-body-sm text-ink-400">{{ validQuestions.length }} 道题</span>
          </div>
        </div>
      </div>
      <div class="flex items-center gap-2">
        <button class="btn-secondary" @click="addQuestion">
          <svg class="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 4v16m8-8H4"/></svg>
          添加题目
        </button>
        <button v-if="surveyStatus === 'draft'" class="btn-primary" :disabled="!validQuestions.length" @click="showPublishConfirm = true">
          发布问卷
        </button>
        <button v-if="surveyStatus === 'published'" class="btn-secondary text-warning" @click="surveyStatus = 'closed'">
          关闭问卷
        </button>
        <button class="btn-ghost text-danger" @click="deleteSurvey">删除</button>
      </div>
    </div>

    <!-- Questions -->
    <div class="space-y-4">
      <div v-for="(q, qi) in questions" :key="q.id" class="card group">
        <div class="flex items-start gap-4">
          <!-- Drag Handle + Number -->
          <div class="flex flex-col items-center gap-1 pt-1 shrink-0">
            <button class="text-ink-300 hover:text-ink-500 cursor-grab" @click="moveQuestion(qi, qi-1)" :disabled="qi === 0">▲</button>
            <span class="text-body-sm font-medium text-ink-400 w-6 text-center">{{ qi + 1 }}</span>
            <button class="text-ink-300 hover:text-ink-500 cursor-grab" @click="moveQuestion(qi, qi+1)" :disabled="qi === questions.length - 1">▼</button>
          </div>

          <!-- Question Content -->
          <div class="flex-1 min-w-0 space-y-3">
            <div class="flex items-center gap-3">
              <input v-model="q.title" class="flex-1 text-body-lg font-medium text-ink-900 bg-transparent border-none outline-none placeholder:text-ink-300" :placeholder="`第 ${qi + 1} 题 — 点击编辑标题`" />
              <select v-model="q.type" class="text-body-sm border border-ink-200 rounded-md px-2.5 py-1.5 text-ink-600 bg-white">
                <option v-for="t in questionTypes" :key="t.value" :value="t.value">{{ t.label }}</option>
              </select>
            </div>

            <!-- Options (for choice types) -->
            <div v-if="['single_choice','multiple_choice'].includes(q.type)" class="space-y-2 pl-1">
              <div v-for="(opt, oi) in (q.options || [])" :key="oi" class="flex items-center gap-2">
                <div :class="['w-4 h-4 rounded-full border-2', q.type === 'multiple_choice' ? 'rounded-sm' : '', 'border-ink-300']" />
                <input v-model="q.options[oi]" class="flex-1 text-body-md text-ink-700 bg-transparent border-none outline-none" placeholder="选项内容" />
                <button @click="removeOption(qi, oi)" class="text-ink-300 hover:text-danger opacity-0 group-hover:opacity-100 transition-opacity">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12"/></svg>
                </button>
              </div>
              <button @click="addOption(qi)" class="text-body-sm text-ink-400 hover:text-cdx-700 flex items-center gap-1">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 4v16m8-8H4"/></svg>
                添加选项
              </button>
            </div>

            <!-- Rating preview -->
            <div v-if="q.type === 'rating'" class="flex gap-1 pl-1">
              <svg v-for="s in 5" :key="s" class="w-5 h-5 text-ink-200" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
              <span class="text-body-sm text-ink-400 ml-2">1-5 星评分</span>
            </div>

            <!-- NPS preview -->
            <div v-if="q.type === 'nps'" class="flex gap-0.5 pl-1">
              <span v-for="n in 11" :key="n" class="w-7 h-7 rounded text-center text-body-sm leading-7" :class="n-1 <= 6 ? 'bg-danger/10 text-danger' : n-1 <= 8 ? 'bg-warning/10 text-warning' : 'bg-success/10 text-success'">{{ n - 1 }}</span>
              <span class="text-body-sm text-ink-400 ml-2 self-center">0-10 推荐指数</span>
            </div>

            <!-- Matrix preview -->
            <div v-if="q.type === 'matrix'" class="text-body-sm text-ink-400 pl-1">矩阵题 — 行标题 × 列选项（在设置中配置行列）</div>
          </div>

          <!-- Actions -->
          <div class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
            <label class="flex items-center gap-1 cursor-pointer text-body-sm text-ink-400 hover:text-ink-600">
              <input type="checkbox" v-model="q.required" class="rounded border-ink-300 text-cdx-700 focus:ring-cdx-700" />
              必填
            </label>
            <button @click="removeQuestion(qi)" class="text-ink-300 hover:text-danger p-1">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
            </button>
          </div>
        </div>
      </div>

      <!-- Empty state -->
      <div v-if="!questions.length" class="card text-center py-12">
        <p class="text-body-md text-ink-400 mb-4">问卷还没有题目</p>
        <button class="btn-primary" @click="addQuestion">添加第一道题</button>
      </div>
    </div>

    <!-- Publish confirm dialog -->
    <div v-if="showPublishConfirm" class="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm" @click.self="showPublishConfirm = false">
      <div class="bg-white rounded-xl shadow-dialog p-8 max-w-md w-full mx-4">
        <h2 class="text-display-sm text-ink-900 mb-2">确认发布问卷？</h2>
        <p class="text-body-md text-ink-500 mb-6">
          发布后将生成公开分享链接，作答者可以通过链接提交答案。发布后不可修改题目结构，但可以关闭问卷停止回收。
        </p>
        <div class="card bg-ink-50 mb-6">
          <div class="flex items-center justify-between">
            <span class="text-body-sm text-ink-600">题目数量</span>
            <span class="text-body-sm font-medium text-ink-800">{{ validQuestions.length }} 题</span>
          </div>
        </div>
        <div class="flex gap-3">
          <button class="btn-secondary flex-1" @click="showPublishConfirm = false">取消</button>
          <button class="btn-primary flex-1" @click="publish">确认发布</button>
        </div>
      </div>
    </div>
  </div>
</template>
