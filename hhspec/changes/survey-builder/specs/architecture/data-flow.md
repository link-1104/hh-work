# 数据流设计 - survey-platform

> 变更：survey-builder
> 层级：L1.3（数据流设计）
> 模式：增量（L1.1 领域模型、L1.2 OpenAPI 契约已完成）
> 来源：domain-model.md / survey-builder-api.openapi.yml / decision.md / business-flow.yml / acceptance-baseline.md

## 概述

本文档定义 AI 原生问卷平台的端到端数据流转路径。系统采用 **Fat Backend** 架构（decision.md 决策 4 / BE-DIM-1）：Python FastAPI 承载 API 网关 + 全部业务逻辑 + 数据库操作 + AI 调用代理 + 用户认证，前端仅持有 JWT token、负责渲染与交互，不接触任何密钥（SEC-001）。

覆盖 6 条核心数据流：AI 对话创建问卷、问卷编辑保存、问卷发布、对话式作答（WebSocket 双向）、数据看板聚合查询、软删除。

---

## 分层架构

系统按四层组织，数据自上而下逐层转换，依赖单向向下。

```mermaid
graph TD
    subgraph Client[前端 Vue 3 SPA]
        UI[页面/组件]
        WS_C[WebSocket 客户端]
    end
    subgraph Backend[Fat Backend - FastAPI]
        API[API 层<br/>路由 / Pydantic 校验 / JWT 鉴权 / WS 网关]
        SVC[Service 层<br/>业务逻辑 / 聚合编排 / AI 代理 / 事务边界]
        REPO[Repository 层<br/>SQLAlchemy ORM / JSONB 读写 / 行锁]
    end
    subgraph Infra[基础设施]
        PG[(PostgreSQL<br/>关系表 + JSONB)]
        REDIS[(Redis<br/>会话 / WS 状态 / 限流)]
        AI[OpenAI / Claude API]
    end

    UI -->|HTTPS REST| API
    WS_C -->|WSS| API
    API --> SVC
    SVC --> REPO
    SVC -->|代理调用| AI
    SVC -->|读写| REDIS
    REPO -->|参数化查询 SEC-005| PG
```

### 各层职责

| 层 | 职责 | 关键约束 |
|----|------|---------|
| API 层 | 路由分发、Pydantic 请求/响应校验（422）、JWT 鉴权（401）、tenant 过滤入口（403/SEC-007）、WebSocket 网关（101 Upgrade） | 不含业务逻辑，仅编排调用 Service |
| Service 层 | 业务规则（BR-1~8）、聚合编排、状态机流转、AI API 代理调用、事务边界控制 | 唯一持有 AI Key（SEC-001）；事务由此层开启/提交/回滚 |
| Repository 层 | SQLAlchemy ORM CRUD、JSONB 字段序列化/反序列化、聚合查询、行锁（`SELECT ... FOR UPDATE`） | 所有查询参数化（SEC-005）；不含业务判断 |
| 基础设施 | PostgreSQL 持久化（关系表 + JSONB）、Redis（会话/WS 状态/限流）、外部 AI API | 单机 Docker Compose（决策 13） |

---

## 数据流 1：AI 对话创建问卷（F-survey-create）

覆盖 REST 发起会话 + WebSocket 流式生成 + AIConversation→Survey 落库。对应 FUNC-001/002、EDGE-001/009。

