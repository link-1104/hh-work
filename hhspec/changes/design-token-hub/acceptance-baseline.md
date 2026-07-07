# 验收基准：design-token-hub

> 生成时间：2026-07-07T15:40:00+08:00

---

## FUNC — 功能验收

| 编号 | 场景标题 | 页面 | 来源 |
|------|---------|------|------|
| FUNC-001 | 浏览已发布风格方案列表 | StyleList | acceptance.yml #ACC-001 |
| FUNC-002 | 空列表首次访问引导 | StyleList | acceptance.yml #ACC-002 |
| FUNC-003 | 查看风格完整 Token（颜色/字体/间距） | StyleDetail | acceptance.yml #ACC-003 |
| FUNC-004 | 组件实时预览（切换变体/尺寸/状态） | StyleDetail | acceptance.yml #ACC-004 |
| FUNC-005 | 页面模板预览（列表/详情/表单/仪表盘） | StyleDetail | acceptance.yml #ACC-005 |
| FUNC-006 | 并排对比两套风格 | StyleCompare | acceptance.yml #ACC-006 |
| FUNC-007 | 导出 CSS Variables 格式 | StyleDetail | acceptance.yml #ACC-007 |
| FUNC-008 | 导出设计规范文档 | StyleDetail | acceptance.yml #ACC-008 |
| FUNC-009 | 创建新风格方案（从零/Fork） | StyleEditor | acceptance.yml #ACC-009~010 |
| FUNC-010 | 编辑颜色色板（实时预览同步） | StyleEditor | acceptance.yml #ACC-011 |
| FUNC-011 | 颜色格式校验 | StyleEditor | acceptance.yml #ACC-012 |
| FUNC-012 | 提交风格审核 | StyleEditor | acceptance.yml #ACC-013 |
| FUNC-013 | PM 审核通过 / 退回修改 | ReviewDashboard | acceptance.yml #ACC-014~015 |
| FUNC-014 | 弃用旧版本 | StyleDetail | acceptance.yml #ACC-016 |

---

## EDGE — 边界/异常验收

| 编号 | 场景标题 | 严重度 | 来源 |
|------|---------|--------|------|
| EDGE-001 | 首次访问空列表 → 空态引导 | medium | BND-001 |
| EDGE-002 | Token 空空状态 → 阻断提交 | medium | BND-002 |
| EDGE-003 | 颜色值输入非法格式 → 校验拒绝 | high | BND-003 |
| EDGE-004 | 风格名称为空/重复 → 校验拒绝 | high | BND-004 |
| EDGE-005 | Token 数量超限警告 | low | BND-005 |
| EDGE-006 | 审核中重复提交 → 阻断 | medium | BND-006 |
| EDGE-007 | 已发布被引用风格禁止删除 | high | BND-007 |
| EDGE-008 | 多人同时编辑冲突提示 | medium | BND-008 |
| EDGE-009 | 孤立 Token 数据 → 优雅降级 | medium | BND-009 |
| EDGE-010 | 未授权访问审核功能 → 路由拦截 | high | BND-010 |
| EDGE-011 | 大量组件渲染性能 | medium | BND-011 |

---

## UI — UI 验收检查点

### 页面清单（MVP）

| page_id | 路由 | 说明 |
|---------|------|------|
| StyleList | `/` | 风格方案列表首页，展示所有已发布风格的预览卡片 |
| StyleDetail | `/style/:id` | 风格详情页（Token 展示 + 组件预览 + 页面模板 + 导出） |
| StyleCompare | `/compare?a=&b=` | 两套风格并排对比页 |
| StyleEditor | `/editor/:id?` | 风格编辑器（新建/编辑 Token 和组件规范） |
| ReviewDashboard | `/review` | 审核工作台（PM 审核待发布风格） |

### 核心约束

- 技术栈：Vue 3 + Vite + Tailwind CSS
- 纯前端静态站点，数据以 YAML + Markdown 存储
- 导出格式：CSS Variables + 设计规范文档

### 详细字段/交互规格

> 详细页面交互规格将在 L2 前端详设阶段产出（由 ui_test_designer 生成 ui-test-spec.yml），届时请更新此引用。

---

## PERF — 性能基线

| 指标 | 目标值 | 说明 |
|------|--------|------|
| 首次内容绘制 (FCP) | < 1.5s | 纯静态站点，目标宽松 |
| 页面模板渲染（30+ 组件） | < 2s | 含懒加载优化 |
| 构建产物体积 | < 5MB (gzip) | 不含组件预览截图 |

## SEC — 安全要求

| 要求 | 优先级 | 说明 |
|------|--------|------|
| 审核功能仅 PM/领导角色可见 | high | MVP 可简化为简单的角色标识 |
| XSS 防护（用户输入的风格名称/描述） | high | Vue 默认转义即可覆盖 |
| 无敏感数据暴露 | medium | Token 数据均为设计参数，无用户隐私数据 |
