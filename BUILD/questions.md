# BUILD/questions.md — W3: /fishing-games/tiny-fishing-how-to-play/

## 一、搜索意图分析（seo-page 第一步）
- **目标主词**：`how to play tiny fishing`（相关：`tiny fishing tips`、`tiny fishing upgrades`）
- **SERP 现状**：前排是 Coolmath Games 官方博客 "How to Play Tiny Fishing" 和若干第三方 Tiny Fishing 攻略站。第三方站里的 "line length / hook strength / bait / cast bar / 150m wall / 固定深度出 legendary" 等说法，与 Poki 官方页面描述的升级项（Max fishes / Max depth / Offline earnings）不一致，疑似不可靠，本页一律不采用。
- **用户真正想要**：已经在玩或准备玩 Tiny Fishing，想知道怎么操作、先升级什么、怎么多赚钱、有哪些技巧、难不难、在哪玩。
- **本页胜出角度**：只写 Poki 官方页面和 Coolmath 官方博客能核实的事实；把操作步骤、三种升级（表格）、其他赚钱方式、rare/legendary、新手技巧集中在一页；对不确定细节（自动收集 vs 拖动鱼钩）写成模糊说法。
- **不抢主词**：不抢枢纽页 `/fishing-games/` 的 `fishing games online free / no download`；与 W1 新手页区分：W1 只有一节 Tiny Fishing 简介，本页深入操作、升级、赚钱和技巧，并链回 W1。

## 二、页面大纲（seo-page 第二步）
- **H1**：How to Play Tiny Fishing: Controls, Upgrades and Beginner Tips
- **开头**：两段，直接回答怎么玩（抛竿 → 按住拖动鱼钩 → 卖鱼 → 升级）。
- **H2-1**：Tiny Fishing controls: how a cast works — 4 步列表。
- **H2-2**：The three upgrades and which to buy first — Max fishes / Max depth / Offline earnings 表格 + 升级顺序建议，链到 W1 `/fishing-games/easy-fishing-games-for-beginners/`。
- **H2-3**：Fish, rare fish and other ways to earn money — 起始鱼种与深度、rare/legendary、offline earnings、aquarium、bonus prize。
- **H2-4**：Tiny Fishing tips for beginners — 6 条技巧（含 hooks 只是外观、游戏没有终点）。
- **H2-5**：How hard is Tiny Fishing, and where can you play it? — 上手难度、Poki 免费浏览器；链到 W1 与枢纽 `/fishing-games/`；外链 Poki 与 Coolmath。
- **H2-6**：Want a different pace? Try Second Escape — 站内试玩 `/play/second-escape/`，标明第 1–3 关开发中，链到 W2 `/fishing-games/cozy-fishing-games/`。
- **FAQ**：4 个（怎么玩、先升级什么、有没有结局、在哪免费玩）。

## 三、SEO 与 AI 可见性自查（seo-page 第四步）
- [x] title ≤ 60 字符，含主关键词（`How to Play Tiny Fishing: Controls, Upgrades, Tips`，50 字符） ✅
- [x] meta description 140–160 字符，有点击理由（154 字符） ✅
- [x] 只有一个 H1，包含主关键词（`How to Play Tiny Fishing: Controls, Upgrades and Beginner Tips`） ✅
- [x] URL slug 简短、全小写、用连字符（`/fishing-games/tiny-fishing-how-to-play/`） ✅
- [x] 2–3 个以上站内出链，锚文本自然（`/fishing-games/`、`/fishing-games/easy-fishing-games-for-beginners/`、`/fishing-games/cozy-fishing-games/`、`/play/second-escape/`），正文链接放在 paragraphs / links 中（intro 与 subsections 不解析行内链接） ✅
- [x] 至少 2 个来自其他页面正文的站内入链（枢纽页、W1、W2，见 CHANGES-other-files.md） ✅
- [x] 无额外图片，不需要补 alt ✅
- [x] schema.org 结构化数据：`schemaType: "Article"`（由 `ArticlePage` 输出） ✅
- [x] 正文为静态导出 HTML，不依赖 JS 即可被 AI 爬虫读取 ✅
- [x] 同步 `app/sitemap.ts`、`public/llms.txt`、`lib/pages/index.ts` 的 `allArticles`（见 CHANGES-other-files.md） ✅
- [x] 主按钮指向站内试玩页 `/play/second-escape/`，不指外站 ✅
- [x] 仅写 Second Escape 可玩，第 1–3 关标开发中；事实均来自 Poki 与 Coolmath 官方页面，未采用第三方攻略站说法；未编造数据、评价、评分；无现实违规捕鱼建议 ✅
- [x] 无禁止字样（已 grep） ✅
- [x] 第二轮复核：删除来源不支持的说法（idle 归因、left and right、cast takes seconds、random rewards、free money、legendary 大额收益夸张句）；升级顺序与“何时买”均标注为本站建议（our suggestion / our pick）；修正 Max depth 购买时机的逻辑错误（详见 review-opus.md） ✅
