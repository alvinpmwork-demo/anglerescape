// Checks the holiday decoration in a finished static export (reads out/, run after `npm run build`).
//   SEASON_DIST             build directory (default out/)
//   SEASON_EXPECT=off       expect a build made with NEXT_PUBLIC_SEASON_THEME=0: nothing may be output
//   SEASON_BASELINE_DIST    optional build of main; metadata and external origins must not change.
//                           Pages that do not exist in the baseline are new pages: the comparison is skipped
//                           for them, every other check (decoration, origin allowlist) still applies.
import { readFile, readdir } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { posix } from 'node:path';
import { loadSeason } from './season-lib.mjs';

const siteOrigin = 'https://anglerescape.com';
const scope = /^(?:html\[data-season(?:-ui)?(?:="xmas")?\]|\.season-only)(?![\w-])/;
const motionQuery = '(prefers-reduced-motion:no-preference)';
const cssGzipMax = 3072;

async function walk(root, prefix = '') {
  const entries = await readdir(new URL(prefix, root), { withFileTypes: true });
  const nested = await Promise.all(entries.map((entry) => {
    const path = posix.join(prefix, entry.name);
    return entry.isDirectory() ? walk(root, `${path}/`) : path;
  }));
  return nested.flat();
}

async function htmlPages(dist) {
  const root = new URL(dist.endsWith('/') ? dist : `${dist}/`, `file://${process.cwd()}/`);
  const pages = new Map();
  for (const path of await walk(root)) {
    if (path.endsWith('.html')) pages.set(path, await readFile(new URL(path, root), 'utf8'));
  }
  return pages;
}

/** Splits CSS into top-level { prelude, body } blocks, ignoring braces in strings and parentheses. */
export function parseBlocks(css) {
  const blocks = [];
  let depth = 0, paren = 0, quote = '', start = 0, open = -1;
  for (let i = 0; i < css.length; i++) {
    const c = css[i];
    if (quote) { if (c === quote && css[i - 1] !== '\\') quote = ''; continue; }
    if (c === '"' || c === "'") quote = c;
    else if (c === '(') paren++;
    else if (c === ')') paren--;
    else if (paren > 0) continue;
    else if (c === '{') { if (depth++ === 0) open = i; }
    else if (c === '}') {
      if (--depth === 0) {
        blocks.push({ prelude: css.slice(start, open).trim(), body: css.slice(open + 1, i) });
        start = i + 1;
      }
    }
  }
  const rest = css.slice(start).trim();
  if (depth !== 0 || rest) blocks.push({ prelude: rest, body: null, broken: true });
  return blocks;
}

