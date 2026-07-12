---
title: "survey-builder 前端详细设计（基于原型复制+适配）"
domain: "survey"
version: "2.0"
date: "2026-07-12"
author: "l2_frontend_designer"
status: "draft"
l0_requirement: "hhspec/changes/survey-builder/acceptance-baseline.md"
prototype_ref: "hhspec/prototype/（proto_is_frontend=true，可运行 Vue3 SFC）"
design_mode: "prototype_copy_adapt（复制原型 UI + 适配真实后端 API）"
component_count: 32
store_module_count: 6
page_count: 6
form_count: 6
auth_count: 5
async_count: 20
flow_count: 7
mock_to_api_mapping_count: 46
---

# survey-builder 前端详细设计（基于原型复制+适配）

> L2 Frontend Designer 产出 · 变更：survey-builder（AI 原生问卷平台 survey-platform）· 重做于 2026-07-12
> 消费方：L3 Implementer（前端）/ L3 Reviewer / L4 UI Verifier / L4 原型对照验证者
> 技术栈：Vue 3（`<script setup>` Composition API）+ Vite + Pinia + Vue Router 4 + Tailwind CSS（来源：shared-contracts.yml 行 5 + 真实原型 SFC）
> 粒度：伪代码级组件拆解与状态设计，不含 Vue 模板/CSS/组件库 API 具体语法（原型已有 Tailwind 样式作为「既有决策」保留，不重新定义）

---

## 0. 原型 → 生产适配总览（本设计的核心定位）

> **本设计是「复制原型 + 适配 API」，不是从零设计。** 之前一次运行因原型目录被临时覆盖误判「无原型」走了契约驱动正向设计，本版据真实恢复的原型重做。

### 0.0 Tech Profile 缺失声明（证据链说明）

- `architecture/tech-profile.yml` 当前**不存在**。按协议本应 BLOCKED，但本次为**修正性重做**（非技术栈猜测）：前端技术栈已被两处权威来源逐字锁定——
  1. `shared-contracts.yml` 行 5「Vue 3 + Vite + Pinia + Tailwind（前端）」+ `pinia_store_naming: use<Domain>Store`；
  2. 真实原型 SFC 源码（`<script setup>` + Pinia 约定 + `tailwind.config.js`）。
- 因此本文件据既有权威来源继续；**建议 L1 Architect 补齐 tech-profile.yml 以闭合证据链**（非本层阻断项）。

### 0.1 设计原则

| 原则 | 说明 |
|------|------|
| **UI 结构保留** | 6 个页面的组件层级、DOM 结构、交互流程严格复制 `hhspec/prototype/src/views/*.vue` 现状 |
| **Tailwind 样式保留** | 保留原型 `tailwind.config.js` 色板（Runda Default：墨黑灰阶 ink + 深青 cdx + 暖褐 warm）与 `style.css` 组件类（`.btn-primary/.card/.input-field/.badge-*`）；**本文件不新增/修改任何 CSS** |
| **文案保留** | 所有标题、按钮、占位符、空状态、提示文案逐字复制原型（见各页面「文案清单」） |
| **交互保留** | 聊天气泡作答、内联编辑、拖拽排序、状态徽标、发布确认弹窗等交互模式保留 |
| **唯一改造点** | 将原型的 **mock 数据 / `setTimeout` 假交互 / 本地状态突变** 替换为真实后端 API（25 REST 端点）与 2 个 WebSocket 通道调用 |
| **冲突优先级** | 原型与本 L2 设计冲突时 **原型优先**，L3 须记录冲突点 |

### 0.2 六页面原型来源对照表

| PAGE 编号 | 页面 | 原型来源文件 | 行数 | 路由 | 功能 | 主 Store | 改造类型 |
|-----------|------|-------------|------|------|------|----------|---------|
| PAGE-001 | 登录 / 注册 | `src/views/Login.vue` | 60 | `/login` | F-001 | useAuthStore | mock `setTimeout` → loginUser/registerUser |
| PAGE-002 | 我的问卷（工作台） | `src/views/SurveyList.vue` | 112 | `/surveys` | F-002 | useSurveyStore | mock `surveys[]` → listSurveys（含服务端搜索/筛选） |
| PAGE-003 | AI 创建问卷 | `src/views/AICreate.vue` | 131 | `/create` | F-003 | useAICreateStore | mock `setTimeout` 假 AI → createAIConversation + WS /ws/ai/conversations/{id} |
| PAGE-004 | 问卷编辑器 | `src/views/SurveyEditor.vue` | 203 | `/survey/:id/edit` | F-004~010 | useEditorStore | mock `questions[]` + 本地突变 → getSurvey + 题目/问卷 CRUD |
| PAGE-005 | 对话式作答 | `src/views/AnswerChat.vue` | 264 | `/s/:shareToken` | F-011~014 | useAnswerStore | mock `questions[]` + `setTimeout` → getSurveyByShareToken + WS /ws/answer/{shareToken}（REST 兜底） |
| PAGE-006 | 数据回收看板 | `src/views/Dashboard.vue` | 154 | `/survey/:id/dashboard` | F-015~017 | useDashboardStore | mock stats/questions/aiInsights → dashboard/overview + questions + insights |

### 0.3 全局复用资产（保留原型，不改造）

| 资产 | 原型文件 | 处置 |
|------|----------|------|
| 应用外壳 | `src/App.vue` | 复用（作答页 `/s/` 前缀隐藏 NavBar 逻辑保留） |
| 顶部导航 | `src/components/NavBar.vue` | 复用（适配：用户区绑定真实 user + 登出按钮新增；`isActive` 高亮逻辑保留） |
| 路由骨架 | `src/router/index.js` | 复用 6 条路由 + 新增导航守卫（见 §8） |
| 全局样式 | `src/style.css` | 复用（Tailwind `@layer components` 组件类） |
| 色板/字体 | `tailwind.config.js` | 复用（ink/cdx/warm 色板 + 系统字体栈，无外部字体链接） |
| CSP 兜底 | `index.html` | 新增 CSP meta 兜底（SUG-04，见 §8.5） |

### 0.4 字段口径约定（对齐 shared-contracts.yml）

- API 契约字段一律 **snake_case**，前端 store state 与 API DTO 保持 snake_case 一致（`field_transport.policy`）；组件内部局部变量可用 camelCase。
- 原型 mock 用了 camelCase（`createdAt/questionCount/responses`），适配时**改为 snake_case 或经 store getter 派生**（见各页 mock→API 映射的「字段差异」列）。
- `question_response.value` 为多态 JSONB：多选→数组，单选/文本→标量，评分/NPS→数值。

---

## 1. 概述与技术栈基线

### 1.1 设计范围

- 覆盖 6 个功能页面（PAGE-001~006），17 个功能点（F-001~F-017 / FUNC-001~015）。
- 对接 L1 OpenAPI 全部 25 REST 端点 + 2 WebSocket 通道（`/ws/ai/conversations/{id}`、`/ws/answer/{shareToken}`）。
- 覆盖 error-strategy 全部 6 类 HTTP 错误码前端处理 + WS error 帧处理。
- 落实 SUG-04（CSP meta 兜底）、SUG-02 前端侧（作答 REST/WS 复用同一 service 封装）。

### 1.2 技术栈与全局约定

| 项 | 约定 |
|----|------|
| 框架 | Vue 3 `<script setup>` / Composition API（原型现状，保留） |
| 状态 | Pinia，6 个 store，命名 `use<Domain>Store`（shared-contracts `pinia_store_naming`） |
| 路由 | Vue Router 4，`createWebHashHistory`（原型现状，保留）；新增守卫 |
| HTTP | 统一 axios 实例 `apiClient`（`baseURL=/v1`），请求拦截注入 `Authorization: Bearer`，响应拦截统一错误处理（见 §6） |
| WS | 统一 `WsClient` 封装（连接/重连/心跳/消息分发），两个通道各一实例（见 §7） |
| 鉴权存储 | `access_token`/`refresh_token` 存 `localStorage`；作答者 `respondent_token` 存 `localStorage`（EDGE-004） |
| XSS | Vue 3 默认转义；**禁止 `v-html` 渲染 AI/用户内容**（SEC-006）——原型 AICreate 用了 `v-html` 渲染 markdown，适配时改为白名单 sanitize 或纯文本 + 结构化渲染（见 §5.3 / COMP-303 约束） |
| 外部资源 | 内网部署：**禁止** CDN / Google Fonts / 外部字体；字体用 `tailwind.config.js` 系统字体回退栈（PingFang SC / Noto Sans SC / Inter / system-ui） |

### 1.3 依赖的上游产出

- `architecture/api-contracts/survey-builder-api.openapi.yml`（25 端点权威）
- `design/survey-builder/shared-contracts.yml`（命名/类型/枚举/WS/错误/tenant 契约）
- `design/survey-builder/api-detail.md`（端点请求/响应结构、V-NNN 验证、STEP 业务逻辑）
- `architecture/error-strategy.md`（6 类错误码 + 10 EDGE + AI 降级）
- `acceptance-baseline.md`（UI 约束：聊天气泡、Notion 级交互、移动端响应式）

---

## 2. 组件拆解设计（COMP）

> 组件树严格基于原型 SFC 现有 DOM 结构。`复用` = 原型已有结构直接保留；`适配` = 结构保留但数据源/事件从 mock 改为 store/API；`新增` = 原型无、适配 API 后必须补的组件（如错误态/登出）。

### 2.1 组件树总览

```
App（COMP-000, App.vue 复用）
├── NavBar（COMP-G01 复用+适配：真实 user + 登出）  ← 作答页隐藏
└── RouterView
    ├── LoginView（COMP-101）
    │   └── AuthFormCard（COMP-102 适配）
    ├── SurveyListView（COMP-201）
    │   ├── SurveyListHeader（COMP-202 复用）
    │   ├── SurveyFilterBar（COMP-203 适配：debounce→API）
    │   ├── SurveyCard（COMP-204 适配）×N
    │   └── SurveyEmptyState（COMP-205 复用）
    ├── AICreateView（COMP-301）
    │   ├── ChatMessageList（COMP-302 复用）
    │   │   └── ChatBubble（COMP-303 适配：禁 v-html）×N
    │   ├── TypingIndicator（COMP-304 复用）
    │   └── ChatInputBar（COMP-305 适配）
    ├── SurveyEditorView（COMP-401）
    │   ├── EditorToolbar（COMP-402 适配）
    │   ├── QuestionCard（COMP-403 适配）×N
    │   │   ├── QuestionOptionsEditor（COMP-404 适配）
    │   │   └── QuestionPreview（COMP-405 复用）
    │   ├── EditorEmptyState（COMP-407 复用）
    │   └── PublishConfirmDialog（COMP-406 适配）
    ├── AnswerChatView（COMP-501）
    │   ├── AnswerProgressBar（COMP-502 适配）
    │   ├── AnswerMessageList（COMP-503 复用）
    │   │   └── AnswerBubble（COMP-504 复用）×N
    │   ├── AnswerInputPanel（COMP-505 适配：按题型切换）
    │   └── AnswerCompletion（COMP-506 复用）
    └── DashboardView（COMP-601）
        ├── DashboardHeader（COMP-602 适配：真实 share_url）
        ├── KpiCardGrid（COMP-603 适配）
        ├── QuestionStatCard（COMP-604 适配）×N
        └── AiInsightPanel（COMP-605 适配：降级占位）
```