```mermaid
sequenceDiagram
    actor C as 创建者
    participant API as API 层
    participant SVC as AIConversationService
    participant REPO as Repository
    participant REDIS as Redis
    participant AI as OpenAI/Claude API
    participant PG as PostgreSQL

    C->>API: POST /ai/conversations {prompt}
    API->>API: JWT 鉴权（401）+ Pydantic 校验（422）
    API->>SVC: createConversation(user_id, prompt)
    SVC->>REPO: insert ai_conversation(status=active, messages=[])
    REPO->>PG: INSERT ai_conversation (messages JSONB)
    SVC-->>API: AIConversation{id}
    API-->>C: 201 {id}

    C->>API: WS CONNECT /ws/ai/conversations/{id}
    API->>API: 握手 JWT 鉴权（401）+ 校验会话归属（404）
    API->>REDIS: 注册 WS 连接状态 conv:{id}
    Note over API,AI: 双向流式：反问澄清 → 生成 → 确认
    C->>API: {type: user_message, content}
    API->>SVC: sendMessage(conv_id, content)
    SVC->>REPO: append messages JSONB (user 消息)
    SVC->>AI: 代理调用（携带 AI Key，SEC-001）
    AI-->>SVC: 流式 token
    SVC-->>C: {type: clarify} / {type: token}（首字 < 3s，PERF）
    SVC->>REPO: append messages JSONB (assistant 消息)
    C->>API: {type: confirm}
    SVC->>SVC: 开启事务
    Note over SVC,PG: Transaction Boundary（tx_boundary: true）
    SVC->>REPO: UPDATE ai_conversation SET status=completed, generated_survey_id
    SVC->>REPO: INSERT survey(status=draft) + INSERT questions[] (JSONB)
    REPO->>PG: 事务提交
    SVC-->>C: {type: survey_generated, generated_survey_id, survey}
    API->>REDIS: 清理 WS 连接状态
```

### 数据转换路径

1. `prompt`（前端文本）→ Pydantic `AIConversationCreate` → `ai_conversation.messages` JSONB 追加。
2. AI 流式响应 `token` → 前端逐字渲染；完整回复 → `messages` JSONB 持久化（`AIMessage{role, content, created_at}`）。
3. 确认生成 → 单事务内：`ai_conversation` 状态 active→completed + 新建 `survey`(draft) + 批量 `question`（`options`/`skip_logic`/`validation_rules` 均写入 JSONB）+ 回填 `generated_survey_id`。
4. 异常：AI 超时 → `{type: error, code: 429/500}`，会话保持 active，`messages` 已输入内容不丢失（EDGE-001）；用户取消 → active→cancelled，已生成题目保留于 `messages`（EDGE-009，见 error-strategy.md）。

---

## 数据流 2：问卷编辑保存（F-survey-edit）

对应 FUNC-003/004、EDGE-003。编辑保存为事务边界（`tx_boundary: true`），保证 Survey 聚合与 Question 集合整体一致。

```mermaid
sequenceDiagram
    actor C as 创建者
    participant API as API 层
    participant SVC as SurveyService
    participant REPO as Repository
    participant PG as PostgreSQL

    C->>API: GET /surveys/{id}
    API->>SVC: getSurvey(user_id, id)
    SVC->>REPO: select survey + questions（tenant 过滤 SEC-007）
    REPO->>PG: SELECT survey JOIN questions（JSONB 反序列化）
    alt 非本人问卷
        SVC-->>API: 403 Forbidden
    end
    SVC-->>C: 200 SurveyWithQuestions

    C->>API: PATCH /surveys/{id} 或 题目 CRUD/reorder
    API->>API: Pydantic 校验（422）
    API->>SVC: updateSurvey / addQuestion / reorderQuestions
    SVC->>SVC: 开启事务
    Note over SVC,PG: Transaction Boundary（聚合整体保存）
    SVC->>REPO: UPDATE survey / UPSERT questions (JSONB) / 批量更新 sort_order
    REPO->>PG: 事务提交（失败整体回滚）
    SVC-->>C: 200 更新结果
```

### 数据一致性点

- **聚合整体保存**：`reorderQuestions` 批量更新全部题目的 `sort_order`，在单事务内整体提交，避免排序中间态（对应 domain-model INV，Survey 聚合一致性边界）。
- **草稿约束**：核心内容编辑仅 draft 状态允许（EDGE-003），Service 层校验状态后再进入事务。

---

## 数据流 3：问卷发布（F-survey-publish）

对应 FUNC-005、EDGE-010、SEC-004。核心一致性点：发布 guard `has_questions`。

