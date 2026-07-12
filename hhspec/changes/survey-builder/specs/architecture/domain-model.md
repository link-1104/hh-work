# 领域模型 - survey-platform

> 变更：survey-builder
> 模式：Bootstrap（greenfield，从零设计）
> domain_code：`survey`
> 来源：er-diagram.yml / state-machine.yml / business-flow.yml / decision.md（决策 10）/ acceptance-baseline.md

## 概述

本文档定义 AI 原生问卷平台的领域模型。系统采用**单一限界上下文**（Bounded Context）`survey-platform`，以单体架构承载问卷全生命周期（创建 → 分发 → 作答 → 回收分析）。

模型由 6 个实体构成：`user`、`survey`、`question`、`answer`、`question_response`、`ai_conversation`，归并为 4 个聚合根，划分为 3 个逻辑子域。

---

## 限界上下文（Bounded Context）

### survey-platform（单体）

- **上下文名称**：survey-platform
- **domain_code**：`survey`
- **部署形态**：单体（Fat Backend，Python FastAPI + PostgreSQL/JSONB），MVP 单机 Docker Compose
- **依据**：decision.md 决策 4（Fat Backend）、决策 10（统一限界上下文）、决策 13（单机部署）

**为何统一为单一上下文**（决策 10）：
- 三个子域共享 `Survey` / `Question` / `Answer` 三个核心实体，拆分会导致核心实体跨上下文重复建模。
- 拆分上下文会引入分布式事务与跨上下文查询开销，MVP 阶段（在线用户 < 100）完全没必要。
- 单体架构在 MVP 阶段开发效率最高，且保留后续按子域垂直拆分的演进空间。

---

## 领域边界

本节定义 `survey-platform` 上下文内部三个子域的职责边界、实体归属与协作关系。三个子域**逻辑隔离、物理同库**（同一 PostgreSQL 实例，代码层通过模块隔离），不构成独立限界上下文。

### 子域清单

#### SM: 问卷管理子域（Survey Management）

- **职责**：问卷与题目的创建、编辑、发布、关闭、删除；AI 对话式生成问卷。
- **实体归属**：`survey`、`question`、`ai_conversation`
- **边界**：
  - 负责：问卷生命周期管理（draft/published/closed/deleted）、题目 CRUD 与排序/跳转逻辑、AI 对话会话管理与问卷生成
  - 不负责：作答数据采集（由作答引擎子域负责）、聚合统计（由数据分析子域负责）
- **对外接口**：问卷管理 API（创建/编辑/发布/关闭/删除）、AI 对话创建 API、分享链接生成
- **依赖子域**：无（作为核心域，被其他子域引用）

#### AE: 作答引擎子域（Answer Engine）

- **职责**：作答会话管理、对话式（WebSocket）逐题作答、单题答案采集、提交/放弃处理。
- **实体归属**：`answer`、`question_response`
- **边界**：
  - 负责：作答会话生命周期（in_progress/completed/abandoned/deleted）、WebSocket 双向对话式作答、匿名/登录作答者标识、单题回答采集与耗时记录、断线重连恢复
  - 不负责：问卷/题目定义（读取自问卷管理子域）、数据聚合分析（由数据分析子域负责）
- **对外接口**：作答会话 API、WebSocket 作答通道、提交/放弃端点
- **依赖子域**：SM（读取已发布 `survey` 与其 `question` 定义）

#### AN: 数据分析子域（Analytics）

- **职责**：基于作答数据的回收概览、逐题统计聚合、AI 分析洞察、数据导出。
- **实体归属**：无自有实体（只读消费 `answer`、`question_response`）
- **边界**：
  - 负责：回收概览（回收数/完成率/平均耗时）、逐题统计（选项占比/图表）、AI 洞察（异常模式/关键发现/建议）、数据导出
  - 不负责：作答数据写入（由作答引擎子域负责）、问卷定义变更（由问卷管理子域负责）
