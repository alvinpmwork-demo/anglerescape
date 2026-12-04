// Loads lib/season.ts (or SEASON_MODULE) without a build step, so the checks and tests
// read the same constants and script generator as the site.
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import vm from 'node:vm';
import ts from 'typescript';

export async function loadSeason(file = process.env.SEASON_MODULE || 'lib/season.ts') {
  const source = await readFile(resolve(file), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  const exports = {};
  vm.runInNewContext(outputText, { exports, module: { exports }, process: { env: { ...process.env } } });
  return exports;
}