```mermaid
sequenceDiagram
    actor C as 创建者
    participant API as API 层
    participant SVC as SurveyService
    participant REPO as Repository
    participant PG as PostgreSQL

    C->>API: POST /surveys/{id}/publish
    API->>SVC: publish(user_id, id)
    SVC->>REPO: select survey + count(questions)（tenant 过滤）
    REPO->>PG: SELECT + COUNT questions
    alt 题目数 = 0（EDGE-010）
        SVC-->>C: 422 "请先添加至少一道题目"
    else has_questions 通过
        SVC->>SVC: 生成随机不可枚举 share_token（SEC-004）
        SVC->>REPO: UPDATE survey SET status=published, share_token
        REPO->>PG: 事务提交
        SVC-->>C: 200 SurveyPublishResponse{share_token, share_url}
    end
```

### 数据一致性点（INV-1 / BR-1）

发布 guard 在 Service 层强制校验：`COUNT(question WHERE survey_id) >= 1`。空题问卷（EDGE-010）在状态流转前被拦截，`survey.status` 不变，返回 422。`share_token` 使用密码学随机数生成，不可枚举（SEC-004），存入 `survey` 表并拼接分享 URL 返回。

---

## 数据流 4：对话式作答（F-answer-submit，WebSocket 双向）

覆盖 FUNC-008/009/010/011/012、EDGE-002/004/005/007。WebSocket 逐题推送 + 作答 + 落库 QuestionResponse + 断线重连恢复。

```mermaid
sequenceDiagram
    actor R as 作答者（匿名/登录）
    participant API as API 层（WS 网关）
    participant SVC as AnswerService
    participant REPO as Repository
    participant REDIS as Redis
    participant PG as PostgreSQL

    R->>API: GET /s/{shareToken}
    API->>SVC: getByShareToken（仅 published，否则 404）
    SVC-->>R: 200 PublicSurvey

    R->>API: POST /answers {share_token, respondent_token}
    API->>SVC: createAnswer（BR-4: token 或 user_id 至少其一）
    SVC->>REPO: INSERT answer(status=in_progress)
    REPO->>PG: INSERT answer
    SVC-->>R: 201 Answer{id}

    R->>API: WS CONNECT /ws/answer/{shareToken}（匿名可访问）
    R->>API: {type: start, respondent_token}
    API->>REDIS: 查询 WS 会话状态 answer:{respondent_token}
    alt 断线重连（EDGE-002/004）
        SVC->>REPO: 按 respondent_token 查已答 question_response
        REPO->>PG: SELECT question_response WHERE answer_id
        SVC-->>R: {type: resume, answered[], answer_id}
    end
    loop 逐题作答（< 500ms/题 PERF）
        SVC-->>R: {type: question}（下一题定义）
        R->>API: {type: answer, question_id, value, response_time_ms}
        SVC->>REPO: UPSERT question_response (value JSONB)
        REPO->>PG: INSERT/UPDATE question_response
        SVC->>REDIS: 更新进度快照 answer:{respondent_token}
        opt 跳过/打断（FUNC-009）
            R->>API: {type: skip / interrupt}
        end
    end
    R->>API: {type: submit}
    SVC->>SVC: 开启事务 + 行锁（EDGE-005）
    Note over SVC,PG: Transaction Boundary：SELECT survey FOR UPDATE
    SVC->>REPO: 校验 survey.status=published（否则 422 EDGE-007）
    SVC->>REPO: UPDATE answer SET status=completed, completed_at
    REPO->>PG: 事务提交
    SVC-->>R: {type: completed}
    API->>REDIS: 清理 WS 会话状态
```

### 数据转换路径

1. `PublicSurvey` 公开视图：仅暴露作答所需字段（title/description/questions），过滤创建者敏感信息（SEC-007）。
2. 逐题回答：`{question_id, value, response_time_ms}` → `question_response`，`value` 写入 JSONB（多选为数组，单选/文本/评分为标量）。
3. 进度快照：每次作答后写 Redis（key=`answer:{respondent_token}`），断线重连时优先读 Redis，缺失则回源 PostgreSQL `question_response`，保证已答不丢失（EDGE-002/004、INV-8）。
4. 提交完成：in_progress→completed，同时用行锁校验问卷仍为 published（详见并发一致性点）。

---

## 数据流 5：数据看板聚合查询（F-dashboard）

对应 FUNC-013/014/015、SEC-007、EDGE-001。PostgreSQL 聚合 + JSONB 提取 + AI 洞察代理。

