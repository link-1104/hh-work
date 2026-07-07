# Runda Default Design System

> CDx Clinical Data X 设计语言 — 企业级医疗数据平台默认风格  
> 基于 CDx Design System v2.5，适用于 C 端展示页与 B 端管理后台。

---

## 设计定位

| 维度 | 定义 |
|------|------|
| 基调 | 极简质感 · 低饱和 · 大留白 · 沉静高级 |
| 受众 | 医院信息分管院长、信息科主任（40–55 岁） |
| 场景 | 投影演示 + 桌面操作双场景 |
| 参照美学 | Stripe / Linear / Vercel + Apple 产品展示页 |

---

## 色彩系统

### 主色 · ink 墨黑（90% 用量）

```
ink-50   #FAFAFA   页面背景
ink-100  #F4F4F5   卡片外描边 / 次级背景 / 内部分隔线
ink-200  #E4E4E7   主要边框（输入框 / 表头底 / 强分隔线）
ink-300  #D4D4D8   弱分割线 / 禁用态
ink-400  #A1A1AA   辅助文字 / placeholder
ink-500  #71717A   次要正文
ink-600  #52525B   标签文字
ink-700  #3F3F46   正文强调
ink-800  #27272A   表格正文
ink-900  #18181B   标题 / 主按钮 / 核心数字
ink-950  #09090B   极深黑
```

### 品牌强调色 · cdx 深青（10% 用量）

```
cdx-50   #F0F7F8   hover 背景 / active 行背景
cdx-100  #D9EBED   badge 背景
cdx-200  #B0D6DB   中边框 / 图表辅助
cdx-700  #185058   ★核心强调色 — KPI / 链接 / active / 按钮 hover
cdx-800  #143F47   深色文字标记
```

### 辅助色 · warm 暖金

```
warm-50   #FBF9F4  暖色背景 / 搜索框底
warm-700  #6E582C  暖色强调文字 / 增量 KPI
```

### 状态色

```
success  #3F8F5C
warning  #C28A2C
danger   #A8453B
error    #DC2626
```

### 命中高亮 · hl 琥珀金

```
hl-bg      #FEF3C7   命中背景
hl-border  #C28A2C   命中边框
hl-deep    #92400E   命中深色文字
```

---

## 字体系统

```css
font-sans:    "PingFang SC", "Noto Sans SC", "Inter", system-ui, sans-serif;
font-display: "Inter", "PingFang SC", "Helvetica Neue", sans-serif;
font-mono:    "JetBrains Mono", ui-monospace, Menlo, monospace;
```

### C 端字号阶梯

| Token | 字号 | 字重 | 用途 |
|-------|------|------|------|
| hero | clamp(4rem,6.5vw,6.5rem) | 400 | 首页超大数字 |
| kpi | clamp(3.5rem,5.5vw,5.5rem) | 500 | KPI 大数字 |
| h1 | clamp(2.5rem,4vw,3.75rem) | 500 | 页面主标题 |
| page-h1 | 1.833rem | 500 | 页面级 H1 |
| body | 1.0625rem | 400 | 正文 |
| eyebrow | 0.8125rem | 600 | 标签分类（全大写 0.16em） |

### B 端字号阶梯

| Token | 字号 | 字重 | 用途 |
|-------|------|------|------|
| admin-h1 | 20px | 600 | 页面主标题 |
| admin-body | 14px | 400 | 正文 |
| button | 14px | 500 | 按钮文字 |
| table-header | 12px | 600 | 表头（0.04em） |
| badge | 11px | 600 | 徽章（mono） |

---

## 间距与布局

### 容器宽度
```
narrow  720px    表单 / 文章
wide    1280px   宽内容区
ultra   1440px   C 端最大内容区
```

### C 端布局
```
主内容区: max-w-ultra mx-auto px-12 pt-20 pb-20
```

### B 端布局
```
侧边栏: 240px fixed
顶部 Header: 56px fixed
主内容: margin-left:240px margin-top:56px padding:24px
```

### 卡片内边距
| 场景 | C 端 | B 端 |
|------|------|------|
| 主卡片 | 28px | 20px |
| 大区块 | 40px | 24px |
| 表格单元 | 14px 16px | 8px 12px |

---

## 圆角系统