- **对外接口**：数据看板查询 API、AI 分析代理端点、导出端点
- **依赖子域**：SM（读取 `survey`/`question`）、AE（只读聚合 `answer`/`question_response`）

### 依赖矩阵

| 子域 | SM | AE | AN |
|------|----|----|----|
| SM（问卷管理） | -  | ✗  | ✗  |
| AE（作答引擎） | ✓  | -  | ✗  |
| AN（数据分析） | ✓  | ✓  | -  |

**图例**：✓ 允许依赖 / ✗ 禁止依赖 / - 自身

**规则**：
- SM 为核心域，不依赖其他子域。
- AE 读取 SM 的问卷/题目定义。
- AN 只读消费 SM 与 AE 的数据，处于依赖链末端。

### 循环依赖检测结果

- **检测时间**：2026-07-11
- **检测方法**：对依赖矩阵构建有向图 DFS 检测环
- **检测结果**：无循环依赖（依赖方向单向：AN → AE → SM，SM 为汇点）

### 子域依赖图

```mermaid
graph TD
    AN[数据分析子域 Analytics] --> AE[作答引擎子域 Answer Engine]
    AN --> SM[问卷管理子域 Survey Management]
    AE --> SM
```

---

## 领域模型（Domain Model）

### 聚合根识别

| 聚合根 | 内含实体 | 一致性边界 | 所属子域 |
|--------|---------|-----------|---------|
| Survey | Question | 问卷及其题目的编辑、发布一致性 | SM |
| Answer | QuestionResponse | 单次作答及其逐题回答的完整性 | AE |
| User | -（独立聚合根） | 创建者账户与认证信息 | 全局共享 |
| AIConversation | -（独立聚合根） | AI 对话会话与生成结果 | SM |

### 聚合根

#### Survey（问卷聚合根）

- **职责**：管理问卷及其题目集合的生命周期，控制发布/关闭/删除状态流转。
- **一致性边界**：`Survey` 与其 `Question` 集合作为一个整体保存与编辑（编辑保存为事务边界，见 business-flow F-survey-edit `tx_boundary: true`）。
- **不变量**：
  - INV-1：发布问卷至少包含一道题目（`publish` guard: `has_questions`，见 state-machine survey.draft→published、FUNC-005、EDGE-010）。
  - INV-2：状态流转仅允许 draft→published→closed，以及 draft/closed→deleted（不可逆软删除）。
  - INV-3：软删除（status=deleted）保留问卷及其题目与关联作答数据，不物理删除（EDGE-008、FUNC-007）。
  - INV-4：问卷关闭（closed）后拒绝新作答提交（EDGE-007）。
- **状态机**：draft → published → closed → deleted（见 state-machine.yml survey）
- **属性**（复述 er-diagram，不新增）：`id`、`title`、`description`、`status`、`creator_id`、`created_at`、`deadline`、`allow_anonymous`、`settings(JSONB)`
- **行为**：`publish()`（校验 has_questions）、`close()`、`delete()`、`generateShareLink()`、`addQuestion()`/`removeQuestion()`/`reorderQuestions()`

#### Answer（作答聚合根）

- **职责**：管理单次作答会话及其逐题回答，控制提交/放弃状态流转。
- **一致性边界**：`Answer` 与其 `QuestionResponse` 集合作为整体持久化；提交时保证所有已答题目一并落库。
- **不变量**：
  - INV-5：一次作答（`Answer`）归属于唯一 `survey`；匿名作答通过 `respondent_token` 标识，登录作答关联 `user_id`（二者至少其一，见 FUNC-012、SEC-003）。
  - INV-6：作答状态流转仅允许 in_progress→completed 或 in_progress→abandoned；三态均可被创建者软删除为 deleted。
  - INV-7：仅当作答归属问卷处于 published 状态时可提交完成（EDGE-007）。
  - INV-8：断线重连按 `respondent_token` 恢复进度，已采集的 `QuestionResponse` 不丢失（EDGE-002、EDGE-004）。
