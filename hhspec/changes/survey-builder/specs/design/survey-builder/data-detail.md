---
title: "survey-platform 数据层详细设计"
module: "survey-builder"
version: "1.0"
date: "2026-07-11"
author: "l2_backend_designer"
status: "draft"
---

# survey-platform 数据层详细设计

> 变更：survey-builder（AI 原生问卷平台 survey-platform）
> 技术栈：Python FastAPI + SQLAlchemy + PostgreSQL/JSONB + Redis + Alembic
> 依据：er-diagram.yml / domain-model.md / data-flow.md / state-machine.yml / decision.md / shared-contracts.yml
> 粒度：伪代码级，不写可运行 SQLAlchemy/SQL 语法；应用层维护引用完整性（不使用 FOREIGN KEY 级联删除，见 §7）

---

## 1. 设计概述

- 6 个实体、4 个聚合根（Survey+Question、Answer+QuestionResponse、User、AIConversation），单库单 Schema（decision 10/13）。
- 命名遵循 shared-contracts：ORM 模型类 PascalCase，DB 列名 snake_case，与 OpenAPI 字段一一对应。
- 类型映射遵循 shared-contracts §2：UUID→`UUID(gen_random_uuid())`、DateTime→`TIMESTAMPTZ`（存 UTC）、JSONB→`JSONB`、Enum→`VARCHAR + CHECK`。
- 比率类字段（completion_rate 等）为聚合查询计算值，**不落库**（shared-contracts §2 note）。
- 编号体系：Entity（§2）、Repository 方法 RM-NNN（§3）、DTO 映射 MAP-NNN（§4）、索引 IDX-NNN（§5）、事务边界 TX-NNN（§6）、JSONB 校验 CV-NNN（§7）。
- 严格基于 er-diagram，不发明新字段；唯一新增列 `survey.share_token`（发布时生成，SEC-004，OpenAPI SurveyPublishResponse.share_token 已要求持久化）。

---

## 2. 实体设计（Entity Design）

> 约定：所有主键 `id UUID PK DEFAULT gen_random_uuid()`；所有 `*_at` 为 `TIMESTAMPTZ`；软删除通过 `status` 枚举值 `deleted` 表达（INV-3/BR-2），不使用独立 `is_deleted` 列。

### 2.1 user（ORM: User，聚合根，全局共享）

| 列名 | 类型 | 约束 | 默认值 | 索引 | 来源 |
|------|------|------|--------|------|------|
| id | UUID | PK, NOT NULL | gen_random_uuid() | IDX-001 | er user.id |
| email | VARCHAR(254) | NOT NULL, UNIQUE | - | IDX-002 | er user.email / INV-9 / SEC-002 |
| password_hash | VARCHAR(255) | NOT NULL | - | - | er user.password_hash（哈希，不存明文） |
| nickname | VARCHAR(50) | NULL | NULL | - | er user.nickname |
| created_at | TIMESTAMPTZ | NOT NULL | now() | - | er user.created_at |

- JSONB 列：无。
- 引用关系：被 survey.creator_id、answer.user_id、ai_conversation.user_id 引用（应用层维护，见 §7 RI）。
- email 长度 254 对齐 OpenAPI RegisterRequest.email.maxLength。

### 2.2 survey（ORM: Survey，聚合根 SM）

| 列名 | 类型 | 约束 | 默认值 | 索引 | 来源 |
|------|------|------|--------|------|------|
| id | UUID | PK, NOT NULL | gen_random_uuid() | IDX-003 | er survey.id |
| title | VARCHAR(200) | NOT NULL | - | IDX-005 | er survey.title / OpenAPI maxLength 200 |
| description | VARCHAR(2000) | NULL | NULL | - | er survey.description / OpenAPI maxLength 2000 |
| status | VARCHAR(16) | NOT NULL, CHECK in(draft,published,closed,deleted) | 'draft' | IDX-004 | er survey.status / SurveyStatus |
| creator_id | UUID | NOT NULL（应用层引用 user.id） | - | IDX-004 | er survey.creator_id |
| created_at | TIMESTAMPTZ | NOT NULL | now() | - | er survey.created_at |
| deadline | TIMESTAMPTZ | NULL | NULL | - | er survey.deadline |
| allow_anonymous | BOOLEAN | NOT NULL | TRUE | - | er survey.allow_anonymous / OpenAPI default true |
| settings | JSONB | NOT NULL | '{}'::jsonb | - | er survey.settings（CV-006） |
| share_token | VARCHAR(64) | NULL, UNIQUE（发布后非空） | NULL | IDX-006 | SEC-004 / OpenAPI SurveyPublishResponse.share_token |