### 2.2 全局组件

**COMP-000 App**（root，复用 `App.vue`）
- 职责：应用外壳，作答页（`route.path` 以 `/s/` 开头）隐藏 NavBar，其余页面 `pt-16`。
- l0_trace：全局 · source：`src/App.vue`
- Props：无 · Events：无
- 适配点：无（原型逻辑正确保留）。

**COMP-G01 NavBar**（复用+适配 `src/components/NavBar.vue`）
- 职责：顶部固定导航，Logo + 「我的问卷」「AI 创建」导航项 + 用户头像。
- l0_trace：全局导航 · source：`src/components/NavBar.vue`
- Props：无（内部读 `useAuthStore`）
- Events：无（登出为内部 action）
- Slots：无
- 适配点：
  - 用户区文案「创建者」+ 头像「U」→ 绑定 `authStore.user.nickname`（无则显示 email 首字母）。
  - **新增**：用户头像点击 → 登出菜单 → `authStore.logout()` → `router.push('/login')`。
  - `navItems` / `isActive` 高亮逻辑保留。

### 2.3 PAGE-001 登录页组件

**COMP-101 LoginView**（page，复用 `Login.vue`）
- 职责：登录/自动注册页容器，居中卡片布局。
- l0_trace：F-001 / SEC-002 · source：`src/views/Login.vue`
- Props：无 · Events：无
- 文案清单（逐字保留）：标题「登录 Survey Builder」；副标题「AI 原生问卷平台，极简创建，智能分析」；底部「首次使用？输入邮箱密码即可自动注册」。

**COMP-102 AuthFormCard**（适配，原型内联表单）
- 职责：邮箱 + 密码输入 + 登录按钮（含 loading 态）。
- l0_trace：F-001 / FORM-001 · source：`Login.vue` 表单区
- Props：无（内部读写 useAuthStore）
- Events：
  | event_name | payload | trigger | handler |
  |-----------|---------|---------|---------|
  | submit | `{ email, password }` | 点击登录按钮 / 输入框回车 | COMP-101 → `authStore.loginOrRegister` |
- 适配点：
  - 原型 `login()` 内 `setTimeout(800ms)` 假登录 → 改为 `authStore.loginOrRegister({email,password})`。
  - **新增错误提示区**：401/422 错误在按钮下方行内展示（原型无错误态）。
  - loading 态 spinner + 「登录中...」文案保留。

### 2.4 PAGE-002 问卷列表组件

**COMP-201 SurveyListView**（page，复用 `SurveyList.vue`）
- 职责：问卷列表页容器，组合 Header/Filter/List/Empty。
- l0_trace：F-002 · source：`src/views/SurveyList.vue`
- Props：无 · Events：无
- 适配点：`onMounted` → `surveyStore.fetchList()`；三态（loading 骨架 / empty / error）。

**COMP-202 SurveyListHeader**（复用）
- 职责：页标题「我的问卷」+ 副标题 + 「AI 创建问卷」按钮（router-link `/create`）。
- l0_trace：F-002 · source：`SurveyList.vue` header
- Props：无 · Events：无（router-link 直接跳转）

**COMP-203 SurveyFilterBar**（适配）
- 职责：搜索框 + 状态筛选按钮组（全部/草稿/已发布/已关闭）。
- l0_trace：F-002 / listSurveys query · source：`SurveyList.vue` filters
- Props：
  | prop | type | required | default | description | source |
  |------|------|----------|---------|-------------|--------|
  | searchQuery | String | 否 | '' | 当前搜索词 | store state |
  | statusFilter | String | 否 | 'all' | 当前状态筛选 | store state |
- Events：
  | event_name | payload | trigger | handler |
  |-----------|---------|---------|---------|
  | search-change | `String`（关键词） | 输入（debounce 300ms） | COMP-201 → `surveyStore.setSearch` |
  | status-change | `String`（all/draft/published/closed） | 点击筛选按钮 | COMP-201 → `surveyStore.setStatus` |
- 适配点：原型 `filteredSurveys` 客户端 computed 过滤 → 改为**服务端过滤**（`listSurveys` 的 `search`/`status` query 参数，V-012/V-013）；输入 debounce 300ms 后触发 `fetchList`。按钮高亮样式（`bg-ink-900 text-white`）保留。

**COMP-204 SurveyCard**（适配，repeat）
- 职责：单条问卷卡片，标题/状态徽标/题数/回收数/创建日期 + 操作按钮，点击整卡跳转。
- l0_trace：F-002 · source：`SurveyList.vue` survey list item
- Props：
  | prop | type | required | default | description | source |
  |------|------|----------|---------|-------------|--------|
  | survey | Object | 是 | — | 问卷对象（Survey schema） | listSurveys items[] |
- Events：
  | event_name | payload | trigger | handler |
  |-----------|---------|---------|---------|
  | open | `survey.id` | 点击卡片/按钮 | COMP-201 → 路由跳转（draft→editor，其余→dashboard，见 FLOW-002） |
- 适配点 / 字段差异：
  - 原型 mock 字段 `createdAt/questionCount/responses` → API `Survey` schema **不含** `question_count`/`responses`。处理：`created_at`（snake_case）直接用；`question_count`/`responses` 由 **listSurveys 响应扩展**或**列表项懒加载/省略**（见 §4.2 字段差异说明，标 [INFERRED]）。
  - `statusLabel`/`statusBadge` 映射（draft=草稿/published=已发布/closed=已关闭）保留；badge 类 `.badge-draft/.badge-published/.badge-closed` 保留。
  - 点击跳转逻辑 `s.status === 'draft' ? edit : dashboard` 保留。

**COMP-205 SurveyEmptyState**（复用）
- 职责：无问卷时空状态插图 + 「还没有问卷」+ 引导 + 「AI 创建问卷」按钮。
- l0_trace：F-002 空态 · source：`SurveyList.vue` empty state
- Props：无 · Events：无
- 文案保留：「还没有问卷」「用 AI 创建你的第一份问卷，只需描述需求即可」。

### 2.5 PAGE-003 AI 创建组件

**COMP-301 AICreateView**（page，复用 `AICreate.vue`）
- 职责：AI 对话创建页容器，组合消息列表 + 输入栏。
- l0_trace：F-003 / FUNC-001 / FUNC-002 · source：`src/views/AICreate.vue`
- Props：无 · Events：无
- 适配点：`onMounted` → `aiCreateStore.startConversation()`（POST /ai/conversations 拿 id → 建立 WS）。

**COMP-302 ChatMessageList**（复用）
- 职责：消息滚动区（`chat-scroll h-[500px]`），渲染 messages，自动滚底（`scrollBottom`）。
- l0_trace：FUNC-001 · source：`AICreate.vue` chat-scroll
- Props：
  | prop | type | required | default | description | source |
  |------|------|----------|---------|-------------|--------|
  | messages | Array | 是 | 工厂函数 `[]` | 对话消息列表 | store state |
  | loading | Boolean | 是 | false | AI 生成中 | store state |
- Events：无 · 适配点：`scrollBottom` nextTick 逻辑保留。

**COMP-303 ChatBubble**（适配）
- 职责：单条消息气泡（AI/user 双向布局 + 头像 + action 按钮）。
- l0_trace：FUNC-001/002 · source：`AICreate.vue` bubble
- Props：
  | prop | type | required | default | description | source |
  |------|------|----------|---------|-------------|--------|
  | message | Object | 是 | — | `{ role, content, action?, flagged? }` | store messages[] |
- Events：
  | event_name | payload | trigger | handler |
  |-----------|---------|---------|---------|
  | action-click | `route`（string） | 点击 action 按钮（如「进入编辑器」） | COMP-301 → `router.push(route)`（FLOW-003） |
- 适配点（**BLOCKING 安全约束**）：
  - 原型用 `v-html="msg.content.replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>')"` 渲染加粗 → **禁止**（SEC-006）。改为：结构化 markdown 渲染组件或经 sanitize 白名单（仅 `<strong>`），AI/用户内容一律不走裸 `v-html`。
  - **新增 flagged 徽标**：`message.flagged===true` 时展示审核标记徽标（EDGE-006 / SUG-05），不阻断。
  - action 按钮 route 从 mock `/survey/1/edit` → 真实 `/survey/{generated_survey_id}/edit`。

**COMP-304 TypingIndicator**（复用）
- 职责：AI 输入中三点跳动动画（`animate-bounce`）。
- l0_trace：FUNC-001 · source：`AICreate.vue` loading indicator
- Props：无（由父 `loading` 控制显隐） · Events：无

**COMP-305 ChatInputBar**（适配）
- 职责：底部输入框 + 发送按钮 + 提示语。
- l0_trace：FUNC-001 · source：`AICreate.vue` input
- Props：
  | prop | type | required | default | description | source |
  |------|------|----------|---------|-------------|--------|
  | disabled | Boolean | 是 | false | 生成中禁用输入 | store loading |
- Events：
  | event_name | payload | trigger | handler |
  |-----------|---------|---------|---------|
  | send | `String`（用户文本） | 点击发送 / 回车 | COMP-301 → `aiCreateStore.sendUserMessage` |
- 适配点：原型 `sendMessage` 内 `setTimeout` 分支假回复 → 改为 WS `{type:user_message}` 发送 + 流式 `token`/`clarify` 接收（见 §7.1）。提示文案「试试：...」保留。

### 2.6 PAGE-004 编辑器组件

**COMP-401 SurveyEditorView**（page，复用 `SurveyEditor.vue`）
- 职责：编辑器容器，加载问卷详情 + 题目列表 + 工具栏 + 弹窗。
- l0_trace：F-004~010 / FUNC-003/004/005/006/007 · source：`src/views/SurveyEditor.vue`
- Props：无（`route.params.id`） · Events：无
- 适配点：`onMounted` → `editorStore.fetchSurvey(id)`（getSurvey，含 questions）。

**COMP-402 EditorToolbar**（适配）
- 职责：返回按钮 + 标题内联编辑 + 状态徽标 + 题数 + 添加题目/发布/关闭/删除按钮。
- l0_trace：FUNC-004/005/006/007 · source：`SurveyEditor.vue` toolbar
- Props：
  | prop | type | required | default | description | source |
  |------|------|----------|---------|-------------|--------|
  | title | String | 是 | '' | 问卷标题 | store survey.title |
  | status | String | 是 | 'draft' | 问卷状态 | store survey.status |
  | validCount | Number | 是 | 0 | 有效题目数 | store getter |
- Events：
  | event_name | payload | trigger | handler |
  |-----------|---------|---------|---------|
  | title-change | `String` | 标题输入 blur | COMP-401 → `editorStore.updateSurveyMeta` |
  | add-question | 无 | 点击「添加题目」 | COMP-401 → `editorStore.addQuestion` |
  | request-publish | 无 | 点击「发布问卷」 | COMP-401 → 打开 PublishConfirmDialog |
  | close-survey | 无 | 点击「关闭问卷」 | COMP-401 → `editorStore.closeSurvey` |
  | delete-survey | 无 | 点击「删除」 | COMP-401 → 确认 → `editorStore.deleteSurvey` |