| Token | 值 | 用途 |
|-------|-----|------|
| xs | 2px | 锐利徽章 |
| sm | 4px | tag / chip |
| default | 6px | 按钮 / 输入框 / 卡片 |
| md | 8px | 中等卡片 |
| lg | 12px | 大卡片 |
| modality | 14px | 模态卡片（C 端） |
| full | 999px | pill / avatar |

---

## 阴影系统

```css
subtle:     0 1px 2px rgba(15,23,42,0.04);
soft:       0 4px 16px rgba(15,23,42,0.06);
card-hover: 0 12px 28px rgba(24,80,88,0.08);
drawer:     -16px 0 48px rgba(15,23,42,0.12);
tooltip:    0 8px 24px rgba(0,0,0,0.18);
focus-ink:  0 0 0 3px rgba(24,24,27,0.06);
focus-cdx:  0 0 0 2px rgba(24,80,88,0.15);
```

**原则**：静态卡片无阴影，hover 时出现。

---

## 全局必备样式

```css
/* 页面背景 + 噪点纹理 */
html, body {
  background-color: #FAFAFA;
  background-image: radial-gradient(rgba(0,0,0,0.018) 1px, transparent 1px);
  background-size: 3px 3px;
  background-attachment: fixed;
  font-feature-settings: "ss01","cv11";
  -webkit-font-smoothing: antialiased;
}
body { font-family: "PingFang SC","Noto Sans SC","Inter",system-ui,sans-serif; }
.font-mono, .countup { font-variant-numeric: tabular-nums; }
```

---

## 动效系统

```css
/* 统一缓动 */
--ease-expo: cubic-bezier(0.16, 1, 0.3, 1);
```

| 场景 | C 端 | B 端 |
|------|------|------|
| 微交互 | 200-250ms | 150ms |
| 卡片 hover | 450ms | 300ms |
| 入场动画 | 800ms | 200ms |
| 数字滚动 | 1600ms | 1000ms |

```css
/* C 端入场动画 */
.cdx-fade { animation: fadeUp 800ms cubic-bezier(0.16,1,0.3,1) both; }
@keyframes fadeUp {
  from { opacity:0; transform:translateY(12px); }
  to   { opacity:1; transform:translateY(0); }
}
```

---

## 图标规范

- 风格：线性 stroke，不用填充
- stroke-width：1.5（细）/ 2（粗）
- stroke-linecap / linejoin：round
- 来源：内联 SVG，颜色用 currentColor

---

## 核心组件速查

### 主按钮（B 端）
```css
.btn-primary {
  padding: 6px 14px; font-size: 13px; font-weight: 500;
  border-radius: 4px; background: #18181B; color: #fff;
  border: 1px solid #18181B;
  transition: all 200ms cubic-bezier(0.16,1,0.3,1);
}
.btn-primary:hover { background: #185058; border-color: #185058; }
```

### 次级按钮（B 端）
```css
.btn-secondary {
  padding: 6px 14px; font-size: 13px; font-weight: 500;
  border-radius: 4px; background: #fff; color: #3F3F46;
  border: 1px solid #E4E4E7;
}
.btn-secondary:hover { border-color: #185058; color: #185058; }
```

### 卡片外描边铁律
```css
/* 所有卡片统一使用 ink-100 外描边 */
.card, .stat-card, .card-wrap { border: 1px solid #F4F4F5; }
```

### 数据表格（B 端）
```css
.data-table thead th {
  background: #FAFAFA; padding: 10px 12px;
  font-size: 12px; font-weight: 600; color: #52525B;
  border-bottom: 1px solid #E4E4E7;
}
.data-table tbody td {
  padding: 8px 12px; font-size: 13px; color: #27272A;
  border-bottom: 1px solid #F4F4F5;
}
.data-table tbody tr:hover td { background: #F0F7F8; }
```

---

## 反模式（禁止）

- ❌ 玻璃态（glass morphism）
- ❌ 紫渐蓝默认配色
- ❌ 大圆角（>16px，模态卡 14px 除外）
- ❌ 滚动触发动画
- ❌ 图标字体（必须用内联 SVG）
- ❌ 渐变滥用（仅装饰性区域）
- ❌ 饱和度超过 80% 的色彩
- ❌ 斑马条纹表格
- ❌ 所有按钮加阴影（阴影仅 hover 出现）

---

*Runda Default · 基于 CDx Design System v2.5 · 2026-05-20*
