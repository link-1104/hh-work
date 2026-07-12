# 验收基准：survey-builder

生成时间：2026-07-10

## FUNC — 功能验收

| 编号 | 场景标题 | 页面 | 来源 |
|------|---------|------|------|
| FUNC-001 | 用户可通过 AI 对话创建一份完整问卷 | AI 对话创建 | L0 business-flow F-survey-create |
| FUNC-002 | AI 在生成问卷前进行反问澄清（目标受众、题目数量、风格偏好） | AI 对话创建 | Phase 2 UX-1 决策 |
| FUNC-003 | AI 生成的结果可在问卷编辑器中查看和微调 | 问卷编辑器 | L0 business-flow F-survey-edit |
| FUNC-004 | 创建者可增删改题目、调整顺序、设置必填和跳转逻辑 | 问卷编辑器 | L0 business-flow F-survey-edit |
| FUNC-005 | 问卷可从草稿发布为公开链接（guard: 至少有一道题目） | 问卷编辑器 | L0 state-machine survey: draft→published |
| FUNC-006 | 已发布问卷可关闭（停止回收） | 问卷编辑器 | L0 state-machine survey: published→closed |
| FUNC-007 | 草稿和已关闭问卷可删除（软删除） | 问卷编辑器 | L0 state-machine survey→deleted |
| FUNC-008 | 作答者通过分享链接以聊天气泡式界面逐题作答 | 对话式作答 | L0 business-flow F-answer-submit |
| FUNC-009 | 作答者可跳过/打断 AI（WebSocket 双向通信） | 对话式作答 | Phase 2 TECH-2 决策 |
| FUNC-010 | 作答超时或主动放弃时标记为 abandoned | 对话式作答 | L0 state-machine answer: in_progress→abandoned |
| FUNC-011 | 完成全部题目后提交，记录完整作答 | 对话式作答 | L0 state-machine answer: in_progress→completed |
| FUNC-012 | 匿名作答者通过浏览器 token 标识，登录用户关联 User ID | 对话式作答 | Phase 2 TECH-3 决策 |
| FUNC-013 | 创建者在数据回收看板查看回收概览（回收数/完成率/平均耗时） | 数据回收看板 | L0 business-flow F-dashboard |
| FUNC-014 | 看板展示逐题统计分析（各选项占比/图表） | 数据回收看板 | L0 business-flow F-dashboard |
| FUNC-015 | 看板提供 AI 分析洞察（异常模式/关键发现/建议） | 数据回收看板 | L0 business-flow F-dashboard |

## EDGE — 边界/异常验收

| 编号 | 场景 | 预期行为 |
|------|------|---------|
| EDGE-001 | AI API 调用超时（OpenAI/Claude 不可用） | 返回友好错误提示，允许重试，不丢失已输入内容 |
| EDGE-002 | WebSocket 连接中断（作答中） | 自动重连，恢复作答进度（已答题目不丢失） |
| EDGE-003 | 问卷发布后仍有未保存编辑 | 提示保存，不允许发布未保存的变更 |
| EDGE-004 | 匿名作答者关闭浏览器后重新打开 | 通过 browser token 恢复作答进度 |
| EDGE-005 | 并发作答同一问卷（高负载） | PostgreSQL 行锁保护数据一致性 |
| EDGE-006 | AI 生成内容包含不当内容 | 后端过滤敏感词，前端展示审核标记 |
| EDGE-007 | 问卷已关闭后作答者尝试提交 | 拒绝提交，提示问卷已关闭 |
| EDGE-008 | 创建者删除已有作答记录的问卷 | 软删除（标记 deleted），作答数据保留 |
| EDGE-009 | AI 生成问卷时用户取消 | AI 对话标记 cancelled，已生成的题目保留在对话历史中 |
| EDGE-010 | 创建问卷时无题目就尝试发布 | guard 拦截，提示"请先添加至少一道题目" |

## UI — UI 验收检查点

> ⚠ 无原型文件。UI 验收将在实现阶段通过 L4 UI Verifier 检查。

### 页面清单

| page_id | 说明 | 路由 |
|---------|------|------|
| ai-create | AI 对话创建问卷 | /create |
| survey-editor | 问卷编辑器 | /survey/:id/edit |
| survey-answer | 对话式作答 | /s/:shareId |
| dashboard | 数据回收看板 | /survey/:id/dashboard |

### 核心约束
- 聊天气泡式作答界面（ChatGPT 风格，非传统表单）
- Notion/Airtable 级别现代交互（拖拽排序、内联编辑、实时预览）
- 移动端响应式适配

## PERF — 性能基线

| 指标 | 目标值 | 说明 |
|------|--------|------|
| AI 对话首字响应 | < 3s | 用户发送需求后 AI 开始回复的时间 |
| WebSocket 题目推送 | < 500ms/题 | 作答中每道题的加载时间 |
| 看板数据加载 | < 2s | 100 条作答记录的聚合查询 |
| 页面首屏渲染 | < 2s | Lighthouse Performance ≥ 90 |
| AI 生成完整问卷 | < 30s | 10 题问卷端到端生成时间 |

## SEC — 安全要求

| 编号 | 要求 | 说明 |
|------|------|------|
| SEC-001 | AI API Key 仅后端持有，前端不可见 | 通过 Fat Backend 代理调用 |
| SEC-002 | 创建者 JWT token 过期时间 ≤ 24h | Refresh token 可延长至 7 天 |
| SEC-003 | 作答者 browser token 不关联任何身份信息 | 匿名作答隐私保护 |
| SEC-004 | 问卷分享链接含随机 token，不可枚举 | 防止未授权访问 |
| SEC-005 | SQL 注入防护 | SQLAlchemy ORM 参数化查询 |
| SEC-006 | XSS 防护 | Vue 3 默认转义 + CSP header |
| SEC-007 | 作答数据仅创建者可查看 | API 层 tenant_id 过滤 |
