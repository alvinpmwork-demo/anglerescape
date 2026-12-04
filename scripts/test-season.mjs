// Holiday decoration tests.
//   1. Pure logic (window edges, time zones, storage, URL overrides) against lib/season.ts
//      or SEASON_MODULE. Runs once per time zone in child processes.
//   2. Browser checks with Playwright against the static export in out/ (run `npm run build` first;
//      skipped with SEASON_UNIT_ONLY=1). Playwright is installed by CI only (npm install --no-save).
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, resolve } from 'node:path';
import vm from 'node:vm';
import { loadSeason } from './season-lib.mjs';

const season = await loadSeason();
const zones = ['UTC', 'Asia/Yerevan', 'America/Los_Angeles', 'Pacific/Kiritimati'];

function runScript(now, { search = '', stored, throwing = false } = {}) {
  const attrs = {};
  const RealDate = Date;
  class FakeDate extends RealDate {
    constructor(...args) { super(...(args.length ? args : [now.getTime()])); }
  }
  const sandbox = {
    Date: FakeDate,
    location: { search },
    localStorage: {
      getItem() { if (throwing) throw new Error('blocked'); return stored ?? null; },
    },
    document: { documentElement: { setAttribute: (name, value) => { attrs[name] = value; } } },
  };
  vm.runInNewContext(season.seasonInitScript(), sandbox);
  return { ui: 'data-season-ui' in attrs, on: attrs['data-season'] === 'xmas' };
}

function unit() {
  const at = (y, m, d, h = 0, mi = 0) => new Date(y, m - 1, d, h, mi);
  const edges = [
    [at(2026, 12, 9, 23, 59), false],
    [at(2026, 12, 10, 0, 0), true],
    [at(2026, 12, 25, 12, 0), true],
    [at(2027, 1, 6, 23, 59), true],
    [at(2027, 1, 7, 0, 0), false],
    [at(2027, 12, 10, 12, 0), false],
    [at(2025, 12, 25, 12, 0), false],
  ];
  for (const [date, expected] of edges) {
    const label = date.toString();
    assert.equal(season.inSeasonWindow(date), expected, `inSeasonWindow ${label}`);
    assert.equal(season.seasonDecision({ now: date }).on, expected, `decision ${label}`);
    assert.deepEqual(runScript(date), { ui: expected, on: expected }, `script ${label}`);
  }
  const inside = at(2026, 12, 25, 12);
  const outside = at(2027, 3, 1, 12);
  const cases = [
    { now: inside, input: { stored: 'off' }, expect: { ui: true, on: false } },
    { now: inside, input: { stored: 'junk' }, expect: { ui: true, on: true } },
    { now: inside, input: { search: '?season=off' }, expect: { ui: true, on: false } },
    { now: inside, input: { search: '?season=xmas', stored: 'off' }, expect: { ui: true, on: true } },
    { now: outside, input: { search: '?season=xmas' }, expect: { ui: true, on: true } },
    { now: outside, input: { search: '?a=1&season=xmas' }, expect: { ui: true, on: true } },
    { now: outside, input: { search: '?season=off' }, expect: { ui: false, on: false } },
    { now: outside, input: { search: '?season=xmasx' }, expect: { ui: false, on: false } },
    { now: outside, input: { stored: 'off' }, expect: { ui: false, on: false } },
  ];
  for (const { now, input, expect } of cases) {
    assert.deepEqual({ ...season.seasonDecision({ now, ...input }) }, expect, JSON.stringify(input));
    assert.deepEqual(runScript(now, input), expect, `script ${JSON.stringify(input)}`);
  }
  assert.deepEqual(runScript(inside, { throwing: true }), { ui: true, on: true }, 'storage that throws must not break');
  assert.deepEqual(runScript(outside, { throwing: true }), { ui: false, on: false });
  assert.ok(Buffer.byteLength(season.seasonInitScript()) <= 1024);
}

if (process.env.SEASON_CHILD) {
  unit();
  console.log(`  logic ok in TZ=${process.env.TZ}`);
  process.exit(0);
}