- JSONB 列：`settings`（登录要求/白名单等扩展，结构见 CV-006）。
- 引用关系：creator_id → user（N:1）；1:N → question（组合，软删除不级联，INV-3）。
- share_token：draft 阶段为 NULL，发布时生成密码学随机值（16~64 字符，对齐 ShareTokenParam minLength 16/maxLength 64）；UNIQUE 保证不冲突。

### 2.3 question（ORM: Question，实体，归属 Survey 聚合）

| 列名 | 类型 | 约束 | 默认值 | 索引 | 来源 |
|------|------|------|--------|------|------|
| id | UUID | PK, NOT NULL | gen_random_uuid() | IDX-007 | er question.id |
| survey_id | UUID | NOT NULL（应用层引用 survey.id） | - | IDX-008 | er question.survey_id |
| type | VARCHAR(20) | NOT NULL, CHECK in(single_choice,multiple_choice,text,rating,nps,matrix) | - | - | er question.type / QuestionType |
| title | VARCHAR(500) | NOT NULL | - | - | er question.title / OpenAPI maxLength 500 |
| options | JSONB | NULL | NULL | - | er question.options（CV-001） |
| required | BOOLEAN | NOT NULL | FALSE | - | er question.required / OpenAPI default false |
| sort_order | INTEGER | NOT NULL, CHECK >= 0 | 0 | IDX-008 | er question.sort_order |
| skip_logic | JSONB | NULL | NULL | - | er question.skip_logic（CV-002） |
| validation_rules | JSONB | NULL | NULL | - | er question.validation_rules（CV-003，含 _moderation SUG-05） |

- JSONB 列：`options`（数组）、`skip_logic`（对象）、`validation_rules`（对象，含 `_moderation` 审核标记约定字段）。
- 引用关系：survey_id → survey（N:1，组合）；被 question_response.question_id 引用。

### 2.4 answer（ORM: Answer，聚合根 AE）

| 列名 | 类型 | 约束 | 默认值 | 索引 | 来源 |
|------|------|------|--------|------|------|
| id | UUID | PK, NOT NULL | gen_random_uuid() | IDX-009 | er answer.id |
| survey_id | UUID | NOT NULL（应用层引用 survey.id） | - | IDX-010 | er answer.survey_id |
| respondent_token | VARCHAR(128) | NULL（匿名/登录至少其一，BR-4） | NULL | IDX-011 | er answer.respondent_token / SEC-003 |
| user_id | UUID | NULL（登录作答者，匿名为 null） | NULL | - | er answer.user_id |
| status | VARCHAR(16) | NOT NULL, CHECK in(in_progress,completed,abandoned,deleted) | 'in_progress' | IDX-010 | er answer.status / AnswerStatus |
| started_at | TIMESTAMPTZ | NOT NULL | now() | - | er answer.started_at |
| completed_at | TIMESTAMPTZ | NULL | NULL | - | er answer.completed_at |
| ip_address | VARCHAR(45) | NULL | NULL | - | er answer.ip_address（IPv6 兼容长度 45） |
| user_agent | VARCHAR(512) | NULL | NULL | - | er answer.user_agent |

- JSONB 列：无。
- 引用关系：survey_id → survey（N:1）；user_id → user（N:0..1）；1:N → question_response（组合）。
- respondent_token 长度 128 对齐 OpenAPI AnswerCreate.respondent_token.maxLength。

### 2.5 question_response（ORM: QuestionResponse，实体，归属 Answer 聚合）

| 列名 | 类型 | 约束 | 默认值 | 索引 | 来源 |
|------|------|------|--------|------|------|
| id | UUID | PK, NOT NULL | gen_random_uuid() | IDX-012 | er question_response.id |
| answer_id | UUID | NOT NULL（应用层引用 answer.id） | - | IDX-013 | er question_response.answer_id |
| question_id | UUID | NOT NULL（应用层引用 question.id） | - | IDX-014 | er question_response.question_id |
| value | JSONB | NOT NULL | - | (可选 IDX-017 GIN) | er question_response.value（CV-004，多态 SUG-01） |
| response_time_ms | INTEGER | NULL, CHECK >= 0 | NULL | - | er question_response.response_time_ms |

- JSONB 列：`value`（多态：string/number/boolean/array/object，SUG-01）。
- 引用关系：answer_id → answer（N:1，组合）；question_id → question（N:1）。
- 唯一性约定：同一 (answer_id, question_id) 至多一条（UPSERT 幂等，见 RM-050 / IDX-013 复合唯一约束建议）。

