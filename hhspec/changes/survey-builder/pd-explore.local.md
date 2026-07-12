---
phase: L1_decisions_done
challenger_rounds: 2
change_name: "survey-builder"
codebase_path: "C:/Users/PC"
change_type: "greenfield"
key_decisions:
  - source: user_confirmed
    dimension: PROD-1
    answer: "AI 原生问卷平台，对标问卷星做差异化创新"
    rationale: "问卷星存在创建太手动、数据分析浅层、体验老旧、缺乏 AI 能力等痛点"
  - source: user_confirmed
    dimension: PROD-2
    answer: "核心差异 = 极简体验（Notion/Airtable 级别现代交互）"
    rationale: "用户自选的核心定位"
  - source: user_confirmed
    dimension: TECH-1
    answer: "Vue 3 + Vite + Tailwind CSS（前端）；Python FastAPI（后端）"
    rationale: "前端与现有项目一致，后端选 FastAPI 便于 AI 集成"
  - source: user_confirmed
    dimension: AI-1
    answer: "AI 全链路：AI 生成问卷 + AI 分析答案 + AI 辅助决策 + AI 对话式作答"
    rationale: "四大 AI 能力全部纳入 MVP"
  - source: user_confirmed
    dimension: UX-1
    answer: "问卷创建 = 混合模式（对话式引导 + 手动编辑 + 模板库）"
    rationale: "灵活切换，兼顾效率和灵活度"
  - source: user_confirmed
    dimension: UX-2
    answer: "作答端 = 聊天机器人式对话界面（ChatGPT 风格气泡对话）"
    rationale: "核心差异化体验，不同于传统表单"
  - source: user_confirmed
    dimension: SCOPE-1
    answer: "MVP 页面：AI 对话创建、问卷编辑器、对话式作答、数据回收看板"
    rationale: "用户勾选的四个核心页面"
  - source: user_confirmed
    dimension: AI-2
    answer: "AI 驱动 = OpenAI / Claude API"
    rationale: "调用外部大模型 API，不做本地部署"
  - source: user_confirmed
    dimension: BE-DIM-1
    answer: "Fat Backend：API 网关 + 全部业务逻辑 + 数据库操作 + AI 调用代理 + 用户认证，前端负责渲染和交互"
    rationale: "AI Key 安全红线不可暴露前端；SSE 流式响应 + 数据分析需后端统一管理"
  - source: user_confirmed
    dimension: TECH-2
    answer: "对话式作答采用 WebSocket 双向通信"
    rationale: "用户需能打断 AI / 跳过题目 / 中间状态同步，SSE 单向无法满足"
  - source: user_confirmed
    dimension: TECH-3
    answer: "认证模型：创建者 JWT 登录，作答者默认匿名（可开登录要求/白名单）"
    rationale: "对标问卷星公开问卷场景，作答门槛最低；保留企业问卷的登录作答扩展空间"
  - source: user_confirmed
    dimension: TECH-4
    answer: "PostgreSQL + JSONB 混合存储"
    rationale: "核心业务关系表，题目和答案用 JSONB；数据看板的聚合分析需要 SQL 能力；FastAPI + SQLAlchemy + PG 黄金组合"
project_tech_stack:
  frontend: "vue3-vite-tailwind"
  backend: "python-fastapi"
detected_tech_specs:
  - "注意：project.yml 不存在，技术栈基于本次对话确认，建议运行 /pd:init"