```mermaid
sequenceDiagram
    actor C as 创建者
    participant API as API 层
    participant SVC as DashboardService
    participant REPO as Repository
    participant AI as OpenAI/Claude API
    participant PG as PostgreSQL

    C->>API: GET /surveys/{id}/dashboard/overview
    API->>SVC: getOverview(user_id, id)（tenant 过滤 SEC-007）
    SVC->>REPO: 聚合查询 answer（COUNT/AVG）
    REPO->>PG: SELECT COUNT/AVG GROUP BY status（< 2s，100 条 PERF）
    SVC-->>C: 200 DashboardOverview{回收数/完成率/平均耗时}

    C->>API: GET /surveys/{id}/dashboard/questions
    SVC->>REPO: 逐题聚合（JSONB value 提取 + 分组统计）
    REPO->>PG: SELECT + jsonb 展开统计选项占比
    SVC-->>C: 200 DashboardQuestionsResponse{option_distribution}

    C->>API: GET /surveys/{id}/dashboard/insights
    SVC->>REPO: 拉取聚合结果作为 AI 输入
    SVC->>AI: 代理调用生成洞察（AI Key SEC-001）
    alt AI 限流/失败（EDGE-001）
        SVC-->>C: 429 / 500（见 error-strategy.md）
    else 成功
        SVC-->>C: 200 DashboardInsights{anomalies/key_findings/suggestions}
    end
```

### JSONB 聚合路径

- **回收概览**：对 `answer` 表按 `status` 分组 `COUNT`（total/completed/abandoned）与 `AVG(completed_at - started_at)`，纯关系聚合。
- **逐题统计**：对 `question_response.value`（JSONB）按题型提取——选择题用 `jsonb_array_elements` 展开多选值后 `GROUP BY` 统计选项占比；文本题抽样返回样本；评分/NPS 计算分布。
- **AI 洞察**：将聚合结果结构化后由 Service 层代理调用 AI API，仅创建者可见（SEC-007 / BR-8）。

---

## 数据流 6：软删除（F-survey-delete，EDGE-008）

对应 FUNC-007、EDGE-008、INV-3、BR-2。软删除保留问卷、题目及关联作答数据。

```mermaid
sequenceDiagram
    actor C as 创建者
    participant API as API 层
    participant SVC as SurveyService
    participant REPO as Repository
    participant PG as PostgreSQL

    C->>API: DELETE /surveys/{id}
    API->>SVC: delete(user_id, id)（tenant 过滤 SEC-007）
    SVC->>SVC: 校验状态 ∈ {draft, closed}
    SVC->>REPO: UPDATE survey SET status=deleted
    REPO->>PG: 仅更新状态位，不物理删除
    Note over REPO,PG: question / answer / question_response 全部保留
    SVC-->>C: 204 No Content
```

### 数据一致性点（INV-3 / BR-2）

软删除仅将 `survey.status` 置为 `deleted`，不级联物理删除 `question`、`answer`、`question_response`。数据分析子域（AN）后续查询自动排除 `status=deleted` 的问卷，但历史作答数据在库中完整保留，支持审计与恢复。

---

## JSONB 字段读写路径汇总

| 字段 | 所属实体 | 写入路径 | 读取路径 |
|------|---------|---------|---------|
| `question.options` | Question | AI 生成落库 / 题目 CRUD → Repository 序列化 | 编辑器详情、作答推送、逐题统计展开 |
| `question.skip_logic` | Question | 题目 CRUD → JSONB | 作答引擎驱动逐题跳转判断 |
| `question.validation_rules` | Question | 题目 CRUD → JSONB | 作答时单题值校验 |
| `question_response.value` | QuestionResponse | WS `answer` 消息 → UPSERT JSONB（多选数组/标量） | 看板逐题聚合（`jsonb_array_elements`） |
| `ai_conversation.messages` | AIConversation | 对话每轮追加 `AIMessage`（user/assistant） | 会话恢复、取消保留题目（EDGE-009） |
| `survey.settings` | Survey | 问卷 CRUD → JSONB（登录要求/白名单等扩展） | 作答权限判定 |

