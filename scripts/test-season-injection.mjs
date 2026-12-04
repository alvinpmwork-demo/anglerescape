// Failure injection for the holiday decoration checks. Each case damages a temporary copy
// (never the working tree) and must make the matching check fail. A clean copy must pass.
// Needs a finished build in out/ (run `npm run build` first).
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = process.cwd();
const built = join(root, process.env.SEASON_DIST || 'out');
const workspace = await mkdtemp(join(tmpdir(), 'season-injection-'));
const run = (script, env) => spawnSync(process.execPath, [script], {
  cwd: root, env: { ...process.env, ...env }, encoding: 'utf8',
});
const results = [];

async function expectRed(name, result, pattern) {
  const output = result.stdout + result.stderr;
  assert.notEqual(result.status, 0, `${name}: expected a failure but the check passed`);
  assert.match(output, pattern, `${name}: failed for another reason:\n${output.slice(0, 600)}`);
  results.push(name);
  console.log(`red as expected: ${name}`);
}

try {
  // A small copy (home page + 404) is enough for the dist checks.
  const base = join(workspace, 'base');
  await mkdir(base);
  for (const file of ['index.html', '404.html']) await copyFile(join(built, file), join(base, file));
  const check = (dist) => run('scripts/check-season.mjs', { SEASON_DIST: dist });
  const clean = check(base);
  assert.equal(clean.status, 0, `clean build must pass:\n${clean.stdout}${clean.stderr}`);
  console.log('green as expected: clean build');

  // 1. Window start moved to 12/09: the boundary test must fail.
  const mutated = join(workspace, 'season.ts');
  const source = await readFile(join(root, 'lib/season.ts'), 'utf8');
  assert.match(source, /month: 12, day: 10/);
  await writeFile(mutated, source.replace('month: 12, day: 10', 'month: 12, day: 9'));
  await expectRed('1. window start changed to 12/09', run('scripts/test-season.mjs', {
    SEASON_MODULE: mutated, SEASON_UNIT_ONLY: '1',
  }), /AssertionError/);

  const variant = async (name, edit) => {
    const dist = join(workspace, name);
    await mkdir(dist);
    await copyFile(join(base, '404.html'), join(dist, '404.html'));
    await writeFile(join(dist, 'index.html'), edit(await readFile(join(base, 'index.html'), 'utf8')));
    return dist;
  };
  const withCss = (change) => (html) => html.replace(/(<style id="season-css">)([\s\S]*?)(<\/style>)/, (_, a, css, c) => a + change(css) + c);

  // 2. Unscoped global rule in the holiday CSS.
  await expectRed('2. unscoped global CSS rule', check(await variant('v2', withCss((css) => `${css}a{color:red}`))), /unscoped selector: a/);
  // 3. animation outside the no-preference block.
  await expectRed('3. animation outside the motion block', check(await variant('v3', withCss((css) =>
    `${css}html[data-season="xmas"] .logo{animation:season-snow 1s infinite}`))), /animation declared outside/);
  // 4. Third-party script in a page.
  await expectRed('4. third-party <script src>', check(await variant('v4', (html) =>
    html.replace('</head>', '<script src="https://example.com/x.js"></script></head>'))), /new external origin.*example\.com/);
  // 5. Inline script larger than 1024 bytes.
  await expectRed('5. inline script over 1024 bytes', check(await variant('v5', (html) =>
    html.replace('<script id="season-init">', `<script id="season-init">/*${'x'.repeat(1100)}*/`))), /bytes, limit 1024/);
  // 6. reduced-motion protection removed: keep the rules, drop the media wrapper.
  await expectRed('6. reduced-motion guard removed', check(await variant('v6', withCss((css) =>
    css.replace('@media (prefers-reduced-motion: no-preference){', '').replace(/}$/, '')))), /outside the prefers-reduced-motion|missing prefers-reduced-motion|unbalanced/);
  // 7. Footer switch removed.
  await expectRed('7. footer switch removed', check(await variant('v7', (html) =>
    html.replace(/<button[^>]*id="season-toggle"[\s\S]*?<\/button>/, ''))), /footer switch/);
  // 8. Title changed against a baseline.
  const changed = await variant('v8', (html) => html.replace(/<title>/, '<title>X '));
  await expectRed('8. title differs from baseline', run('scripts/check-season.mjs', {
    SEASON_DIST: changed, SEASON_BASELINE_DIST: base,
  }), /differ from the baseline/);
  // 9. Snowflake moved over the logo text: the Playwright geometry check must fail.
  if (process.env.SEASON_SKIP_BROWSER !== '1') {
    await expectRed('9. snowflake over the logo text', run('scripts/test-season.mjs', {
      SEASON_GEOMETRY_ONLY: '1', SEASON_INJECT_CSS: 'html[data-season="xmas"] .logo::after{top:.4rem;right:3rem}',
    }), /overlaps the logo text/);
  }
  console.log(`\nAll ${results.length} injections failed the checks as required.`);
} finally {
  await rm(workspace, { recursive: true, force: true });
}
