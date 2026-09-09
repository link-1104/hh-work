# Style Presets Reference

Curated visual styles for `frontend-slides`.

Use this file for:
- the mandatory fixed-canvas CSS base
- the local navigation (flip + dropdown outline selector)
- preset selection and mood mapping
- CSS gotchas and validation rules

Abstract shapes only. Avoid illustrations unless the user explicitly asks for them.

## Fixed Canvas Is Non-Negotiable

Every slide is a fixed 1600×900 canvas. No responsive scaling.

### Golden Rule

```text
Each slide = one 1600×900 canvas.
Too much content = split into more slides.
Never scroll inside a slide.
The whole deck scales-to-fit the window (centered) via the nav controller — it does NOT reflow.
```

### Density Limits

| Slide Type | Maximum Content |
|------------|-----------------|
| Title slide | 1 heading + 1 subtitle + optional tagline |
| Content slide | 1 heading + 4-6 bullets or 2 paragraphs |
| Feature grid | 6 cards maximum |
| Code slide | 8-10 lines maximum |
| Quote slide | 1 quote + attribution |
| Image slide | 1 image, ideally under 60% of canvas height |

## Slide Markup

Every slide is an independent, sibling `<section class="slide" data-title="...">` followed by a speaker-notes template. `data-title` feeds the dropdown outline.

```html
<section class="slide" data-title="页面标题">
  <div class="slide-content">
    <!-- slide content: real HTML text, cards, figures, tables -->
  </div>

  <template data-speaker-notes>
    <p>本页讲解备注。中台读取此备注作为讲稿/串词；HTML &lt;template&gt; 默认不渲染，不影响页面。</p>
  </template>
</section>
```

- Every slide carries a `<template data-speaker-notes>` with a 1–3 sentence presenter note (讲稿).
- PPT conversion: use the real speaker notes extracted from the `.pptx`.
- New decks: write a concise 讲稿 per slide covering what to say while showing it.
- The `<template>` is inert in the browser; the 中台 may surface its content as speaker notes.

## Mandatory Base CSS

Copy this block into every generated presentation and then theme on top of it.

```css
/* ===========================================
   FIXED CANVAS 1600×900: MANDATORY BASE STYLES
   =========================================== */

:root {
  --canvas-w: 1600px;
  --canvas-h: 900px;
  --safe: 80px;               /* 72–96px safety margin */
  --title-size: 52px;
  --h2-size: 34px;
  --h3-size: 24px;
  --body-size: 20px;
  --small-size: 16px;
  --r-lg: 24px; --r-md: 16px; --r-sm: 10px;
  --shadow: 0 18px 50px -20px rgba(20, 33, 61, .18);
}

html, body {
  margin: 0; padding: 0;
  background: #e9edf3;         /* area outside the canvas */
  font-family: "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", Arial, sans-serif;
}

* { box-sizing: border-box; }

.slide {
  position: relative;
  width: var(--canvas-w);
  height: var(--canvas-h);
  overflow: hidden;
}

.slide-content {
  position: absolute; inset: 0;
  padding: var(--safe);
  display: flex; flex-direction: column;
  justify-content: center;
}

.card, .container, .content-box {
  max-width: 100%;
  max-height: 100%;
}

.grid {
  display: grid;
  gap: 24px;
}

img, .image-container {
  max-width: 100%;
  max-height: 480px;
  object-fit: contain;
}

/* Reveal-on-activate: content is statically visible; .active only adds polish. */
.reveal { opacity: 1; }
body.js-nav .slide.active .reveal {
  animation: reveal-in .4s ease both;
}
body.js-nav .slide.active .reveal:nth-child(1) { animation-delay: .02s; }
body.js-nav .slide.active .reveal:nth-child(2) { animation-delay: .08s; }
body.js-nav .slide.active .reveal:nth-child(3) { animation-delay: .14s; }
body.js-nav .slide.active .reveal:nth-child(4) { animation-delay: .20s; }
@keyframes reveal-in { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }

@media (prefers-reduced-motion: reduce) {
  .reveal { animation: none !important; opacity: 1 !important; }
  *, *::before, *::after { transition-duration: 0.01ms !important; }
}
```