### 2.6 ai_conversation（ORM: AIConversation，聚合根 SM）

| 列名 | 类型 | 约束 | 默认值 | 索引 | 来源 |
|------|------|------|--------|------|------|
| id | UUID | PK, NOT NULL | gen_random_uuid() | IDX-015 | er ai_conversation.id |
| user_id | UUID | NOT NULL（应用层引用 user.id） | - | IDX-016 | er ai_conversation.user_id |
| messages | JSONB | NOT NULL | '[]'::jsonb | - | er ai_conversation.messages（CV-005，含 flagged SUG-05） |
| generated_survey_id | UUID | NULL（生成成功时指向 draft survey） | NULL | - | er ai_conversation.generated_survey_id / INV-12 |
| status | VARCHAR(16) | NOT NULL, CHECK in(active,completed,cancelled,deleted) | 'active' | - | er ai_conversation.status / AIConversationStatus |
| created_at | TIMESTAMPTZ | NOT NULL | now() | - | er ai_conversation.created_at |

- JSONB 列：`messages`（AIMessage 数组：`{role, content, created_at, flagged?}`，SUG-05）。
- 引用关系：user_id → user（N:1）；generated_survey_id → survey（0..1）。

---

## 3. Repository 方法设计（RM-NNN）

> 约定：伪代码签名；所有查询参数化（SEC-005）；tenant 过滤（creator_id/user_id）由 Service 层传入过滤条件（SEC-007）；Repository 不含业务判断（data-flow 层职责）。返回 `None` 表示查无。

### 3.1 UserRepository

| 编号 | 签名（伪代码） | 职责 | SQL 操作 |
|------|----------------|------|----------|
| RM-001 | `get_user_by_email(email) -> User \| None` | 按 email 查用户（登录/注册查重） | SELECT ... WHERE email=:email（走 IDX-002） |
| RM-002 | `insert_user(email, password_hash, nickname) -> User` | 新建用户 | INSERT user RETURNING * |
| RM-003 | `get_user_by_id(id) -> User \| None` | 按 id 查用户（token 关联/响应组装） | SELECT ... WHERE id=:id |

### 3.2 SurveyRepository

| 编号 | 签名（伪代码） | 职责 | SQL 操作 |
|------|----------------|------|----------|
| RM-010 | `insert_survey(creator_id, fields...) -> Survey` | 新建 draft 问卷（含 settings JSONB） | INSERT survey RETURNING * |
| RM-011 | `get_survey_by_id(id) -> Survey \| None` | 原始查询（不带 tenant，供内部判定存在性/区分 404-403） | SELECT ... WHERE id=:id |
| RM-012 | `get_survey_by_id_and_creator(id, creator_id) -> Survey \| None` | 带 tenant 过滤（SEC-007） | SELECT ... WHERE id=:id AND creator_id=:cid |
| RM-013 | `list_surveys_by_creator(creator_id, search, status, page, page_size) -> (items[], total)` | 分页+搜索+状态筛选列表；默认排除 deleted（除非显式筛 deleted） | SELECT ... WHERE creator_id AND (status=:s)? AND (title ILIKE :kw)? ORDER BY created_at DESC LIMIT/OFFSET；SELECT COUNT(*) 同条件（走 IDX-004/005） |
| RM-014 | `update_survey(id, patch_fields) -> Survey` | 部分更新元信息（title/description/deadline/allow_anonymous/settings） | UPDATE survey SET ... WHERE id RETURNING * |
| RM-015 | `update_survey_status(id, status, completed_fields?) -> Survey` | 状态位更新（close/软删除） | UPDATE survey SET status=:st WHERE id RETURNING * |
| RM-016 | `count_questions_by_survey(survey_id) -> int` | 发布 guard 计数（INV-1/EDGE-010） | SELECT COUNT(*) FROM question WHERE survey_id=:sid |
| RM-017 | `get_survey_by_share_token(share_token) -> Survey \| None` | 公开访问按 token 查（SEC-004） | SELECT ... WHERE share_token=:tok（走 IDX-006） |
| RM-018 | `select_survey_for_update(id) -> Survey \| None` | **行锁**（DC-4/EDGE-005）提交/关闭并发控制 | SELECT ... WHERE id=:id FOR UPDATE |
| RM-019 | `publish_survey(id, share_token) -> Survey` | 发布：status=published + 写 share_token（原子） | UPDATE survey SET status='published', share_token=:tok WHERE id RETURNING * |
| RM-020 | `get_survey_with_questions(id) -> (Survey, Question[])` | 详情聚合读取（编辑器/AI 生成预览） | SELECT survey + SELECT question WHERE survey_id ORDER BY sort_order |