has_ui: true
prototype_dir: "prototype"
feature_map_path: "prototype/feature-map.md"
linked_features: []
requirement_ids: []
linked_prototype_snapshots:
  - page_id: login
    name: "登录页"
    file: "prototype/src/views/Login.vue"
    route: "/login"
    features: [F-001]
    hash_at_link: "sha256:e89745a856d893a0474e9e09d4777ea2f73a6da3e8165b2a014a6557531078d7"
  - page_id: survey-list
    name: "问卷列表"
    file: "prototype/src/views/SurveyList.vue"
    route: "/surveys"
    features: [F-002]
    hash_at_link: "sha256:efb19a01e9fc6eab687f63d9f4f4b303d0036b0063265075978af26e6c3e4d55"
  - page_id: ai-create
    name: "AI对话创建"
    file: "prototype/src/views/AICreate.vue"
    route: "/create"
    features: [F-003]
    hash_at_link: "sha256:28a96d42d6ad212e9b93f429c37c4e1ee348b812f41c335d0d80e9a10b9ca8dc"
  - page_id: survey-editor
    name: "问卷编辑器"
    file: "prototype/src/views/SurveyEditor.vue"
    route: "/survey/:id/edit"
    features: [F-004, F-005, F-006, F-007, F-008, F-009, F-010]
    hash_at_link: "sha256:fc6aeab8f449548cd7a5554a4a1de8768f2580ac6cc5cd09e7c93efbf54edf44"
  - page_id: survey-answer
    name: "对话式作答"
    file: "prototype/src/views/AnswerChat.vue"
    route: "/s/:shareToken"
    features: [F-011, F-012, F-013, F-014]
    hash_at_link: "sha256:3d4a89c3dd180bb9bae0bbb4b7c298f3753d07a105ab27d43668841dd01a1357"
  - page_id: dashboard
    name: "数据回收看板"
    file: "prototype/src/views/Dashboard.vue"
    route: "/survey/:id/dashboard"
    features: [F-015, F-016, F-017]
    hash_at_link: "sha256:1ab60efd9a444821a4f71a9f0f2e9b9b33ff4b2dd78c8aa2f359ca92e8e39de6"
operation_paths_file: ""
operation_paths_files: {}
proto_is_frontend: true
field_inventory_path: ""
domain_data_model_path: ""
global_field_dict_path: ""
task_manifest_path: ""
backend_inference_path: ""
backend_requirements_resolved: false
l0_mode: ""
baseline_context_path: ""
l0_breaking_changes_count: 0
content_index_path: ""
content_index_paths: {}
content_index_missing_portals: []
page_diff_summary: []
requirement_ids:
  - FUNC-001
  - FUNC-002
  - FUNC-003
  - FUNC-004
  - FUNC-005
  - FUNC-006
  - FUNC-007
  - FUNC-008
  - FUNC-009
  - FUNC-010
  - FUNC-011
  - FUNC-012
  - FUNC-013
  - FUNC-014
  - FUNC-015
open_questions: []
created_at: "2026-07-09T12:00:00+08:00"
updated_at: "2026-07-10T12:00:00+08:00"
---

## 探索进展（2026-07-10 完成）

### Phase 2: 需求探索 ✅
- 关键决策：后端 Fat Backend、WebSocket 流式、JWT+匿名认证、PostgreSQL+JSONB
- 前提假设显式化：5 条全部确认
- 退出确认：用户批准进入 L0 分析

### Phase 3: L0 分析 ✅
- er-diagram.yml：6 个实体（user, survey, question, answer, question_response, ai_conversation）
- state-machine.yml：3 个状态机，9 个转换，含 deleted 终端状态
- business-flow.yml：7 个业务流程，每流程含错误分支
- Challenger 审查：第 2 轮通过（COM-01 PASS）
- boundary-scenarios.yml + acceptance.yml：因 Python 不可用跳过（用户确认推进）
- impact.yml：greenfield 无需影响分析

### Phase 4: L1 决策 ✅
- decision.md：13 项决策 + 后端关键决策 + 前提假设
- acceptance-baseline.md：15 FUNC + 10 EDGE + 7 SEC + 5 PERF

### 产出清单
- hhspec/changes/survey-builder/er-diagram.yml
- hhspec/changes/survey-builder/state-machine.yml
- hhspec/changes/survey-builder/business-flow.yml
- hhspec/changes/survey-builder/reviews/challenger-r1.yml
- hhspec/changes/survey-builder/reviews/challenger-r2.yml
- hhspec/changes/survey-builder/decision.md
- hhspec/changes/survey-builder/acceptance-baseline.md