## 本地导航：顶部横条（默认启用）

Generate this navigation into every deck. It provides a fixed top bar — title + text prev/next buttons + a dropdown `<select id="jump">` that lists every slide's `data-title` overview (`01　标题` format) + counter + fullscreen button — plus flip navigation (keyboard / wheel / touch).

```css
/* ===========================================
   本地导航：顶部横条
   标题 + 文字翻页 + 下拉概览（#jump）+ 计数器 + 全屏
   无 JS 时：.slide 正常堆叠，可滚动查看全部
   有 JS 时：body.js-nav 单页切换 + 缩放居中
   =========================================== */
.deck-nav{position:fixed;z-index:100;left:0;right:0;top:0;height:52px;
  background:var(--primary,#2563eb);color:#fff;display:none;align-items:center;
  gap:14px;padding:0 22px;font-size:14px;}
.deck-nav strong{margin-right:auto;font-weight:700;letter-spacing:.02em;}
.deck-nav button,.deck-nav select{border:1px solid rgba(255,255,255,.4);background:rgba(255,255,255,.14);
  color:#fff;border-radius:6px;padding:7px 12px;font:inherit;}
.deck-nav select{max-width:520px;cursor:pointer;}
.deck-nav select option{color:#14213d;background:#fff;}
.deck-nav button{cursor:pointer;}
.deck-nav button:disabled{opacity:.4;cursor:default;}
.deck-nav button:focus-visible{outline:3px solid rgba(255,255,255,.7);}
#counter{color:#fff;font-size:14px;font-weight:700;letter-spacing:.08em;white-space:nowrap;}

body.js-nav{overflow:hidden;background:#171a21;}
body.js-nav .deck-nav{display:flex;}
body.js-nav .slide{position:fixed;left:50%;top:calc(50% + 26px);width:1600px;height:900px;
  transform:translate(-50%,-50%) scale(var(--s,1));transform-origin:center;display:none;}
body.js-nav .slide.active{display:block;}
```

Nav markup + controller (place before `</body>`):

```html
<nav class="deck-nav" aria-label="演示文稿导航">
  <strong>演示文稿标题</strong>
  <button id="prev" aria-label="上一页">上一页</button>
  <select id="jump" aria-label="选择页面"></select>
  <span id="counter">1 / N</span>
  <button id="next" aria-label="下一页">下一页</button>
  <button id="full" aria-label="全屏">全屏</button>
</nav>
<script>
(function () {
  var slides = Array.prototype.slice.call(document.querySelectorAll('.slide'));
  var N = slides.length; if (N < 1) return;
  var cur = 0, jump = document.getElementById('jump'),
      counter = document.getElementById('counter'),
      prev = document.getElementById('prev'),
      next = document.getElementById('next'),
      full = document.getElementById('full');
  document.body.classList.add('js-nav');
  // dropdown overview options — one per slide, from data-title, `01　标题` format
  for (var i = 0; i < N; i++) {
    var opt = document.createElement('option');
    opt.value = i;
    opt.textContent = String(i + 1).padStart(2, '0') + '　' + (slides[i].getAttribute('data-title') || ('第 ' + (i + 1) + ' 页'));
    jump.appendChild(opt);
  }
  function show(i) {
    if (i < 0) i = 0; if (i >= N) i = N - 1;
    slides[cur].classList.remove('active'); cur = i; slides[cur].classList.add('active');
    jump.value = String(cur);
    counter.textContent = (cur + 1) + ' / ' + N;
    prev.disabled = cur === 0;
    next.disabled = cur === N - 1;
    try { history.replaceState(null, '', '#page-' + (cur + 1)); } catch (err) {}
  }
  function fit() {
    var s = Math.min(window.innerWidth / 1600, (window.innerHeight - 52) / 900);
    document.documentElement.style.setProperty('--s', s);
  }
  jump.addEventListener('change', function () { show(parseInt(jump.value, 10)); });
  prev.addEventListener('click', function () { show(cur - 1); });
  next.addEventListener('click', function () { show(cur + 1); });
  full.addEventListener('click', function () {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen();
  });
  window.addEventListener('keydown', function (e) {
    var t = e.target;
    if (t && /^(SELECT|INPUT|TEXTAREA)$/.test(t.tagName)) return;
    var k = e.key;
    if (k === 'ArrowRight' || k === 'ArrowDown' || k === 'PageDown' || k === ' ') { e.preventDefault(); show(cur + 1); }
    else if (k === 'ArrowLeft' || k === 'ArrowUp' || k === 'PageUp') { e.preventDefault(); show(cur - 1); }
    else if (k === 'Home') show(0); else if (k === 'End') show(N - 1);
  });
  var lastWheel = 0;
  window.addEventListener('wheel', function (e) {
    var now = Date.now(); if (now - lastWheel < 450) return; lastWheel = now;
    if (e.deltaY > 0) show(cur + 1); else if (e.deltaY < 0) show(cur - 1);
  }, { passive: true });
  var tx = 0, ty = 0;
  window.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  window.addEventListener('touchend', function (e) {
    var dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { if (dx < 0) show(cur + 1); else show(cur - 1); }
  }, { passive: true });
  var start = (parseInt(location.hash.replace('#page-', ''), 10) || 1) - 1;
  show(start); fit();
  window.addEventListener('resize', fit);
})();
</script>
```