### 3.3 QuestionRepository

| 编号 | 签名（伪代码） | 职责 | SQL 操作 |
|------|----------------|------|----------|
| RM-030 | `insert_question(survey_id, fields...) -> Question` | 追加题目（JSONB options/skip_logic/validation_rules） | INSERT question RETURNING * |
| RM-031 | `get_question_by_id(id) -> Question \| None` | 按 id 查题目（更新/删除定位；含 survey_id 供 tenant 链式校验） | SELECT ... WHERE id=:id |
| RM-032 | `list_questions_by_survey(survey_id) -> Question[]` | 题目列表（按 sort_order） | SELECT ... WHERE survey_id ORDER BY sort_order（走 IDX-008） |
| RM-033 | `get_max_sort_order(survey_id) -> int` | 计算追加位（sort_order 省略时） | SELECT COALESCE(MAX(sort_order),-1) WHERE survey_id |
| RM-034 | `update_question(id, patch_fields) -> Question` | 部分更新（type/title/options/required/sort_order/skip_logic/validation_rules） | UPDATE question SET ... WHERE id RETURNING * |
| RM-035 | `delete_question(id) -> None` | 物理删除单题（题目无软删除语义，FUNC-004） | DELETE FROM question WHERE id |
| RM-036 | `batch_update_sort_order(survey_id, items[{question_id,sort_order}]) -> Question[]` | 批量重排（单事务整体提交，DC-2） | UPDATE question SET sort_order=CASE ... WHERE id IN(...) AND survey_id=:sid；返回重排后列表 |
| RM-037 | `get_questions_by_ids(ids[]) -> Question[]` | 校验 reorder 提交的题目集合归属 | SELECT ... WHERE id IN (:ids) |

### 3.4 AnswerRepository

| 编号 | 签名（伪代码） | 职责 | SQL 操作 |
|------|----------------|------|----------|
| RM-040 | `insert_answer(survey_id, respondent_token?, user_id?, ip, ua) -> Answer` | 新建作答会话（in_progress） | INSERT answer RETURNING * |
| RM-041 | `get_answer_by_id(id) -> Answer \| None` | 按 id 查作答会话 | SELECT ... WHERE id=:id |
| RM-042 | `get_active_answer_by_token(survey_id, respondent_token) -> Answer \| None` | 断线重连按 token 定位进行中会话（DC-6/EDGE-002/004） | SELECT ... WHERE survey_id AND respondent_token AND status='in_progress'（走 IDX-011） |
| RM-043 | `update_answer_status(id, status, completed_at?) -> Answer` | 提交/放弃/软删除状态更新 | UPDATE answer SET status=:st, completed_at=:ts WHERE id RETURNING * |
| RM-044 | `aggregate_overview(survey_id) -> {total, completed, abandoned, avg_duration_ms}` | 回收概览聚合（FUNC-013/DC-dashboard） | SELECT COUNT(*) FILTER(...) 分状态计数 + AVG(EXTRACT(EPOCH FROM completed_at-started_at))*1000 WHERE survey_id AND status<>'deleted'（走 IDX-010） |
| RM-045 | `list_completed_answers(survey_id) -> Answer[]` | 供 AI 洞察输入（FUNC-015） | SELECT ... WHERE survey_id AND status='completed' |

### 3.5 QuestionResponseRepository

| 编号 | 签名（伪代码） | 职责 | SQL 操作 |
|------|----------------|------|----------|
| RM-050 | `upsert_response(answer_id, question_id, value, response_time_ms) -> QuestionResponse` | **UPSERT**（单题重答幂等，SUG-02 record_response 单一入口） | INSERT ... ON CONFLICT(answer_id,question_id) DO UPDATE SET value, response_time_ms RETURNING * |
| RM-051 | `list_responses_by_answer(answer_id) -> QuestionResponse[]` | 断线恢复已答快照（DC-6，resume 帧） | SELECT ... WHERE answer_id（走 IDX-013） |
| RM-052 | `get_response(answer_id, question_id) -> QuestionResponse \| None` | 单题回答定位 | SELECT ... WHERE answer_id AND question_id |
| RM-053 | `aggregate_by_question(survey_id) -> QuestionStat[]` | 逐题统计（FUNC-014）：JSONB 展开 + 分组占比 | 对选择/矩阵题：`SELECT jsonb_array_elements_text(value)` 或标量 value，JOIN question ON question_id，`GROUP BY` 选项统计 count/percentage；文本题抽样 LIMIT N；评分/NPS 分布 |
| RM-054 | `list_responses_for_survey(survey_id) -> QuestionResponse[]` | 供 AI 洞察聚合输入 | SELECT qr.* JOIN answer ON answer_id WHERE answer.survey_id AND answer.status='completed' |

