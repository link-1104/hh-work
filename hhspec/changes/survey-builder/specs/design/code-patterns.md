# code-patterns.md — 编码模式库

> 变更：survey-builder（AI 原生问卷平台 survey-platform）
> **自动生成** — 基于 L2 设计产出提取，需人工确认和补充。
> 生成：l2_design_coordinator（Bootstrap 模式）· 2026-07-11

## 后端模式（Python FastAPI + SQLAlchemy）

### CP-001 分层调用约定
API 路由不含业务逻辑，仅编排调用 Service；Service 持有事务边界与业务规则；Repository 仅参数化 CRUD，不含业务判断（data-flow 分层）。

### CP-002 tenant 过滤模式（SEC-007）
创建者侧端点：Service 层用 `get_*_by_id_and_creator(id, jwt.user_id)` 过滤；区分「不存在→404」与「存在但非本人→403」（先 RM-011 原始查存在性，再判归属）。

### CP-003 事务边界模式
多步写操作在 Service 层显式开启事务（DC-1 AI 落库 / DC-2 编辑聚合 / DC-4 提交行锁）；任一步失败整体回滚。行锁场景 `SELECT ... FOR UPDATE`（RM-018）后校验状态再写。

### CP-004 单一提交入口模式（SUG-02）
REST 端点与 WebSocket 消息处理复用同一 Service 方法（AnswerService.record_response() / submit()），避免双通道逻辑分叉。

### CP-005 软删除模式（INV-3/BR-2）
删除只更新 `status='deleted'`，不物理删除；不使用 FK 级联；查询默认排除 deleted（除非显式筛选）。

### CP-006 JSONB 写入前校验模式
JSONB 字段（options/skip_logic/validation_rules/value/messages/settings）由 Service 层在写入前按结构约定校验（CV-001~006）；Pydantic 无法完全表达 JSONB 内部结构。

### CP-007 多态 value 校验模式（SUG-01）
question_response.value 按 question.type 分派校验：multiple_choice→数组、single_choice→标量∈options、rating/nps→区间、text→长度、required→非空（CV-004）。

### CP-008 AI 代理 + 降级模式
AI Key 仅 Service 层持有（SEC-001）；调用设超时 + 指数退避重试（1s/2s/4s，≤3 次）；失败推 {type:error} 保持会话 active；看板 overview/questions 纯 SQL 不依赖 AI。

### CP-009 flagged 审核标记模式（SUG-05）
敏感词命中标记存 JSONB 约定字段（messages[].flagged / validation_rules._moderation），不新增列；不阻断流程，严重违规才拦截。

### CP-010 错误响应模式（决策 11）
Service 抛 BizException(code)；API 全局处理器映射为 ErrorResponse/ValidationErrorResponse；业务 422 用 message 区分（business_422_discriminator）。

## 前端模式（Vue 3 + Pinia）

### CP-020 Store 命名与 API 绑定
use<Domain>Store；每个 action 标注调用的 operationId；state 保持 snake_case 与 API 一致。

### CP-021 WebSocket composable 封装
useWebSocket 基座 + 通道特化（useAIChannel/useAnswerChannel）；连接/鉴权帧/消息分派/断线重连（作答按 localStorage respondent_token）。

### CP-022 axios 拦截器统一错误处理
请求拦截注入 Bearer token；响应拦截按 6 类码分派（401 refresh 重放/403/404/422 字段高亮或 toast/429 退避/500 兜底）。

### CP-023 脏状态检测（EDGE-003）
编辑器维护 dirty 标记；beforeRouteLeave + 发布前校验，未保存拦截提示。

### CP-024 XSS 防护（SEC-006）
Vue 默认转义；禁止 v-html 渲染 AI 生成/用户输入内容（除非 DOMPurify sanitize，MVP 不启用）。