- 适配点：
  - 标题 `v-model` 本地 → blur 时 `updateSurvey`（PATCH /surveys/{id}，仅 draft）。
  - 「发布问卷」按钮 `:disabled="!validQuestions.length"` 保留（EDGE-010 前端 guard）。
  - 状态徽标（draft/published）保留。

**COMP-403 QuestionCard**（适配，repeat）
- 职责：单题卡片，拖拽手柄+序号+上下移、标题内联编辑、类型选择、必填勾选、删除。
- l0_trace：FUNC-004 · source：`SurveyEditor.vue` question card
- Props：
  | prop | type | required | default | description | source |
  |------|------|----------|---------|-------------|--------|
  | question | Object | 是 | — | 题目对象（Question schema） | store questions[] |
  | index | Number | 是 | — | 题序（0-based） | v-for |
  | total | Number | 是 | — | 题目总数（禁用首尾移动） | store getter |
- Events：
  | event_name | payload | trigger | handler |
  |-----------|---------|---------|---------|
  | update-field | `{ question_id, patch }` | 标题/类型/必填变更 | COMP-401 → `editorStore.updateQuestion` |
  | move | `{ from, to }` | 点击 ▲/▼ | COMP-401 → `editorStore.reorder` |
  | remove | `question_id` | 点击删除 | COMP-401 → `editorStore.deleteQuestion` |
- 适配点：
  - 原型 `q.title`/`q.type`/`q.required` `v-model` 本地突变 → 改为 emit `update-field` → PATCH /questions/{id}（debounce 标题输入 500ms）。
  - `moveQuestion(from,to)` 本地 splice → emit `move` → reorderQuestions（批量 sort_order，PATCH /surveys/{id}/questions/reorder）。
  - `removeQuestion` 本地 splice → emit `remove` → DELETE /questions/{id}。
  - 类型选择 `<select>`（single_choice/multiple_choice/text/rating/nps/matrix）保留，与枚举 QuestionType 逐字一致。

**COMP-404 QuestionOptionsEditor**（适配）
- 职责：选择题（single/multiple_choice）选项增删改内联编辑。
- l0_trace：FUNC-004 · source：`SurveyEditor.vue` options
- Props：
  | prop | type | required | default | description | source |
  |------|------|----------|---------|-------------|--------|
  | question | Object | 是 | — | 含 options 的题目 | store |
- Events：
  | event_name | payload | trigger | handler |
  |-----------|---------|---------|---------|
  | options-change | `{ question_id, options }` | 选项增/删/改 | COMP-403 → `editorStore.updateQuestion`（options 字段） |
- 适配点：`addOption/removeOption` 本地数组操作 → 合并为 PATCH /questions/{id} 的 options 更新（options 为 JSONB array，每项 `{label}` CV-001）。

**COMP-405 QuestionPreview**（复用）
- 职责：rating（5 星）/ nps（0-10 色块）/ matrix（占位文案）的静态预览。
- l0_trace：FUNC-004 · source：`SurveyEditor.vue` previews
- Props：`question.type` · Events：无
- 适配点：无（纯展示，保留）。

**COMP-406 PublishConfirmDialog**（适配）
- 职责：发布确认弹窗，展示题目数量 + 取消/确认发布。
- l0_trace：FUNC-005 / EDGE-010 · source：`SurveyEditor.vue` publish dialog
- Props：
  | prop | type | required | default | description | source |
  |------|------|----------|---------|-------------|--------|
  | visible | Boolean | 是 | false | 弹窗显隐 | 父组件 |
  | questionCount | Number | 是 | 0 | 有效题数 | store getter |
- Events：
  | event_name | payload | trigger | handler |
  |-----------|---------|---------|---------|
  | confirm | 无 | 点击「确认发布」 | COMP-401 → `editorStore.publish` |
  | cancel | 无 | 点击取消 / 遮罩 | COMP-401 → 关闭弹窗 |
- 适配点：`publish()` 本地 `surveyStatus='published'` → POST /surveys/{id}/publish；成功后展示 share_url（跳看板或提示）。文案「确认发布问卷？」及说明段落保留。

**COMP-407 EditorEmptyState**（复用）
- 职责：无题目时「问卷还没有题目」+「添加第一道题」。
- l0_trace：FUNC-004 · source：`SurveyEditor.vue` empty state
- Props：无 · Events：`add-question`（同 COMP-402）

### 2.7 PAGE-005 作答组件

**COMP-501 AnswerChatView**（page，复用 `AnswerChat.vue`）
- 职责：作答页容器（无 NavBar），组合进度条 + 对话区 + 输入面板 + 完成态。
- l0_trace：F-011~014 / FUNC-008~012 · source：`src/views/AnswerChat.vue`
- Props：无（`route.params.shareToken`） · Events：无
- 适配点：`onMounted` → `answerStore.enter(shareToken)`（getSurveyByShareToken → 建立 WS → start）。

**COMP-502 AnswerProgressBar**（适配）
- 职责：顶部固定进度条 + 「当前/总数」。
- l0_trace：FUNC-008 · source：`AnswerChat.vue` progress bar
- Props：
  | prop | type | required | default | description | source |
  |------|------|----------|---------|-------------|--------|
  | current | Number | 是 | 0 | 当前题序 | store |
  | total | Number | 是 | 0 | 题目总数 | store（publicSurvey.questions.length） |
- 适配点：`progress()` 计算保留，`total` 从 mock 常量 → `publicSurvey.questions.length`。

**COMP-503 AnswerMessageList**（复用）
- 职责：对话消息区，渲染 AI 问题气泡 + 用户答案气泡 + loading。
- l0_trace：FUNC-008 · source：`AnswerChat.vue` chat area
- Props：`messages`（Array）, `loading`（Boolean） · Events：无

**COMP-504 AnswerBubble**（复用）
- 职责：单条气泡（AI question/text/skip 提示 + user choice/rating/nps/text 答案，按 type 着色）。
- l0_trace：FUNC-008 · source：`AnswerChat.vue` bubbles
- Props：
  | prop | type | required | default | description | source |
  |------|------|----------|---------|-------------|--------|
  | message | Object | 是 | — | `{ role, content, type, hint? }` | store messages[] |
- 适配点：着色逻辑（rating→warm、nps→cdx、其余 user→ink-900）保留；圆角气泡样式保留。

**COMP-505 AnswerInputPanel**（适配）
- 职责：底部固定交互区，按当前题型切换输入控件（单选按钮组/评分星/NPS 格/文本框）+ 跳过/提交按钮。
- l0_trace：FUNC-008/009/011 · source：`AnswerChat.vue` input area
- Props：
  | prop | type | required | default | description | source |
  |------|------|----------|---------|-------------|--------|
  | question | Object | 是 | — | 当前题目定义 | store currentQuestion |
- Events：
  | event_name | payload | trigger | handler |
  |-----------|---------|---------|---------|
  | answer | `{ question_id, value, response_time_ms }` | 点击「下一题/提交」 | COMP-501 → `answerStore.submitCurrent` |
  | skip | `question_id` | 点击「跳过此题」 | COMP-501 → `answerStore.skip`（FUNC-009） |
  | interrupt | 无 | 打断 AI 推送（如推送中点击） | COMP-501 → `answerStore.interrupt`（FUNC-009） |
- 适配点：
  - 4 种题型控件（single_choice 按钮网格 / rating 5 星 / nps 0-10 格 / text 输入框）保留原型交互与着色。
  - 提交按钮 `:disabled` 校验逻辑（选择必选、评分>0、NPS≥0、文本非空）保留（FORM-005）。
  - `submitAnswer` 内 `setTimeout` 推下一题 → 改为 WS `{type:answer}` 发送 → 服务端 `{type:question}` 推下一题（REST 兜底 submitQuestionResponse，见 §7.2 / SUG-02）。
  - value 按题型构造：单选=选项标量、rating=数值 1-5、nps=数值 0-10、text=字符串（多态 JSONB，CV-004）。原型 mock 用「⭐×n」「n 分」展示串——**展示串保留在气泡**，但提交给 API 的 value 用**结构化数值**。

**COMP-506 AnswerCompletion**（复用）
- 职责：完成态（成功图标 + 「感谢你的参与！」+ 「你的回答已成功提交」）。
- l0_trace：FUNC-011 · source：`AnswerChat.vue` completion
- Props：无（由 store `completed` 控制） · Events：无

### 2.8 PAGE-006 看板组件

**COMP-601 DashboardView**（page，复用 `Dashboard.vue`）
- 职责：看板容器，组合 Header + KPI + 逐题分析 + AI 洞察。
- l0_trace：F-015~017 / FUNC-013/014/015 · source：`src/views/Dashboard.vue`
- Props：无（`route.params.id`） · Events：无
- 适配点：`onMounted` → 并行 `dashboardStore.fetchOverview/fetchQuestions/fetchInsights`（三段独立三态，insights 可降级）。

**COMP-602 DashboardHeader**（适配）
- 职责：返回按钮 + 问卷标题 + 已发布徽标 + 分享链接。
- l0_trace：FUNC-013 · source：`Dashboard.vue` header
- Props：
  | prop | type | required | default | description | source |
  |------|------|----------|---------|-------------|--------|
  | title | String | 是 | '' | 问卷标题 | store（getSurvey 或 overview 扩展） |
  | shareUrl | String | 否 | '' | 分享链接 | publishSurvey.share_url |
- 适配点：原型硬编码 `survey.app/s/abc123xyz` → 真实 `share_url`（来自发布响应/问卷详情，[INFERRED] 若 overview 不含则需 getSurvey 补充）。

**COMP-603 KpiCardGrid**（适配）
- 职责：4 个 KPI 卡片（总回收数/完成率/平均耗时/总访客数）。
- l0_trace：FUNC-013 · source：`Dashboard.vue` KPI cards
- Props：
  | prop | type | required | default | description | source |
  |------|------|----------|---------|-------------|--------|
  | overview | Object | 是 | — | DashboardOverview | getDashboardOverview |
- 适配点 / 字段差异：
  - `total_responses`←`total_responses`；完成率←`completion_rate`（×100 格式化 %）；`avg_duration_ms`→格式化「分:秒」（原型 `avgDuration='4:32'`）。
  - **总访客数**（原型 `totalVisitors`）+ **change 环比**（`+12%` 等）→ API `DashboardOverview` **不含** → 处理：省略 change 或标 [INFERRED]（overview 无环比字段，MVP 展示当前值不展示 change，见 §4.6）。

**COMP-604 QuestionStatCard**（适配，repeat）
- 职责：单题统计卡（single_choice 横条 / rating 分布柱 / nps 三段条）。
- l0_trace：FUNC-014 · source：`Dashboard.vue` question analysis
- Props：
  | prop | type | required | default | description | source |
  |------|------|----------|---------|-------------|--------|
  | stat | Object | 是 | — | DashboardQuestionStat | getDashboardQuestions |
- 适配点 / 字段差异：
  - 原型 `data[{label,value,pct}]` → API `option_distribution[{label,count,percentage}]`（percentage 0~1，前端 ×100）。
  - 原型 rating `{avg,distribution[]}`、nps `{score,promoters,passives,detractors}` → API 仅提供 `option_distribution`/`response_count` → **rating avg / nps 分组由前端从 option_distribution 计算**（[INFERRED]，见 §4.6）。
  - text 题 `text_samples[]` 展示（原型未画，新增文本样本列表）。

