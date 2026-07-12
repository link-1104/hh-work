# 错误处理策略 - survey-platform

> 变更：survey-builder
> 层级：L1.3（错误处理策略）
> 模式：增量（L1.1 领域模型、L1.2 OpenAPI 契约已完成）
> 来源：survey-builder-api.openapi.yml / decision.md（决策 11）/ business-flow.yml / acceptance-baseline.md（EDGE + SEC + PERF）

## 概述

本文档定义 AI 原生问卷平台的分层错误处理策略。遵循 decision.md 决策 11：**FastAPI 标准 HTTP 异常 + 业务错误码**，前端统一拦截处理。错误码体系与 OpenAPI 契约的 `ErrorResponse` / `ValidationErrorResponse` schema 严格一致。

覆盖：6 类 HTTP 错误码分类、分层传播路径、10 个 EDGE 场景处理方案、AI 降级方案、统一错误响应格式。

---

## 统一错误响应格式

对照 OpenAPI 契约 `#/components/schemas/ErrorResponse` 与 `ValidationErrorResponse`。

### 标准错误响应（ErrorResponse）

用于 401 / 403 / 404 / 429 / 500 及业务错误。

```json
{
  "code": 404,
  "message": "资源不存在",
  "detail": "survey id=xxx not found"
}
```

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `code` | integer | 是 | 业务/HTTP 错误码 |
| `message` | string | 是 | 面向前端的错误消息（可直接展示） |
| `detail` | string | 否 | 错误详情（调试用，生产环境敏感信息脱敏） |

### 校验错误响应（ValidationErrorResponse，422）

FastAPI/Pydantic 请求校验失败专用，含字段级错误列表。

```json
{
  "code": 422,
  "message": "请求参数校验失败",
  "errors": [
    { "field": "email", "message": "invalid email format" }
  ]
}
```

### WebSocket 通道错误

WebSocket 不走 HTTP 状态码，通过消息帧传递错误（对照 `WSAIServerMessage` / `WSAnswerServerMessage`）：

```json
{ "type": "error", "code": 429, "message": "AI 服务繁忙，请稍后重试" }
```

---

## 错误分类体系

对照 decision.md 决策 11 的 6 类 HTTP 错误码，扩展业务语义。

| HTTP 码 | 分类 | 触发场景 | 业务语义 | OpenAPI 响应 |
|---------|------|---------|---------|-------------|
| 401 | 认证失败 | JWT 过期/无效/缺失 | 创建者需重新登录或刷新 token | `Unauthorized` |
| 403 | 授权失败 | 访问非本人资源（tenant 越权） | SEC-007 tenant 隔离拦截 | `Forbidden` |
| 404 | 资源不存在 | 问卷/题目/会话/作答不存在，或分享 token 无效/问卷未发布 | 资源缺失或不可见 | `NotFound` |
| 422 | 请求校验失败 | Pydantic 校验失败 + 业务规则拦截（空题发布、关闭后作答、未保存发布） | 请求不合法或违反业务不变量 | `ValidationError` / `ErrorResponse` |
| 429 | 限流 | AI API 限流 / 后端 AI 代理速率超限 | AI 服务繁忙，需退避重试 | `RateLimited` |
| 500 | 服务端错误 | AI 调用失败、DB 异常、未捕获异常 | 内部错误，触发降级/重试 | `InternalError` |

### 业务错误码细分（复用 HTTP 码 + detail 区分）

MVP 阶段不引入独立业务错误码空间，沿用 HTTP 码，通过 `message`/`detail` 区分具体业务语义，前端按 `code` 统一拦截、按 `message` 展示。

| 业务场景 | HTTP 码 | message 示例 | 来源 |
|---------|---------|-------------|------|
| 空题发布 | 422 | 请先添加至少一道题目 | EDGE-010 / INV-1 |
| 未保存发布 | 422 | 存在未保存的修改，请先保存 | EDGE-003 |
| 关闭后作答 | 422 | 问卷已关闭，无法提交 | EDGE-007 / INV-4 |
| 匿名标识缺失 | 422 | 需提供作答者标识 | BR-4 / SEC-003 |
| AI 限流 | 429 | AI 服务繁忙，请稍后重试 | EDGE-001 |
| AI 生成失败 | 500 | AI 生成失败，请重试 | EDGE-001 / F-survey-create n11 |

---

## 分层错误传播路径

错误自下而上传播，每层职责明确：Repository 抛领域/基础设施异常 → Service 转换为业务异常 → API 层映射为 HTTP 响应 → 前端拦截。

```mermaid
graph TD
    subgraph Backend
        REPO[Repository 层<br/>抛 DB 异常 / NotFound]
        SVC[Service 层<br/>业务规则校验 / 异常转换 / AI 降级]
        API[API 层<br/>异常处理器映射 HTTP 码]
    end
    FE[前端拦截器<br/>按 code 统一处理]

    REPO -->|IntegrityError / NoResultFound| SVC
    SVC -->|BizException code=4xx| API
    SVC -->|AI 超时/失败| API
    API -->|ErrorResponse JSON| FE
    FE -->|401 跳登录 / 422 提示 / 429 退避| FE
```

