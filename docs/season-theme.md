# 节日装扮（季节模块）

窗口内（访客本地日期 2026-12-10 至 2027-01-06，含）自动显示克制的圣诞装扮（少量飘雪，仅在无「减少动态效果」偏好时动），窗口外完全无痕，访客可在页脚一键关闭。

## 结构
- `lib/season.ts`：窗口起止、存储键（`anglerescape:season:xmas`）、总开关、判断函数、内联脚本生成器（唯一日期来源）。
- `lib/season.css`：全部装扮样式，选择器只用 `html[data-season="xmas"]`、`html[data-season-ui]` 或 `.season-only`；动画只在 `prefers-reduced-motion: no-preference` 内。构建时压缩并以内联 `<style id="season-css">` 输出（不新增请求）。
- `components/SeasonHead.tsx`：两个 layout（en / zh）的 `<head>` 里输出 `<script id="season-init">`（同步、≤1 KB）和上面的样式。脚本在首次绘制前给 `<html>` 打 `data-season="xmas"`（及开关可见标记 `data-season-ui`）。`?season=xmas` / `?season=off` 只用于预览，不写存储。两个 `<html>` 都加了 `suppressHydrationWarning`。
  - 不要改成 `next/script` 的 `beforeInteractive`：App Router 会把它变成 JS 注入，而不是 HTML 里的同步内联脚本，会闪一下。Next 把自己的 meta/preload 放在 head 前部，所以脚本位于 `<head>` 内、`<body>` 之前（仍然同步、先于首次绘制）。
- 页脚开关 `components/SeasonToggle.tsx`（`#season-toggle`）：HTML 里始终有按钮，两个文案同时渲染并叠在同一格里。显示/隐藏、当前文案完全由 CSS 按 `data-season-ui` / `data-season` 决定，所以 JS 只绑定点击，不会引起 CLS；窗口外 `display:none`，不在可访问树里。仅点「关闭」才写 `localStorage["anglerescape:season:xmas"]="off"`，点「开启」删除；存储不可用时吞掉异常。
- Next 自带的 404 页没有站点布局，不输出任何装扮。
- 隐私页（中英）各一句关于关闭偏好只存本地的说明，受总开关控制。

## 改日期
只改 `lib/season.ts` 的 `seasonStart` / `seasonEnd`；脚本、测试、检查都读它。年份写死，明年不会自己亮。

## 总开关
构建环境变量 `NEXT_PUBLIC_SEASON_THEME`，默认开；设为 `0` 时脚本、CSS、页脚开关、隐私页那句说明都不输出（`SEASON_EXPECT=off npm run check:season` 校验）。

## 检查
`npm run build` 之后：`npm run check:season`、`npm run test:season`、`npm run test:season-injection`。可选 `SEASON_BASELINE_DIST=<main 的 out>` 对比 title/description/H1/canonical/hreflang/JSON-LD 与外部来源 0 差异。`test:season` 的浏览器部分需要 Playwright：`npm install --no-save playwright@1.65.1`（不写入 package.json，CI 里已有这一步；本机可设 `CHROME_PATH=/usr/bin/google-chrome`）。

## 2027-01-07 之后清理
1. 删 `lib/season.ts`、`lib/season.css`、`components/Season{Head,Toggle}.tsx`、`scripts/{season-lib,check-season,test-season,test-season-injection}.mjs`、`scripts/season-origins.json`。
2. 去掉两个 layout 的 `<head><SeasonHead/></head>`（`suppressHydrationWarning` 可一并去掉）、`Footer.tsx` 的 `<SeasonToggle/>`、`lib/pages/trust.ts` 里 `seasonTheme` 的两处说明和 import。
3. 去掉 `package.json` 三个脚本和 `ci.yml` 里的「Season theme checks」及 Playwright 步骤，删除本文件。
也可先把总开关设为 `0` 暂停，再择期清理。
