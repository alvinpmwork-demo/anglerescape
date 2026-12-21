# BUILD/questions.md — W2: /fishing-games/cozy-fishing-games/

## 一、搜索意图分析（seo-page 第一步）
- **目标主词**：`cozy fishing games`
- **SERP 现状**：前排以英文博客盘点列表（如 "Cozy fishing games to unwind with", "13 Best Cozy Fishing Games"）为主，多为 10+ 款游戏的泛泛简介，较少把「怎么玩、上手难度差别、是否要下载/付费、和潜行/街机类钓鱼游戏有什么区别」拆开讲清楚。
- **用户真正想要**：找到真正低压力、不费神的钓鱼游戏，快速判断哪款适合挂机/独处/联机/浏览器免下载，以及避开“外表治愈但钓鱼小游戏其实很难”的坑（如 Stardew Valley 的进度条）。
- **本页胜出角度**：不做又一份长列表，而是用 1 张核心循环与难度对比表 + 按心情选款 + 明确区分治愈向与 60 秒快节奏逃脱（Second Escape），承接浏览与试玩。
- **不抢主词**：不抢枢纽页 `/fishing-games/` 的 `fishing games online free / no download`。

## 二、页面大纲（seo-page 第二步）
- **H1**：Cozy Fishing Games: How They Play, Difficulty, and Where to Play
- **H2-1**：What makes a fishing game feel cozy (and how it differs from arcade or stealth fishing) — 拆解模拟 / 街机潜行 / 治愈三类手感差别，链到 `/similar-games/` 与 `/fishing-games/`。
- **H2-2**：How the top cozy fishing games play and how hard they are — 5 款游戏（Cast n Chill、WEBFISHING、A Short Hike、Stardew Valley、Tiny Fishing）的玩法循环、上手难度、平台与付费对比表。
- **H2-3**：Closer look: picking the right cozy loop for your mood — 逐款说明核心循环与适合人群，附官方商店/Poki 链接。
- **H2-4**：When you want a 60-second change of pace: Second Escape — 自然过渡到站内可玩模式 Second Escape（明确标注第 1–3 关开发中），链到 `/play/second-escape/` 与 W1 新手页 `/fishing-games/easy-fishing-games-for-beginners/`。
- **FAQ**：4 个高频问题（最易上手款、免费浏览器款、星露谷难度、Angler Escape 是否治愈向）。

## 三、SEO 与 AI 可见性自查（seo-page 第四步）
- [x] title ≤ 60 字符，包含主关键词（`Cozy Fishing Games: How They Play and Where to Play`，51 字符） ✅
- [x] meta description 140–160 字符，有点击理由（148 字符） ✅
- [x] 只有一个 H1，包含主关键词 ✅
- [x] URL slug 简短、全小写、用连字符（`/fishing-games/cozy-fishing-games/`） ✅
- [x] 2–3 个以上站内出链，锚文本自然（`/fishing-games/`、`/fishing-games/easy-fishing-games-for-beginners/`、`/similar-games/`、`/play/second-escape/`） ✅
- [x] 至少 2 个来自其他页面正文的站内入链（`/fishing-games/`、`/similar-games/`、`/fishing-games/easy-fishing-games-for-beginners/`） ✅
- [x] 无额外图片，不需要补 alt ✅
- [x] schema.org 结构化数据：`schemaType: "Article"`（由 `ArticlePage` 输出） ✅
- [x] 正文为静态导出 HTML，不依赖 JS 即可被 AI 爬虫读取 ✅
- [x] 同步 `app/sitemap.ts`、`public/llms.txt`、`lib/pages/index.ts` 的 `allArticles` ✅
- [x] 主按钮指向站内试玩页 `/play/second-escape/`，不指外站 ✅
- [x] 仅写 Second Escape 可玩，第 1–3 关标开发中；未编造数据；无禁止字样 ✅
