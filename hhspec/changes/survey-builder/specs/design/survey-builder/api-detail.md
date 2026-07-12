---
title: "survey-platform API 详细设计"
module: "survey-builder"
version: "1.0"
date: "2026-07-11"
author: "l2_backend_designer"
status: "draft"
---

# survey-platform API 详细设计

> 变更：survey-builder（AI 原生问卷平台 survey-platform）
> 技术栈：Python FastAPI + SQLAlchemy + PostgreSQL/JSONB + Redis
> 依据：survey-builder-api.openapi.yml（25 端点权威）/ domain-model.md / data-flow.md / error-strategy.md / state-machine.yml / shared-contracts.yml
> 粒度：伪代码级，不写可运行 FastAPI/SQLAlchemy 语法；RM-NNN 引用 data-detail.md；错误码沿用 HTTP 码（决策 11）
> 覆盖：25 端点 + 2 WebSocket 通道 + 10 EDGE + 7 SEC + 5 PERF

---

## 0. 横切关注点（Cross-Cutting Concerns）

所有端点共享以下中间件/依赖注入链，各端点 STEP 不再重复描述，仅在偏离时标注。

### 0.1 JWT 鉴权（401，SEC-002）
- FastAPI 依赖 `require_auth`：解析 `Authorization: Bearer <jwt>`，验签+过期校验（access_token ≤ 24h）。失败抛 401。
- 公开端点（`security: []`）：registerUser/loginUser/refreshToken/getSurveyByShareToken/connectAnswerWs 不注入。
- 可选鉴权端点（`{}` + BearerAuth）：createAnswer/submitQuestionResponse/submitAnswer 用 `optional_auth`，有 token 则解析 user_id 关联，无则匿名（FUNC-012）。
- WS 握手鉴权见 §WS-A/§WS-B。

### 0.2 tenant 过滤（403/404，SEC-007）
- 创建者侧端点（shared-contracts tenant_isolation.applies_to）Service 层强制 `creator_id == jwt.user_id`。
- 判定顺序：先 RM-011/RM-061 查资源存在性 → 不存在返回 404；存在但 `creator_id≠jwt.user_id` 返回 403（not_found_vs_forbidden）。等价实现：RM-012/RM-062 带 tenant 查询 + RM-011/061 存在性区分。

### 0.3 CSP/安全响应头中间件（SUG-04，SEC-006）
- FastAPI 全局中间件 `SecurityHeadersMiddleware` 对所有 HTTP 响应注入 shared-contracts.security_headers：
  `Content-Security-Policy: default-src 'self'; connect-src 'self' wss:; script-src 'self'`、`X-Content-Type-Options: nosniff`、`X-Frame-Options: DENY`、`Strict-Transport-Security: max-age=63072000`（生产 HTTPS）、`Referrer-Policy: strict-origin-when-cross-origin`。
- WS 升级响应同源校验（Origin 白名单）。

### 0.4 AI 限流（429，Redis，EDGE-001）
- AI 代理端点（createAIConversation 后的 WS 生成、getDashboardInsights）调用前经 `ai_rate_limiter`：Redis `ratelimit:ai:{user_id}` 计数窗口，超限抛 429（`message="AI 服务繁忙，请稍后重试"`）。
- 指数退避重试在 Service 层（最多 3 次，间隔 1s/2s/4s），耗尽后返回 429/500（error-strategy EDGE-001）。

### 0.5 行锁并发控制（DC-4/DC-7，EDGE-005）
- 作答提交（submitAnswer / WS submit）与关闭问卷（closeSurvey）在事务内 `RM-018 select_survey_for_update`（`SELECT survey FOR UPDATE`），锁内校验 status，避免关闭/提交竞态（TX-004/TX-007）。

### 0.6 软删除语义（INV-3/BR-2）
- 删除仅置 `status=deleted`（RM-015），不物理删除关联 question/answer/question_response（EDGE-008）。列表/看板查询默认排除 deleted。

### 0.7 统一错误响应（决策 11）
- 校验失败（Pydantic）→ ValidationErrorResponse `{code:422, message, errors[{field,message}]}`。
- 业务/HTTP 异常 → ErrorResponse `{code, message, detail?}`。
- 业务 422 message 取自 shared-contracts.error_contract.business_422_discriminator（SUG-01）。
- WS 错误 → `{type:error, code, message}` 帧。

---

## 1. 端点详细设计（25 端点）

> 每端点四部分：入参验证（V-NNN）/业务逻辑（STEP-NN）/出参构造/错误码映射。

---

### 认证子域（User）

#### E01. registerUser — POST /auth/register（201）

**入参验证**（RegisterRequest）
- V-001 `email`：必填，string，format email，maxLength 254（OpenAPI RegisterRequest）。
- V-002 `password`：必填，string，minLength 8，maxLength 128（SEC-002 密码强度下限）。
- V-003 `nickname`：可选，string，maxLength 50。

**业务逻辑**
- STEP-01 Pydantic 校验（V-001~003），失败 422。
- STEP-02 RM-001 `get_user_by_email` 查重；已存在 → 422（`message="邮箱已被注册"`）。
- STEP-03 Service 层对 password 做哈希（bcrypt/argon2，MAP-002），不落明文（INV-9/SEC-002）。
- STEP-04 RM-002 `insert_user` 新建用户。
- STEP-05 签发 access_token（≤24h）+ refresh_token（≤7d），组装 AuthTokenResponse（MAP-003）。

**出参构造**（AuthTokenResponse）
- access_token/refresh_token/token_type='Bearer'/expires_in(≤86400)/user（MAP-001，剔除 password_hash）。

**错误码映射**
| 码 | 触发 | message |
|----|------|---------|
| 422 | 字段校验失败 | 请求参数校验失败（errors[]） |
| 422 | email 重复 | 邮箱已被注册（业务 422，detail 区分） |
| 500 | DB/哈希异常 | 服务器内部错误 |

