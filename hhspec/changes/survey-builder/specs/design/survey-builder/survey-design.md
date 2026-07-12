# survey L2 详细设计文档（统一汇总视图）

> 变更：survey-builder（AI 原生问卷平台 survey-platform）
> 生成：l2_design_coordinator Phase 6 · 2026-07-11
> 模式：Bootstrap（全量设计）· 单 domain 串行
> **本文档为汇总视图。L3 精确输入以各专家独立文件为准**：
> - 后端 API 详设：`api-detail.md`（25 端点）
> - 后端数据层详设：`data-detail.md`（6 实体）
> - 前端详设：`frontend-detail.md`（6 页面）
> - 共享契约：`shared-contracts.yml`
> - 冲突报告：`conflict-report.yml`
> - 需求追溯：`requirements-traceability-matrix.yml`
> - L3 实现单元：`task-allocation.yml`

---

## 1. 设计概述

### 1.1 范围与复杂度度量

| 度量项 | 值 |
|--------|-----|
| 端点总数 | 25（23 REST + 2 WebSocket） |
| 实体数 | 6（user/survey/question/answer/question_response/ai_conversation） |
| 聚合根数 | 4（Survey / Answer / User / AIConversation） |
| 逻辑子域 | 3（SM 问卷管理 / AE 作答引擎 / AN 数据分析） |
| 状态机 | 3（survey / answer / ai_conversation） |
| JSONB 字段 | 6（options/skip_logic/validation_rules/value/messages/settings） |
| 前端页面 | 6 |
| 事务边界 | 7（DC-1~7 → TX-001~007） |
| 复杂度评级 | **high**（双向 WebSocket + AI 代理 + 断线重连 + 行锁并发） |

### 1.2 激活范围（activation-matrix full-stack）

- backend_designer（api + data）：已激活，产出 api-detail.md + data-detail.md
- frontend_designer：已激活，产出 frontend-detail.md
- test_designer / error_designer / compliance_designer：未激活

### 1.3 依赖图（子域 + 实现单元）

```
子域数据流（单向）：AN(数据分析) → AE(作答引擎) → SM(问卷管理，核心汇点)
实现单元依赖：U-FE(前端) → U-BE(后端，无外部依赖)
```

### 1.4 共享契约声明

前后端共享约定统一定义于 `shared-contracts.yml`，核心条款：
- **字段传输**：API 契约一律 snake_case，前端透传不做转换层
- **类型映射**：UUID→uuid、DateTime→TIMESTAMPTZ、JSONB→object、Enum→VARCHAR+CHECK
- **错误契约**：HTTP 码体系（401/403/404/422/429/500）+ business_422 判别子
- **WebSocket 契约**：AI 通道 + 作答通道各 client/server 消息类型
- **单一提交入口**（SUG-02）：REST/WS 复用同一 AnswerService
- **安全响应头**（SUG-04）：后端中间件主责 + 前端 meta 兜底
- **flagged 约定**（SUG-05）：审核标记存 JSONB，不新增列
- **tenant 隔离**（SEC-007）：creator_id == jwt.user_id 过滤

---

## 2. API 详细设计（汇总）

25 端点逐个四部分设计（入参验证 V-NNN / 业务逻辑 STEP-NN / 出参构造 / 错误码映射），完整内容见 **`api-detail.md`**。

| 子域 | 端点 | operationId |
|------|------|-------------|
| User | E01~E03 | registerUser / loginUser / refreshToken |
| SM-AI | E04~E06 | createAIConversation / connectAIConversationWs(WS) / cancelAIConversation |
| SM-问卷 | E07~E13 | listSurveys / createSurvey / getSurvey / updateSurvey / deleteSurvey / publishSurvey / closeSurvey |
| SM-题目 | E14~E17 | addQuestion / reorderQuestions / updateQuestion / deleteQuestion |
| AE-作答 | E18~E22 | getSurveyByShareToken / createAnswer / submitQuestionResponse / submitAnswer / connectAnswerWs(WS) |
| AN-看板 | E23~E25 | getDashboardOverview / getDashboardQuestions / getDashboardInsights |

**横切关注点**（api-detail §0）：JWT 鉴权 / tenant 过滤 / CSP 安全头 / AI 限流 / 行锁并发 / 软删除语义。
**WebSocket 通道**（api-detail §WS-A/§WS-B）：握手鉴权 + 消息处理 + 状态流转 + 断线重连 + Redis key。

---

## 3. 数据层详细设计（汇总）

6 实体 Entity Design + Repository(RM-001~065, 39 方法) + DTO 映射(MAP-001~022) + 索引(IDX-001~017) + 事务边界(TX-001~007) + JSONB 校验(CV-001~006)，完整内容见 **`data-detail.md`**。

关键设计：
- 主键 UUID（gen_random_uuid()）；`*_at` 为 TIMESTAMPTZ；软删除通过 status='deleted'
- **不使用 FOREIGN KEY**，引用完整性由应用层维护（避免级联删除破坏软删除 INV-3）
- 唯一持久化补充：`survey.share_token`（发布生成，SEC-004，OpenAPI 已要求）
- Alembic 初始迁移建 6 表 + IDX-001~016；枚举用 VARCHAR+CHECK