### 3.6 AIConversationRepository

| 编号 | 签名（伪代码） | 职责 | SQL 操作 |
|------|----------------|------|----------|
| RM-060 | `insert_conversation(user_id) -> AIConversation` | 新建会话（active, messages=[]） | INSERT ai_conversation RETURNING * |
| RM-061 | `get_conversation_by_id(id) -> AIConversation \| None` | 原始查询（存在性/区分 404-403） | SELECT ... WHERE id=:id |
| RM-062 | `get_conversation_by_id_and_user(id, user_id) -> AIConversation \| None` | 带 tenant 过滤（SEC-007） | SELECT ... WHERE id AND user_id |
| RM-063 | `append_message(id, message_obj) -> AIConversation` | 追加对话消息（含 flagged，SUG-05） | UPDATE ai_conversation SET messages = messages \|\| :msg::jsonb WHERE id RETURNING * |
| RM-064 | `update_conversation_status(id, status) -> AIConversation` | 取消/软删除状态更新 | UPDATE ... SET status=:st WHERE id RETURNING * |
| RM-065 | `complete_conversation(id, generated_survey_id) -> AIConversation` | 生成成功：status=completed + 回填 generated_survey_id（DC-1 事务内） | UPDATE ... SET status='completed', generated_survey_id=:sid WHERE id RETURNING * |

---

## 4. DTO 映射（MAP-NNN）

> 约定：ORM 模型（PascalCase）↔ Pydantic Schema（snake_case 字段，与 OpenAPI 一致）；`←` 请求方向，`→` 响应方向。公开视图字段过滤（SEC-007）与敏感字段剔除逐条标注。

| 编号 | 方向/Schema | 字段映射与转换 | 关键约束 |
|------|-------------|----------------|----------|
| MAP-001 | User(ORM) → User(响应) | id→id, email→email, nickname→nickname, created_at→created_at；**剔除 password_hash**（SEC-002） | 响应绝不含 password_hash |
| MAP-002 | RegisterRequest → User(ORM) | email→email, nickname→nickname, **password → password_hash**（Service 层哈希，不落明文） | INV-9/SEC-002 |
| MAP-003 | (User + JWT) → AuthTokenResponse | access_token/refresh_token/token_type='Bearer'/expires_in(≤86400)/user(MAP-001) | expires_in ≤ 24h（SEC-002） |
| MAP-004 | SurveyCreate → Survey(ORM) | title/description/deadline/allow_anonymous(默认true)/settings(默认{}); status='draft'; creator_id=jwt.user_id | creator_id 由 JWT 推断，不取请求体 |
| MAP-005 | Survey(ORM) → Survey(响应) | id/title/description/status/creator_id/created_at/deadline/allow_anonymous/settings 直映 | share_token 不在 Survey 基础 schema |
| MAP-006 | SurveyUpdate → Survey(ORM) | 仅更新请求中出现的字段（title/description/deadline/allow_anonymous/settings）；未出现字段不变（PATCH 语义） | deadline 可显式置 null |
| MAP-007 | (Survey + Question[]) → SurveyWithQuestions | survey(MAP-005) + questions[](MAP-012, 按 sort_order) | 编辑器详情 |
| MAP-008 | Survey(ORM) → PublicSurvey | id/title/description/status/deadline/allow_anonymous/questions[](MAP-012)；**过滤 creator_id/settings/share_token**（SEC-007） | 公开视图不泄露创建者/内部设置 |
| MAP-009 | (Survey + token) → SurveyPublishResponse | survey(MAP-005) + share_token + share_url(拼接 base_url + /s/ + token) | SEC-004 |
| MAP-010 | (items,total,page,size) → SurveyListResponse | items[](MAP-005) + total_count + page + page_size | 分页元信息 |
| MAP-011 | QuestionCreate → Question(ORM) | type/title/options/required(默认false)/sort_order(省略则 RM-033 追加)/skip_logic/validation_rules; survey_id=path | JSONB 结构见 CV-001~003 |
| MAP-012 | Question(ORM) → Question(响应) | id/survey_id/type/title/options/required/sort_order/skip_logic/validation_rules 直映；validation_rules 中 `_moderation` 保留（前端展示审核徽标 SUG-05） | JSONB 反序列化为 dict/list |
| MAP-013 | QuestionUpdate → Question(ORM) | 仅更新出现字段（PATCH 语义），JSONB 字段整体替换 | 部分更新 |
| MAP-014 | AnswerCreate → Answer(ORM) | share_token(定位 survey→survey_id) / respondent_token / user_id(JWT可选); status='in_progress'; ip_address/user_agent 由请求上下文注入 | BR-4：token 或 user_id 至少其一 |
| MAP-015 | Answer(ORM) → Answer(响应) | id/survey_id/respondent_token/user_id/status/started_at/completed_at/ip_address/user_agent 直映 | - |
| MAP-016 | QuestionResponseSubmit → QuestionResponse(ORM) | question_id/value(多态 JSONB)/response_time_ms; answer_id=path | CV-004 多态校验 |
| MAP-017 | QuestionResponse(ORM) → QuestionResponse(响应) | id/question_id/answer_id/value/response_time_ms 直映 | value JSONB 原样返回 |
| MAP-018 | AIConversationCreate → AIConversation(ORM) | prompt → messages 追加首条 `{role:user, content:prompt}`; user_id=jwt; status='active' | - |
| MAP-019 | AIConversation(ORM) → AIConversation(响应) | id/user_id/messages[](AIMessage: role/content/created_at, flagged 内部保留)/generated_survey_id/status/created_at | messages JSONB → AIMessage[] |
| MAP-020 | RM-044 聚合 → DashboardOverview | total_responses/completed_count/abandoned_count/completion_rate(=completed/total, total=0 时 0)/avg_duration_ms | completion_rate 计算值不落库 |
| MAP-021 | RM-053 聚合 → DashboardQuestionsResponse | questions[]: {question_id/type/title/response_count/option_distribution[{label,count,percentage}]/text_samples[]} | 按题型填充不同字段 |
| MAP-022 | (survey_id + AI 输出) → DashboardInsights | survey_id/generated_at/anomalies[]/key_findings[]/suggestions[] | AI 代理产出（SEC-001） |