---

#### E02. loginUser — POST /auth/login（200）

**入参验证**（LoginRequest）
- V-004 `email`：必填，string，format email。
- V-005 `password`：必填，string，minLength 8，maxLength 128。

**业务逻辑**
- STEP-01 Pydantic 校验（V-004~005），失败 422。
- STEP-02 RM-001 按 email 查用户；不存在 → 401（不区分「用户不存在/密码错」，防枚举 SEC-002）。
- STEP-03 校验 password 哈希匹配（`authenticate()`）；不匹配 → 401。
- STEP-04 签发 access/refresh token，组装 AuthTokenResponse（MAP-003）。

**出参构造**：同 E01（MAP-003）。

**错误码映射**
| 码 | 触发 | message |
|----|------|---------|
| 401 | 凭据错误（用户不存在或密码不符） | 邮箱或密码错误 |
| 422 | 字段校验失败 | 请求参数校验失败 |
| 500 | DB 异常 | 服务器内部错误 |

---

#### E03. refreshToken — POST /auth/refresh（200）

**入参验证**（RefreshRequest）
- V-006 `refresh_token`：必填，string 非空。

**业务逻辑**
- STEP-01 Pydantic 校验（V-006），失败 422。
- STEP-02 验签 refresh_token + 过期校验（≤7d）；无效/过期 → 401（SEC-002）。
- STEP-03 RM-003 `get_user_by_id`（token 载荷 user_id）确认用户仍存在；不存在 → 401。
- STEP-04 签发新 access_token（≤24h），组装 AuthTokenResponse（refresh_token 可轮换或复用）。

**出参构造**：AuthTokenResponse（MAP-003）。

**错误码映射**
| 码 | 触发 | message |
|----|------|---------|
| 401 | refresh_token 无效/过期 | 登录已过期，请重新登录 |
| 422 | 字段缺失 | 请求参数校验失败 |
| 500 | 内部异常 | 服务器内部错误 |

---

### AI 对话子域（SM）

#### E04. createAIConversation — POST /ai/conversations（201）

**入参验证**（AIConversationCreate）
- V-007 `prompt`：必填，string，minLength 1，maxLength 4000。

**业务逻辑**
- STEP-01 JWT 鉴权（§0.1），失败 401。
- STEP-02 AI 限流检查（§0.4 `ratelimit:ai:{user_id}`），超限 429。
- STEP-03 Pydantic 校验（V-007），失败 422。
- STEP-04 RM-060 `insert_conversation`（status=active，messages=[]），MAP-018 将 prompt 追加为首条 `{role:user}` 消息（RM-063）。
- STEP-05 在 Redis 注册会话状态 `conv:{id}`（data-flow Redis 使用点）。
- STEP-06 返回会话 id，后续 WS 生成（E05）。

**出参构造**（AIConversation，MAP-019）：id/user_id/messages/generated_survey_id(null)/status(active)/created_at。

**错误码映射**
| 码 | 触发 | message |
|----|------|---------|
| 401 | 未认证 | 未认证或登录已过期 |
| 422 | prompt 校验失败 | 请求参数校验失败 |
| 429 | AI 限流 | AI 服务繁忙，请稍后重试（业务 429） |
| 500 | DB 异常 | 服务器内部错误 |

---

#### E05. connectAIConversationWs — GET WS /ws/ai/conversations/{id}（101）

详见 §WS-A（WebSocket AI 通道详设）。摘要：
- **入参验证** V-008 path `id`：uuid。
- **握手鉴权**：`Authorization: Bearer` 或首帧 `{type:auth, token}`，失败 401 关闭。
- **业务逻辑**：校验会话归属（RM-062，非本人 404 关闭）→ Redis 注册 `conv:{id}` → 双向流式（clarify/token/survey_generated）→ confirm 触发 TX-001 落库。
- **错误码**：401（握手鉴权失败）/404（会话不存在或非本人）/500；通道内错误走 `{type:error, code:429/500}`（EDGE-001）。

---

#### E06. cancelAIConversation — POST /ai/conversations/{id}/cancel（200）

**入参验证**
- V-009 path `id`：uuid（ConversationIdParam）。

**业务逻辑**
- STEP-01 JWT 鉴权，失败 401。
- STEP-02 RM-061 查会话存在性；不存在 → 404。
- STEP-03 tenant 校验 `user_id==jwt.user_id`（§0.2）；非本人 → 403。
- STEP-04 状态守卫：仅 active 可 cancel（state-machine ai_conversation.cancel）；非 active → 422（`message="会话状态不允许取消"`）。
- STEP-05 RM-064 `update_conversation_status(active→cancelled)`；已生成题目保留在 messages（INV-11/EDGE-009），不落库 draft。

**出参构造**（AIConversation，MAP-019）：status=cancelled，messages 含已生成内容。

**错误码映射**
| 码 | 触发 | message |
|----|------|---------|
| 401 | 未认证 | 未认证或登录已过期 |
| 403 | 非本人会话 | 无权访问该资源 |
| 404 | 会话不存在 | 资源不存在 |
| 422 | 状态非 active | 会话状态不允许取消 |
| 500 | 内部异常 | 服务器内部错误 |

---

### 问卷 CRUD 子域（SM）

#### E07. listSurveys — GET /surveys（200）

**入参验证**（query）
- V-010 `page`：可选 integer，minimum 1，default 1。
- V-011 `page_size`：可选 integer，minimum 1，maximum 100，default 20。
- V-012 `search`：可选 string，maxLength 100。
- V-013 `status`：可选，enum SurveyStatus（draft/published/closed/deleted）。

**业务逻辑**
- STEP-01 JWT 鉴权，失败 401。
- STEP-02 Pydantic 校验（V-010~013），失败 422。
- STEP-03 RM-013 `list_surveys_by_creator(creator_id=jwt.user_id, search, status, page, page_size)`（SEC-007 tenant 过滤；未显式筛 deleted 时排除 deleted）。
- STEP-04 组装分页响应（MAP-010）。