### 各层错误处理职责

| 层 | 捕获/抛出 | 转换目标 |
|----|----------|---------|
| Repository | `NoResultFound`（查无）、`IntegrityError`（唯一约束，如 email 重复）、连接异常 | 上抛，不吞异常 |
| Service | 捕获 Repository 异常 + 执行业务规则校验（BR-1~8）+ AI 调用异常 | 转换为带 `code` 的 `BizException`（404/403/422/429/500） |
| API | FastAPI 全局 `exception_handler` 捕获 `BizException` 与 `RequestValidationError` | 序列化为 `ErrorResponse`/`ValidationErrorResponse`，写入 HTTP 状态码 |
| 前端 | Axios 拦截器 + WebSocket `error` 帧处理 | 401 跳登录/刷新 token、403/404 提示、422 字段高亮、429 退避重试、500 友好兜底 |

### 典型传播示例（获取非本人问卷 → 403）

1. Repository：`SELECT survey WHERE id AND creator_id`，查无对应记录。
2. Service：区分「不存在」（404）与「存在但非本人」（403，SEC-007）；抛 `BizException(code=403)`。
3. API：全局处理器映射为 HTTP 403 + `ErrorResponse{code:403, message:"无权访问该资源"}`。
4. 前端：拦截 403，提示无权限并返回列表页。

---

## EDGE 场景错误处理方案（10 项）

### EDGE-001：AI API 调用超时（OpenAI/Claude 不可用）

- **触发**：AI 对话生成（F-survey-create n11）或看板洞察（F-dashboard n10）时 AI API 超时/不可用。
- **传播**：Service 层 AI 代理调用 → 捕获超时/连接异常 → 区分限流（429）与其他失败（500）。
- **处理**：
  - REST（dashboard/insights）：返回 429（限流）或 500（失败），`message="AI 服务繁忙，请稍后重试"`。
  - WebSocket（AI 对话）：推送 `{type: error, code: 429/500}`，**会话保持 active，`messages` 已输入内容不丢失**，前端保留输入框内容，提供「重试」按钮。
  - **重试策略**：指数退避重试（Service 层，最多 3 次，间隔 1s/2s/4s）；耗尽后返回错误由用户手动重试。
- **来源**：EDGE-001、决策 11（429/500）、PERF（AI 首字 < 3s 超时阈值）。

### EDGE-002：WebSocket 连接中断（作答中）

- **触发**：作答过程中 WS 连接断开（F-answer-submit n11）。
- **处理**：
  - 前端 WS 客户端自动重连（退避重试），重连后发送 `{type: start, respondent_token}`。
  - 服务端按 `respondent_token` 从 Redis 进度快照 + PostgreSQL `question_response` 恢复进度，推送 `{type: resume, answered[], answer_id}`。
  - 已采集回答不丢失（INV-8 / DC-6）。
- **来源**：EDGE-002、data-flow DC-6。

### EDGE-003：问卷发布后仍有未保存编辑

- **触发**：编辑器存在未保存变更时点击发布。
- **处理**：
  - 前端拦截：检测脏状态，弹窗提示「存在未保存的修改，请先保存」，阻止发布请求。
  - 后端兜底：发布端点基于已持久化数据执行，未保存变更不参与发布；若前端绕过，发布结果仅反映已存数据（无未保存内容泄漏）。
- **来源**：EDGE-003、OpenAPI PATCH /surveys/{id}（仅 draft 可编辑）。

### EDGE-004：匿名作答者关闭浏览器后重新打开

- **触发**：匿名作答者关闭浏览器后重新打开分享链接。
- **处理**：前端从 localStorage 读回 `respondent_token`，重连 WS 发送 `{type: start, respondent_token}`，服务端按 token 恢复进度（同 EDGE-002 恢复机制），返回 `{type: resume}`。token 不关联任何身份信息（SEC-003）。
- **来源**：EDGE-004、BR-5、INV-8。

### EDGE-005：并发作答同一问卷（高负载）

- **触发**：高并发提交，或作答提交与创建者关闭问卷并发。
- **处理**：提交事务内 `SELECT survey WHERE id FOR UPDATE` 行锁（DC-4），锁定后校验 `status=published`，再更新 `answer` 状态提交。冲突事务串行化执行，保证数据一致性；被关闭时拒绝提交（转 EDGE-007）。
- **来源**：EDGE-005、data-flow DC-4、SEC-005（参数化查询）。

### EDGE-006：AI 生成内容包含不当内容

- **触发**：AI 生成的题目/选项含敏感词。
- **处理**：
  - Service 层在 AI 生成结果落库前执行**敏感词过滤**，命中则标记该内容 `flagged`。
  - 落库时在 `messages`/题目结构中附审核标记，前端展示审核标记（不阻断流程，允许创建者人工修订）。
  - 严重违规内容可拦截并返回 `{type: error}` 提示重新生成。