---

## 5. 索引设计（IDX-NNN）

> 不使用 FOREIGN KEY（应用层维护引用完整性，§7），但对引用列建普通索引以支撑 JOIN/过滤。

| 编号 | 表 | 索引定义 | 类型 | 支撑查询 | 来源 |
|------|----|----------|------|----------|------|
| IDX-001 | user | PRIMARY KEY(id) | B-tree 主键 | 主键查 RM-003 | - |
| IDX-002 | user | UNIQUE(email) | 唯一 | RM-001 登录/查重（INV-9） | SEC-002 |
| IDX-003 | survey | PRIMARY KEY(id) | B-tree 主键 | RM-011/012 | - |
| IDX-004 | survey | INDEX(creator_id, status) | 复合 B-tree | RM-013 列表按创建者+状态筛选（SEC-007 tenant） | 任务索引要求 |
| IDX-005 | survey | INDEX(title) 或 GIN(title gin_trgm_ops) | B-tree / trigram | RM-013 标题搜索（ILIKE） | 任务索引要求（标题搜索） |
| IDX-006 | survey | UNIQUE(share_token) WHERE share_token IS NOT NULL | 部分唯一 | RM-017 公开访问（SEC-004） | 任务索引要求 |
| IDX-007 | question | PRIMARY KEY(id) | B-tree 主键 | RM-031 | - |
| IDX-008 | question | INDEX(survey_id, sort_order) | 复合 B-tree | RM-032 按问卷取题并排序 | 任务索引要求 |
| IDX-009 | answer | PRIMARY KEY(id) | B-tree 主键 | RM-041 | - |
| IDX-010 | answer | INDEX(survey_id, status) | 复合 B-tree | RM-044 看板聚合、RM-045 | 任务索引要求 |
| IDX-011 | answer | INDEX(respondent_token, survey_id) | 复合 B-tree | RM-042 断线重连定位（DC-6） | EDGE-002/004 |
| IDX-012 | question_response | PRIMARY KEY(id) | B-tree 主键 | - | - |
| IDX-013 | question_response | UNIQUE(answer_id, question_id) | 复合唯一 | RM-050 UPSERT 幂等 + RM-051 按会话取回答 | SUG-02 单一入口 |
| IDX-014 | question_response | INDEX(question_id) | B-tree | RM-053 逐题聚合 JOIN | 任务索引要求 |
| IDX-015 | ai_conversation | PRIMARY KEY(id) | B-tree 主键 | RM-061 | - |
| IDX-016 | ai_conversation | INDEX(user_id) | B-tree | 会话归属查询（SEC-007） | - |
| IDX-017 | question_response | GIN(value) `[INFERRED-可选]` | GIN | RM-053 大数据量 JSONB 展开聚合优化；MVP(<100 用户)可暂缓 | data-flow JSONB 聚合 |