**出参构造**（SurveyListResponse）：items[](MAP-005) + total_count + page + page_size。

**错误码映射**
| 码 | 触发 | message |
|----|------|---------|
| 401 | 未认证 | 未认证或登录已过期 |
| 422 | 分页/筛选参数非法 | 请求参数校验失败 |
| 500 | 查询异常 | 服务器内部错误 |

---

#### E08. createSurvey — POST /surveys（201）

**入参验证**（SurveyCreate）
- V-014 `title`：必填，string，minLength 1，maxLength 200。
- V-015 `description`：可选，string，maxLength 2000。
- V-016 `deadline`：可选，date-time。
- V-017 `allow_anonymous`：可选，boolean，default true。
- V-018 `settings`：可选，object（CV-006）。

**业务逻辑**
- STEP-01 JWT 鉴权，失败 401。
- STEP-02 Pydantic 校验（V-014~018），失败 422。
- STEP-03 CV-006 校验 settings 结构（whitelist email 格式等）。
- STEP-04 RM-010 `insert_survey`（creator_id=jwt.user_id，status=draft，MAP-004）。

**出参构造**（Survey，MAP-005）：status=draft，creator_id 由 JWT 注入。

**错误码映射**
| 码 | 触发 | message |
|----|------|---------|
| 401 | 未认证 | 未认证或登录已过期 |
| 422 | 字段/settings 校验失败 | 请求参数校验失败 |
| 500 | 内部异常 | 服务器内部错误 |

---

#### E09. getSurvey — GET /surveys/{id}（200）

**入参验证**
- V-019 path `id`：uuid（SurveyIdParam）。

**业务逻辑**
- STEP-01 JWT 鉴权，失败 401。
- STEP-02 RM-011 查存在性；不存在 → 404。
- STEP-03 tenant 校验（§0.2）；非本人 → 403。
- STEP-04 RM-020 `get_survey_with_questions`（题目按 sort_order）。

**出参构造**（SurveyWithQuestions，MAP-007）：survey + questions[]（含 validation_rules._moderation 徽标 SUG-05）。

**错误码映射**
| 码 | 触发 | message |
|----|------|---------|
| 401 | 未认证 | 未认证或登录已过期 |
| 403 | 非本人问卷 | 无权访问该资源 |
| 404 | 问卷不存在 | 资源不存在 |
| 500 | 查询异常 | 服务器内部错误 |

---

#### E10. updateSurvey — PATCH /surveys/{id}（200）

**入参验证**（SurveyUpdate，字段均可选）
- V-020 path `id`：uuid。
- V-021 `title`：可选，minLength 1，maxLength 200。
- V-022 `description`：可选，maxLength 2000。
- V-023 `deadline`：可选，date-time，nullable（可显式置 null）。
- V-024 `allow_anonymous`：可选，boolean。
- V-025 `settings`：可选，object（CV-006）。

**业务逻辑**
- STEP-01 JWT 鉴权，失败 401。
- STEP-02 Pydantic 校验，失败 422。
- STEP-03 RM-011 存在性 → 404；tenant 校验 → 403。
- STEP-04 状态守卫：核心内容编辑仅 draft 允许（EDGE-003）；非 draft 修改核心字段 → 422（`message="存在未保存的修改，请先保存"` 或 `"已发布问卷不可编辑核心内容"`，business_422_discriminator.unsaved_publish 关联）。
- STEP-05 TX-002 RM-014 `update_survey`（PATCH 语义，仅更新出现字段，MAP-006）。

**出参构造**（Survey，MAP-005）。

**错误码映射**
| 码 | 触发 | message |
|----|------|---------|
| 401 | 未认证 | 未认证或登录已过期 |
| 403 | 非本人问卷 | 无权访问该资源 |
| 404 | 问卷不存在 | 资源不存在 |
| 422 | 字段校验失败 | 请求参数校验失败 |
| 422 | 非 draft 编辑核心内容 | 已发布问卷不可编辑核心内容（EDGE-003） |
| 500 | 内部异常 | 服务器内部错误 |

---

#### E11. deleteSurvey — DELETE /surveys/{id}（204）

**入参验证**
- V-026 path `id`：uuid。

**业务逻辑**
- STEP-01 JWT 鉴权，失败 401。
- STEP-02 RM-011 存在性 → 404；tenant 校验 → 403。
- STEP-03 状态守卫：仅 status ∈ {draft, closed} 可删除（state-machine survey.delete，INV-2）；published/deleted → 422（`message="当前状态不可删除"`）。
- STEP-04 TX-005 RM-015 软删除（status→deleted），不物理删除 question/answer/question_response（EDGE-008/INV-3/BR-2）。

**出参构造**：204 No Content（无响应体）。

**错误码映射**
| 码 | 触发 | message |
|----|------|---------|
| 401 | 未认证 | 未认证或登录已过期 |
| 403 | 非本人问卷 | 无权访问该资源 |
| 404 | 问卷不存在 | 资源不存在 |
| 422 | 状态不可删除（published） | 当前状态不可删除 |
| 500 | 内部异常 | 服务器内部错误 |

---

#### E12. publishSurvey — POST /surveys/{id}/publish（200）

**入参验证**
- V-027 path `id`：uuid。

**业务逻辑**
- STEP-01 JWT 鉴权，失败 401。
- STEP-02 RM-011 存在性 → 404；tenant 校验 → 403。
- STEP-03 状态守卫：仅 draft 可发布（state-machine survey.publish）；非 draft → 422。
- STEP-04 **发布 guard**（TX-003）：RM-016 `count_questions_by_survey >= 1`；为 0 → 422（`message` = business_422_discriminator.empty_publish "请先添加至少一道题目"，EDGE-010/INV-1）。
- STEP-05 生成密码学随机不可枚举 share_token（16~64 字符，SEC-004）。
- STEP-06 RM-019 `publish_survey`（status→published + 写 share_token），事务提交。