- **状态机**：in_progress → completed / abandoned → deleted（见 state-machine.yml answer）
- **属性**（复述 er-diagram）：`id`、`survey_id`、`respondent_token`、`user_id`、`status`、`started_at`、`completed_at`、`ip_address`、`user_agent`
- **行为**：`recordResponse()`、`submit()`（in_progress→completed）、`abandon()`（in_progress→abandoned）、`deleteByCreator()`

#### User（用户聚合根）

- **职责**：平台创建者账户与认证信息管理。
- **一致性边界**：账户信息自成一致性边界，通过 ID 被 Survey/Answer/AIConversation 引用。
- **不变量**：
  - INV-9：`email` 唯一，作为 JWT 登录凭据；`password_hash` 存储密码哈希，不存明文（决策 6、SEC-002）。
- **属性**（复述 er-diagram）：`id`、`email`、`password_hash`、`nickname`、`created_at`
- **行为**：`authenticate()`、`issueJwt()`

#### AIConversation（AI 对话聚合根）

- **职责**：管理 AI 对话式问卷创建会话的历史与生成结果。
- **一致性边界**：对话历史（`messages` JSONB）与生成的问卷引用构成一致性边界。
- **不变量**：
  - INV-10：会话状态流转仅允许 active→completed（生成成功）或 active→cancelled（用户取消）；两态均可软删除为 deleted。
  - INV-11：用户取消（cancelled）时，已生成的题目保留在对话历史 `messages` 中（EDGE-009）。
  - INV-12：生成成功时 `generated_survey_id` 指向新建的 draft 问卷（business-flow F-survey-create n7→n8）。
- **状态机**：active → completed / cancelled → deleted（见 state-machine.yml ai_conversation）
- **属性**（复述 er-diagram）：`id`、`user_id`、`messages(JSONB)`、`generated_survey_id`、`status`、`created_at`
- **行为**：`sendMessage()`、`generateSurvey()`（active→completed）、`cancel()`（active→cancelled）

### 实体

#### Question（题目实体）

- **归属聚合**：Survey
- **职责**：承载单个题目的类型、选项、必填、排序、跳转逻辑与校验规则。
- **属性**（复述 er-diagram）：`id`、`survey_id`、`type(single_choice/multiple_choice/text/rating/nps/matrix)`、`title`、`options(JSONB)`、`required`、`sort_order`、`skip_logic(JSONB)`、`validation_rules(JSONB)`
- **约束**：随 `Survey` 聚合根生命周期存续，不可脱离问卷独立存在。

#### QuestionResponse（单题回答实体）

- **归属聚合**：Answer
- **职责**：记录某次作答中对某道题目的答案值与作答耗时。
- **属性**（复述 er-diagram）：`id`、`question_id`、`answer_id`、`value(JSONB，多选为数组)`、`response_time_ms`
- **约束**：随 `Answer` 聚合根生命周期存续，不可脱离作答记录独立存在。

---

## 领域模型图