---

## 4. 错误处理详细设计（内嵌 API）

error_designer 未激活。错误码映射内嵌于 api-detail 各端点第四部分，沿用 HTTP 码体系（决策 11）：
- 标准错误 ErrorResponse{code, message, detail}（401/403/404/429/500）
- 校验错误 ValidationErrorResponse{code:422, message, errors[]}
- 业务 422 判别子：empty_publish / unsaved_publish / closed_submit / missing_respondent
- WebSocket error 帧：{type:error, code, message}
- AI 降级：overview/questions 纯 SQL 不依赖 AI；insights 失败返回 429/500 + 前端占位

---

## 5. 测试设计（未激活）

test_designer 未激活（activation-matrix test_designer=false）。本次不产出独立测试骨架文件。
测试验收由 L4 validator 按 acceptance-baseline（15 FUNC + 10 EDGE + 7 SEC + 5 PERF）执行。
L3 test_engineer 亦未激活（l3_activation.test_engineer=false）。

---

## 5C. 前端详细设计（汇总）

6 页面详设（组件树 COMP-NNN / Pinia STORE-NNN / 路由 PAGE-NNN / 表单 FORM-NNN），完整内容见 **`frontend-detail.md`**。

| 页面 | 路由 | Store | 覆盖需求 |
|------|------|-------|----------|
| PAGE-001 登录/注册 | /login | useAuthStore | SEC-002 |
| PAGE-002 问卷列表 | /surveys | useSurveyStore | SEC-007 |
| PAGE-003 AI 创建 | /create | useAICreateStore | FUNC-001/002, EDGE-001/009 |
| PAGE-004 编辑器 | /survey/:id/edit | useEditorStore | FUNC-003~007, EDGE-003/010 |
| PAGE-005 对话式作答 | /s/:shareToken | useAnswerStore | FUNC-008~012, EDGE-002/004/007 |
| PAGE-006 数据看板 | /survey/:id/dashboard | useDashboardStore | FUNC-013~015 |

专章：WebSocket 客户端集成（A）/ API 调用清单 25 端点（B）/ Axios 错误拦截器（C）/ 安全 SUG-04·SEC-006·SEC-007（D）/ 性能 PERF（E）/ 生产实现构建清单（F）。

**⚠ 原型 GAP**（frontend-detail §0）：任务原声明的 survey 原型文件不存在（实际为医疗问诊系统原型），采用契约驱动正向设计。L3 需从零构建组件。

---

## 6. 跨领域一致性验证

冲突检测执行 18 维度（CFL-01~18），完整结果见 **`conflict-report.yml`**。

| 结果 | 数量 |
|------|------|
| BLOCKING | 0 |
| GAP | 0 |
| COMPATIBLE（已裁定） | 18 全部 |
| INFO 观察 | 3 |
| **裁定** | **PASS** |

INFO 观察：
1. 前端 API 映射表 FUNC 编号标注瑕疵（不影响契约，以追溯矩阵为准）
2. survey.share_token 持久化补充（已标注来源）
3. 前端原型 GAP（已记录，L3 从零构建 / L4 按 acceptance UI 约束验收）

裁定原则：P-1 契约优先（OpenAPI + shared-contracts 为基准）。

---

## 7. 设计决策记录

- **DD-01**：字段命名统一 snake_case 透传（不设 camelCase↔snake_case 映射层），降低前后端不一致风险
- **DD-02**：不使用数据库 FOREIGN KEY，应用层维护引用完整性，保护软删除语义（INV-3）
- **DD-03**：REST 与 WebSocket 作答复用同一 AnswerService（SUG-02），单一提交入口 + 行锁守卫
- **DD-04**：flagged 审核标记存 JSONB 约定字段（SUG-05），不新增实体/列
- **DD-05**：业务规则 422 复用 HTTP 码 + message 判别子（决策 11），不引入独立错误码空间
- **DD-06**：枚举用 VARCHAR+CHECK 而非 PG ENUM，便于后续扩展
- **DD-07**：前端契约驱动正向设计（原型缺失），L3 从零构建

---

## 8. 风险与待确认项

| 编号 | 风险 | 影响 | 建议 |
|------|------|------|------|
| R-01 | 前端原型缺失，UI 无 ground truth 基线 | L4 UI 验收无像素对照基线 | 按 acceptance UI 约束验收；若需求方补充问卷平台原型，反向覆盖并记录冲突 |
| R-02 | WebSocket 双通道 + AI 流式 + 断线重连为最高复杂度点 | L3 实现/集成风险 | 优先打通 §WS-B 作答通道端到端；集成检查点重点验证重连恢复 |
| R-03 | AI 外部依赖（OpenAI/Claude）不稳定 | 影响创建/洞察 | 已设计降级（手动创建 fallback + SQL 聚合不依赖 AI）；L3 落实指数退避重试 |
| R-04 | IDX-017 GIN 索引 MVP 暂缓 | 大数据量看板聚合性能 | MVP(<100 用户)可暂缓；数据量增长后追加迁移 |
| R-05 | test_engineer 未激活 | 无自动化测试资产 | 依赖 L4 验收；如需回归测试需后续激活 test_designer/test_engineer |