**出参构造**（SurveyPublishResponse，MAP-009）：survey + share_token + share_url（base_url + /s/ + token）。

**错误码映射**
| 码 | 触发 | message |
|----|------|---------|
| 401 | 未认证 | 未认证或登录已过期 |
| 403 | 非本人问卷 | 无权访问该资源 |
| 404 | 问卷不存在 | 资源不存在 |
| 422 | 状态非 draft | 当前状态不可发布 |
| 422 | 无题目发布 | 请先添加至少一道题目（EDGE-010，business_422） |
| 500 | 内部异常 | 服务器内部错误 |

---

#### E13. closeSurvey — POST /surveys/{id}/close（200）

**入参验证**
- V-028 path `id`：uuid。

**业务逻辑**
- STEP-01 JWT 鉴权，失败 401。
- STEP-02 RM-011 存在性 → 404；tenant 校验 → 403。
- STEP-03 TX-007 行锁：RM-018 `select_survey_for_update`（避免与作答提交竞态 DC-4/EDGE-005）。
- STEP-04 状态守卫：仅 published 可关闭（state-machine survey.close）；非 published → 422。
- STEP-05 RM-015 `update_survey_status(published→closed)`，提交。关闭后作答提交将被拒（EDGE-007/INV-4）。

**出参构造**（Survey，MAP-005）：status=closed。

**错误码映射**
| 码 | 触发 | message |
|----|------|---------|
| 401 | 未认证 | 未认证或登录已过期 |
| 403 | 非本人问卷 | 无权访问该资源 |
| 404 | 问卷不存在 | 资源不存在 |
| 422 | 状态非 published | 当前状态不可关闭 |
| 500 | 内部异常 | 服务器内部错误 |

---

### 题目子域（SM）

#### E14. addQuestion — POST /surveys/{id}/questions（201）

**入参验证**（QuestionCreate）
- V-029 path `id`（survey_id）：uuid。
- V-030 `type`：必填，enum QuestionType。
- V-031 `title`：必填，minLength 1，maxLength 500。
- V-032 `options`：可选 array（CV-001：选择/矩阵题需非空且每项含 label）。
- V-033 `required`：可选 boolean，default false。
- V-034 `sort_order`：可选 integer，minimum 0（省略则 RM-033 追加末尾）。
- V-035 `skip_logic`：可选 object（CV-002）。
- V-036 `validation_rules`：可选 object（CV-003）。

**业务逻辑**
- STEP-01 JWT 鉴权，失败 401。
- STEP-02 Pydantic 校验（V-029~036），失败 422。
- STEP-03 RM-011 问卷存在性 → 404；tenant 校验 → 403。
- STEP-04 状态守卫：仅 draft 可增题（编辑属草稿编辑，EDGE-003）；非 draft → 422。
- STEP-05 CV-001~003 JSONB 结构校验（options/skip_logic/validation_rules）；skip_logic 引用题目存在性（CV-002）。
- STEP-06 sort_order 省略时 RM-033 取 max+1。
- STEP-07 TX-002 RM-030 `insert_question`（MAP-011）。

**出参构造**（Question，MAP-012）。

**错误码映射**
| 码 | 触发 | message |
|----|------|---------|
| 401 | 未认证 | 未认证或登录已过期 |
| 403 | 非本人问卷 | 无权访问该资源 |
| 404 | 问卷不存在 | 资源不存在 |
| 422 | 字段/JSONB 校验失败 | 请求参数校验失败 |
| 422 | 非 draft 增题 | 已发布问卷不可编辑题目 |
| 500 | 内部异常 | 服务器内部错误 |

---

#### E15. reorderQuestions — PATCH /surveys/{id}/questions/reorder（200）

**入参验证**（QuestionReorderRequest）
- V-037 path `id`（survey_id）：uuid。
- V-038 `items`：必填 array，minItems 1；每项 QuestionReorderItem `{question_id:uuid, sort_order:int≥0}`。

**业务逻辑**
- STEP-01 JWT 鉴权，失败 401。
- STEP-02 Pydantic 校验（V-037~038），失败 422。
- STEP-03 RM-011 问卷存在性 → 404；tenant 校验 → 403。
- STEP-04 RM-037 `get_questions_by_ids` 校验 items 全部归属该 survey；有不属者 → 422（`message="题目不属于该问卷"`）。
- STEP-05 TX-002 RM-036 `batch_update_sort_order`（单事务整体提交，避免排序中间态 DC-2）。

**出参构造**：array<Question>（MAP-012，重排后按 sort_order）。

**错误码映射**
| 码 | 触发 | message |
|----|------|---------|
| 401 | 未认证 | 未认证或登录已过期 |
| 403 | 非本人问卷 | 无权访问该资源 |
| 404 | 问卷不存在 | 资源不存在 |
| 422 | items 校验失败/题目不属于该问卷 | 请求参数校验失败 |
| 500 | 内部异常 | 服务器内部错误 |

---

#### E16. updateQuestion — PATCH /questions/{id}（200）

**入参验证**（QuestionUpdate，字段均可选）
- V-039 path `id`（question_id）：uuid。
- V-040 `type`：可选，enum QuestionType。
- V-041 `title`：可选，minLength 1，maxLength 500。
- V-042 `options`：可选 array（CV-001）。
- V-043 `required`：可选 boolean。
- V-044 `sort_order`：可选 integer，minimum 0。
- V-045 `skip_logic`：可选 object（CV-002）。
- V-046 `validation_rules`：可选 object（CV-003）。