- **来源**：EDGE-006。

### EDGE-007：问卷已关闭后作答者尝试提交

- **触发**：作答者在问卷 closed 后提交（F-answer-submit / POST /answers/{id}/submit）。
- **传播**：Service 层提交事务内（行锁）校验 `survey.status`，非 published 抛 `BizException(422)`。
- **处理**：返回 422，`message="问卷已关闭，无法提交"`（INV-7 / INV-4）；WS 通道推送 `{type: error, code: 422}`。已采集的 in_progress 数据保留。
- **来源**：EDGE-007、OpenAPI POST /answers/{id}/submit（422）。

### EDGE-008：创建者删除已有作答记录的问卷

- **触发**：DELETE /surveys/{id}，问卷已有作答数据。
- **处理**：软删除，仅 `survey.status→deleted`，不物理删除 `question`/`answer`/`question_response`（INV-3 / BR-2 / DC-5）。返回 204。数据分析查询自动排除 deleted 问卷，历史作答完整保留。
- **来源**：EDGE-008、OpenAPI DELETE /surveys/{id}（204）。

### EDGE-009：AI 生成问卷时用户取消

- **触发**：AI 对话生成中用户取消（WS `{type: cancel}` 或 POST /ai/conversations/{id}/cancel）。
- **处理**：`ai_conversation.status` active→cancelled，**已生成的题目保留在对话历史 `messages` JSONB 中**（INV-11），不落库 draft 问卷。用户可稍后从会话历史查看已生成内容。返回 200 AIConversation。
- **来源**：EDGE-009、OpenAPI POST /ai/conversations/{id}/cancel。

### EDGE-010：创建问卷时无题目就尝试发布

- **触发**：POST /surveys/{id}/publish，问卷题目数为 0。
- **传播**：Service 层发布 guard 校验 `COUNT(questions) >= 1`（DC-3），失败抛 `BizException(422)`。
- **处理**：返回 422，`message="请先添加至少一道题目"`（INV-1 / BR-1），`survey.status` 保持 draft 不变。
- **来源**：EDGE-010、OpenAPI POST /surveys/{id}/publish（422）。

---

## AI 降级方案

AI 为外部依赖（OpenAI/Claude，决策 9），需完整降级策略保障可用性。

| 场景 | 降级策略 |
|------|---------|
| AI 对话创建（生成问卷） | AI 不可用时推送 `{type: error}`，会话保持 active、输入不丢失（EDGE-001）；提供「重试」；提供「手动创建问卷」入口（POST /surveys + 题目 CRUD）作为完全 fallback，不阻断核心创建能力。 |
| AI 看板洞察（insights） | AI 不可用时返回 429/500，但**回收概览（overview）与逐题统计（questions）为纯 SQL 聚合，不依赖 AI，正常返回**，看板核心数据不受影响；洞察区域前端展示「AI 洞察暂不可用」占位。 |
| AI 限流（429） | 后端 Redis 限流计数（`ratelimit:ai:{user_id}`）+ 指数退避重试；超限返回 429 引导用户稍后重试。 |
| AI 超时 | Service 层设置调用超时（对齐 PERF：首字 < 3s、完整生成 < 30s），超时按失败处理并重试。 |

**降级核心原则**：AI 是增强能力而非唯一路径。问卷创建有手动 fallback，数据看板的核心统计（SQL 聚合）与 AI 洞察解耦，AI 故障不影响系统主链路可用。

---

## 后端决策响应

| 决策 | 响应 |
|------|------|
| BE-DIM-1 Fat Backend | AI 调用异常、限流、降级均在后端 Service 层统一处理（SEC-001），前端仅接收标准化错误响应；AI Key 不暴露，前端无直连 AI 的错误路径。 |
| 决策 11 错误策略 | 6 类 HTTP 码（401/403/404/422/429/500）+ 统一 `ErrorResponse` schema，与 OpenAPI 契约一致，前端统一拦截。 |

---

## 设计自检结果

- [x] 错误分类体系对照决策 11 全部 6 类错误码（401/403/404/422/429/500）
- [x] 统一错误响应格式对照 OpenAPI `ErrorResponse`/`ValidationErrorResponse` schema
- [x] 分层错误传播路径完整（Repository→Service→API→前端）
- [x] 覆盖全部 10 个 EDGE 场景，每个含触发/传播/处理/来源
- [x] AI 降级方案完整（对话/洞察/限流/超时，含手动 fallback）
- [x] WebSocket 通道错误格式定义（对照 WSAIServerMessage/WSAnswerServerMessage）
- [x] 业务错误码复用 HTTP 码 + message 区分，前端可统一拦截
- [x] 后端关键决策 BE-DIM-1 有对应响应
- [x] 错误码/schema 与 OpenAPI 契约一致
- [x] 中文、极简风格