---

## 6. 事务边界（TX-NNN，对照 data-flow DC-1~7）

> 隔离级别默认 PostgreSQL READ COMMITTED；行锁场景通过 `SELECT ... FOR UPDATE` 提供串行化保护（无需 SERIALIZABLE）。

| 编号 | 对应 DC | 场景 | 参与写操作 | 锁策略 | 隔离级别 | 回滚条件 |
|------|---------|------|------------|--------|----------|----------|
| TX-001 | DC-1 | AI 生成落库（confirm） | RM-065(会话→completed+回填) + RM-010(新建 survey draft) + RM-030×N(批量 question) | 无行锁（新建为主） | READ COMMITTED | 任一 INSERT/UPDATE 失败整体回滚，会话保持 active（EDGE-001） |
| TX-002 | DC-2 | 问卷编辑聚合保存 / 题目批量重排 | RM-014(survey) 或 RM-036(批量 sort_order) | 无显式行锁（单事务整体提交） | READ COMMITTED | 排序中间态或任一更新失败整体回滚（避免排序不一致） |
| TX-003 | DC-3 | 发布 guard | RM-016(计数校验) → RM-019(published+share_token) | 无行锁；guard 在事务内先查后写 | READ COMMITTED | COUNT(questions)=0 时不进入写、抛 422（EDGE-010/INV-1），status 不变 |
| TX-004 | DC-4 | 作答提交（行锁） | RM-018(SELECT survey FOR UPDATE) → 校验 status=published → RM-043(answer→completed) | **survey 行锁** FOR UPDATE（EDGE-005） | READ COMMITTED | survey.status≠published 抛 422（EDGE-007/INV-7），answer 状态不变 |
| TX-005 | DC-5 | 软删除 | RM-015(survey.status→deleted) | 无行锁 | READ COMMITTED | 状态∉{draft,closed} 时拒绝（INV-2），不物理删除关联数据（INV-3） |
| TX-006 | DC-6 | 断线重连恢复（只读一致性） | 只读：RM-042 + RM-051（回源 PostgreSQL） | 无锁（只读快照） | READ COMMITTED | 无写操作；Redis 快照缺失时以 PG 为准（INV-8） |
| TX-007 | DC-7 | 关闭问卷 / 关闭后拒答 | 关闭：RM-018(FOR UPDATE)→RM-015(→closed)；拒答复用 TX-004 行锁内校验 | **survey 行锁** FOR UPDATE | READ COMMITTED | 关闭时 status≠published 抛 422；拒答见 TX-004 |

补充事务点：
- **record_response（单题采集，SUG-02）**：RM-050 UPSERT 为单语句原子操作，无需显式多语句事务；REST PATCH /answers/{id} 与 WS `{type:answer}` 复用同一 `AnswerService.record_response()`。
- **AI 消息追加（RM-063）**：单语句 JSONB `||` 追加，原子；对话每轮独立提交，不与生成落库（TX-001）合并。

---

## 7. JSONB 校验规则（CV-NNN）

> 由 Service 层在写入前校验（Pydantic 无法完全表达 JSONB 内部结构）；不使用 FOREIGN KEY，引用完整性由应用层维护（见 RI 段）。