```mermaid
classDiagram
    class Survey {
        <<Aggregate Root>>
        +UUID id
        +String title
        +String description
        +SurveyStatus status
        +UUID creatorId
        +DateTime createdAt
        +DateTime deadline
        +Boolean allowAnonymous
        +Json settings
        +publish()
        +close()
        +delete()
        +generateShareLink()
    }

    class Question {
        <<Entity>>
        +UUID id
        +UUID surveyId
        +QuestionType type
        +String title
        +Json options
        +Boolean required
        +Int sortOrder
        +Json skipLogic
        +Json validationRules
    }

    class Answer {
        <<Aggregate Root>>
        +UUID id
        +UUID surveyId
        +String respondentToken
        +UUID userId
        +AnswerStatus status
        +DateTime startedAt
        +DateTime completedAt
        +String ipAddress
        +String userAgent
        +recordResponse()
        +submit()
        +abandon()
        +deleteByCreator()
    }

    class QuestionResponse {
        <<Entity>>
        +UUID id
        +UUID questionId
        +UUID answerId
        +Json value
        +Int responseTimeMs
    }

    class User {
        <<Aggregate Root>>
        +UUID id
        +String email
        +String passwordHash
        +String nickname
        +DateTime createdAt
        +authenticate()
        +issueJwt()
    }

    class AIConversation {
        <<Aggregate Root>>
        +UUID id
        +UUID userId
        +Json messages
        +UUID generatedSurveyId
        +AIConversationStatus status
        +DateTime createdAt
        +sendMessage()
        +generateSurvey()
        +cancel()
    }

    Survey "1" *-- "0..*" Question : 组合
    Answer "1" *-- "0..*" QuestionResponse : 组合
    Survey "0..*" --> "1" User : 关联(creator)
    Answer "0..*" --> "1" Survey : 关联
    Answer "0..*" --> "0..1" User : 关联(登录作答者)
    QuestionResponse "0..*" --> "1" Question : 关联
    AIConversation "0..*" --> "1" User : 关联
    AIConversation "0..1" --> "0..1" Survey : 关联(生成结果)
```

## 关系说明

| 关系 | 类型 | 多重性 | 说明（来源：er-diagram.yml） |
|------|------|--------|------|
| Survey ↔ Question | 组合 | 1:N | 题目随问卷存续，问卷软删除时题目一并保留（survey.relations 1n / question.relations n1） |
| Answer ↔ QuestionResponse | 组合 | 1:N | 单题回答随作答记录存续（question_response.relations answer n1） |
| Survey → User | 关联 | N:1 | 问卷由创建者拥有（survey.creator_id → user） |
| Answer → Survey | 关联 | N:1 | 作答归属某问卷（answer.survey_id → survey） |
| Answer → User | 关联 | N:0..1 | 登录作答者关联 User，匿名时为 null（answer.user_id） |
| QuestionResponse → Question | 关联 | N:1 | 回答指向具体题目（question_response.question_id） |
| AIConversation → User | 关联 | N:1 | 对话会话归属创建者（ai_conversation.user_id） |
| AIConversation → Survey | 关联 | 0..1:0..1 | 生成成功时指向新建 draft 问卷（ai_conversation.generated_survey_id） |

---

## 领域事件（Domain Events）

领域事件对应 state-machine.yml 中的状态转换，供子域间协作与后续异步扩展参考。

| 事件 | 触发转换 | 来源状态机 | 消费方 |
|------|---------|-----------|--------|
| SurveyPublished | draft → published | survey.publish (guard: has_questions) | SM（生成分享链接，F-survey-publish n5）、AE（开放作答入口） |
| SurveyClosed | published → closed | survey.close | AE（拒绝新作答，EDGE-007） |
| SurveyDeleted | draft/closed → deleted | survey.delete | AN（从统计中排除，作答数据软保留 EDGE-008） |
| AnswerCompleted | in_progress → completed | answer.submit | AN（计入回收概览与逐题统计，FUNC-013/014） |
| AnswerAbandoned | in_progress → abandoned | answer.abandon | AN（计入未完成统计，FUNC-010） |
| AnswerDeletedByCreator | in_progress/completed/abandoned → deleted | answer.delete_by_creator | AN（从统计中排除） |
| AIConversationCompleted | active → completed | ai_conversation.generate_success | SM（落库生成的 draft 问卷，F-survey-create n7→n8） |
| AIConversationCancelled | active → cancelled | ai_conversation.cancel | SM（保留已生成题目于对话历史，EDGE-009） |

> 说明：MVP 阶段为单体同进程，领域事件以进程内同步调用/方法编排实现（decision.md 决策 13），事件表用于标注协作契约与未来异步演进空间。

---

## 子域间协作关系

