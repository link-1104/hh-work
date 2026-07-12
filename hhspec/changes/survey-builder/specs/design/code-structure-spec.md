# code-structure-spec.md — 代码包结构规范

> 变更：survey-builder（AI 原生问卷平台 survey-platform）
> 生成：l2_design_coordinator（Bootstrap 自动生成）· 2026-07-11
> 用途：L3 Implementer 编码时的目录定位依据
> **自动生成** — 基于 L1 领域模型 + L2 设计产出提取，需人工确认。

## 1. 顶层结构（单机 Docker Compose，决策 13）

```
survey-platform/
├── backend/                    # Python FastAPI（Fat Backend）
├── frontend/                   # Vue 3 + Vite SPA
├── docker-compose.yml          # 前端 + 后端 + PostgreSQL + Redis
└── .env.example
```

## 2. 后端结构（backend/）— 按子域 + 分层组织

依据 domain-model 三子域（SM/AE/AN）+ data-flow 四层（API/Service/Repository/Infra）。

```
backend/
├── app/
│   ├── main.py                 # FastAPI 应用入口 + 中间件注册
│   ├── core/                   # 横切关注点（api-detail §0）
│   │   ├── security.py         # JWT 鉴权(§0.1) + 密码哈希
│   │   ├── middleware.py       # SecurityHeadersMiddleware CSP(§0.3/SUG-04)
│   │   ├── tenant.py           # tenant 过滤依赖(§0.2/SEC-007)
│   │   ├── ratelimit.py        # AI 限流 Redis(§0.4)
│   │   ├── exceptions.py       # BizException + 全局异常处理器(§0.7)
│   │   └── config.py           # 配置（AI Key 仅此加载，SEC-001）
│   ├── db/
│   │   ├── session.py          # SQLAlchemy 引擎/会话
│   │   └── base.py             # ORM Base
│   ├── models/                 # ORM 实体（PascalCase，data-detail §2）
│   │   ├── user.py             # User
│   │   ├── survey.py           # Survey / Question
│   │   ├── answer.py           # Answer / QuestionResponse
│   │   └── ai_conversation.py  # AIConversation
│   ├── schemas/                # Pydantic DTO（snake_case，MAP-NNN）
│   │   ├── auth.py             # RegisterRequest/LoginRequest/AuthTokenResponse
│   │   ├── survey.py           # Survey/SurveyCreate/SurveyUpdate/PublicSurvey/...
│   │   ├── question.py         # Question/QuestionCreate/QuestionUpdate/Reorder
│   │   ├── answer.py           # Answer/AnswerCreate/QuestionResponse*/...
│   │   ├── ai.py               # AIConversation*/WS 消息 schema
│   │   └── dashboard.py        # DashboardOverview/Questions/Insights
│   ├── repositories/           # Repository 层（RM-NNN，参数化查询 SEC-005）
│   │   ├── user_repo.py        # RM-001~003
│   │   ├── survey_repo.py      # RM-010~020（含行锁 RM-018）
│   │   ├── question_repo.py    # RM-030~037
│   │   ├── answer_repo.py      # RM-040~045（聚合 RM-044）
│   │   ├── response_repo.py    # RM-050~054（UPSERT/JSONB 聚合）
│   │   └── ai_conv_repo.py     # RM-060~065
│   ├── services/               # Service 层（业务逻辑/事务边界/AI 代理）
│   │   ├── auth_service.py     # 认证子域
│   │   ├── survey_service.py   # SM：问卷/题目/发布 guard(TX-003)/软删除(TX-005)
│   │   ├── ai_service.py       # SM：AI 代理/流式生成/落库(TX-001)/敏感过滤(SUG-05)
│   │   ├── answer_service.py   # AE：单一提交入口(SUG-02) record_response()/submit()(TX-004 行锁)
│   │   └── dashboard_service.py# AN：聚合/AI 洞察代理/降级
│   ├── api/                    # API 路由层（按子域分模块）
│   │   ├── auth.py             # E01~E03
│   │   ├── ai.py               # E04/E06 + WS E05(§WS-A)
│   │   ├── surveys.py          # E07~E13
│   │   ├── questions.py        # E14~E17
│   │   ├── answers.py          # E18~E21 + WS E22(§WS-B)
│   │   └── dashboard.py        # E23~E25
│   └── ws/                     # WebSocket 网关（两通道）
│       ├── ai_channel.py       # §WS-A 消息处理
│       └── answer_channel.py   # §WS-B 消息处理 + 断线重连
├── alembic/
│   └── versions/0001_initial.py # 建 6 表 + IDX-001~016（决策 12）
├── requirements.txt
└── Dockerfile
```

## 3. 前端结构（frontend/）— 见 frontend-detail F.1

```
frontend/src/
├── main.ts / App.vue
├── router/index.ts             # 6 PAGE 路由 + 守卫
├── stores/                     # 6 Pinia store（STORE-001~006）
├── composables/                # useWebSocket(A.1) / useAIChannel(A.2) / useAnswerChannel(A.3)
├── api/                        # http.ts(拦截器) + endpoints.ts(25 端点)
├── components/                 # base/auth/survey-list/ai-create/editor/answer/dashboard
└── views/                      # 6 PAGE 路由级组件
```

## 4. 分层依赖方向（严格单向）

```
后端：api → services → repositories → db；ws → services；core 横切被各层引用
前端：views → stores → composables/api；components 被 views 组合
子域依赖：AN → AE → SM（不可反向，domain-model 依赖矩阵）
```

## 5. 命名约定（遵循 shared-contracts）

- ORM 模型类：PascalCase（User/Survey/Question/Answer/QuestionResponse/AIConversation）
- DB 列 / API 字段 / Pydantic 字段：snake_case
- Repository 方法：snake_case 动词短语（get_/insert_/update_/list_/aggregate_）
- 前端 store：use<Domain>Store（camelCase 内部变量）
- API 路径：kebab-case + 资源嵌套