**业务逻辑**
- STEP-01 JWT 鉴权，失败 401。
- STEP-02 Pydantic 校验，失败 422。
- STEP-03 RM-031 查题目（含 survey_id）；不存在 → 404。
- STEP-04 RM-011 查所属 survey，tenant 校验（§0.2）；非本人 → 403。
- STEP-05 状态守卫：所属问卷仅 draft 可改题（EDGE-003）；非 draft → 422。
- STEP-06 CV-001~003 JSONB 校验（含类型变更后 options 一致性）。
- STEP-07 TX-002 RM-034 `update_question`（PATCH 语义，MAP-013）。

**出参构造**（Question，MAP-012）。

**错误码映射**
| 码 | 触发 | message |
|----|------|---------|
| 401 | 未认证 | 未认证或登录已过期 |
| 403 | 非本人问卷题目 | 无权访问该资源 |
| 404 | 题目不存在 | 资源不存在 |
| 422 | 字段/JSONB 校验失败 | 请求参数校验失败 |
| 422 | 非 draft 改题 | 已发布问卷不可编辑题目 |
| 500 | 内部异常 | 服务器内部错误 |

---

#### E17. deleteQuestion — DELETE /questions/{id}（204）

**入参验证**
- V-047 path `id`（question_id）：uuid。

**业务逻辑**
- STEP-01 JWT 鉴权，失败 401。
- STEP-02 RM-031 查题目；不存在 → 404。
- STEP-03 RM-011 查所属 survey，tenant 校验；非本人 → 403。
- STEP-04 状态守卫：所属问卷仅 draft 可删题（EDGE-003）；非 draft → 422。
- STEP-05 RM-035 `delete_question`（题目无软删除语义，物理删除，FUNC-004）。

**出参构造**：204 No Content。

**错误码映射**
| 码 | 触发 | message |
|----|------|---------|
| 401 | 未认证 | 未认证或登录已过期 |
| 403 | 非本人问卷题目 | 无权访问该资源 |
| 404 | 题目不存在 | 资源不存在 |
| 422 | 非 draft 删题 | 已发布问卷不可编辑题目 |
| 500 | 内部异常 | 服务器内部错误 |

---

### 作答子域（AE）

#### E18. getSurveyByShareToken — GET /s/{shareToken}（200，公开）

**入参验证**
- V-048 path `shareToken`：string，minLength 16，maxLength 64（ShareTokenParam）。

**业务逻辑**
- STEP-01 无鉴权（公开端点）。
- STEP-02 RM-017 `get_survey_by_share_token`；不存在 → 404。
- STEP-03 状态守卫：仅 published 可访问；draft/closed/deleted → 404（不泄露存在性，SEC-004）。
- STEP-04 RM-032 取题目，组装公开视图（MAP-008，过滤 creator_id/settings/share_token，SEC-007）。

**出参构造**（PublicSurvey，MAP-008）：id/title/description/status/deadline/allow_anonymous/questions[]。

**错误码映射**
| 码 | 触发 | message |
|----|------|---------|
| 404 | token 无效或问卷未发布/已关闭/已删除 | 问卷不可用 |
| 500 | 查询异常 | 服务器内部错误 |

---

#### E19. createAnswer — POST /answers（201，可选鉴权）

**入参验证**（AnswerCreate）
- V-049 `share_token`：必填，string。
- V-050 `respondent_token`：可选，string，maxLength 128。

**业务逻辑**
- STEP-01 可选鉴权（§0.1 optional_auth）：有 JWT 则解析 user_id。
- STEP-02 Pydantic 校验（V-049~050），失败 422。
- STEP-03 BR-4 守卫：respondent_token 与 user_id 至少其一；均缺失 → 422（business_422_discriminator.missing_respondent "需提供作答者标识"，SEC-003）。
- STEP-04 RM-017 按 share_token 查 survey；不存在或非 published → 404。
- STEP-05 settings.require_login/whitelist 权限判定（CV-006）：要求登录但匿名 → 422（`message="该问卷需登录后作答"`）。
- STEP-06 RM-040 `insert_answer`（status=in_progress，注入 ip_address/user_agent，MAP-014）。

**出参构造**（Answer，MAP-015）。

**错误码映射**
| 码 | 触发 | message |
|----|------|---------|
| 404 | 问卷不存在/未发布 | 问卷不可用 |
| 422 | 字段校验失败 | 请求参数校验失败 |
| 422 | 匿名标识缺失（BR-4） | 需提供作答者标识（business_422） |
| 422 | 需登录但匿名（settings） | 该问卷需登录后作答 |
| 500 | 内部异常 | 服务器内部错误 |

---

#### E20. submitQuestionResponse — PATCH /answers/{id}（200，可选鉴权）

> SUG-02：与 WS `{type:answer}` 复用同一 `AnswerService.record_response()`（single_submit_entry.record_response_entry）。

**入参验证**（QuestionResponseSubmit）
- V-051 path `id`（answer_id）：uuid。
- V-052 `question_id`：必填，uuid。
- V-053 `value`：必填，多态 oneOf（string/number/boolean/array/object，CV-004 按题型分派）。
- V-054 `response_time_ms`：可选 integer，minimum 0。

**业务逻辑**
- STEP-01 可选鉴权。
- STEP-02 Pydantic 校验（V-051~054），失败 422。
- STEP-03 RM-041 查作答会话；不存在 → 404。
- STEP-04 归属校验：question_id 属于 answer.survey_id 的题目（RM-031）；不属 → 404/422。
- STEP-05 状态守卫：answer.status=in_progress 才可采集；非 → 422（`message="作答会话已结束"`）。
- STEP-06 CV-004 按 question.type 校验 value 多态结构（multiple_choice→数组、single_choice→标量∈options、rating/nps→区间、required 非空，SUG-01）。
- STEP-07 `AnswerService.record_response()` → RM-050 `upsert_response`（幂等，断线重连不丢失 EDGE-002/004/INV-8）。
- STEP-08 更新 Redis 进度快照 `answer:{respondent_token}`（DC-6）。

**出参构造**（QuestionResponse，MAP-017）。