三个子域通过共享核心实体（Survey / Question / Answer）在同一数据库内协作，数据单向流动，无循环依赖。

### 协作数据流

```mermaid
graph LR
    subgraph SM[问卷管理子域]
        S[Survey]
        Q[Question]
        AC[AIConversation]
    end
    subgraph AE[作答引擎子域]
        A[Answer]
        QR[QuestionResponse]
    end
    subgraph AN[数据分析子域]
        DASH[回收看板/AI洞察]
    end

    AC -->|生成 draft| S
    S -->|已发布问卷+题目定义| A
    Q -->|题目定义| A
    A -->|采集| QR
    A -->|完成的作答| DASH
    QR -->|逐题回答| DASH
    S -->|问卷元信息| DASH
```

### 协作说明

1. **SM → SM（AI 生成）**：`AIConversation` 生成成功后创建 draft `Survey`（F-survey-create），会话与问卷同属问卷管理子域。
2. **SM → AE（作答启动）**：作答引擎读取问卷管理子域已发布的 `Survey` 及其 `Question` 定义，通过 WebSocket 驱动逐题作答（F-answer-submit、决策 5）。
3. **AE 内部（作答采集）**：`Answer` 聚合逐题采集 `QuestionResponse`，提交时整体落库（F-answer-submit）。
4. **AE + SM → AN（数据分析）**：数据分析子域只读聚合作答引擎的 `Answer`/`QuestionResponse`，结合问卷管理子域的 `Survey`/`Question` 元信息，产出回收概览、逐题统计与 AI 洞察（F-dashboard、FUNC-013/014/015）。
5. **数据流向单向**：SM 为核心（被引用），AE 依赖 SM，AN 依赖 AE 与 SM，无反向依赖，符合依赖矩阵。

---

## 业务规则汇总

| 规则 | 描述 | 涉及聚合 | 验证时机 | 来源 |
|------|------|---------|---------|------|
| BR-1 | 发布问卷至少一道题目 | Survey | publish 时 | state-machine guard has_questions、FUNC-005、EDGE-010 |
| BR-2 | 软删除保留数据 | Survey / Answer / AIConversation | delete 时 | 各状态机 →deleted、EDGE-008 |
| BR-3 | 已关闭问卷拒绝新作答提交 | Survey / Answer | submit 时 | EDGE-007 |
| BR-4 | 匿名 token 或登录 user_id 至少其一 | Answer | 作答会话创建时 | FUNC-012、SEC-003 |
| BR-5 | 断线按 respondent_token 恢复进度 | Answer | WebSocket 重连时 | EDGE-002、EDGE-004 |
| BR-6 | AI 取消保留已生成题目 | AIConversation | cancel 时 | EDGE-009 |
| BR-7 | email 唯一且密码哈希存储 | User | 注册/登录时 | 决策 6、SEC-002 |
| BR-8 | 作答数据仅创建者可见 | Answer | 数据看板查询时 | SEC-007 |

---

## 设计自检结果

- [x] 所有 6 个实体均纳入模型，均有唯一标识（UUID，源自 er-diagram pk）
- [x] 聚合根明确标注（Survey / Answer / User / AIConversation）
- [x] 聚合边界合理（Survey+Question、Answer+QuestionResponse 均为 1 聚合根 + 1 实体）
- [x] 关系类型明确（组合/关联）、多重性明确（1:N / N:1 / 0..1）
- [x] 业务规则归属明确（每条 BR 指向维护聚合根）
- [x] 每个子域有明确职责与边界（负责什么、不负责什么）
- [x] 依赖矩阵覆盖全部 3 个子域，无循环依赖（AN→AE→SM 单向）
- [x] 领域事件对应 state-machine 全部状态转换
- [x] domain_code 固定为 `survey`
- [x] 未发明新实体/新字段/新决策，严格复述 L0/L1 产出
- [x] 文档包含"领域边界"章节（detect.sh 检查项）
