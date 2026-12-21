import type { ArticleContent } from "./types";
import { campaStealthFishing, stealthFishingGame } from "./stealth-fishing";

export const similarEn: ArticleContent = {
  locale: "en",
  path: "/similar-games/",
  title: "Games Like unBAITable: Sneaky & Stealth Fishing Games",
  description:
    "Looking for games like unBAITable or Stealth Fishing? Cozy, stealth, and chase-style sneaky fishing games compared, plus free browser picks like Angler Escape.",
  h1: "Games Like unBAITable: Sneaky Fishing Games to Play Next",
  intro: [
    'Finished unBAITable and want more? Games like unBAITable come in different flavors, because "sneaky fishing" covers more than one mood. Some games are chill collection loops. Others are careful stealth runs. A few—like Angler Escape—lean into the chase after you get spotted. Pick the flavor first, then pick the game.',
  ],
  sections: [
    {
      h2: "Cozy, Stealth, or Chase? Pick Your Flavor",
      paragraphs: [
        "If you only want five quiet minutes, cozy is enough. If you want tension without a full sprint, stealth fits. If you want slapstick getaways and shareable fails, chase is your lane.",
      ],
    },
    {
      h2: "Cozy Picks",
      subsections: [
        {
          title: "偷偷钓个鱼 / Casual Fishing (FloraStudio)",
          body: "A free pixel-art browser game (also on Android). You fish, cook, sell, and fill a collection. The pace is gentle—great for a short break when you do not want alarms and chases.",
        },
      ],
      links: [
        { label: "For more low-stress picks compared by difficulty and platform, read our cozy fishing games breakdown", href: "/fishing-games/cozy-fishing-games/" },
      ],
    },
    {
      h2: "Stealth Picks",
      subsections: [
        {
          title: "unBAITable (eninabox)",
          body: "Fishing has been outlawed by the fictional Fish Protection Bureau in this English indie story. You fish in a fish costume, dodge patrols, and sell to a black-market shopkeeper. Play in the browser or download for Windows, macOS, or Linux on itch.io (name your own price). The alpha has 15 story nights, an endless mode, and multiple endings, with runs of about half an hour.",
        },
        {
          title: "Other same-theme titles",
          body: "You may also see names like Stealth Fishing or Steal A Fish floating around. Platforms and status change often—check each store page before you buy or download.",
        },
      ],
      cards: [stealthFishingGame.en, campaStealthFishing.en],
    },
    {
      h2: "Chase Pick: Angler Escape",
      paragraphs: [
        "Angler Escape is built around what happens after you are spotted: chases, line-of-sight breaks, and the [Second Escape](/play/second-escape/). Rounds are short, fails are loud, and the comedy comes from getting caught and still trying again. Pure fiction, browser-friendly, bilingual.",
        "If you would rather start with a calmer pick, see our list of [easy fishing games for beginners](/fishing-games/easy-fishing-games-for-beginners/), which covers two free browser games and two Steam games.",
      ],
    },
    {
      h2: "Is There a Game Where You Fish Illegally and Run From Wardens?",
      paragraphs: [
        "In fiction, yes, and it is a surprisingly fun premise. unBAITable builds a whole story around a world where fishing is banned. Angler Escape plays it as slapstick: a cartoon angler, a cartoon Inspector, a fish that is definitely not worth the trouble, and a chase you can restart in one tap. Neither game teaches anything about real fishing rules or enforcement. They are comedies, and in real life the rules apply.",
      ],
      links: [
        { label: "Full list: illegal fishing games (all fiction) →", href: "/similar-games/illegal-fishing-games/" },
      ],
    },
    {
      h2: "Quick Comparison",
      table: {
        headers: ["Game", "Vibe", "Chase?", "Browser?", "Session", "Best for"],
        rows: [
          [
            "偷偷钓个鱼 / Casual Fishing",
            "Cozy pixel",
            "No",
            "Yes",
            "A few minutes",
            "Chill collecting",
          ],
          [
            "unBAITable",
            "Story stealth",
            "Patrol tension",
            "Yes (itch.io)",
            "~30 min runs",
            "Choices & endings",
          ],
          [
            "Angler Escape",
            "Slapstick chase",
            "Yes + Second Escape",
            "Yes",
            "~30 s (Second Escape)",
            "Quick laughs",
          ],
          [
            "Stealth Fishing Game",
            "Private-pond stealth",
            "Two wardens",
            "Yes",
            "120 seconds",
            "Timed stealth rounds",
          ],
        ],
      },
    },
    {
      h2: "How to Choose",
      paragraphs: [
        "Want to relax? Start with Casual Fishing (偷偷钓个鱼). Want story and decisions? Play unBAITable. Want a chaotic few minutes of getting spotted and running? Play Angler Escape. For timed stealth rounds, try Stealth Fishing Game.",
      ],
    },
  ],
  primaryCta: "Play Angler Escape Free",
  primaryHref: "/play/",
  secondaryCta: "Read Angler Escape vs unBAITable →",
  secondaryHref: "/vs/unbaitable/",
  faqTitle: "FAQ",
  faq: [
    {
      q: "What are games like unBAITable?",
      a: "Stealth-fishing indies like Angler Escape, or cozy fishing like Casual Fishing (偷偷钓个鱼) if you want less tension.",
    },
    {
      q: "Is there a game where you fish illegally and run from wardens?",
      a: "Yes, in fiction. unBAITable and Angler Escape both play with the idea. It is comedy, not advice.",
    },
    {
      q: "Are they free?",
      a: "Casual Fishing and Angler Escape are free in the browser, and unBAITable is pay-what-you-want on itch.io. Check each store.",
    },
    {
      q: "Can I play on mobile?",
      a: "Angler Escape and Casual Fishing's web build run in mobile browsers.",
    },
    {
      q: "Are you affiliated with these games?",
      a: "Arlo, independent developer, made Angler Escape and Stealth Fishing Game. The other games belong to their creators.",
    },
  ],
  breadcrumbs: [
    { label: "Home", href: "/" },
    { label: "Similar Games", href: "/similar-games/" },
  ],
  related: [
    { label: "Angler Escape vs unBAITable", href: "/vs/unbaitable/", note: "the head-to-head comparison" },
    { label: "Illegal fishing games (all fiction)", href: "/similar-games/illegal-fishing-games/", note: "run-from-the-warden picks" },
    { label: "All fishing games (free online + best picks)", href: "/fishing-games/" },
    { label: "Cozy fishing games", href: "/fishing-games/cozy-fishing-games/" },
    { label: "Play Angler Escape", href: "/play/" },
    { label: "Fishing guy meme explained", href: "/meme/fishing-guy-meme/", note: "where the theme comes from" },
    { label: "How to escape the Inspector", href: "/guides/how-to-escape-inspector/" },
  ],
  schemaType: "CollectionPage",
};