**错误码映射**
| 码 | 触发 | message |
|----|------|---------|
| 404 | 作答会话/题目不存在 | 资源不存在 |
| 422 | value 多态校验失败（题型不符/必填空） | 请求参数校验失败（CV-004） |
| 422 | 会话非 in_progress | 作答会话已结束 |
| 500 | 内部异常 | 服务器内部错误 |

---

#### E21. submitAnswer — POST /answers/{id}/submit（200，可选鉴权）

> SUG-02：与 WS `{type:submit}` 复用同一 `AnswerService.submit()`（single_submit_entry），提交事务内行锁 + status=published 守卫。

**入参验证**
- V-055 path `id`（answer_id）：uuid。

**业务逻辑**
- STEP-01 可选鉴权。
- STEP-02 RM-041 查作答会话；不存在 → 404。
- STEP-03 状态守卫：answer.status=in_progress 才可提交；已 completed/abandoned → 422。
- STEP-04 TX-004 **行锁**：RM-018 `select_survey_for_update`（DC-4/EDGE-005）。
- STEP-05 锁内校验 survey.status=published；非（closed 等）→ 422（business_422_discriminator.closed_submit "问卷已关闭，无法提交"，EDGE-007/INV-7）。
- STEP-06 必填题完整性校验（validation_rules，可选）：缺失必答题 → 422。
- STEP-07 RM-043 `update_answer_status(in_progress→completed, completed_at=now)`，提交事务。
- STEP-08 清理 Redis 会话状态 `answer:{respondent_token}`。

**出参构造**（Answer，MAP-015）：status=completed，completed_at。

**错误码映射**
| 码 | 触发 | message |
|----|------|---------|
| 404 | 作答会话不存在 | 资源不存在 |
| 422 | 会话非 in_progress | 作答会话已结束 |
| 422 | 问卷已关闭（行锁内） | 问卷已关闭，无法提交（EDGE-007，business_422） |
| 422 | 必答题缺失 | 存在未完成的必答题 |
| 500 | 内部异常 | 服务器内部错误 |

---

#### E22. connectAnswerWs — GET WS /ws/answer/{shareToken}（101，匿名）

详见 §WS-B（WebSocket 作答通道详设）。摘要：
- **入参验证** V-056 path `shareToken`：string 16~64。
- **握手**：匿名可访问；首帧 `{type:start, respondent_token}`（登录可附 JWT）。
- **业务逻辑**：RM-017 校验 published（否则 `{type:error, code:404}` 关闭）→ 断线按 respondent_token 恢复（RM-042/RM-051，`{type:resume}`）→ 逐题推送/采集（复用 record_response）→ submit 复用 AnswerService.submit()（行锁）。
- **错误码**：通道内 `{type:error, code:404/422/500}`（EDGE-002/004/007）。

---

### 看板子域（AN）

#### E23. getDashboardOverview — GET /surveys/{id}/dashboard/overview（200）

**入参验证**
- V-057 path `id`（survey_id）：uuid。

**业务逻辑**
- STEP-01 JWT 鉴权，失败 401。
- STEP-02 RM-011 存在性 → 404；tenant 校验（SEC-007/BR-8）→ 403。
- STEP-03 RM-044 `aggregate_overview`（COUNT 分状态 + AVG 耗时，排除 deleted；100 条 < 2s PERF）。
- STEP-04 计算 completion_rate（completed/total，total=0 时 0，MAP-020，非落库）。

**出参构造**（DashboardOverview，MAP-020）：total_responses/completed_count/abandoned_count/completion_rate/avg_duration_ms。

**错误码映射**
| 码 | 触发 | message |
|----|------|---------|
| 401 | 未认证 | 未认证或登录已过期 |
| 403 | 非本人问卷 | 无权访问该资源 |
| 404 | 问卷不存在 | 资源不存在 |
| 500 | 聚合查询异常 | 服务器内部错误 |

---

#### E24. getDashboardQuestions — GET /surveys/{id}/dashboard/questions（200）

**入参验证**
- V-058 path `id`（survey_id）：uuid。

**业务逻辑**
- STEP-01 JWT 鉴权，失败 401。
- STEP-02 RM-011 存在性 → 404；tenant 校验 → 403。
- STEP-03 RM-053 `aggregate_by_question`（JSONB value 展开：选择/矩阵题 `jsonb_array_elements` 分组占比；文本抽样；评分/NPS 分布，data-flow JSONB 聚合路径）。
- STEP-04 组装逐题统计（MAP-021）。

**出参构造**（DashboardQuestionsResponse，MAP-021）：questions[]{question_id/type/title/response_count/option_distribution[{label,count,percentage}]/text_samples[]}。

**错误码映射**
| 码 | 触发 | message |
|----|------|---------|
| 401 | 未认证 | 未认证或登录已过期 |
| 403 | 非本人问卷 | 无权访问该资源 |
| 404 | 问卷不存在 | 资源不存在 |
| 500 | 聚合查询异常 | 服务器内部错误 |

---

#### E25. getDashboardInsights — GET /surveys/{id}/dashboard/insights（200）

**入参验证**
- V-059 path `id`（survey_id）：uuid。

**业务逻辑**
- STEP-01 JWT 鉴权，失败 401。
- STEP-02 RM-011 存在性 → 404；tenant 校验 → 403。
- STEP-03 AI 限流检查（§0.4），超限 429。
- STEP-04 RM-054/RM-044 拉取聚合结果作为 AI 输入。
- STEP-05 Service 层代理调用 AI（AI Key 仅后端持有 SEC-001），指数退避重试（EDGE-001）；限流 → 429，失败 → 500（`message="AI 生成失败，请重试"`）。
- STEP-06 组装 DashboardInsights（MAP-022）。**降级**：overview/questions 为纯 SQL 聚合不依赖 AI，本端点失败不影响 E23/E24（error-strategy AI 降级）。