export function checkCss(css) {
  const errors = [];
  const animation = /(?:^|[;{\s])animation(?:-[a-z-]+)?\s*:/;
  const checkRules = (blocks, inMotion) => {
    for (const { prelude, body, broken } of blocks) {
      if (broken) { errors.push('unbalanced or trailing CSS'); continue; }
      if (prelude.startsWith('@media')) {
        const query = prelude.slice(6).replace(/\s+/g, '');
        if (query !== motionQuery) errors.push(`only (prefers-reduced-motion: no-preference) media blocks are allowed: ${prelude}`);
        else checkRules(parseBlocks(body), true);
      } else if (prelude.startsWith('@keyframes')) {
        if (!inMotion) errors.push(`${prelude} is outside the prefers-reduced-motion: no-preference block`);
      } else if (prelude.startsWith('@')) {
        errors.push(`unsupported at-rule: ${prelude}`);
      } else {
        for (const selector of prelude.split(',').map((part) => part.trim())) {
          if (!scope.test(selector)) errors.push(`unscoped selector: ${selector}`);
        }
        if (!inMotion && animation.test(body)) errors.push(`animation declared outside the no-preference block: ${prelude}`);
        if (/@import/.test(body)) errors.push('@import is not allowed');
      }
    }
  };
  checkRules(parseBlocks(css.replace(/\/\*[\s\S]*?\*\//g, '')), false);
  if (/@import/.test(css)) errors.push('@import is not allowed');
  for (const match of css.matchAll(/url\(\s*(['"]?)(.*?)\1\s*\)/g)) {
    if (!/^data:/i.test(match[2])) errors.push(`non-data url() in CSS: ${match[2]}`);
  }
  if (!/@media\s*\(prefers-reduced-motion:\s*no-preference\)/.test(css)) {
    errors.push('missing prefers-reduced-motion: no-preference block');
  }
  return errors;
}

const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const tags = (html, name) => [...html.matchAll(new RegExp(`<${name}\\b([^>]*)>`, 'gi'))].map((m) => m[1]);
const attr = (attrs, name) => {
  const m = new RegExp(`(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i').exec(attrs);
  return m ? decode(m[1] ?? m[2]) : undefined;
};

/** Origins referenced by <link>, <script src>, <img> and similar loading tags. */
export function externalOrigins(html) {
  const origins = new Set();
  const loading = { link: ['href'], script: ['src'], img: ['src', 'srcset'], source: ['src', 'srcset'], iframe: ['src'], video: ['src'], audio: ['src'], embed: ['src'], object: ['data'] };
  for (const [name, names] of Object.entries(loading)) {
    for (const attrs of tags(html, name)) {
      for (const a of names) {
        const value = attr(attrs, a);
        if (!value) continue;
        for (const part of a === 'srcset' ? value.split(',').map((item) => item.trim().split(/\s+/)[0]) : [value.trim()]) {
          try { origins.add(new URL(part, siteOrigin).origin); } catch { origins.add(`invalid:${part}`); }
        }
      }
    }
  }
  return origins;
}

const head = (html) => html.slice(0, html.indexOf('</head>'));
export const metadata = (html) => {
  const h = head(html);
  const metas = tags(h, 'meta');
  const meta = (key, name) => metas.filter((a) => attr(a, key) === name).map((a) => attr(a, 'content'));
  const links = tags(h, 'link');
  return JSON.stringify({
    title: [...h.matchAll(/<title[^>]*>([\s\S]*?)<\/title>/g)].map((m) => m[1]),
    description: meta('name', 'description'),
    h1: [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => m[1].replace(/<[^>]+>/g, '').trim()),
    canonical: links.filter((a) => /(^|\s)canonical(\s|$)/.test(attr(a, 'rel') ?? '')).map((a) => attr(a, 'href')),
    hreflang: links.filter((a) => attr(a, 'hreflang') !== undefined).map((a) => `${attr(a, 'hreflang')} ${attr(a, 'href')}`),
    robots: meta('name', 'robots'),
    og: ['og:title', 'og:description', 'og:url'].map((n) => meta('property', n)),
    jsonld: [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]),
  });
};

export async function runChecks({ dist, expectOff = false, baseline, allowed }) {
  const season = await loadSeason();
  const errors = [];
  const pages = await htmlPages(dist);
  if (!pages.has('404.html')) errors.push('404.html: page missing from the build');
  const baselinePages = baseline ? await htmlPages(baseline) : undefined;
  const newPages = [];
  const cssSeen = new Set();
  let cssBytes = 0;
  for (const [path, html] of pages) {
    const report = (message) => errors.push(`${path}: ${message}`);
    const scripts = [...html.matchAll(/<script id="season-init"([^>]*)>([\s\S]*?)<\/script>/g)];
    const styles = [...html.matchAll(/<style id="season-css">([\s\S]*?)<\/style>/g)];
    const toggles = [...html.matchAll(/<button\b[^>]*\bid="season-toggle"[^>]*>/g)];
    if (expectOff) {
      if (scripts.length || styles.length || toggles.length || /season-init|season-css|season-toggle|season-only|data-season/.test(html)) {
        report('season output present although NEXT_PUBLIC_SEASON_THEME=0');
      }
    } else if (/^404(\.html|\/index\.html)$/.test(path)) {
      // Next's built-in 404 has no site layout (no footer, no site CSS): the decoration does not apply.
      if (scripts.length || styles.length || toggles.length) report('built-in 404 page must not carry season output');
    } else {
      if (scripts.length !== 1) report(`expected exactly one inline season script, found ${scripts.length}`);
      else {
        const text = scripts[0][2];
        if (Buffer.byteLength(text) > season.seasonScriptMaxBytes) report(`season script is ${Buffer.byteLength(text)} bytes, limit ${season.seasonScriptMaxBytes}`);
        if (text !== season.seasonInitScript()) report('season script differs from lib/season.ts');
        if (/\ssrc=/.test(scripts[0][1]) || scripts[0].index > html.indexOf('</head>')) report('season script must be inline and in <head>');
      }
      if (styles.length !== 1) report(`expected exactly one season stylesheet, found ${styles.length}`);
      else if (!cssSeen.has(styles[0][1])) {
        cssSeen.add(styles[0][1]);
        cssBytes = Math.max(cssBytes, gzipSync(styles[0][1]).length);
        for (const message of checkCss(styles[0][1])) report(message);
      }
      const footer = html.slice(html.indexOf('<footer'), html.indexOf('</footer>'));
      if (toggles.length !== 1) report(`expected exactly one footer switch, found ${toggles.length}`);
      else if (!footer.includes('id="season-toggle"') || /\shidden[\s=>]/.test(toggles[0][0])) report('footer switch must be inside the footer (visibility comes from CSS, not a hidden attribute)');
    }
    const extra = [...externalOrigins(html)].filter((origin) => origin !== siteOrigin && !allowed.includes(origin));
    if (extra.length) report(`new external origin in link/script/img: ${extra.join(', ')}`);
    if (baselinePages) {
      const base = baselinePages.get(path);
      if (!base) newPages.push(path);
      else {
        if (metadata(html) !== metadata(base)) report('title/description/H1/canonical/hreflang/JSON-LD differ from the baseline');
        const had = externalOrigins(base);
        const added = [...externalOrigins(html)].filter((origin) => !had.has(origin));
        if (added.length) report(`external origins added compared with the baseline: ${added.join(', ')}`);
      }
    }
  }
  if (cssBytes > cssGzipMax) errors.push(`season CSS is ${cssBytes} bytes gzipped, limit ${cssGzipMax}`);
  if (baselinePages) {
    for (const path of baselinePages.keys()) if (!pages.has(path)) errors.push(`${path}: page missing compared with the baseline`);
  }
  return { errors, pages: pages.size, cssBytes, newPages };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const dist = process.env.SEASON_DIST || 'out';
  const expectOff = process.env.SEASON_EXPECT === 'off';
  const baseline = process.env.SEASON_BASELINE_DIST || undefined;
  const { origins } = JSON.parse(await readFile(new URL('./season-origins.json', import.meta.url), 'utf8'));
  const { errors, pages, cssBytes, newPages } = await runChecks({ dist, expectOff, baseline, allowed: origins });
  if (errors.length) {
    console.error(errors.join('\n'));
    console.error(`\ncheck:season failed with ${errors.length} error(s).`);
    process.exit(1);
  }
  if (newPages.length) console.log(`New pages not in the baseline (baseline comparison skipped, other checks applied): ${newPages.join(', ')}`);
  console.log(`check:season passed for ${pages} HTML pages${expectOff ? ' (switch off: nothing output)' : ` (season CSS ${cssBytes} bytes gzipped)`}${baseline ? ', metadata identical to baseline for existing pages' : ''}.`);
}
