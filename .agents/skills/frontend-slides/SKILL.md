---
name: frontend-slides
description: Create animation-rich, self-contained HTML presentations from scratch or by converting PowerPoint files. Fixed 1600×900 canvas, top-bar navigation (title + text prev/next buttons + a dropdown outline selector listing every slide's overview + counter + fullscreen), system fonts, Base64-inlined assets, no external links. Use when the user wants to build a presentation, convert a PPT/PPTX to web, or create slides for a talk/pitch. Helps non-designers discover their aesthetic through visual exploration rather than abstract choices.
metadata:
  origin: ECC
---

# Frontend Slides

Create zero-dependency, animation-rich HTML presentations that run entirely in the browser.

Inspired by the visual exploration approach showcased in work by zarazhangrui (credit: @zarazhangrui).

## When to Activate

- Creating a talk deck, pitch deck, workshop deck, or internal presentation
- Converting `.ppt` or `.pptx` slides into an HTML presentation
- Improving an existing HTML presentation's layout, motion, or typography
- Exploring presentation styles with a user who does not know their design preference yet

## Non-Negotiables

1. **Zero dependencies**: default to one self-contained HTML file with inline CSS and JS — the JS is only the local navigation controller (no third-party libraries, no CDN).
2. **Fixed canvas**: every slide is a fixed 1600×900 canvas — `width:1600px; height:900px; overflow:hidden` — independent of window size; no responsive `clamp()`/`vh` scaling.
3. **Fully self-contained**: fonts are system fonts (or Base64-embedded `@font-face`); images/audio/video are Base64 `data:` URLs; no external URLs, no CDN, no `@import`, no relative/local paths.
4. **Show, don't tell**: use visual previews instead of abstract style questionnaires.
5. **Distinctive design**: avoid generic purple-gradient, Inter-on-white, template-looking decks.
6. **Production quality**: keep code commented, accessible, and performant.
7. **Faithful to source**: never invent numbers, cases, testimonials, or conclusions; never alter product names, customer names, or key facts from the source material.

Before generating, read `STYLE_PRESETS.md` for the fixed-canvas CSS base, density limits, preset catalog, navigation (flip + dropdown outline), and CSS gotchas.

## Workflow

### 1. Detect Mode

Choose one path:
- **New presentation**: user has a topic, notes, or full draft
- **PPT conversion**: user has `.ppt` or `.pptx`
- **Enhancement**: user already has HTML slides and wants improvements

### 2. Discover Content

Ask only the minimum needed:
- purpose: pitch, teaching, conference talk, internal update
- length: short (5-10), medium (10-20), long (20+)
- content state: finished copy, rough notes, topic only

If the user has content, ask them to paste it before styling.

### 3. Discover Style

Default to visual exploration.

If the user already knows the desired preset, skip previews and use it directly.

Otherwise:
1. Ask what feeling the deck should create: impressed, energized, focused, inspired.
2. Generate **3 single-slide preview files** in `.ecc-design/slide-previews/`.
3. Each preview must be self-contained, show typography/color/motion clearly, and stay under roughly 100 lines of slide content.
4. Ask the user which preview to keep or what elements to mix.

Use the preset guide in `STYLE_PRESETS.md` when mapping mood to style.

### 4. Build the Presentation

Output either:
- `presentation.html`
- `[presentation-name].html`

The filename **must** carry a theme keyword suffix — `浅色` (light) or `深色` (dark) — so the deck's theme is self-evident, e.g. `产品介绍_浅色.html` or `pitch-deck_深色.html`. Pick exactly one; never omit it and never mix both.

Use an `assets/` folder only when the deck contains extracted or user-supplied images.

Required structure:
- `<!doctype html>` + `<html lang="zh-CN">` + `<meta charset="utf-8">` + `<title>…</title>`; every slide is an independent, sibling `<section class="slide" data-title="...">` (never nested) — `data-title` feeds the dropdown outline
- a fixed-canvas CSS base + top-bar navigation (title + text prev/next buttons + `#jump` dropdown outline selector + counter + fullscreen) from `STYLE_PRESETS.md`
- CSS custom properties for theme values
- a presentation controller for the top-bar navigation (text prev/next buttons, keyboard, wheel, touch, fullscreen) plus the dropdown outline selector
- every slide carries a `<template data-speaker-notes>` presenter-note block (inert on the page; the 中台 may surface it as 讲稿) — see `STYLE_PRESETS.md` "Slide Markup"
- reveal-on-activate animation (CSS transitions driven by the `.active` class) — content stays statically visible, animation only adds polish
- reduced-motion support

### 5. Enforce Fixed Canvas

Treat this as a hard gate.

Rules:
- every `.slide` must use `width:1600px; height:900px; overflow:hidden`
- use fixed px sizes (no `clamp()`, no `vh`/`dvh` viewport units)
- when content does not fit, split into multiple slides
- never solve overflow by shrinking text below readable sizes
- never allow scrollbars inside a slide

Use the density limits and mandatory CSS block in `STYLE_PRESETS.md`.

### 6. Validate

The 1600×900 canvas scales-to-fit the window via the navigation controller. Check at:
- 1920x1080 (fit)
- 1280x720 (scaled down, centered)
- 768x1024 and 375x667 (scaled down, centered, nav usable)

If browser automation is available, use it to verify no slide overflows and that flip + dropdown navigation works.

### 7. Deliver

At handoff:
- delete temporary preview files unless the user wants to keep them
- open the deck with the platform-appropriate opener when useful
- summarize file path, preset used, slide count, and easy theme customization points

Use the correct opener for the current OS:
- macOS: `open file.html`
- Linux: `xdg-open file.html`
- Windows: `start "" file.html`

## PPT / PPTX Conversion

For PowerPoint conversion:
1. Prefer `python3` with `python-pptx` to extract text, images, and notes.
2. If `python-pptx` is unavailable, ask whether to install it or fall back to a manual/export-based workflow.
3. Preserve slide order, speaker notes, and extracted assets.
4. After extraction, run the same style-selection workflow as a new presentation.

Keep conversion cross-platform. Do not rely on macOS-only tools when Python can do the job.

## Implementation Requirements

### HTML / CSS

- Use inline CSS and JS unless the user explicitly wants a multi-file project.
- Fonts are system fonts only (or Base64-embedded `@font-face` data URLs) — no Google Fonts / Fontshare CDN links.
- Prefer atmospheric backgrounds, strong type hierarchy, and a clear visual direction.
- Use abstract shapes, gradients, grids, noise, and geometry rather than illustrations.

### JavaScript

The controller is local-only (no libraries). Include:
- a fixed top bar: title + text prev/next buttons + counter + fullscreen button
- flip navigation: text prev/next buttons + keyboard + touch/swipe + mouse wheel
- a dropdown outline selector (`<select id="jump">`) listing every slide's `data-title` overview in `01　标题` format; selecting one jumps to that slide
- progress indicator (counter `1 / N`; prev/next disabled at the ends)
- reveal-on-activate animation triggers (driven by the `.active` class; content stays statically visible)

### Accessibility

- use semantic structure (`main`, `section`, `nav`)
- keep contrast readable
- support keyboard-only navigation
- respect `prefers-reduced-motion`

## Slide Archetypes

Structure a deck as a sequence of archetypes rather than uniform text pages. Match each to a slide type in the density table below:

| Archetype | 中文 | Role |
|-----------|------|------|
| Cover | 封面 | 1 heading + subtitle + tagline — topic, audience, goal |
| Section divider | 章节页 | numbered section title; sets a narrative beat |
| Content | 内容页 | 1 idea + 4-6 bullets or 2 short paragraphs |
| Data | 数据页 | big figures, charts, or tables — labels as real HTML text |
| Comparison | 对比页 | side-by-side cards or a table |
| Closing | 总结页 | takeaways + CTA / next step |

One main point per slide. Keep the narrative coherent across slides; never fabricate figures, cases, testimonials, or conclusions the source does not contain.

## Content Density Limits

Use these maxima unless the user explicitly asks for denser slides and readability still holds:

| Slide type | Limit |
|------------|-------|
| Title | 1 heading + 1 subtitle + optional tagline |
| Content | 1 heading + 4-6 bullets or 2 short paragraphs |
| Feature grid | 6 cards max |
| Code | 8-10 lines max |
| Quote | 1 quote + attribution |
| Image | 1 image constrained by viewport |

## Anti-Patterns

- generic startup gradients with no visual identity
- long bullet walls
- code blocks that need scrolling
- responsive `clamp()`/`vh`/`dvh` layout (the canvas is fixed 1600×900)
- external fonts, external images, or any network request
- invalid negated CSS functions like `-clamp(...)`

## Related ECC Skills

- `frontend-patterns` for component and interaction patterns around the deck
- `liquid-glass-design` when a presentation intentionally borrows Apple glass aesthetics
- `e2e-testing` if you need automated browser verification for the final deck

## Deliverable Checklist

- presentation runs from a local file in a browser (single self-contained HTML)
- the filename ends with a theme suffix `浅色` or `深色` (exactly one)
- every slide is a fixed 1600×900 canvas; the deck scales-to-fit and centers in the window
- the top bar shows the title, text prev/next buttons, `#jump` dropdown, counter, and fullscreen button (no dots)
- flip navigation (buttons/keyboard/wheel/touch) works
- the dropdown outline selector lists every slide's overview and jumps correctly
- every slide carries a `<template data-speaker-notes>` presenter-note block
- images/fonts/audio/video are Base64-inlined; no external URLs
- facts, numbers, product names, and customer names are faithful to the source — nothing invented or altered
- style is distinctive and intentional; animation is meaningful, not noisy; reduced motion respected
- file paths and customization points are explained at handoff