**出参构造**（DashboardInsights，MAP-022）：survey_id/generated_at/anomalies[]/key_findings[]/suggestions[]。

**错误码映射**
| 码 | 触发 | message |
|----|------|---------|
| 401 | 未认证 | 未认证或登录已过期 |
| 403 | 非本人问卷 | 无权访问该资源 |
| 404 | 问卷不存在 | 资源不存在 |
| 429 | AI 限流 | AI 服务繁忙，请稍后重试（业务 429） |
| 500 | AI 生成失败 | AI 生成失败，请重试 |

---

## 2. WebSocket 通道详设

### §WS-A. AI 对话通道（connectAIConversationWs，/ws/ai/conversations/{id}）

**握手鉴权**
- 优先 `Authorization: Bearer <jwt>` header；不支持自定义 header 的客户端用首帧 `{type:auth, token}`（WSAIClientMessage.auth）。
- 验签失败 → 关闭连接（code 对齐 401 语义，推 `{type:error, code:401}` 后关闭）。
- RM-062 校验会话归属（user_id==jwt.user_id）；非本人/不存在 → `{type:error, code:404}` 关闭。
- Origin 白名单校验（§0.3）。

**Redis 状态 key**：`conv:{conversation_id}`（连接注册与生命周期，断连清理，data-flow Redis 使用点）。

**客户端 → 服务端消息处理**（WSAIClientMessageType: auth/user_message/confirm/cancel）
| type | 处理逻辑 |
|------|----------|
| auth | 首帧鉴权（若 header 未带 token）；成功后进入对话态 |
| user_message | RM-063 追加 `{role:user, content}` → §0.4 限流 → Service 代理调用 AI（SEC-001）→ 流式回推 `token`；完成后 RM-063 追加 `{role:assistant}`；敏感词命中标记 flagged（CV-005/SUG-05） |
| confirm | 触发 TX-001（DC-1）：RM-065 会话→completed + 回填 generated_survey_id + RM-010 新建 survey(draft) + RM-030×N 批量 question；成功推 `{type:survey_generated, generated_survey_id, survey}` |
| cancel | RM-064 会话 active→cancelled，已生成题目保留 messages（INV-11/EDGE-009）；推确认后关闭 |

**服务端 → 客户端消息**（WSAIServerMessageType: clarify/token/survey_generated/error）
| type | 触发 |
|------|------|
| clarify | AI 反问澄清（目标受众/题量/风格，FUNC-002） |
| token | 流式生成片段（首字 < 3s PERF） |
| survey_generated | confirm 落库成功，附 draft 问卷预览 + generated_survey_id |
| error | AI 超时/限流/失败：`{type:error, code:429/500}`；**会话保持 active，messages 不丢失，前端保留输入**（EDGE-001）；严重违规内容 `{type:error}` 提示重新生成（SUG-05 severe） |

**状态流转**：active →(confirm/generate_success)→ completed；active →(cancel)→ cancelled（state-machine ai_conversation）。

**断线重连**：无自动恢复语义（会话保持 active，前端保留输入 EDGE-001）；重连后重新握手鉴权，继续对话（shared-contracts ai_channel.reconnect）。

---

### §WS-B. 作答通道（connectAnswerWs，/ws/answer/{shareToken}）

**握手鉴权**
- 匿名可访问（`security: []`）；Origin 白名单校验（§0.3）。
- 首帧 `{type:start, respondent_token}` 携带作答者标识（登录用户可附 `token` JWT，FUNC-012）。
- RM-017 校验 shareToken 对应 survey 存在且 published；否则 `{type:error, code:404}` 关闭（SEC-004）。

**Redis 状态 key**：`answer:{respondent_token}`（作答进度快照，断线重连优先读取，回源 PostgreSQL question_response 兜底，DC-6/EDGE-002/004）。

**客户端 → 服务端消息处理**（WSAnswerClientMessageType: start/answer/skip/interrupt/submit/abandon）
| type | 处理逻辑 |
|------|----------|
| start | BR-4 校验 respondent_token/user_id；RM-042 按 token 查进行中会话；有则读 Redis/RM-051 已答快照 → 推 `{type:resume, answered[], answer_id}`（EDGE-002/004/INV-8）；无则新会话，推首题 `{type:question}` |
| answer | **复用 `AnswerService.record_response()`（SUG-02）** → CV-004 多态校验 → RM-050 UPSERT question_response（value JSONB）→ 更新 Redis 快照 → 推下一题 `{type:question}` |
| skip | 记录跳过（依 skip_logic），推下一题；不落 question_response（FUNC-009） |
| interrupt | 打断 AI 推送，暂停当前流（FUNC-009 双向通信） |
| submit | **复用 `AnswerService.submit()`（SUG-02）** → TX-004 行锁 RM-018 → 校验 published（否则 `{type:error, code:422}` "问卷已关闭"，EDGE-007）→ RM-043 in_progress→completed → 推 `{type:completed}` → 清理 Redis |
| abandon | RM-043 in_progress→abandoned（FUNC-010）；已采集 in_progress 数据保留；推确认后关闭 |

**服务端 → 客户端消息**（WSAnswerServerMessageType: question/resume/completed/error）
| type | 触发 |
|------|------|
| question | 推送下一题定义（< 500ms/题 PERF） |
| resume | 重连返回已答进度快照 answered[]（EDGE-002/004） |
| completed | 提交完成确认 |
| error | 连接/作答错误 `{type:error, code:404/422/500}` |

**状态流转**：in_progress →(submit)→ completed；in_progress →(abandon)→ abandoned（state-machine answer）。

**断线重连**：前端自动重连（退避）→ `{type:start, respondent_token}` → 服务端按 respondent_token（reconnect_key）恢复进度（RM-042 + Redis/RM-051 双保险，INV-8）。

---

## 3. EDGE / SEC / PERF 覆盖矩阵