> `data-title` feeds the dropdown overview (`#jump`). Give every slide an accurate, short `data-title` (≤30 汉字) — it is the "概览" the user sees in the dropdown.

## Fixed Canvas Checklist

- every `.slide` has `width:1600px; height:900px; overflow:hidden`
- typography and spacing use fixed px (no `clamp()`, no `vh`/`dvh`)
- images have `max-height` constraints
- grids use fixed column counts (not `auto-fit`) unless the layout is intentionally fluid within the canvas
- every slide has a `data-title` for the dropdown overview
- if anything feels cramped, split the slide
- nav includes: top bar (title + text prev/next buttons + `#jump` dropdown overview + counter + fullscreen button), no dots

## Mood to Preset Mapping

| Mood | Good Presets |
|------|--------------|
| Impressed / Confident | Bold Signal, Electric Studio, Dark Botanical |
| Excited / Energized | Creative Voltage, Neon Cyber, Split Pastel |
| Calm / Focused | Notebook Tabs, Paper & Ink, Swiss Modern |
| Inspired / Moved | Dark Botanical, Vintage Editorial, Pastel Geometry |

## Preset Catalog

> **Fonts under the no-external-link rule**: the preset "Fonts" below are the *original visual intent*. Since the deck forbids external links, realize them with **system fonts** (PingFang SC / Microsoft YaHei / Noto Sans CJK SC / Arial, etc.) tuned via weight/size/letter-spacing, or **Base64-embedded `@font-face`** `data:` URLs. Never link Google Fonts / Fontshare CDN.

### 1. Bold Signal

- Vibe: confident, high-impact, keynote-ready
- Best for: pitch decks, launches, statements
- Fonts: Archivo Black + Space Grotesk
- Palette: charcoal base, hot orange focal card, crisp white text
- Signature: oversized section numbers, high-contrast card on dark field

### 2. Electric Studio

- Vibe: clean, bold, agency-polished
- Best for: client presentations, strategic reviews
- Fonts: Manrope only
- Palette: black, white, saturated cobalt accent
- Signature: two-panel split and sharp editorial alignment

### 3. Creative Voltage

- Vibe: energetic, retro-modern, playful confidence
- Best for: creative studios, brand work, product storytelling
- Fonts: Syne + Space Mono
- Palette: electric blue, neon yellow, deep navy
- Signature: halftone textures, badges, punchy contrast

### 4. Dark Botanical

- Vibe: elegant, premium, atmospheric
- Best for: luxury brands, thoughtful narratives, premium product decks
- Fonts: Cormorant + IBM Plex Sans
- Palette: near-black, warm ivory, blush, gold, terracotta
- Signature: blurred abstract circles, fine rules, restrained motion