export const similarZh: ArticleContent = {
  locale: "zh",
  path: "/similar-games/",
  title: "2026类似偷偷钓个鱼的游戏推荐｜潜行钓鱼佬小游戏合集",
  description:
    "类似偷偷钓个鱼的游戏有哪些？整理休闲摸鱼、潜行钓鱼、躲巡查逃跑三类钓鱼佬小游戏，含 unBAITable，附玩法对比表、免费试玩入口和选择建议。",
  h1: "类似偷偷钓个鱼的游戏：钓鱼佬小游戏推荐",
  intro: [
    "玩完偷偷钓个鱼，还想找类似偷偷钓个鱼的游戏？同样叫「偷偷钓鱼」，有的是放松摸鱼，有的是潜行躲人，还有的是被追着跑。先选类型，再挑游戏，会省很多试错时间。",
  ],
  sections: [
    {
      h2: "先分清你想要哪种「偷偷钓鱼」",
      paragraphs: [
        "只想安静摸几分钟，选休闲向。想要紧张但不一定狂奔，选潜行向。想要翻车名场面和追逐笑点，就选逃跑向——《钓鱼佬大逃亡》属于这一类。",
      ],
    },
    {
      h2: "休闲摸鱼型",
      subsections: [
        {
          title: "偷偷钓个鱼（FloraStudio）",
          body: "免费像素风网页小游戏（也有 Android 版）。玩法是钓鱼、做饭、卖鱼、收图鉴，节奏很佛系，适合上班摸几分钟。",
        },
      ],
    },
    {
      h2: "潜行钓鱼型",
      subsections: [
        {
          title: "unBAITable（eninabox）",
          body: "英文独立游戏，itch.io 可在浏览器玩，也可下载 Windows / macOS / Linux 版，自愿付费（name your own price）。剧情是虚构的「鱼类保护局」禁钓之后，你穿上鱼形套装偷偷钓鱼，要躲巡逻、去黑市卖鱼。目前 alpha 版有 15 个剧情夜、无尽模式和多结局，单局约半小时。",
        },
        {
          title: "其他同题材作品",
          body: "你可能还会看到 Stealth Fishing、Steal A Fish 等名字。平台和上架状态经常变，购买或下载前请以各官方页面为准。",
        },
      ],
      cards: [stealthFishingGame.zh, campaStealthFishing.zh],
    },
    {
      h2: "躲巡查逃跑型：钓鱼佬大逃亡",
      paragraphs: [
        "本作把重点放在「被发现之后」：追逐、甩视线，[被抓了还能二次逃脱](/zh/play/second-escape/)。短局、翻车名场面多，浏览器可玩，中英双语。纯属虚构娱乐。",
      ],
    },
    {
      h2: "有没有钓鱼佬躲巡查的游戏？",
      paragraphs: [
        "有，而且都在虚构作品里。unBAITable 把「钓鱼被禁」做成了完整剧情；《钓鱼佬大逃亡》则走搞笑路线：卡通钓鱼佬、卡通巡查员、一条根本不值得冒险的鱼，加上一键就能重来的追逐。两款都不涉及任何现实钓鱼规定或执法内容，是喜剧，现实里请守规矩。",
      ],
    },
    {
      h2: "一张表对比",
      table: {
        headers: ["游戏", "风格", "有没有追逐", "能否浏览器玩", "单局时长", "适合谁"],
        rows: [
          ["偷偷钓个鱼", "休闲像素", "无", "能", "几分钟", "放松收集"],
          ["unBAITable", "剧情潜行", "巡逻压力", "能（itch.io）", "约半小时", "抉择与多结局"],
          ["钓鱼佬大逃亡", "搞笑追逐", "有 + 二次逃脱", "能", "约 30 秒（二次逃脱）", "短局笑点"],
          ["Stealth Fishing Game", "私人池塘潜行", "两名管理员", "能", "120 秒", "限时潜行"],
        ],
      },
    },
    {
      h2: "怎么选",
      paragraphs: [
        "想放松就选偷偷钓个鱼；想要剧情和抉择就选 unBAITable；想要刺激和笑点就选钓鱼佬大逃亡。想试限时潜行，可以玩 Stealth Fishing Game。",
      ],
    },
  ],
  primaryCta: "试玩钓鱼佬大逃亡",
  primaryHref: "/zh/play/",
  secondaryCta: "看 unBAITable 详细对比 →",
  secondaryHref: "/zh/vs/unbaitable/",
  faqTitle: "常见问题（FAQ）",
  faq: [
    {
      q: "有没有类似偷偷钓个鱼的游戏？",
      a: "有。休闲向可以看同类像素钓鱼小游戏，想要紧张一点可以试潜行向的 unBAITable 和钓鱼佬大逃亡。",
    },
    {
      q: "有没有钓鱼佬躲巡查的游戏？",
      a: "有，钓鱼佬大逃亡的核心就是躲巡查员和被抓后二次逃脱（纯虚构）。",
    },
    {
      q: "这些游戏免费吗？",
      a: "偷偷钓个鱼免费，unBAITable 在 itch.io 自愿付费，钓鱼佬大逃亡浏览器免费玩。以各平台为准。",
    },
    {
      q: "手机能玩吗？",
      a: "钓鱼佬大逃亡和偷偷钓个鱼网页版手机可玩，其他游戏以官方平台为准。",
    },
    {
      q: "本站和这些游戏有合作吗？",
      a: "《钓鱼佬大逃亡》和《Stealth Fishing Game》都由 Arlo 独立开发者制作。其他游戏的版权归各自的创作者。",
    },
  ],
  breadcrumbs: [
    { label: "首页", href: "/zh/" },
    { label: "类似游戏", href: "/zh/similar-games/" },
  ],
  related: [
    { label: "钓鱼佬大逃亡 vs unBAITable 对比", href: "/zh/vs/unbaitable/" },
    { label: "钓鱼小游戏在线玩", href: "/zh/play/" },
    { label: "钓鱼佬梗是什么意思", href: "/zh/meme/fishing-guy-meme/", note: "题材从哪来" },
    { label: "钓鱼小游戏推荐大全", href: "/zh/fishing-games/" },
    { label: "钓鱼佬游戏攻略：甩掉巡查员", href: "/zh/guides/how-to-escape-inspector/" },
  ],
  schemaType: "CollectionPage",
};