for (const TZ of zones) {
  execFileSync(process.execPath, [process.argv[1]], {
    env: { ...process.env, TZ, SEASON_CHILD: '1' }, stdio: 'inherit',
  });
}
console.log('Logic tests passed in all time zones.');
if (process.env.SEASON_UNIT_ONLY === '1') process.exit(0);

let chromium;
try { ({ chromium } = await import('playwright')); } catch {
  console.error('playwright is not installed. Run: npm install --no-save playwright@1.65.1 && npx playwright install --with-deps chromium');
  process.exit(1);
}
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.ico': 'image/x-icon', '.json': 'application/json', '.woff2': 'font/woff2' };
const key = season.seasonStorageKey;
// Instants are built in UTC and the browser context runs in UTC, so local dates equal these.
const dates = {
  before: new Date(Date.UTC(2026, 11, 9, 23, 59)), start: new Date(Date.UTC(2026, 11, 10, 0, 0)),
  end: new Date(Date.UTC(2027, 0, 6, 23, 59)), after: new Date(Date.UTC(2027, 0, 7, 0, 0)), mid: new Date(Date.UTC(2026, 11, 25, 12, 0)),
};
class GeometryOnly extends Error {}
let browser, server;
try {
  const dist = resolve(process.env.SEASON_DIST || 'out');
  server = createServer(async (req, res) => {
    const { pathname } = new URL(req.url, 'http://x');
    let file = join(dist, decodeURIComponent(pathname));
    try { if ((await stat(file)).isDirectory()) file = join(file, 'index.html'); } catch { file = join(dist, '404.html'); }
    try { res.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'text/plain' }); res.end(await readFile(file)); } catch { res.end(); }
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const origin = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});

  async function open(width, height, date, path, { reduced = false, noStorage = false, timezoneId = 'UTC', extraInit } = {}) {
    const context = await browser.newContext({ reducedMotion: reduced ? 'reduce' : 'no-preference', timezoneId, viewport: { width, height } });
    if (noStorage) await context.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('denied', 'SecurityError'); } });
    });
    if (extraInit) await context.addInitScript(extraInit);
    await context.clock.setFixedTime(date);
    const page = await context.newPage();
    const errors = [], requests = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (['warning', 'error'].includes(m.type())) errors.push(m.text()); });
    page.on('request', (r) => requests.push(new URL(r.url()).origin === origin ? new URL(r.url()).pathname : r.url()));
    await page.route(/googletagmanager|clarity\.ms/, (route) => route.abort());
    await page.goto(origin + path);
    await page.locator('footer').waitFor();
    return { context, page, errors, requests };
  }
  const hydrated = (page) => page.waitForFunction(() => {
    const b = document.getElementById('season-toggle');
    return !b || Object.keys(b).some((k) => k.startsWith('__reactProps'));
  });

  // Geometry: the decorations that are not full-page backgrounds (ribbon, snowflake, footer line) must not
  // touch the navigation, the logo text, the consent banner or any button; the full-page layers must sit below
  // content and ignore the pointer. SEASON_INJECT_CSS is a test-only hook used by test-season-injection.
  const hit = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  for (const [label, width, height] of [['desktop 1440', 1440, 900], ['mobile 390', 390, 844], ['mobile 360', 360, 800], ['mobile 320', 320, 640]]) {
    const v = await open(width, height, dates.mid, '/');
    const page = v.page;
    await page.locator('[role="dialog"]').waitFor({ state: 'visible' });
    if (process.env.SEASON_INJECT_CSS) await page.addStyleTag({ content: process.env.SEASON_INJECT_CSS });
    const g = await page.evaluate(() => {
      const r = (el) => { const b = el.getBoundingClientRect(); return { left: b.left, right: b.right, top: b.top, bottom: b.bottom }; };
      const logo = document.querySelector('.site-header .logo');
      const cs = getComputedStyle(logo, '::after');
      const w = parseFloat(cs.width), h = parseFloat(cs.height);
      const box = r(logo);
      const flake = { left: box.right - parseFloat(cs.right) - w, top: box.top + parseFloat(cs.top), width: w, height: h };
      flake.right = flake.left + w; flake.bottom = flake.top + h;
      const range = document.createRange(); range.selectNodeContents(logo);
      const text = [...range.getClientRects()].map((b) => ({ left: b.left, right: b.right, top: b.top, bottom: b.bottom }));
      const header = r(document.querySelector('.site-header'));
      const ribbon = { left: header.left, right: header.right, top: header.top, bottom: header.top + parseFloat(getComputedStyle(document.querySelector('.site-header'), '::before').height) };
      const banner = r(document.querySelector('[role="dialog"]'));
      const interactive = [...document.querySelectorAll('.site-header nav, .site-header nav a, [role="dialog"] button, [role="dialog"] a')].map((n) => ({ name: n.tagName, ...r(n) }));
      const covered = [...document.querySelectorAll('.site-header nav a, [role="dialog"] button')].filter((n) => {
        const b = n.getBoundingClientRect();
        return !n.contains(document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2));
      }).map((n) => n.textContent);
      const layers = ['body::before', 'body::after', 'html::after'].map((sel) => {
        const [tag, pseudo] = sel.split('::');
        const c = getComputedStyle(document.querySelector(tag), `::${pseudo}`);
        return { sel, content: c.content, pe: c.pointerEvents, z: c.zIndex, pos: c.position };
      });
      const pseudo = [['.site-header', '::before'], ['.logo', '::after'], ['.site-footer', '::before']].map(([s, p]) => ({ s: s + p, pe: getComputedStyle(document.querySelector(s), p).pointerEvents, content: getComputedStyle(document.querySelector(s), p).content }));
      return { flake, text, ribbon, banner, interactive, covered, layers, pseudo, content: cs.content, box };
    });
    assert.notEqual(g.content, 'none', `${label}: snowflake missing`);
    assert.equal(g.text.some((t) => hit(g.flake, t)), false, `${label}: snowflake overlaps the logo text ${JSON.stringify({ flake: g.flake, text: g.text })}`);
    assert.equal(g.interactive.some((n) => hit(g.flake, n) || hit(g.ribbon, n)), false, `${label}: decoration overlaps navigation or consent buttons`);
    assert.equal(hit(g.flake, g.banner) || hit(g.ribbon, g.banner), false, `${label}: decoration overlaps the consent banner`);
    assert.deepEqual(g.covered, [], `${label}: navigation/consent controls covered`);
    for (const l of g.layers) {
      assert.notEqual(l.content, 'none', `${label}: ${l.sel} missing`);
      assert.equal(l.pe, 'none', `${label}: ${l.sel} must ignore the pointer`);
      assert.ok(Number(l.z) < 0 && l.pos === 'fixed', `${label}: ${l.sel} must be fixed and below content`);
    }
    for (const p of g.pseudo) assert.ok(p.content !== 'none' && p.pe === 'none', `${label}: ${p.s} pointer-events`);
    // Footer line vs banner while scrolled to the bottom: the banner keeps its own padding and must stay on top.
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const bottom = await page.evaluate(() => {
      const b = document.querySelector('[role="dialog"] button').getBoundingClientRect();
      const top = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
      return top.closest('[role="dialog"]') !== null;
    });
    assert.equal(bottom, true, `${label}: consent banner covered after scrolling to the bottom`);
    console.log(`Geometry ${label}: flake x ${g.flake.left.toFixed(0)}-${g.flake.right.toFixed(0)} y ${g.flake.top.toFixed(0)}-${g.flake.bottom.toFixed(0)}; clear of logo text, nav, consent banner; layers below content with pointer-events none.`);
    await v.context.close();
  }
  if (process.env.SEASON_GEOMETRY_ONLY === '1') throw new GeometryOnly();

  // Layout shift: the decoration, the switch and everything below it must never be a layout-shift source.
  // Asserted on every single run (layout shift noise is bimodal, so no medians). Fonts are settled first.
  const observer = () => {
    window.__shifts = [];
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        if (e.hadRecentInput) continue;
        const path = (n) => { const out = []; for (let x = n; x && x.nodeType === 1; x = x.parentElement) out.push(x.id ? `${x.tagName}#${x.id}` : x.tagName + (x.className && typeof x.className === 'string' ? `.${x.className.split(' ')[0]}` : '')); return out.join('<'); };
        window.__shifts.push({ value: e.value, sources: e.sources.map((s) => ({ path: path(s.node), inFooter: !!(s.node && s.node.parentElement && s.node.closest && (s.node.closest('footer') || s.node.id === 'season-toggle')), tag: s.node && s.node.nodeName })) });
      }
    }).observe({ type: 'layout-shift', buffered: true });
  };
  for (const [width, height] of [[1440, 900], [1280, 800]]) {
    for (const path of ['/', '/about/', '/privacy/', '/zh/']) {
      for (let run = 0; run < 3; run++) {
        const v = await open(width, height, dates.mid, path, { extraInit: observer });
        await v.page.evaluate(() => document.fonts.ready);
        await hydrated(v.page);
        await v.page.waitForTimeout(600);
        const shifts = await v.page.evaluate(() => window.__shifts);
        const bad = shifts.flatMap((s) => s.sources).filter((s) => s.inFooter || s.tag === 'HTML' || s.tag === 'BODY');
        assert.deepEqual(bad, [], `${path} ${width}x${height} run ${run}: layout shift sources include footer/switch/html/body ${JSON.stringify(shifts)}`);
        await v.context.close();
      }
    }
  }
  console.log('Layout shift: footer, switch, html and body were never a shift source (home/about/privacy/zh, 1440x900 and 1280x800, 3 runs each).');

  async function visit(date, path, opts = {}) {
    const v = await open(1280, 800, date, path, opts);
    await v.page.locator('[role="dialog"]').waitFor({ state: 'visible' });
    for (let y = 0; y < 6000; y += 600) { await v.page.evaluate((top) => window.scrollTo(0, top), y); await v.page.waitForTimeout(40); }
    await v.page.evaluate(() => window.scrollTo(0, 0));
    await hydrated(v.page);
    v.state = {
      season: await v.page.evaluate(() => document.documentElement.dataset.season ?? null),
      animations: await v.page.evaluate(() => document.getAnimations().length),
      toggleVisible: await v.page.locator('#season-toggle').isVisible(),
    };
    return v;
  }
  const done = (v) => v.context.close();

  // Window edges and URL overrides.
  for (const [name, date, on] of [['before', dates.before, null], ['start', dates.start, 'xmas'], ['mid', dates.mid, 'xmas'], ['end', dates.end, 'xmas'], ['after', dates.after, null]]) {
    const v = await visit(date, '/');
    assert.equal(v.state.season, on, `data-season ${name}`);
    assert.equal(v.state.toggleVisible, on === 'xmas', `switch visible ${name}`);
    assert.equal(await v.page.locator('#season-toggle').count(), 1);
    assert.deepEqual(v.errors, []);
    await done(v);
  }
  console.log('Window edges (12/09 off, 12/10 on, 1/06 on, 1/07 off) ok in the browser.');
  const forcedOn = await visit(dates.after, '/?season=xmas');
  assert.equal(forcedOn.state.season, 'xmas');
  assert.equal(forcedOn.state.toggleVisible, true);
  assert.equal(await forcedOn.page.evaluate((k) => localStorage.getItem(k), key), null, 'force param must not write storage');
  await done(forcedOn);
  const forcedOff = await visit(dates.mid, '/?season=off');
  assert.equal(forcedOff.state.season, null);
  assert.equal(await forcedOff.page.evaluate((k) => localStorage.getItem(k), key), null);
  await done(forcedOff);
  const hiddenOutside = await visit(dates.after, '/');
  assert.equal(await hiddenOutside.page.locator('#season-toggle').evaluate((el) => getComputedStyle(el).display), 'none');
  assert.equal(await hiddenOutside.page.getByRole('button', { name: /holiday decorations|节日装扮/ }).count(), 0, 'switch not in the accessibility tree outside the window');
  await done(hiddenOutside);
  console.log('?season=xmas / ?season=off overrides do not write storage; switch absent from the accessibility tree outside the window.');

  // Motion.
  const motion = await visit(dates.mid, '/');
  const calm = await visit(dates.mid, '/', { reduced: true });
  const plain = await visit(dates.after, '/');
  assert.ok(motion.state.animations >= 1 && motion.state.animations <= 2, `animations ${motion.state.animations}`);
  assert.equal(calm.state.animations, 0, 'reduced motion: no holiday animation');
  assert.equal(calm.state.season, 'xmas', 'reduced motion keeps static decoration');
  assert.equal(await calm.page.evaluate(() => getComputedStyle(document.body, '::before').content !== 'none'), true);
  assert.equal(plain.state.animations, 0);
  console.log(`Animations: ${motion.state.animations} with motion, ${calm.state.animations} with reduced motion, ${plain.state.animations} outside the window.`);

  // Requests are identical inside and outside the window, and nothing analytics-related loads before consent.
  const sorted = (v) => [...new Set(v.requests)].sort();
  assert.deepEqual(sorted(motion), sorted(plain), 'request lists inside and outside the window differ');
  for (const v of [motion, plain]) assert.ok(!v.requests.some((u) => /googletagmanager|clarity/i.test(u)), 'analytics request before consent');
  console.log(`Request lists identical (${motion.requests.length} requests); no googletagmanager/clarity before consent.`);

  // Consent banner stays on top and its buttons are clickable.
  const covered = await motion.page.evaluate(() => {
    const box = document.querySelector('[role="dialog"]').getBoundingClientRect();
    const top = document.elementFromPoint(box.left + box.width / 2, box.top + 8);
    return !top.closest('[role="dialog"]');
  });
  assert.equal(covered, false, 'consent banner is covered');
  await Promise.all([motion, calm, plain].map(done));

  // Switch: no write before the click, key written by "off", kept after reload, removed by "on"; both languages.
  const v = await visit(dates.mid, '/about/');
  const button = v.page.locator('#season-toggle');
  assert.equal(await v.page.evaluate((k) => localStorage.getItem(k), key), null, 'nothing stored before the click');
  assert.equal(await button.innerText(), 'Turn off holiday decorations');
  const box = () => button.evaluate((el) => { const b = el.getBoundingClientRect(); return [b.width, b.height, b.x + scrollX, b.y + scrollY]; });
  const sizeOn = await box();
  await button.click();
  assert.equal(await v.page.evaluate((k) => localStorage.getItem(k), key), 'off');
  assert.equal(await v.page.evaluate(() => document.documentElement.dataset.season ?? null), null);
  assert.equal(await button.innerText(), 'Turn on holiday decorations');
  const sizeOff = await box();
  assert.deepEqual(sizeOff, sizeOn, 'switch size must not change with its label');
  await v.page.reload();
  await v.page.locator('footer').waitFor();
  await hydrated(v.page);
  assert.equal(await v.page.evaluate(() => document.documentElement.dataset.season ?? null), null, 'off persists after reload');
  assert.equal(await button.innerText(), 'Turn on holiday decorations');
  await button.focus();
  await v.page.keyboard.press('Enter');
  assert.equal(await v.page.evaluate((k) => localStorage.getItem(k), key), null, 'turning on removes the key');
  assert.equal(await v.page.evaluate(() => document.documentElement.dataset.season), 'xmas');
  assert.deepEqual(v.errors, []);
  await done(v);
  const zh = await visit(dates.mid, '/zh/privacy/');
  assert.equal(await zh.page.locator('#season-toggle').innerText(), '关闭节日装扮');
  await zh.page.locator('#season-toggle').click();
  assert.equal(await zh.page.locator('#season-toggle').innerText(), '开启节日装扮');
  assert.equal(await zh.page.evaluate((k) => localStorage.getItem(k), key), 'off');
  await done(zh);
  console.log('Switch: nothing stored before click; "off" stored, survives reload; "on" removes key; keyboard works; zh labels; size stable.');

  // Storage disabled: no errors, decoration follows the window, switch still works for the page.
  const blocked = await visit(dates.mid, '/', { noStorage: true });
  assert.equal(blocked.state.season, 'xmas');
  await blocked.page.locator('#season-toggle').click();
  assert.equal(await blocked.page.evaluate(() => document.documentElement.dataset.season ?? null), null);
  assert.deepEqual(blocked.errors, []);
  await done(blocked);
  console.log('Blocked localStorage: no errors.');
} catch (error) {
  if (!(error instanceof GeometryOnly)) throw error;
  console.log('Geometry-only run finished.');
  process.exitCode = 0;
} finally {
  await browser?.close();
  await new Promise((r) => (server ? server.close(r) : r()));
}
console.log('test:season passed.');