### 5. Notebook Tabs

- Vibe: editorial, organized, tactile
- Best for: reports, reviews, structured storytelling
- Fonts: Bodoni Moda + DM Sans
- Palette: cream paper on charcoal with pastel tabs
- Signature: paper sheet, colored side tabs, binder details

### 6. Pastel Geometry

- Vibe: approachable, modern, friendly
- Best for: product overviews, onboarding, lighter brand decks
- Fonts: Plus Jakarta Sans only
- Palette: pale blue field, cream card, soft pink/mint/lavender accents
- Signature: vertical pills, rounded cards, soft shadows

### 7. Split Pastel

- Vibe: playful, modern, creative
- Best for: agency intros, workshops, portfolios
- Fonts: Outfit only
- Palette: peach + lavender split with mint badges
- Signature: split backdrop, rounded tags, light grid overlays

### 8. Vintage Editorial

- Vibe: witty, personality-driven, magazine-inspired
- Best for: personal brands, opinionated talks, storytelling
- Fonts: Fraunces + Work Sans
- Palette: cream, charcoal, dusty warm accents
- Signature: geometric accents, bordered callouts, punchy serif headlines

### 9. Neon Cyber

- Vibe: futuristic, techy, kinetic
- Best for: AI, infra, dev tools, future-of-X talks
- Fonts: Clash Display + Satoshi
- Palette: midnight navy, cyan, magenta
- Signature: glow, particles, grids, data-radar energy

### 10. Terminal Green

- Vibe: developer-focused, hacker-clean
- Best for: APIs, CLI tools, engineering demos
- Fonts: JetBrains Mono only
- Palette: GitHub dark + terminal green
- Signature: scan lines, command-line framing, precise monospace rhythm

### 11. Swiss Modern

- Vibe: minimal, precise, data-forward
- Best for: corporate, product strategy, analytics
- Fonts: Archivo + Nunito
- Palette: white, black, signal red
- Signature: visible grids, asymmetry, geometric discipline

### 12. Paper & Ink

- Vibe: literary, thoughtful, story-driven
- Best for: essays, keynote narratives, manifesto decks
- Fonts: Cormorant Garamond + Source Serif 4
- Palette: warm cream, charcoal, crimson accent
- Signature: pull quotes, drop caps, elegant rules

## Direct Selection Prompts

If the user already knows the style they want, let them pick directly from the preset names above instead of forcing preview generation.

## Animation Feel Mapping

| Feeling | Motion Direction |
|---------|------------------|
| Dramatic / Cinematic | slow fades, parallax, large scale-ins |
| Techy / Futuristic | glow, particles, grid motion, scramble text |
| Playful / Friendly | springy easing, rounded shapes, floating motion |
| Professional / Corporate | subtle 200-300ms transitions, clean slides |
| Calm / Minimal | very restrained movement, whitespace-first |
| Editorial / Magazine | strong hierarchy, staggered text and image interplay |

## CSS Gotcha: Negating Functions

Never write these:

```css
right: -clamp(28px, 3.5vw, 44px);
margin-left: -min(10vw, 100px);
```

Browsers ignore them silently.

Always write this instead:

```css
right: calc(-1 * clamp(28px, 3.5vw, 44px));
margin-left: calc(-1 * min(10vw, 100px));
```

## Validation Sizes

The 1600×900 canvas scales-to-fit and centers at any window size. Test at minimum:
- Desktop: `1920x1080`, `1440x900`, `1280x720`
- Tablet: `1024x768`, `768x1024`
- Mobile: `375x667`
- Landscape phone: `667x375`

Confirm: no cutoff/overflow, nav (flip + dropdown) reachable, and the dropdown lists every slide overview.

## Anti-Patterns

Do not use:
- purple-on-white startup templates
- external fonts/images/any network request — everything must be Base64-inlined or system-font
- responsive `clamp()`/`vh`/`dvh` layout — the canvas is fixed 1600×900
- bullet walls, tiny type, or code blocks that require scrolling
- decorative illustrations when abstract geometry would do the job better
- content hidden behind hover/animation — everything important is statically visible