| 编号 | 字段 | 结构约定 | Service 层校验规则 | 来源 |
|------|------|----------|--------------------|------|
| CV-001 | question.options | `[{value:str, label:str, ...}]` 数组 | 选择/矩阵题（single_choice/multiple_choice/matrix）必须非空且每项含 label；text/rating/nps 可为 null；label 去重建议 | er / QuestionType |
| CV-002 | question.skip_logic | `{rules:[{when:{question_id,op,value}, goto:question_id}]}` 对象 | goto/when.question_id 必须指向同 survey 内存在的 question（应用层引用校验）；op ∈ 允许集合 | data-flow JSONB 路径 |
| CV-003 | question.validation_rules | `{min?,max?,min_length?,max_length?,regex?, _moderation?:{flagged:bool,reason:str}}` | 数值区间 min≤max；`_moderation` 为 SUG-05 审核标记约定字段（不新增列），Service 敏感词过滤命中时写入 | SUG-05 / flagged_convention.location_question |
| CV-004 | question_response.value | 多态 oneOf（SUG-01）：single_choice/text→string；multiple_choice→array<string>；rating/nps→number；boolean→boolean；matrix→object | **按 question.type 分派校验**：multiple_choice 必须为数组且元素∈options.value；single_choice 标量且∈options.value；rating/nps 数值在 validation_rules.min~max；text 长度≤max_length；required 题不可空 | SUG-01 / shared-contracts type_mapping polymorphic |
| CV-005 | ai_conversation.messages | `[{role:enum(user/assistant/system), content:str, created_at:datetime, flagged?:bool}]` | role 枚举校验；追加时补 created_at；敏感词命中标记 `flagged=true` 不阻断（SUG-05），严重违规 Service 拦截推 `{type:error}` | SUG-05 / flagged_convention.location_ai_messages / AIMessage |
| CV-006 | survey.settings | `{require_login?:bool, whitelist?:[email], ...}` 对象 | 结构宽松（additionalProperties）；whitelist 元素 email 格式校验；作答权限判定读取（data-flow） | er settings [INFERRED] |

### 引用完整性（应用层维护，RI）

不使用数据库 FOREIGN KEY（避免级联删除破坏软删除语义 INV-3）。以下引用由 Service 层在写入前校验存在性：
- survey.creator_id → user.id（注册后 JWT 保证）
- question.survey_id → survey.id（addQuestion 前校验问卷存在且归属）
- answer.survey_id → survey.id（createAnswer 前校验 published）
- question_response.answer_id/question_id → answer/question（record_response 前校验归属）
- ai_conversation.generated_survey_id → survey.id（生成落库 TX-001 内保证）
- skip_logic 内 question_id 引用（CV-002 应用层校验）

---

## 8. Alembic 迁移策略（决策 12）

- **迁移工具**：Alembic（SQLAlchemy 标准），`alembic revision --autogenerate` 生成，人工复核。
- **初始迁移（0001_initial）**：建 6 张表（user/survey/question/answer/question_response/ai_conversation）+ 全部约束（PK、CHECK 枚举、UNIQUE email/share_token/(answer_id,question_id)）+ 索引 IDX-001~016（IDX-017 GIN 视数据量在后续迁移追加）。
- **迁移文件组织**：`alembic/versions/` 单一初始迁移覆盖建表（greenfield 无历史数据，前提假设 2）；后续 schema 变更每次一个 revision，保持可回滚（upgrade/downgrade 对称）。
- **不写 FOREIGN KEY**：迁移中引用列仅建普通索引（IDX-004/008/010/011/014/016），引用完整性由应用层保证（§7 RI）。
- **枚举实现**：采用 `VARCHAR + CHECK` 约束（shared-contracts type_mapping Enum），便于后续枚举值扩展，避免 PG ENUM 类型的 ALTER 限制。

---

## 9. 跨实体一致性验证

- [x] 6 实体全部设计（user/survey/question/answer/question_response/ai_conversation）
- [x] 每个聚合根有完整 Repository（User/Survey/Answer/AIConversation + 归属实体 Question/QuestionResponse）
- [x] api-detail STEP 引用的 RM 方法均已定义（RM-001~065）
- [x] 每个 OpenAPI 端点涉及的 DTO 均有映射（MAP-001~022）
- [x] data-flow DC-1~7 均有事务边界（TX-001~007）
- [x] 6 个 JSONB 字段均有校验规则（CV-001~006）
- [x] 未使用 FOREIGN KEY，引用完整性应用层维护（§7 RI）
- [x] 未编写可运行 SQL/ORM 语法（伪代码级）
- [x] share_token 列已纳入 survey（SEC-004）
- [x] 字段名与 er-diagram/OpenAPI snake_case 一致，未发明新字段（除 share_token 持久化，OpenAPI 已要求）

## 10. 自检清单执行结果

- [x] 分配范围内所有实体均已设计 Repository
- [x] 每个聚合根都有完整 Repository 接口
- [x] 每个 API 端点涉及的 DTO 都有完整字段映射
- [x] 每个数据流中的多步操作都有事务边界标注（含行锁 DC-4/DC-7）
- [x] 不包含可运行的 SQL 语句和 ORM 框架语法
- [x] 未使用 FOREIGN KEY（应用层维护）
- [x] 编号统计：RM 39 个 / MAP 22 个 / IDX 17 个 / TX 7 个 / CV 6 个