### EDGE（10）
| 编号 | 落实位置 |
|------|----------|
| EDGE-001 | §0.4 AI 限流退避 + §WS-A error（会话保持 active，输入不丢失）+ E25 STEP-05 |
| EDGE-002 | §WS-B start/resume（RM-042+RM-051 恢复）+ E20 STEP-07 UPSERT 幂等 |
| EDGE-003 | E10/E14/E16/E17 状态守卫（仅 draft 可编辑）+ business_422 unsaved_publish |
| EDGE-004 | §WS-B start（respondent_token 恢复，token 不关联身份 SEC-003） |
| EDGE-005 | §0.5 + E21/E13 行锁 RM-018（TX-004/TX-007） |
| EDGE-006 | §WS-A user_message flagged 标记（CV-005/SUG-05）+ severe 拦截 |
| EDGE-007 | E21 STEP-05 + §WS-B submit 行锁内校验（business_422 closed_submit） |
| EDGE-008 | E11 软删除（TX-005，不物理删除关联数据） |
| EDGE-009 | E06 + §WS-A cancel（保留 messages，INV-11） |
| EDGE-010 | E12 STEP-04 发布 guard RM-016（business_422 empty_publish） |

### SEC（7）
| 编号 | 落实位置 |
|------|----------|
| SEC-001 | E04/E05/E25 AI 代理仅 Service 层持 Key；前端不接触密钥 |
| SEC-002 | E01~E03 JWT（≤24h/≤7d）+ 密码哈希（MAP-002）+ 防枚举登录 |
| SEC-003 | E19 respondent_token 匿名不关联身份；§WS-B token 恢复 |
| SEC-004 | E12 随机不可枚举 share_token + E18 published 校验（不泄露存在性） |
| SEC-005 | 全端点 Repository 参数化查询（data-detail §3 约定） |
| SEC-006 | §0.3 CSP/安全头中间件（SUG-04） |
| SEC-007 | §0.2 tenant 过滤（列表/详情/编辑/看板 + MAP-008 公开视图过滤） |

### PERF（5）
| 指标 | 落实位置 |
|------|----------|
| AI 首字 < 3s | §WS-A token 流式；Service 超时对齐 |
| WS 题目推送 < 500ms/题 | §WS-B question 推送 |
| 看板聚合 < 2s（100 条） | E23 RM-044 + IDX-010（data-detail） |
| AI 完整生成 < 30s | §WS-A Service 超时阈值 |
| 首屏渲染 < 2s | 前端职责（frontend-detail），后端保障响应体精简（MAP 公开视图过滤） |

---

## 4. SUG（L1 challenger 建议）落实位置

| 编号 | 建议 | 落实位置 |
|------|------|----------|
| SUG-01 | value 多态 JSONB 校验 + 业务 422 message/detail 区分 | V-053 + CV-004（按题型分派） + §0.7 + 全端点业务 422 引用 business_422_discriminator |
| SUG-02 | REST/WS 复用同一 Service 提交/采集入口 + 行锁守卫 | E20/§WS-B answer 复用 record_response（RM-050）；E21/§WS-B submit 复用 submit()（TX-004 行锁 RM-018） |
| SUG-04 | CSP/安全响应头中间件 | §0.3 SecurityHeadersMiddleware（注入 shared-contracts.security_headers） |
| SUG-05 | flagged 敏感标记 JSONB 约定 + 过滤时机 | §WS-A user_message（messages[].flagged，CV-005）+ E09/E16 validation_rules._moderation（CV-003）；Service 层生成落库前过滤 |

---

## 5. 跨端点一致性验证

- [x] 25 端点全覆盖（E01~E25，operationId 与 OpenAPI 一一对应）
- [x] 2 WebSocket 通道详设（§WS-A/§WS-B，含握手/消息/状态/重连/Redis key）
- [x] 所有 STEP 引用的 RM-NNN 均在 data-detail.md 定义（RM-001~065）
- [x] 所有错误码 ∈ HttpErrorCodes（401/403/404/422/429/500）
- [x] 业务 422 message 引用 business_422_discriminator（empty_publish/unsaved_publish/closed_submit/missing_respondent）
- [x] 字段名与 OpenAPI/er-diagram snake_case 一致，未发明新字段
- [x] tenant 过滤覆盖 shared-contracts tenant_isolation.applies_to 全部端点
- [x] 单一提交入口（SUG-02）REST 与 WS 一致

## 6. 推断设计清单（[INFERRED]）

- [INFERRED] E19 STEP-05 settings.require_login/whitelist 权限判定：基于 er settings [INFERRED] 与 CV-006；OpenAPI 未显式定义 settings 结构。
- [INFERRED] E21 STEP-06 必答题完整性校验：基于 question.required + validation_rules，OpenAPI submit 未强制，作为可选守卫。
- [INFERRED] 登录/注册防枚举（E02 STEP-02 统一 401）：SEC-002 安全实践推断。
- [INFERRED] IDX-017 GIN 索引：data-detail 标注可选，MVP 可暂缓。

## 7. 自检清单执行结果

- [x] 25 端点四部分（验证/业务逻辑/出参/错误码）全部完成
- [x] 每条验证规则附来源（OpenAPI schema 约束）
- [x] 每个业务步骤附来源（data-flow DC / state-machine / EDGE / SEC）
- [x] 验证精确到字段级约束；业务逻辑精确到 STEP 输入/操作/正常/异常路径
- [x] 不含框架语法细节与性能优化设计（伪代码级）
- [x] 错误码引用 HTTP 码体系（决策 11），未自定义 ERR-* 编号
- [x] STEP 数据访问引用 RM-NNN，不含 Repository 实现细节
- [x] 横切关注点章节含 JWT/tenant/CSP/AI 限流/行锁/软删除（6 项）
- [x] 编号统计：V 59 条 / STEP 逐端点 / EDGE 10 / SEC 7 / PERF 5 / SUG 4