写入统一由 Repository 层通过 SQLAlchemy 的 JSONB 类型序列化，读取时反序列化为 Python dict/list，聚合查询使用 PostgreSQL 原生 JSONB 操作符与函数（保证聚合性能，决策 7）。

---

## 关键数据一致性点

| 编号 | 一致性点 | 机制 | 来源 |
|------|---------|------|------|
| DC-1 | AI 生成落库 | 单事务：ai_conversation→completed + 新建 survey(draft) + questions 批量插入 | F-survey-create n7→n8、tx_boundary |
| DC-2 | 编辑保存 | Survey 聚合与 Question 集合单事务整体提交，失败整体回滚 | F-survey-edit、INV Survey 聚合 |
| DC-3 | 发布 guard | Service 层强制 `COUNT(questions) >= 1`，空题拦截返回 422 | INV-1、BR-1、EDGE-010 |
| DC-4 | 并发作答行锁 | 提交时 `SELECT survey FOR UPDATE` 行锁，防止关闭/提交竞态 | EDGE-005、EDGE-007 |
| DC-5 | 软删除保留数据 | 仅更新 status 位，不物理删除关联作答 | INV-3、BR-2、EDGE-008 |
| DC-6 | 断线进度不丢失 | Redis 进度快照 + PostgreSQL question_response 双保险恢复 | EDGE-002、EDGE-004、INV-8 |
| DC-7 | 关闭后拒答 | 行锁内校验 survey.status=published，closed 返回 422 | INV-7、EDGE-007 |

### DC-4 并发作答行锁（EDGE-005）详解

高并发下多个作答者同时提交，或作答者提交与创建者关闭问卷并发时，通过 PostgreSQL 行锁保证一致性：提交事务内先 `SELECT * FROM survey WHERE id = :id FOR UPDATE`，锁定问卷行后校验 `status=published`，再更新 `answer` 状态并提交。若问卷已被关闭（closed），事务内读到最新状态并拒绝提交（422，EDGE-007）。

---

## Redis 使用点

MVP 单机 Docker Compose 部署（决策 13），Redis 承担三类职责：

| 用途 | Key 模式 | 说明 |
|------|---------|------|
| WebSocket AI 会话状态 | `conv:{conversation_id}` | AI 对话通道连接注册与生命周期，断连清理 |
| WebSocket 作答进度快照 | `answer:{respondent_token}` | 作答进度缓存，断线重连优先读取，回源 PostgreSQL 兜底（EDGE-002/004） |
| AI API 限流计数 | `ratelimit:ai:{user_id}` | AI 代理调用速率控制，超限返回 429（EDGE-001，见 error-strategy.md 限流章节） |

Redis 为性能与状态加速层，非唯一数据源：作答进度、会话历史等关键数据均以 PostgreSQL 为准，Redis 失效时可从库回源，不影响数据完整性。

---

## 后端决策响应（BE-DIM-1）

| 决策 | 响应 |
|------|------|
| BE-DIM-1 Fat Backend | 全部数据流的业务逻辑、DB 操作、AI 代理调用均在 Service 层完成；AI Key 仅 Service 层持有（SEC-001），前端只经 REST/WSS 交互并持有 JWT，不接触密钥。OpenAPI 25 端点覆盖全部业务端点与 AI 代理端点（/ai/conversations、/ws/ai/conversations、dashboard/insights），无前端直连外部 AI 的路径。 |

---

## 设计自检结果

- [x] 覆盖 6 条核心数据流（AI 创建、编辑、发布、作答、看板、软删除）
- [x] 分层架构清晰（API→Service→Repository→PostgreSQL/Redis），Fat Backend
- [x] 每条数据流含正常路径与异常分支
- [x] JSONB 读写路径完整（6 个 JSONB 字段）
- [x] 关键数据一致性点 7 项（含发布 guard、软删除、并发行锁 EDGE-005）
- [x] Redis 使用点 3 类（AI 会话/作答进度/限流）
- [x] 序列图参与者与领域子域一致（SM/AE/AN）
- [x] 事务边界标注（DC-1 AI 落库、DC-2 编辑、DC-4 提交行锁）
- [x] 后端关键决策 BE-DIM-1 有对应响应
- [x] 与 OpenAPI 契约端点/schema 命名一致