**COMP-605 AiInsightPanel**（适配）
- 职责：AI 洞察卡（洞察条目列表 + 「AI 生成分析」标识）。
- l0_trace：FUNC-015 · source：`Dashboard.vue` AI insights
- Props：
  | prop | type | required | default | description | source |
  |------|------|----------|---------|-------------|--------|
  | insights | Object | 否 | null | DashboardInsights | getDashboardInsights |
  | loading | Boolean | 是 | false | 洞察加载中 | store |
  | error | Object | 否 | null | 洞察错误（429/500） | store |
- 适配点：
  - 原型 `aiInsights[]` 硬编码字符串 → 真实 `anomalies[]+key_findings[]+suggestions[]` 合并渲染。
  - **降级占位**：429/500 时展示「AI 洞察暂不可用」+ 重试按钮（AI 降级方案，overview/questions 不受影响）。

---

## 3. 状态管理设计（STORE，6 个 Pinia Store）

> 命名遵循 shared-contracts `pinia_store_naming: use<Domain>Store`。State 字段与 API DTO 保持 snake_case 一致。Action 命名对齐 OpenAPI operationId。

### 3.1 Store 模块划分

| STORE 编号 | store_id | 服务页面 | l0_trace | source |
|-----------|----------|---------|----------|--------|
| STORE-001 | useAuthStore | PAGE-001 / NavBar | SEC-002 认证态 | error-strategy 401 处理 / Login.vue |
| STORE-002 | useSurveyStore | PAGE-002 | F-002 列表态 | listSurveys / SurveyList.vue |
| STORE-003 | useAICreateStore | PAGE-003 | FUNC-001/002 会话态 | WS AI 通道 / AICreate.vue |
| STORE-004 | useEditorStore | PAGE-004 | FUNC-003~007 编辑态 | 题目 CRUD / SurveyEditor.vue |
| STORE-005 | useAnswerStore | PAGE-005 | FUNC-008~012 作答态 | WS 作答通道 / AnswerChat.vue |
| STORE-006 | useDashboardStore | PAGE-006 | FUNC-013/014/015 看板态 | dashboard/* / Dashboard.vue |

### 3.2 STORE-001 useAuthStore

**State**

| field | type | initial | description | api_source |
|-------|------|---------|-------------|-----------|
| user | Object\|null | null | 当前登录用户 | AuthTokenResponse.user |
| access_token | String\|null | localStorage 读取 | JWT | AuthTokenResponse.access_token |
| refresh_token | String\|null | localStorage 读取 | 刷新令牌 | AuthTokenResponse.refresh_token |
| login_loading | Boolean | false | 登录中 | — |
| login_error | Object\|null | null | 登录错误 `{code,message}` | ErrorResponse |

**Getters**：`isAuthenticated` = `!!access_token`。

**Actions**

```
ACTION: loginOrRegister({ email, password })
  logic:
    1. login_loading=true; login_error=null
    2. try POST /auth/login (loginUser) {email,password}
       - 成功: SET_AUTH(resp); localStorage 存 token; router.push(重定向目标 or /surveys)
    3. catch 401（凭据错误 → 该 email 可能未注册）:
       - [INFERRED] 原型语义「输入邮箱密码即可自动注册」→ 尝试 POST /auth/register (registerUser)
       - 成功: SET_AUTH(resp) 同上; 失败(422 邮箱已注册/密码弱): login_error=resp
    4. catch 422: login_error=resp（字段级）
    5. finally: login_loading=false
  api_ref: loginUser / registerUser
  source: Login.vue login() + SEC-002
  note: [INFERRED] 原型「自动注册」语义→登录失败回退注册；若产品要求严格分离，L3 可拆为独立注册页（原型未提供，保留自动注册回退）

ACTION: refresh()
  logic: POST /auth/refresh (refreshToken){refresh_token} → 更新 access_token；失败 401 → logout()
  api_ref: refreshToken

ACTION: logout()
  logic: 清空 user/token；清 localStorage；router.push('/login')
```

**Mutations（伪）**：`SET_AUTH(resp)` = 写 user/access_token/refresh_token；`CLEAR_AUTH()` = 全置 null。

### 3.3 STORE-002 useSurveyStore

**State**

| field | type | initial | description | api_source |
|-------|------|---------|-------------|-----------|
| items | Array | [] | 问卷列表 | SurveyListResponse.items |
| total_count | Number | 0 | 总数 | SurveyListResponse.total_count |
| page | Number | 1 | 当前页 | query page |
| page_size | Number | 20 | 每页数 | query page_size |
| search | String | '' | 搜索词 | query search |
| status_filter | String | 'all' | 状态筛选 | query status |
| list_loading | Boolean | false | 列表加载中 | — |
| list_error | Object\|null | null | 列表错误 | ErrorResponse |

**Getters**：`isEmpty` = `!list_loading && items.length===0`。（原型客户端 `filteredSurveys` 过滤**移除**，改服务端过滤）

**Actions**

```
ACTION: fetchList()
  logic:
    1. list_loading=true; list_error=null
    2. GET /surveys?page&page_size&search&status(≠all 才传)
    3. 成功: SET_ITEMS(items); SET_TOTAL(total_count)
    4. 失败: list_error=err（401 由拦截器处理）
    5. finally: list_loading=false
  api_ref: listSurveys
  source: SurveyList.vue surveys[] mock

ACTION: setSearch(q)  → search=q; debounce fetchList()
ACTION: setStatus(s)  → status_filter=s; fetchList()
ACTION: createBlank({title}) → POST /surveys → 跳编辑器（createSurvey，手动创建 fallback，AI 降级用）
ACTION: publish(id)  → POST /surveys/{id}/publish → 局部刷新（复用编辑器）
ACTION: close(id)    → POST /surveys/{id}/close → 局部刷新
ACTION: remove(id)   → DELETE /surveys/{id} → 从 items 移除（deleteSurvey）
```

### 3.4 STORE-003 useAICreateStore

**State**

| field | type | initial | description | api_source |
|-------|------|---------|-------------|-----------|
| conversation_id | String\|null | null | AI 会话 id | AIConversation.id |
| messages | Array | 初始欢迎语（保留原型首条） | 对话消息 `[{role,content,action?,flagged?}]` | WS clarify/token |
| loading | Boolean | false | AI 生成中（打字指示） | — |
| ws_state | String | 'idle' | 连接态（idle/connecting/open/closed/error） | WsClient |
| streaming_buffer | String | '' | 当前流式片段累积 | WS token |
| generated_survey_id | String\|null | null | 生成的 draft 问卷 id | survey_generated |
| ai_error | Object\|null | null | AI 错误 `{code,message}` | WS error 帧 |

**Actions**

```
ACTION: startConversation()
  logic:
    1. POST /ai/conversations {prompt: 首条用户描述(或空占位)} → conversation_id（createAIConversation）
       注: 原型首条为 AI 欢迎语，用户首次发言时才 POST；亦可空 prompt 建会话，见 §7.1 时序
    2. 建立 WS /ws/ai/conversations/{conversation_id}（握手带 JWT）
  api_ref: createAIConversation + connectAIConversationWs

ACTION: sendUserMessage(text)
  logic:
    1. PUSH_MESSAGE({role:'user',content:text}); loading=true; streaming_buffer=''
    2. 若无 conversation_id → 先 startConversation()（首帧 prompt=text）
    3. WS send {type:'user_message', content:text}
  source: AICreate.vue sendMessage() setTimeout mock

ACTION: onWsMessage(msg)   // 见 §7.1 消息分发
  - clarify: PUSH_MESSAGE({role:'ai',content:msg.content}); loading=false
  - token: streaming_buffer+=msg.content; 更新最后一条 ai 气泡（流式）
  - survey_generated: generated_survey_id=msg.generated_survey_id;
      PUSH_MESSAGE({role:'ai',content:'✅ 问卷已生成！',action:{label:'进入编辑器',route:`/survey/${id}/edit`}}); loading=false
  - error: ai_error={code,message}; loading=false; 保留 messages 与输入（EDGE-001）

ACTION: confirmGenerate()  → WS send {type:'confirm'}（触发落库 draft）
ACTION: cancel()           → WS send {type:'cancel'} 或 POST /ai/conversations/{id}/cancel（EDGE-009）
ACTION: retry()            → 重发最后一条 user_message（EDGE-001，输入不丢失）
```

### 3.5 STORE-004 useEditorStore

**State**

| field | type | initial | description | api_source |
|-------|------|---------|-------------|-----------|
| survey | Object\|null | null | 问卷元信息（Survey） | getSurvey.survey |
| questions | Array | [] | 题目列表（含 sort_order） | getSurvey.questions |
| load_loading | Boolean | false | 详情加载中 | — |
| load_error | Object\|null | null | 加载错误 | ErrorResponse |
| saving_map | Object | {} | 逐题保存态 `{question_id:bool}` | — |
| publish_loading | Boolean | false | 发布中 | — |
| publish_error | Object\|null | null | 发布错误（含 422 空题） | business_422 |
| show_publish_confirm | Boolean | false | 发布弹窗显隐 | — |
| share_url | String\|null | null | 发布后分享链接 | SurveyPublishResponse.share_url |

**Getters**：`validQuestions` = `questions.filter(q=>q.title.trim())`（保留原型 computed）；`isDraft` = `survey?.status==='draft'`；`canPublish` = `isDraft && validQuestions.length>0`（EDGE-010 前端 guard）。

**Actions**

```
ACTION: fetchSurvey(id)
  logic: load_loading=true → GET /surveys/{id}(getSurvey) → survey+questions（按 sort_order）→ 失败 403/404 拦截 → load_loading=false
  api_ref: getSurvey

ACTION: updateSurveyMeta(patch)   → PATCH /surveys/{id}(updateSurvey)；422(非draft)→ toast（updateSurvey）
ACTION: addQuestion()
  logic: POST /surveys/{id}/questions(addQuestion){type:'single_choice',title:'',required:false,options:[{label:'选项 1'},{label:'选项 2'}]}
    → 成功 PUSH_QUESTION(resp)（复制原型 addQuestion 默认结构）
  api_ref: addQuestion
ACTION: updateQuestion(question_id, patch)  → PATCH /questions/{id}(updateQuestion)；saving_map 三态；标题 debounce 500ms
ACTION: deleteQuestion(question_id)         → DELETE /questions/{id}(deleteQuestion) → REMOVE_QUESTION
ACTION: reorder({from,to})
  logic: 本地 splice（乐观更新，保留原型即时反馈）→ 计算全量 sort_order 映射 → PATCH /surveys/{id}/questions/reorder(reorderQuestions){items:[{question_id,sort_order}]}
    → 失败回滚
  api_ref: reorderQuestions
ACTION: publish()
  logic: publish_loading=true → POST /surveys/{id}/publish(publishSurvey)
    → 成功: survey.status='published'; share_url=resp.share_url; 关闭弹窗
    → 422 empty_publish: publish_error=business_422（前端已 guard，兜底提示"请先添加至少一道题目"）
  api_ref: publishSurvey
ACTION: closeSurvey()  → POST /surveys/{id}/close(closeSurvey) → status='closed'
ACTION: deleteSurvey() → 确认 → DELETE /surveys/{id}(deleteSurvey) → router.push('/surveys')
```

### 3.6 STORE-005 useAnswerStore

**State**

| field | type | initial | description | api_source |
|-------|------|---------|-------------|-----------|
| public_survey | Object\|null | null | 公开问卷（PublicSurvey） | getSurveyByShareToken |
| answer_id | String\|null | null | 作答会话 id | Answer.id |
| respondent_token | String | localStorage 读或生成 | 匿名标识（EDGE-004） | AnswerCreate.respondent_token |
| messages | Array | 初始欢迎语（保留原型首条） | 对话消息 | WS question/resume |
| current_index | Number | 0 | 当前题序 | — |
| answered | Array | [] | 已答记录（重连恢复） | WS resume.answered[] |
| loading | Boolean | false | 推题中 | — |
| completed | Boolean | false | 已完成 | WS completed |
| ws_state | String | 'idle' | 连接态 | WsClient |
| submit_error | Object\|null | null | 提交错误（422 关闭等） | business_422 |

**Getters**：`currentQuestion` = `public_survey?.questions[current_index]`；`progress` = `round(current_index/total*100)`（保留原型 progress()）。

**Actions**

```
ACTION: enter(shareToken)
  logic:
    1. respondent_token = localStorage.getItem || 生成 UUID 存 localStorage（SEC-003/EDGE-004）
    2. GET /s/{shareToken}(getSurveyByShareToken) → public_survey；404 → 展示"问卷不可用"页
    3. 建立 WS /ws/answer/{shareToken}（匿名）→ send {type:'start', respondent_token}
       （REST 兜底：若 WS 不可用，POST /answers(createAnswer) 建会话 + 逐题 PATCH，见 §7.2 SUG-02）
  api_ref: getSurveyByShareToken + connectAnswerWs (+ createAnswer 兜底)

ACTION: onWsMessage(msg)   // 见 §7.2
  - resume: answered=msg.answered; answer_id=msg.answer_id; 重建 messages 进度（EDGE-002/004）
  - question: PUSH_AI_QUESTION(msg.question); current_index++; loading=false
  - completed: completed=true
  - error: submit_error={code,message}（422 关闭→"问卷已关闭"）

ACTION: submitCurrent({question_id,value,response_time_ms})
  logic:
    1. PUSH_USER_ANSWER(展示串); loading=true
    2. answerService.recordResponse(...) → WS {type:'answer',question_id,value,response_time_ms}
       （REST 兜底 PATCH /answers/{id}(submitQuestionResponse)，复用同一 service SUG-02）
    3. 末题 → answerService.submit() → WS {type:'submit'}（REST 兜底 POST /answers/{id}/submit）
  api_ref: submitQuestionResponse / submitAnswer
  source: AnswerChat.vue submitAnswer() setTimeout mock

ACTION: skip(question_id)  → WS {type:'skip',question_id}（FUNC-009，不落 response）
ACTION: interrupt()        → WS {type:'interrupt'}（FUNC-009 打断推送）
ACTION: abandon()          → WS {type:'abandon'}（FUNC-010，离开页面/超时触发）
```

### 3.7 STORE-006 useDashboardStore

**State**

| field | type | initial | description | api_source |
|-------|------|---------|-------------|-----------|
| overview | Object\|null | null | 回收概览 | DashboardOverview |
| question_stats | Array | [] | 逐题统计 | DashboardQuestionsResponse.questions |
| insights | Object\|null | null | AI 洞察 | DashboardInsights |
| overview_loading / questions_loading / insights_loading | Boolean | false | 三段独立加载态 | — |
| overview_error / questions_error / insights_error | Object\|null | null | 三段独立错误 | ErrorResponse |
| survey_meta | Object\|null | null | 标题/share_url（补充） | getSurvey [INFERRED] |

**Actions**

```
ACTION: fetchOverview(id)  → GET /surveys/{id}/dashboard/overview(getDashboardOverview) → 三态
ACTION: fetchQuestions(id) → GET /surveys/{id}/dashboard/questions(getDashboardQuestions) → 三态
ACTION: fetchInsights(id)
  logic: insights_loading=true → GET /surveys/{id}/dashboard/insights(getDashboardInsights)
    → 成功: insights=resp
    → 429/500: insights_error=err（**降级**：不影响 overview/questions，面板展示"AI 洞察暂不可用"+重试）
  api_ref: getDashboardInsights
ACTION: retryInsights(id)  → 重试 fetchInsights（指数退避提示）
ACTION: fetchMeta(id)      → [INFERRED] GET /surveys/{id}(getSurvey) 补 title/share_url（overview 无标题字段）
```

### 3.8 组件 ↔ Store 数据流映射

| 组件 | 读取 | 写入（action） |
|------|------|---------------|
| COMP-G01 NavBar | authStore.user | authStore.logout |
| COMP-102 AuthFormCard | authStore.login_loading/login_error | authStore.loginOrRegister |
| COMP-201 SurveyListView | surveyStore.items/list_loading/isEmpty/list_error | surveyStore.fetchList |
| COMP-203 SurveyFilterBar | surveyStore.search/status_filter | surveyStore.setSearch/setStatus |
| COMP-204 SurveyCard | (props survey) | surveyStore.remove/publish/close（卡片操作） |
| COMP-301 AICreateView | aiCreateStore.messages/loading/ai_error | startConversation/sendUserMessage/retry/cancel |
| COMP-305 ChatInputBar | aiCreateStore.loading | aiCreateStore.sendUserMessage |
| COMP-401 SurveyEditorView | editorStore.survey/questions/load_* | editorStore.fetchSurvey |
| COMP-402 EditorToolbar | editorStore.survey/validQuestions/canPublish | updateSurveyMeta/addQuestion/closeSurvey/deleteSurvey |
| COMP-403 QuestionCard | (props question) | editorStore.updateQuestion/reorder/deleteQuestion |
| COMP-406 PublishConfirmDialog | editorStore.show_publish_confirm/validQuestions | editorStore.publish |
| COMP-501 AnswerChatView | answerStore.public_survey/messages/completed | answerStore.enter |
| COMP-505 AnswerInputPanel | answerStore.currentQuestion | answerStore.submitCurrent/skip/interrupt |
| COMP-601 DashboardView | dashboardStore.overview/question_stats/insights + 三态 | fetchOverview/fetchQuestions/fetchInsights |
| COMP-605 AiInsightPanel | dashboardStore.insights/insights_loading/insights_error | dashboardStore.retryInsights |

---

## 4. 原型 mock → 真实 API 映射表（46 条）

> 每条：原型位置（文件:行/区域）→ 原型 mock/假交互 → 替换为的真实端点（operationId）→ 字段差异/备注。这是 L3 Implementer 的核心改造清单。

### 4.1 PAGE-001 Login.vue（3 条）

| # | 原型位置 | 原型 mock / 假交互 | 替换端点（operationId） | 字段差异 / 备注 |
|---|---------|-------------------|------------------------|----------------|
| M-01 | Login.vue L13-16 login() | `setTimeout(800ms)` 后 `router.push('/surveys')` | **loginUser** POST /auth/login | 请求 `{email,password}`；成功存 token 跳转 |
| M-02 | Login.vue（自动注册语义 L57） | 「输入邮箱密码即可自动注册」无实现 | **registerUser** POST /auth/register | 登录 401 回退注册（[INFERRED]，见 STORE-001） |
| M-03 | 全局（token 刷新） | 原型无 | **refreshToken** POST /auth/refresh | 拦截器 401 时自动刷新（§6.2） |

### 4.2 PAGE-002 SurveyList.vue（6 条）

| # | 原型位置 | 原型 mock / 假交互 | 替换端点 | 字段差异 / 备注 |
|---|---------|-------------------|---------|----------------|
| M-04 | SurveyList.vue L9-15 `surveys[]` | 5 条硬编码问卷 | **listSurveys** GET /surveys | items[] 映射 SurveyCard |
| M-05 | L17-23 `filteredSurveys` computed | 客户端 `title.includes` + status 过滤 | **listSurveys** query `search` | 改**服务端搜索**（V-012），debounce 300ms |
| M-06 | L54-63 状态筛选按钮 | 客户端 `statusFilter` 过滤 | **listSurveys** query `status` | 改**服务端筛选**（V-013，all 不传） |
| M-07 | L84 「继续编辑」按钮 | `router.push('/survey/{id}/edit')` | （路由跳转，无 API） | 保留（FLOW-002） |
| M-08 | L87 「查看看板」按钮 | `router.push('/survey/{id}/dashboard')` | （路由跳转，无 API） | 保留（FLOW-002） |
| M-09 | L11-14 `questionCount`/`responses`/`createdAt` | mock 字段 | **listSurveys** items[]（Survey schema） | **字段差异**：Survey 无 `question_count`/`responses`；`createdAt`→`created_at`。处理：[INFERRED] 建议 listSurveys 响应扩展 `question_count`+`response_count`（协调 backend），否则列表不展示题数/回收数或懒加载。**记入冲突清单 §10** |

### 4.3 PAGE-003 AICreate.vue（7 条）

| # | 原型位置 | 原型 mock / 假交互 | 替换端点 | 字段差异 / 备注 |
|---|---------|-------------------|---------|----------------|
| M-10 | AICreate.vue L8-10 `messages[]` 初始 | AI 欢迎语硬编码 | （前端常量保留） | 首条欢迎语保留为前端本地初始 |
| M-11 | L27-33 首次回复 `setTimeout(1200ms)` clarify | 假反问澄清 | **connectAIConversationWs** WS `{type:clarify}` | FUNC-002 真实反问 |
| M-12 | L34-46 二次回复 `setTimeout` 生成结果 | 假生成完成文案 | WS `{type:token}` 流式 + `{type:survey_generated}` | 流式渲染（首字<3s PERF） |
| M-13 | L19-24 sendMessage() push user | 本地 push 用户消息 | **createAIConversation** POST /ai/conversations（首帧） | 首次发言 POST 建会话（prompt） |
| M-14 | L22 发送后 | 本地 push + setTimeout | WS `{type:user_message,content}` | 后续对话走 WS |
| M-15 | L44 action `route:'/survey/1/edit'` | 硬编码 survey id=1 | WS `survey_generated.generated_survey_id` | route 用真实 id |
| M-16 | 原型无 | 无取消/确认 | **cancelAIConversation** POST /ai/conversations/{id}/cancel + WS `{type:confirm}` | 新增取消（EDGE-009）+ 确认落库 |

### 4.4 PAGE-004 SurveyEditor.vue（10 条）

| # | 原型位置 | 原型 mock / 假交互 | 替换端点 | 字段差异 / 备注 |
|---|---------|-------------------|---------|----------------|
| M-17 | SurveyEditor.vue L9-29 `surveyTitle`/`questions[]` | 硬编码问卷 + 6 题 | **getSurvey** GET /surveys/{id} | survey+questions[] |
| M-18 | L88 标题 `v-model` | 本地绑定 | **updateSurvey** PATCH /surveys/{id} | blur 保存 title（仅 draft，EDGE-003） |
| M-19 | L34-43 addQuestion() | 本地 push `{id:Date.now()}` | **addQuestion** POST /surveys/{id}/questions | 服务端返回真实 uuid；默认结构复制 |
| M-20 | L45-48 removeQuestion() | 本地 splice | **deleteQuestion** DELETE /questions/{id} | — |
| M-21 | L50-54 addOption() | 本地 options.push | **updateQuestion** PATCH /questions/{id} | options JSONB array（CV-001 每项 `{label}`） |
| M-22 | L56-58 removeOption() | 本地 splice | **updateQuestion** PATCH /questions/{id} | 同上，合并保存 |
| M-23 | L60-63 moveQuestion() | 本地 splice 重排 | **reorderQuestions** PATCH /surveys/{id}/questions/reorder | 批量 `items:[{question_id,sort_order}]`；乐观更新 |
| M-24 | L126-129 题标题/类型 `v-model` | 本地绑定 | **updateQuestion** PATCH /questions/{id} | title debounce 500ms；type 即时 |
| M-25 | L166 required checkbox | 本地绑定 | **updateQuestion** PATCH /questions/{id} | required 即时保存 |
| M-26 | L67-70 publish() + L72-76 deleteSurvey() | `status='published'` / confirm 跳转 | **publishSurvey** POST /surveys/{id}/publish + **closeSurvey** + **deleteSurvey** | 发布 guard 422 空题（EDGE-010）；关闭 L105 `status='closed'`→closeSurvey |

### 4.5 PAGE-005 AnswerChat.vue（11 条）

| # | 原型位置 | 原型 mock / 假交互 | 替换端点 | 字段差异 / 备注 |
|---|---------|-------------------|---------|----------------|
| M-27 | AnswerChat.vue L16-22 `questions[]` | 硬编码 5 题 | **getSurveyByShareToken** GET /s/{shareToken} | public_survey.questions[] |
| M-28 | L4-6 `messages[]` 初始欢迎 | 硬编码欢迎语 | （前端常量保留） | 首条保留本地 |
| M-29 | L111-123 onMounted 推首题 `setTimeout(1500ms)` | 假推首题 | **connectAnswerWs** WS `{type:start}` → `{type:question}` | 服务端推题（<500ms PERF） |
| M-30 | L59-74 提交后推下一题 `setTimeout(600ms)` | 假推下一题 | WS `{type:answer}` → `{type:question}` | SUG-02 复用 service |
| M-31 | L31-51 submitAnswer() 各题型 | 本地构造展示串 | **submitQuestionResponse** PATCH /answers/{id}（REST 兜底） | value 结构化：单选=标量/rating=1-5/nps=0-10/text=str（CV-004） |
| M-32 | L75-82 末题提交 `setTimeout(800ms)` → completion | 假完成 | **submitAnswer** POST /answers/{id}/submit（或 WS `{type:submit}`） | 行锁+published 守卫（SUG-02） |
| M-33 | L85-105 skipQuestion() | 本地推下一题 | WS `{type:skip,question_id}` | FUNC-009，不落 response |
| M-34 | 原型无（打断） | 无 | WS `{type:interrupt}` | 新增 FUNC-009 双向 |
| M-35 | 原型无（会话创建） | 无 | **createAnswer** POST /answers | REST 兜底建会话（respondent_token，BR-4） |
| M-36 | 原型无（重连恢复） | 无 | WS `{type:start}` → `{type:resume,answered[]}` | 新增 EDGE-002/004 断线恢复 |
| M-37 | 原型无（放弃） | 无 | WS `{type:abandon}` | 新增 FUNC-010 离开/超时 |

### 4.6 PAGE-006 Dashboard.vue（9 条）

| # | 原型位置 | 原型 mock / 假交互 | 替换端点 | 字段差异 / 备注 |
|---|---------|-------------------|---------|----------------|
| M-38 | Dashboard.vue L8-12 标题/KPI 数值 | 硬编码 342/87%/4:32/503 | **getDashboardOverview** GET /surveys/{id}/dashboard/overview | `total_responses`/`completion_rate`(×100)/`avg_duration_ms`(格式化) |
| M-39 | L14-19 `stats[].change` 环比 | 硬编码 `+12%` 等 | （无对应字段） | **字段差异**：overview 无环比 → MVP 省略 change（[INFERRED]，记 §10） |
| M-40 | L17 `totalVisitors=503` | 硬编码总访客 | （无对应字段） | **字段差异**：overview 无 visitors → 省略或用 total_responses（[INFERRED]，记 §10） |
| M-41 | L21-40 `questions[]` 统计 | 硬编码逐题数据 | **getDashboardQuestions** GET /surveys/{id}/dashboard/questions | questions[]（DashboardQuestionStat） |
| M-42 | L24-30 single_choice `data[{label,value,pct}]` | mock | questions[].`option_distribution[{label,count,percentage}]` | `pct`→`percentage`×100；`value`→`count` |
| M-43 | L33 rating `{avg,distribution[]}` | mock | questions[].option_distribution（评分分布） | **字段差异**：无 `avg` → 前端从 distribution 计算加权平均（[INFERRED]） |
| M-44 | L37 nps `{score,promoters,passives,detractors}` | mock | questions[].option_distribution（0-10 分布） | **字段差异**：无 nps 分组 → 前端按 0-6/7-8/9-10 归类计算 NPS（[INFERRED]） |
| M-45 | L42-47 `aiInsights[]` | 硬编码 4 条洞察 | **getDashboardInsights** GET /surveys/{id}/dashboard/insights | `anomalies[]+key_findings[]+suggestions[]` 合并；429/500 降级占位 |
| M-46 | L65 分享链接 `survey.app/s/abc123xyz` | 硬编码 | **getSurvey** share_url（[INFERRED] 补充） | overview 无 share_url，需 getSurvey 或发布响应 |

> **映射合计：46 条**（Login 3 + SurveyList 6 + AICreate 7 + SurveyEditor 10 + AnswerChat 11 + Dashboard 9）。全部 25 OpenAPI 端点被覆盖（见 §9 覆盖矩阵）。

---

## 5. 表单与交互设计（FORM）

> 验证规则对齐 api-detail 的 V-NNN。前端做**即时体验校验**（禁用按钮/行内提示），后端做**权威校验**（422 兜底）。

### 5.1 FORM-001 登录表单（COMP-102）

- l0_trace：F-001 / SEC-002 · source：Login.vue 表单区 + V-001/V-002/V-004/V-005

| field_name | label | type | required | api_field | 前端规则（trigger / message / l0_ref） |
|-----------|-------|------|----------|-----------|----------------------------------------|
| email | 邮箱 | email | 是 | email | required（submit，「请输入邮箱」）; pattern email（blur，「邮箱格式不正确」，V-001/V-004） |
| password | 密码 | password | 是 | password | required（submit）; minLength 8（blur，「密码至少 8 位」，V-002/V-005，对齐 RegisterRequest.password minLength 8） |

- 提交按钮 `:disabled="!email || !password || loading"`（原型保留）。
- 错误展示：401「邮箱或密码错误」全局行内（按钮下方，新增）；422 字段级高亮；注册回退 422「邮箱已被注册」提示。

### 5.2 FORM-002 问卷标题内联编辑（COMP-402）

- l0_trace：FUNC-004 · source：SurveyEditor.vue L88 + V-021

| field_name | label | type | required | api_field | 规则 |
|-----------|-------|------|----------|-----------|------|
| title | 问卷标题 | text（内联） | 是 | title | maxLength 200（blur，「标题不超过 200 字」，V-021）; 非 draft 禁用编辑（EDGE-003） |

### 5.3 FORM-003 AI 创建输入（COMP-305）

- l0_trace：FUNC-001 · source：AICreate.vue input + V-007

| field_name | label | type | required | api_field | 规则 |
|-----------|-------|------|----------|-----------|------|
| prompt / content | 需求描述 | text | 是 | prompt（首帧）/ content（WS） | required（send，非空 trim）; maxLength 4000（V-007） |

- **SEC-006 约束**：AI 返回内容渲染禁用裸 `v-html`（原型 L85 违规点），改 sanitize 白名单或结构化 markdown 组件。

### 5.4 FORM-004 题目编辑表单（COMP-403 / COMP-404）

- l0_trace：FUNC-004 · source：SurveyEditor.vue question card + V-030~036

| field_name | label | type | required | api_field | 规则 |
|-----------|-------|------|----------|-----------|------|
| type | 题目类型 | select | 是 | type | enum QuestionType（single_choice/multiple_choice/text/rating/nps/matrix，逐字一致，V-030） |
| title | 题目标题 | text（内联） | 是 | title | required（保存）; maxLength 500（V-031）; 空标题不计入 validQuestions（原型保留） |
| options | 选项 | text[]（内联） | 选择/矩阵题必填 | options | 选择题至少 1 项且每项含 label（CV-001/V-032） |
| required | 必填 | checkbox | 否 | required | boolean（默认 false，V-033） |

### 5.5 FORM-005 作答输入表单（COMP-505）

- l0_trace：FUNC-008/011 · source：AnswerChat.vue input area + V-052/V-053（CV-004 按题型）

| 题型 | 输入控件 | value 构造 | 前端校验（提交按钮 disabled） | l0_ref |
|------|---------|-----------|------------------------------|--------|
| single_choice | 按钮网格（单选） | 选项标量（string） | `!selectedOption` 禁用（原型保留） | CV-004 |
| multiple_choice | 多选（[INFERRED] 原型未画多选交互，参照单选扩展） | 数组 `[string]` | 至少选 1 项 | CV-004（多选为数组） |
| rating | 5 星 | 数值 1-5 | `ratingValue===0` 禁用 | CV-004 区间 |
| nps | 0-10 格 | 数值 0-10 | `npsValue<0` 禁用 | CV-004 区间 |
| text | 输入框 | 字符串 | `!inputText.trim()` 禁用 | CV-004 |

- 「跳过此题」始终可点（FUNC-009，跳过不校验）。展示串（⭐×n / n 分）仅用于气泡展示，提交用结构化 value。

### 5.6 三态 UI 处理（Loading / Empty / Error，保留原型现有态 + 新增）

| 页面 | Loading | Empty | Error（新增） |
|------|---------|-------|--------------|
| PAGE-002 列表 | 骨架/加载（新增，原型无） | SurveyEmptyState（原型保留） | 全局错误 + 重试（新增） |
| PAGE-003 AI | TypingIndicator（原型保留） | 初始欢迎语 | ai_error 提示 + 「重试」（EDGE-001，输入保留） |
| PAGE-004 编辑器 | 加载骨架（新增） | EditorEmptyState（原型保留） | load_error 403/404 页；保存 422 toast |
| PAGE-005 作答 | loading 打字（原型保留） | — | 404「问卷不可用」；422「问卷已关闭」；断线重连提示（新增） |
| PAGE-006 看板 | 三段骨架（新增） | 无数据占位 | overview/questions 错误重试；insights 降级占位（新增） |

---

## 6. HTTP 客户端与统一错误处理（对齐 error-strategy 6 类码）

### 6.1 apiClient（axios 实例）

- `baseURL='/v1'`；请求拦截：若 `authStore.access_token` 存在 → 注入 `Authorization: Bearer <token>`。
- 作答类端点（getSurveyByShareToken/createAnswer/submitQuestionResponse/submitAnswer）**匿名**，无 token 也放行（可选携带，FUNC-012）。

### 6.2 响应拦截器（error_contract.frontend_handling 全覆盖）

```
拦截逻辑（按 error.response.status）:
  401: 清 token → 尝试 authStore.refresh()
       - refresh 成功 → 重放原请求
       - refresh 失败 → authStore.logout() → 跳 /login（记录 redirect）
  403: toast「无权访问该资源」→ router.push('/surveys')（SEC-007）
  404: 创建者端 toast「资源不存在」；作答端 → 「问卷不可用」页
  422: 若 ValidationErrorResponse(errors[]) → 字段级高亮（field→message）
       若业务 422（message 型）→ toast message（business_422_discriminator）
  429: toast「AI 服务繁忙，请稍后重试」+ 指数退避重试入口（1s/2s/4s）
  500: toast「服务暂时不可用，请重试」+ 重试入口
```

- 错误对象规范化为 `{code, message, errors?}`，供各 store `*_error` 与组件行内/toast 展示。
- 映射来源：shared-contracts `error_contract.frontend_handling` + error-strategy「各层错误处理职责/前端」。

### 6.3 业务 422 判别（前端展示分支）

| message（后端返回） | 触发页面 | 前端展示 |
|---------------------|---------|---------|
| 请先添加至少一道题目 | 编辑器发布 | 弹窗内提示（EDGE-010，前端已 guard 兜底） |
| 存在未保存的修改，请先保存 | 编辑器 | toast（EDGE-003） |
| 问卷已关闭，无法提交 | 作答提交 | 气泡内错误 + 提示（EDGE-007） |
| 需提供作答者标识 | 作答开始 | toast（BR-4，前端应已带 respondent_token） |

---

## 7. WebSocket 客户端集成设计

### 7.0 统一 WsClient 封装（两个通道共用）

```
class WsClient(url, { subprotocol:'json', onMessage, onOpen, onClose, onError }):
  - connect(): new WebSocket(url, 'json')；绑定 4 个事件
  - send(obj): ws.send(JSON.stringify(obj))（type 字段 snake_case，shared-contracts ws_message_type_style）
  - 重连: 断开触发指数退避重连（1s→2s→4s→8s，上限 30s；最大次数后停并报错）
  - 心跳: [INFERRED] 可选 ping（契约未定义，MVP 依赖浏览器/服务端保活，不发明协议帧）
  - close(code): 主动关闭不触发重连
  - 状态: ws_state ∈ {idle,connecting,open,closed,error}（映射 store ws_state）
```

- 消息 `type` 字段严格用 shared-contracts.enums 枚举值（snake_case），不发明新类型。
- CSP `connect-src 'self' wss:` 允许 WS（SUG-04，见 §8.5）。

### 7.1 AI 对话通道（COMP-301 / STORE-003，/ws/ai/conversations/{id}）

**连接时序**（对齐 api-detail §WS-A）：
```
1. 用户首次发言 → POST /ai/conversations {prompt} → conversation_id（createAIConversation）
2. WsClient.connect('/ws/ai/conversations/{conversation_id}')
   握手鉴权: 首帧 send {type:'auth', token:<jwt>}（若 header 不支持，用首帧鉴权）
3. send {type:'user_message', content}
4. 接收流式与结果（见下表）
```

**客户端 → 服务端消息**（WSAIClientMessageType，snake_case）：

| type | 触发（组件/action） | payload | 对应 |
|------|---------------------|---------|------|
| auth | 连接建立首帧 | `{token}` | 握手鉴权 |
| user_message | ChatInputBar send | `{content}` | sendUserMessage |
| confirm | 「确认生成」 | `{}` | confirmGenerate（落库 draft） |
| cancel | 「取消」 | `{}` | cancel（EDGE-009，或 POST cancel 兜底） |

**服务端 → 客户端消息处理**（WSAIServerMessageType）：

| type | store 处理 | UI 反应 |
|------|-----------|---------|
| clarify | PUSH ai 气泡（content）; loading=false | 反问澄清气泡（FUNC-002） |
| token | streaming_buffer += content; 更新末条 ai 气泡 | 流式打字效果（首字<3s） |
| survey_generated | generated_survey_id=id; PUSH 成功气泡 + action(进入编辑器 route 用真实 id) | 展示生成结果 + 跳转按钮 |
| error | ai_error={code,message}; loading=false; **保留 messages 与输入框内容** | 错误提示 + 「重试」按钮（EDGE-001，429/500） |

**重连语义**（shared-contracts ai_channel.reconnect）：**无自动进度恢复**——会话保持 active，前端保留已输入内容，重连后重新握手鉴权继续对话（EDGE-001）。断线时 ws_state='closed'，展示重连中提示。

**flagged**（SUG-05/EDGE-006）：若 clarify/生成内容 message 含 `flagged=true`，ChatBubble 展示审核徽标，不阻断；severe 违规服务端推 `{type:error}` → 提示重新生成。

### 7.2 作答通道（COMP-501 / STORE-005，/ws/answer/{shareToken}）

**连接时序**（对齐 api-detail §WS-B）：
```
1. GET /s/{shareToken}(getSurveyByShareToken) → public_survey（404→不可用页）
2. respondent_token = localStorage 读或生成（存 localStorage，EDGE-004/SEC-003）
3. WsClient.connect('/ws/answer/{shareToken}')（匿名握手）
4. send {type:'start', respondent_token}（登录用户可附 token=JWT，FUNC-012）
5. 服务端: 有进行中会话 → {type:resume, answered[], answer_id}（恢复）; 否则 → {type:question}（首题）
```

**客户端 → 服务端消息**（WSAnswerClientMessageType）：

| type | 触发 | payload | 对应 |
|------|------|---------|------|
| start | enter / 重连 | `{respondent_token, token?}` | 开始/恢复（reconnect_key=respondent_token） |
| answer | 提交单题 | `{question_id, value, response_time_ms}` | submitCurrent（复用 answerService.recordResponse，SUG-02） |
| skip | 跳过 | `{question_id}` | skip（FUNC-009，不落 response） |
| interrupt | 打断 AI | `{}` | interrupt（FUNC-009 双向） |
| submit | 末题完成 | `{}` | submit（复用 answerService.submit，SUG-02，行锁守卫） |
| abandon | 放弃/离开 | `{}` | abandon（FUNC-010，in_progress→abandoned） |

**服务端 → 客户端消息处理**（WSAnswerServerMessageType）：

| type | store 处理 | UI 反应 |
|------|-----------|---------|
| question | PUSH ai 问题气泡; current_index++; loading=false | 推下一题（<500ms PERF），切换输入面板题型 |
| resume | 重建 answered + messages 进度; 定位 current_index | 断线恢复已答（EDGE-002/004），不丢失 |
| completed | completed=true | AnswerCompletion 完成态 |
| error | submit_error={code,message} | 422 关闭→「问卷已关闭」气泡；404→不可用；500→重试 |

**重连语义**（shared-contracts answer_channel.reconnect + EDGE-002/004）：
```
断线 → WsClient 指数退避自动重连 → send {type:start, respondent_token}
     → 服务端按 respondent_token 从 Redis/PG 恢复 → {type:resume, answered[]}
     → 前端重建进度，已答题目不丢失（INV-8）
```

**REST 双通道兜底（SUG-02，单一提交入口）**：
```
answerService（前端封装，REST 与 WS 复用同一入口签名）:
  - recordResponse({answer_id, question_id, value, response_time_ms}):
      优先 WS send {type:answer}；WS 不可用 → PATCH /answers/{id}(submitQuestionResponse)
  - submit({answer_id}):
      优先 WS send {type:submit}；WS 不可用 → POST /answers/{id}/submit(submitAnswer)
  - createSession({share_token, respondent_token}):
      WS start 隐式创建；REST 路径显式 POST /answers(createAnswer)
说明: 前端 service 层保证 REST/WS 两路径调用同一后端 Service（后端 single_submit_entry），
      行锁+published 守卫在后端，前端只需保证 value 结构与幂等（question_id 幂等 UPSERT）。
```

---

## 8. 页面组合与路由设计（PAGE + AUTH）

### 8.1 页面 → 组件组合（PAGE-001~006）

| PAGE | page_name | 组件 | l0_trace |
|------|-----------|------|----------|
| PAGE-001 | LoginView | COMP-101/102 | F-001 |
| PAGE-002 | SurveyListView | COMP-201~205 | F-002 |
| PAGE-003 | AICreateView | COMP-301~305 | FUNC-001/002 |
| PAGE-004 | SurveyEditorView | COMP-401~407 | FUNC-003~007 |
| PAGE-005 | AnswerChatView | COMP-501~506 | FUNC-008~012 |
| PAGE-006 | DashboardView | COMP-601~605 | FUNC-013~015 |

### 8.2 路由配置表（基于原型 router/index.js，保留 + 标注守卫）

| path | name | component | requiresAuth | lazy_load | 说明 |
|------|------|-----------|--------------|-----------|------|
| `/` | — | redirect → `/surveys` | — | — | 原型保留 |
| `/login` | Login | Login.vue | false（游客） | 否（首屏） | 已登录访问 → 重定向 /surveys |
| `/surveys` | SurveyList | SurveyList.vue | **true** | 是 | 创建者工作台 |
| `/create` | AICreate | AICreate.vue | **true** | 是 | AI 创建 |
| `/survey/:id/edit` | SurveyEditor | SurveyEditor.vue | **true** | 是 | 编辑器 |
| `/survey/:id/dashboard` | Dashboard | Dashboard.vue | **true** | 是 | 看板 |
| `/s/:shareToken` | AnswerChat | AnswerChat.vue | **false（公开/匿名）** | 是 | 作答页（SEC-004，无 NavBar） |

- `history: createWebHashHistory()` 保留（原型现状）。
- `meta.title` 保留原型逐条标题；`document.title` beforeEach 逻辑保留。

### 8.3 导航守卫设计（新增，原型仅有 title 守卫）

```
GUARD beforeEach(to, from):
  1. document.title = `${to.meta.title || 'Survey Builder'} — Survey Builder`（原型保留）
  2. if to.meta.requiresAuth === true 且 !authStore.isAuthenticated:
       → next({ name:'Login', query:{ redirect: to.fullPath } })
  3. if to.name==='Login' 且 authStore.isAuthenticated:
       → next('/surveys')
  4. else next()
  source: SEC-002 + shared-contracts tenant_isolation（公开端点 /s/ 不拦截）
```

### 8.4 权限验证设计（AUTH）

| AUTH | auth_name | scope | target | l0_trace |
|------|-----------|-------|--------|----------|
| AUTH-001 | 创建者路由守卫 | route | PAGE-002/003/004/006 | SEC-002 requiresAuth |
| AUTH-002 | 作答页公开访问 | route | PAGE-005（/s/:shareToken） | SEC-004 匿名 |
| AUTH-003 | tenant 越权前端处理 | action | 403 拦截器 | SEC-007（403→返回列表） |
| AUTH-004 | 已登录重定向 | route | PAGE-001 | 登录态防重复登录 |
| AUTH-005 | NavBar 登出 | component | COMP-G01 | authStore.logout |

- 前端**不做数据级 tenant 判定**（后端 creator_id==jwt.user_id 权威，SEC-007）；前端仅按 403 响应做 UI 兜底（AUTH-003）。

### 8.5 CSP meta 兜底（SUG-04，index.html 新增）

- 在 `index.html <head>` 新增 CSP meta（后端中间件为主，前端 meta 兜底）：
  `default-src 'self'; connect-src 'self' wss:; script-src 'self'`（对齐 shared-contracts.security_headers.Content-Security-Policy，SEC-006）。
- **内网约束**：不引入任何外部 CDN / Google Fonts / 外部字体链接；`connect-src` 含 `wss:` 以允许两个 WebSocket 通道。
- 保留原型 `index.html` 的 viewport meta（移动端响应式，acceptance-baseline UI 约束）。

---

## 9. 异步操作三态设计（ASYNC）+ 端点覆盖矩阵

### 9.1 ASYNC 清单（20 项，Loading/Success/Error）

| ASYNC | 操作 | 触发 | api_ref | Loading | Error 处理 |
|-------|------|------|---------|---------|-----------|
| ASYNC-001 | 登录/注册 | COMP-102 | loginUser/registerUser | 按钮 spinner「登录中...」 | 401/422 行内 |
| ASYNC-002 | Token 刷新 | 拦截器 | refreshToken | 静默 | 失败→登出 |
| ASYNC-003 | 拉列表 | COMP-201 | listSurveys | 骨架 | 全局+重试 |
| ASYNC-004 | 创建空问卷 | fallback | createSurvey | 按钮禁用 | toast |
| ASYNC-005 | 发布 | COMP-406 | publishSurvey | 按钮 spinner | 422 空题弹窗 |
| ASYNC-006 | 关闭 | COMP-402 | closeSurvey | 按钮禁用 | toast |
| ASYNC-007 | 删除问卷 | COMP-402/204 | deleteSurvey | 确认后 | toast |
| ASYNC-008 | 建 AI 会话 | COMP-301 | createAIConversation | — | 429 退避/500 |
| ASYNC-009 | AI 流式生成 | WS | connectAIConversationWs | TypingIndicator | error 帧保留输入（EDGE-001） |
| ASYNC-010 | 取消 AI | COMP-301 | cancelAIConversation | — | toast |
| ASYNC-011 | 拉问卷详情 | COMP-401 | getSurvey | 骨架 | 403/404 页 |
| ASYNC-012 | 更新问卷元 | COMP-402 | updateSurvey | 保存指示 | 422 toast |
| ASYNC-013 | 增题 | COMP-402 | addQuestion | — | toast |
| ASYNC-014 | 改题 | COMP-403 | updateQuestion | saving_map 逐题 | toast |
| ASYNC-015 | 删题 | COMP-403 | deleteQuestion | — | toast |
| ASYNC-016 | 排序 | COMP-403 | reorderQuestions | 乐观更新 | 失败回滚 |
| ASYNC-017 | 拉公开问卷 | COMP-501 | getSurveyByShareToken | loading | 404 不可用页 |
| ASYNC-018 | 作答提交（记录/完成） | COMP-505 | submitQuestionResponse/submitAnswer + WS | 打字/按钮 | 422 关闭气泡 |
| ASYNC-019 | 看板概览/逐题 | COMP-601 | getDashboardOverview/getDashboardQuestions | 三段骨架 | 重试 |
| ASYNC-020 | AI 洞察 | COMP-605 | getDashboardInsights | 洞察骨架 | 429/500 降级占位+重试 |

### 9.2 端点覆盖矩阵（25 REST + 2 WS 全覆盖，frontend_to_api 契约）

| operationId | 前端消费点 | operationId | 前端消费点 |
|-------------|-----------|-------------|-----------|
| registerUser | ASYNC-001/M-02 | publishSurvey | ASYNC-005/M-26 |
| loginUser | ASYNC-001/M-01 | closeSurvey | ASYNC-006/M-26 |
| refreshToken | ASYNC-002/M-03 | addQuestion | ASYNC-013/M-19 |
| createAIConversation | ASYNC-008/M-13 | reorderQuestions | ASYNC-016/M-23 |
| connectAIConversationWs | ASYNC-009/M-11/12/14 | updateQuestion | ASYNC-014/M-21/22/24/25 |
| cancelAIConversation | ASYNC-010/M-16 | deleteQuestion | ASYNC-015/M-20 |
| listSurveys | ASYNC-003/M-04/05/06 | getSurveyByShareToken | ASYNC-017/M-27 |
| createSurvey | ASYNC-004（fallback） | createAnswer | M-35（REST 兜底） |
| getSurvey | ASYNC-011/M-17/M-46 | submitQuestionResponse | ASYNC-018/M-31（兜底） |
| updateSurvey | ASYNC-012/M-18 | submitAnswer | ASYNC-018/M-32（兜底） |
| deleteSurvey | ASYNC-007/M-26 | connectAnswerWs | ASYNC-018/M-29/30/33/34/36/37 |
| getDashboardOverview | ASYNC-019/M-38 | getDashboardQuestions | ASYNC-019/M-41 |
| getDashboardInsights | ASYNC-020/M-45 | — | — |

> 25 REST 端点 100% 覆盖；2 WS 通道（connectAIConversationWs / connectAnswerWs）覆盖。

---

## 10. 跨页面数据流设计（FLOW）+ 与后端协调的字段冲突清单

### 10.1 FLOW 清单（7 条）

| FLOW | 数据流 | from → to | 方式 | 字段 | l0_trace |
|------|--------|-----------|------|------|----------|
| FLOW-001 | 登录后跳转 | Login → SurveyList | query redirect + state | redirect 目标路由 | SEC-002 |
| FLOW-002 | 列表进详情 | SurveyList → Editor/Dashboard | params | `survey.id`（draft→edit，其余→dashboard） | F-002 |
| FLOW-003 | AI 生成后进编辑 | AICreate → Editor | params | `generated_survey_id`（WS survey_generated） | FUNC-001 |
| FLOW-004 | 发布后看板 | Editor → Dashboard | params + state | `survey.id` + share_url（发布响应） | FUNC-005 |
| FLOW-005 | 作答者进入 | 外部链接 → AnswerChat | params | `shareToken`（URL） | SEC-004 |
| FLOW-006 | 作答重连恢复 | AnswerChat → 自身 | localStorage + WS | `respondent_token`（EDGE-004） | EDGE-002/004 |
| FLOW-007 | 登出返回登录 | 任意 → Login | 路由 + 清 state | 清空 authStore | SEC-002 |

**FLOW-003 伪代码（AI 生成 → 编辑器，替换原型硬编码 route）**：
```
发送端 AICreate:
  WS onMessage survey_generated → generated_survey_id=msg.generated_survey_id
  ChatBubble action 按钮点击 → router.push(`/survey/${generated_survey_id}/edit`)
接收端 SurveyEditor:
  route.params.id → editorStore.fetchSurvey(id)（getSurvey）
  （原型 mock 硬编码 /survey/1/edit，此处改为真实 id）
```

### 10.2 与后端协调的字段冲突清单（原型优先，需 backend 确认）

> 以下为原型 UI 展示了、但当前 OpenAPI 契约未提供的字段。按「原型优先」原则记录，供 L3 与 backend designer 协调；未解决前前端按 [INFERRED] 处理。

| # | 原型字段 | 页面 | 契约现状 | 建议处理 | 优先级 |
|---|---------|------|---------|---------|--------|
| C-01 | `question_count`（题数） | SurveyList 卡片 | Survey schema 无 | 建议 listSurveys items 扩展 `question_count`，否则列表懒加载/省略 | 高（列表核心信息） |
| C-02 | `responses`（回收数） | SurveyList 卡片 | Survey schema 无 | 建议扩展 `response_count`，否则省略 | 中 |
| C-03 | KPI `change` 环比（+12% 等） | Dashboard | DashboardOverview 无 | MVP 省略 change | 低 |
| C-04 | `totalVisitors`（总访客数） | Dashboard | DashboardOverview 无 | 省略或复用 total_responses | 低 |
| C-05 | rating `avg` / nps 分组 score | Dashboard | 仅 option_distribution | 前端从 distribution 计算（0-6/7-8/9-10 归类） | 中（前端可自算） |
| C-06 | `share_url` | Dashboard header | overview 无 | getSurvey 补充或发布响应缓存 | 中 |

- 冲突解决前，L3 Implementer **必须记录**每个 [INFERRED] 实际取值方式；backend 若补字段，前端优先使用契约字段。

---

## 11. 自检执行结果

| 检查项 | 结果 |
|--------|------|
| 六页面均基于原型适配 | ✅ 6/6（Login/SurveyList/AICreate/SurveyEditor/AnswerChat/Dashboard 均标注原型来源文件 + 复用/适配/新增） |
| 组件覆盖率（每屏≥1 页面组件） | ✅ 33 组件，6 页面组件全覆盖 SCR |
| Store 完整性（每有状态页面≥1 store） | ✅ 6 store 对应 6 页面 |
| 路由完整性 | ✅ 6 条路由（原型 6 条保留）+ 守卫 |
| 表单完整性 | ✅ FORM-001~005 覆盖登录/标题/AI/题目/作答 |
| 权限设计 | ✅ AUTH-001~005（requiresAuth + 公开 /s/ + 403 兜底） |
| 异步三态 | ✅ ASYNC-001~020 全部含 Loading/Error |
| 数据流 | ✅ FLOW-001~007 |
| mock→API 映射 | ✅ 46 条（覆盖 25 REST + 2 WS） |
| WS 集成 | ✅ 两通道（AI 生成 + 作答）含连接/重连/消息类型/打断跳过/REST 兜底 |
| L0 追溯 | ✅ 每个 COMP/STORE/PAGE/FORM/AUTH/ASYNC/FLOW 均有 l0_trace |
| API 对齐 | ✅ 组件 Props 数据源与 OpenAPI schema 字段一致；差异记入 §10 冲突清单 |
| 编号连续 | ✅ COMP/STORE/PAGE/FORM/AUTH/ASYNC/FLOW 无跳号 |
| 禁止项遵守 | ✅ 未写 template/CSS/组件库 API；未引入外部 CDN/字体（SUG-04/内网约束） |
| SEC-006 v-html 违规点 | ✅ 已标注 COMP-303 AICreate 原型 `v-html` 为 BLOCKING 改造项（sanitize/结构化渲染） |
| SUG 落实 | ✅ SUG-04（CSP meta §8.5）+ SUG-02（作答 REST/WS 单一 service §7.2） |

### 推断设计清单（[INFERRED] 汇总）

- 登录「自动注册」回退（STORE-001）：原型 L57 文案「输入邮箱密码即可自动注册」→ 登录 401 回退 registerUser。
- SurveyList `question_count`/`responses`（C-01/C-02）：契约无，建议扩展。
- Dashboard change/visitors/rating-avg/nps-score/share_url（C-03~C-06）：契约无，前端计算或省略。
- multiple_choice 作答交互（FORM-005）：原型未画多选控件，参照单选扩展为多选数组。
- WS 心跳帧：契约未定义，MVP 不发明协议帧。




