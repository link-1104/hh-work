# Survey Builder 原型

## 概述
AI 原生问卷平台，对标问卷星做差异化创新。极简体验 + AI 全链路（生成→作答→分析→决策）。

## 预览
启动方式（任选其一）：
1. `./scripts/prototype.sh`（推荐，一键启动）
2. `pnpm run prototype:dev`（项目根 package.json 脚本）
3. `cd hhspec/prototype && pnpm dev`（手动方式）

访问地址：**http://localhost:5173**

## 技术栈
- 原型实现：pnpm + Vue 3 + Vite + Tailwind CSS + Headless UI
- 预览方式：`pnpm dev` 热更新，修改 `.vue` 文件后浏览器自动刷新
- 目标生产框架：Vue 3 + Vite + Tailwind CSS（前端） + Python FastAPI（后端）
- UI 风格：Runda Default（企业级极简质感，墨黑灰阶 + 深青点缀）

## 功能范围

### Must Have（本次原型）
| 编号 | 功能 | 对应页面 |
|------|------|----------|
| F-001 | JWT 用户认证 | Login |
| F-002 | 问卷列表（搜索+筛选） | SurveyList |
| F-003 | AI 对话创建问卷 | AICreate |
| F-004 | 题目增删改 | SurveyEditor |
| F-005 | 六种题目类型 | SurveyEditor |
| F-006 | 题目必填设置 | SurveyEditor |
| F-007 | 问卷发布 | SurveyEditor |
| F-008 | 问卷关闭 | SurveyEditor |
| F-009 | 问卷软删除 | SurveyEditor |
| F-010 | 分享链接安全 | SurveyEditor |
| F-011 | 聊天气泡式逐题作答 | AnswerChat |
| F-012 | 作答打断/跳过 | AnswerChat |
| F-013 | 作答提交 | AnswerChat |
| F-014 | 匿名作答恢复 | AnswerChat |
| F-015 | 回收概览 | Dashboard |
| F-016 | 逐题统计分析 | Dashboard |
| F-017 | AI 分析洞察 | Dashboard |

## 页面清单

| 页面 | 组件 | 路由 | 类型 | 包含功能 |
|------|------|------|------|----------|
| 登录页 | Login.vue | /login | 表单页 | F-001 |
| 问卷列表 | SurveyList.vue | /surveys | 列表页 | F-002 |
| AI 对话创建 | AICreate.vue | /create | 对话页 | F-003 |
| 问卷编辑器 | SurveyEditor.vue | /survey/:id/edit | 编辑器 | F-004~010 |
| 对话式作答 | AnswerChat.vue | /s/:shareToken | 对话页 | F-011~014 |
| 数据回收看板 | Dashboard.vue | /survey/:id/dashboard | 仪表盘 | F-015~017 |

## 页面流转
```
[Login] → [SurveyList] → [AICreate] → [SurveyEditor] → 发布
                                  ↓                        ↓
                            [SurveyList]              [Dashboard]
                                  ↓
                            [AnswerChat] ← 分享链接独立访问
```

## 设计决策

| 决策 | 选择 | 理由 |
|------|------|------|
| 设计风格 | Runda Default | 极简质感，企业级数据平台风格，与 AI 问卷平台气质匹配 |
| 导航模式 | 顶部导航栏 | 创建者端两个核心入口（问卷列表、AI创建），简洁清晰 |
| 作答界面 | 全屏对话式 | ChatGPT 风格气泡，无传统导航，最大化作答沉浸感 |
| 编辑器模式 | 内联编辑 | Notion 风格，点击即编辑，拖拽排序 |

## 下一步
- 继续细化原型 → 再次运行 `/pd:prototype`
- 推进实施 → 运行 `/pd:apply`
- 查看功能详情 → 阅读 [feature-map.md](feature-map.md)
